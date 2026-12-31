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
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
