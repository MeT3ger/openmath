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
  p.setDefaultNavigationTimeout(30000);
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  await p.evaluate(() => document.fonts.ready);
  if (!process.env.CI)
    await p.screenshot({ path: "dist/preview.png", fullPage: true });
  const click = (s) => p.locator(s).first().click();
  await click("#random");
  assert.equal(await p.locator(".steps button").count(), 19);
  await click("#save");
  await click('a[href="#saved"]');
  await click(".card");
  await click("details summary");
  await click("#solution summary");
  await click(".back");
  await click(".brand");
  await click("#custom");
  await click(".choice:nth-of-type(3)");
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
  await click("#original");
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
  for (const key of await p.evaluate(() => ogeBlocks.keys)) {
    const id = "b1-" + key + "-0-5";
    await p.goto(base + "#task/" + id);
    await p.waitForSelector('#report[href*="' + id + '"]');
    assert.equal(await p.locator(".steps button").count(), 5);
    assert.equal(await p.innerText(".current"), "5");
    const context = await p.innerHTML(".context");
    for (let i = 0; i < 5; i++) {
      await p.locator(".steps button").nth(i).click();
      assert.equal(await p.innerHTML(".context"), context);
      const answer = await p.evaluate(
        ({ key, i }) => ogeBlocks.make(key, 0)[i].a,
        { key, i },
      );
      await p.fill("form input", answer.replace(".", ","));
      await click("form button");
      assert.equal(await p.innerText("#feedback"), "Верно!");
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        320,
        key,
      );
    }
    await click("#again");
    await p.waitForSelector(".current:text-is('1')");
    assert.notEqual(await p.url(), base + "#task/" + id);
  }
  await p.goto(base + "#home");
  await p.goto(base + "#equations");
  await p.waitForSelector("#subtype");
  await click("#close");
  await click('[data-n="9"]');
  await click('[data-family="quadratic"]');
  assert.equal(await p.locator("#subtype option").count(), 5);
  await p.selectOption("#subtype", "full");
  await p.fill("#amount", "20");
  await click("#practice");
  assert.equal(await p.locator(".steps button").count(), 20);
  await click("#more");
  assert.equal(await p.locator(".steps button").count(), 21);
  assert.match(await p.getAttribute("#report", "href"), /e1-full-/);
  await click(".back");
  await click("#generator");
  await p.selectOption("#subtype", "mix");
  await p.fill("#amount", "11");
  await click("#practice");
  const types = new Set();
  for (let i = 0; i < 11; i++) {
    await p.locator(".steps button").nth(i).click();
    const issue = new URL(await p.getAttribute("#report", "href"));
    const id = issue.searchParams.get("title").split(" ")[3];
    types.add(id.split("-")[1]);
    const answer = await p.evaluate((id) => resolveTask(id).a, id);
    await p.fill("form input", answer.replace(".", ","));
    await click("form button");
    assert.equal(await p.innerText("#feedback"), "Верно!");
    await click("#solution summary");
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      320,
    );
  }
  assert.equal(types.size, 11);
  assert.ok(
    await p.evaluate(() =>
      ["mix", "linear", "quadratic", ...equations.keys].every((key) => {
        const list = equationSet(key, 20);
        return (
          list.length === 20 &&
          new Set(list.map((item) => item.expr)).size === 20 &&
          list.every((item) => equations.types(key).includes(item.subtype))
        );
      }),
    ),
  );
  await p.goto(base + "#task/e1-full-0");
  await p.reload();
  await p.fill("form input", "1");
  await click("form button");
  assert.match(await p.innerText("#feedback"), /неверно/);
  await p.fill("form input", "0,5");
  await click("form button");
  assert.equal(await p.innerText("#feedback"), "Верно!");
  await click("#save");
  await click('a[href="#saved"]');
  await p.locator(".card").last().click();
  assert.match(await p.getAttribute("#report", "href"), /e1-full-0/);
  await click(".brand");
  await click("#generator");
  await p.selectOption("#template", "paper");
  await click("#practice");
  assert.equal(await p.locator(".steps button").count(), 5);
  await click(".back");
  await click("#generator");
  await p.selectOption("#template", "11");
  await p.fill("#amount", "5");
  await click("#practice");
  const generatedIds = new Set();
  for (let i = 0; i < 5; i++) {
    await p.locator(".steps button").nth(i).click();
    assert.equal(await p.locator(".plots figure").count(), 3);
    generatedIds.add(
      new URL(await p.getAttribute("#report", "href")).searchParams
        .get("title")
        .split(" ")[3],
    );
  }
  assert.equal(generatedIds.size, 5);
  await click("#more");
  assert.equal(await p.locator(".steps button").count(), 6);
  await click("#save");
  const selected = await p.innerHTML(".question");
  await click('a[href="#saved"]');
  await p.locator(".card").last().click();
  assert.equal(await p.innerHTML(".question"), selected);
  await click(".brand");
  for (const n of await p.evaluate(() => ogeGenerators.numbers)) {
    const id = "g1-" + n + "-0";
    await p.goto(base + "#task/" + id);
    await p.waitForSelector('#report[href*="' + id + '"]');
    const correct = await p.evaluate((id) => resolveTask(id).a, id);
    if ([7, 11, 13, 19].includes(n)) {
      await p.fill("form input", correct + ".0");
      await click("form button");
      assert.notEqual(await p.innerText("#feedback"), "Верно!");
    }
    await p.fill("form input", correct.replace(".", ","));
    await click("form button");
    assert.equal(await p.innerText("#feedback"), "Верно!");
    await click("#solution summary");
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      320,
    );
  }
  await p.goto(base + "#home");
  await p.waitForSelector("#random");
  await click('.courses a[href="#info-oge"]');
  await p.waitForSelector('h1:text("ОГЭ по информатике")');
  await click('.courses a[href="#info-ege"]');
  await p.waitForSelector('h1:text("ЕГЭ по информатике")');
  await p.reload();
  await click('nav a[href="#info-ege/saved"]');
  await p.waitForSelector('main p:text("закладку")');
  await click(".brand");
  await click("#random");
  assert.equal(await p.locator(".steps button").count(), 3);
  await click("#save");
  await click('nav a[href="#info-ege/saved"]');
  await p.waitForSelector(".card");
  assert.equal(await p.locator(".card").count(), 1);
  await click(".brand");
  await click('.courses a[href="#math-base"]');
  await click('.courses a[href="#math-profile"]');
  await click('nav a[href="#math-profile/theory"]');
  await p.waitForSelector('main h2:text("Теория")');
  await click(".card");
  await click("#go");
  assert.match(await p.innerText(".lesson-context"), /Профиль/);
  await p.goto(base + "#home");
  await click("#custom");
  await click(".choice");
  await click(".choice:nth-of-type(2)");
  assert.equal(await p.inputValue(".quantity input"), "6");
  await click("#go");
  const context = await p.innerText(".context");
  for (let i = 1; i <= 5; i++) {
    assert.equal(await p.innerText(".context"), context);
    assert.ok((await p.innerText("article strong")).startsWith("№ " + i + " "));
    await click("#next");
  }
  assert.equal(await p.locator(".context").count(), 0);
  await click(".back");
  await click('[data-n="1"]');
  await click(".story");
  assert.equal(await p.locator(".steps button").count(), 5);
  await p.goto(base + "#task/oge-claims-a");
  await p.waitForSelector('#report[href*="oge-claims-a"]');
  await p.fill("form input", "13.0");
  await click("form button");
  assert.match(await p.innerText("#feedback"), /цифр/);
  const failed = await p.evaluate(async () => {
    const failures = [];
    for (const item of bank) {
      const hash = "#task/" + item.id;
      if (location.hash !== hash)
        await new Promise((resolve) => {
          window.addEventListener("hashchange", resolve, { once: true });
          location.hash = hash;
        });
      document.querySelectorAll("details").forEach((el) => (el.open = true));
      const input = document.querySelector("form input");
      input.value = item.a;
      input.dispatchEvent(new Event("input"));
      document.querySelector("form").requestSubmit();
      if (
        course !== item.course ||
        document.documentElement.scrollWidth > 320 ||
        document.querySelector("#feedback").textContent !== "Верно!" ||
        !document.querySelector("#report").href.includes(item.id)
      )
        failures.push([item.id, document.documentElement.scrollWidth]);
    }
    return failures;
  });
  assert.deepEqual(failed, []);
  await p.goto(base + "#home");
  await click("#full");
  assert.equal(await p.locator(".steps button").count(), 25);
  await p.locator(".steps button").nth(23).click();
  assert.equal(await p.locator("form").count(), 0);
  await p.fill("textarea", "Моё доказательство");
  await click("#solution summary");
  await click("#yes");
  await click("#next");
  await p.locator(".steps button").nth(23).click();
  assert.equal(await p.inputValue("textarea"), "Моё доказательство");
  assert.match(await p.innerText("#feedback"), /Самопроверка/);
  await click("#next");
  await click("#next");
  assert.match(await p.innerText("dialog"), /самопроверке верно 1 из 6/);
  await click("#done");

  await click('[data-n="20"]');
  assert.equal(await p.locator("#kind option").count(), 26);
  assert.ok(
    await p.evaluate(() => {
      const keys = Object.values(algebraFamilies).flatMap(([, group]) => group);
      return (
        new Set(keys).size === keys.length &&
        keys.length === Object.keys(variants.catalog[20]).length &&
        Object.entries(algebraFamilies).every(([mode, [, types]]) => {
          const tasks = generateSet(20, 20, [], mode);
          return (
            tasks.length === 20 &&
            tasks.every((t) => types.includes(t.subtype)) &&
            new Set(tasks.slice(0, types.length).map((t) => t.subtype)).size ===
              types.length
          );
        })
      );
    }),
  );
  await p.press('[data-family="inequalities"]', "Enter");
  assert.equal(await p.inputValue("#kind"), "inequalities");
  assert.equal(await p.locator("#kind option").count(), 12);
  await p.selectOption("#kind", "cancel");
  assert.equal(await p.locator("#kind-note .katex").count(), 1);
  assert.ok(
    await p.evaluate(
      () =>
        document.querySelector("dialog").scrollWidth <=
        document.querySelector("dialog").clientWidth,
    ),
  );
  await click("#practice");
  await click("#solution summary");
  assert.match(await p.innerText("#solution"), /исключаем точку/);
  await click(".back");

  await click('[data-n="22"]');
  await p.selectOption("#kind", "hole");
  await click("#practice");
  await click("#more");
  assert.match(await p.getAttribute("#report", "href"), /v1-22-hole-/);
  await click(".back");
  const issues = await p.evaluate(() => {
    const problems = [];
    for (const [n, types] of Object.entries(variants.catalog)) {
      for (const key of Object.keys(types)) {
        const list = generateSet(+n, 20, [], key);
        if (new Set(list.map((t) => t.q)).size !== 20)
          problems.push([n, key, "duplicates"]);
        const item = resolveTask("v1-" + n + "-" + key + "-23");
        start([item], "Проверка");
        document.querySelectorAll("details").forEach((el) => (el.open = true));
        if (item.extended) document.querySelector("#yes").click();
        else {
          const field = document.querySelector("form input");
          field.value = item.a.replace(".", ",");
          field.dispatchEvent(new Event("input"));
          document.querySelector("form").requestSubmit();
        }
        if (
          !document.querySelector(".current.yes") ||
          document.documentElement.scrollWidth > 320
        )
          problems.push([n, key, document.documentElement.scrollWidth]);
      }
    }
    return problems;
  });
  assert.deepEqual(issues, []);

  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
