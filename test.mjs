import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  chromiumSandbox: true,
});
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(2500);
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  await p.evaluate(() => document.fonts.ready);
  if (!process.env.CI)
    await p.screenshot({ path: "dist/preview.png", fullPage: true });
  const click = (s) => p.locator(s).first().click();
  await click("#random");
  assert.equal(
    await p.locator(".steps button").count(),
    await p.evaluate(() => topics.length),
  );
  await click("#save");
  await click('a[href="#saved"]');
  await click(".card");
  await click("details summary");
  await click("#solution summary");
  await click(".back");
  await click(".brand");
  await click("#custom");
  await click(".choice");
  await click(".choice:nth-of-type(2)");
  await click("#go");
  assert.equal(await p.locator(".steps button").count(), 4);
  await click(".back");
  await p.setViewportSize({ width: 390, height: 844 });
  if (!process.env.CI)
    await p.screenshot({ path: "dist/mobile.png", fullPage: true });
  await p.fill("input", "вычисления");
  assert.equal(await p.locator(".card").count(), 1);
  await click(".card");
  for (let i = 0; i < 4; i++) {
    const answer = await p.evaluate(
      () =>
        all.find(
          (a) =>
            new DOMParser().parseFromString(a.q, "text/html").body.innerHTML ===
            document.querySelector(".question").innerHTML,
        )?.a,
    );
    await p.fill("form input", String(answer).replace(".", ","));
    await click("form button");
    assert.equal(await p.innerText("[role=status]"), "Верно!");
    await click("#next");
  }
  await click("#done");
  await p.setViewportSize({ width: 320, height: 700 });
  await p.fill("input", "пифагор");
  await click(".card");
  assert.equal(await p.locator(".steps button").count(), 2);
  const base = new URL("./dist/index.html", import.meta.url).href;
  await p.goto(base + "#task/9-quadratic");
  await p.reload();
  assert.match(await p.innerText("article strong"), /Квадратные уравнения/);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    320,
  );
  const issue = new URL(await p.getAttribute("#report", "href"));
  assert.match(issue.searchParams.get("body"), /9-quadratic/);
  assert.ok(!issue.href.includes("file:"));
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await click("#share");
  assert.equal(await p.inputValue("#address"), base + "#task/9-quadratic");
  await click("#close");
  for (const [answer, expected] of [
    ["", "Введи ответ"],
    ["0".repeat(65), "Слишком длинный"],
    ["2,", "Введи целое"],
    ["2.0000000000000001", "Пока неверно"],
    ["−2", "Пока неверно"],
    ["+002,00", "Верно!"],
  ]) {
    await p.fill("form input", answer);
    await p.press("form input", "Enter");
    assert.ok((await p.innerText("#feedback")).startsWith(expected), answer);
  }
  await p.goto(base + "#task/6-neg");
  await p.waitForSelector('#report[href*="6-neg"]');
  await p.fill("form input", "−6");
  await click("form button");
  assert.equal(await p.innerText("#feedback"), "Верно!");
  await p.goto(base + "#task/unknown");
  await p.waitForSelector("main h2:text('Задание не найдено')");
  await click("main a");
  await p.waitForSelector("#random");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
