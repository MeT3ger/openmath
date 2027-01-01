const $ = (s) => document.querySelector(s);
const main = $("main"),
  dialog = $("dialog");
const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const extendedTopics = Object.keys(variants.names)
  .map(Number)
  .filter((n) => n >= 20)
  .map((n) => ({
    n,
    title: variants.names[n],
    tasks: [],
    icon: "BookOpen",
    theory: Object.values(variants.catalog[n])
      .map((t) => t.label)
      .join(" · "),
  }));
const courseTopics = (c) =>
  c.id === "math-oge" ? [...c.topics, ...extendedTopics] : c.topics;
const bank = courses.flatMap((c) =>
  c.topics.flatMap((t) => t.tasks.map((task) => ({ ...task, t, course: c }))),
);
let course, topics, all;
const route = (id, page = "home") =>
  "#" +
  (id === courses[0].id ? page : id + (page === "home" ? "" : "/" + page));
const subjectName = (c) =>
  c.subject === "math" ? "Математика" : "Информатика";
const heading = (c) =>
  c.exam + " по " + (c.subject === "math" ? "математике" : "информатике");
const examName = (c) => [c.exam, c.level].filter(Boolean).join(" · ");
const titleFor = (c) => subjectName(c) + " · " + examName(c);
const numberFor = (a) =>
  course.id === "math-oge" ? "№ " + (a.position ?? a.t.n) + " · " : "";
function switcher(page) {
  const target = page === "theory" || page === "saved" ? page : "home";
  const link = (c, text, active) =>
    `<a href="${route(c.id, target)}" ${active ? 'aria-current="true"' : ""}>${text}</a>`;
  const subjects = [...new Set(courses.map((c) => c.subject))].map(
    (subject) => {
      const current = course.subject === subject;
      const c = current
        ? course
        : courses.find((c) => c.subject === subject && c.exam === course.exam);
      return link(
        c ?? courses.find((other) => other.subject === subject),
        icon(subject === "math" ? "Sigma" : "Monitor", 18) +
          subjectName({ subject }),
        current,
      );
    },
  );
  return `<div class="courses"><div role="group" aria-label="Предмет">${subjects.join("")}</div><div role="group" aria-label="Экзамен">${courses
    .filter((c) => c.subject === course.subject)
    .map((c) => link(c, examName(c), c === course))
    .join("")}</div></div>`;
}
const groupsOf = (list) =>
  [...new Set(list.map((a) => a.group))].map((g) =>
    list.filter((a) => a.group === g),
  );
function generated(item) {
  if (!item) return null;
  const owner = courses.find((c) => c.id === "math-oge");
  const t = courseTopics(owner).find((t) => t.n === item.n);
  if (!t) return null;
  if (item.id.startsWith("v1-")) {
    const math = (text) =>
      text.replace(/\$([^$]+)\$/g, (_, expr) =>
        katex.renderToString(expr, { trust: false }),
      );
    item = { ...item, q: math(item.q), s: math(item.s) };
  }
  if (item.id.startsWith("g1-") && item.n !== 9)
    item = { ...item, subtype: "basic" };
  return { ...item, t, course: owner, generated: true };
}
function equationTask(item) {
  if (!item) return null;
  const math = (expr) => katex.renderToString(expr, { trust: false });
  const inline = (text) =>
    text
      .split("$")
      .map((part, i) => (i % 2 ? math(part) : part))
      .join("");
  return generated({
    ...item,
    q:
      'Реши уравнение<div class="eq-expression">' +
      math(item.expr) +
      "</div>" +
      (item.target ? "В ответ запиши <b>" + item.target + "</b> корень." : ""),
    theory: inline(item.theory),
    s: item.steps
      .map((step) => '<span class="eq-step">' + inline(step) + "</span>")
      .join(""),
  });
}
// Сначала по одному примеру каждого типа, затем новый круг.
// В одной тренировке не повторяем уравнение даже при другом выборе корня.
function equationSet(mode, amount, exclude = []) {
  const used = new Set(exclude.map((id) => equations.parse(id)?.expr));
  const result = [];
  const keys = equations.types(mode);
  while (result.length < amount && keys.length) {
    for (const key of mix(keys)) {
      const size = equations.templates[key].size;
      const offset = Math.floor(Math.random() * size);
      let found = false;
      for (let i = 0; i < size; i++) {
        const item = equations.create(key, (offset + i) % size);
        if (used.has(item.expr)) continue;
        used.add(item.expr);
        result.push(equationTask(item));
        found = true;
        break;
      }
      if (!found) keys.splice(keys.indexOf(key), 1);
      if (result.length === amount) break;
    }
  }
  return result;
}

const equationFamilies = {
  linear: ["Линейные", equations.types("linear")],
  quadratic: ["Квадратные", equations.types("quadratic")],
};
const algebraFamilies = {
  equations: [
    "Уравнения",
    [
      "cubic",
      "grouping",
      "fourth",
      "shift",
      "surds",
      "factor",
      "reciprocal",
      "inverse",
      "squares",
      "domain",
    ],
  ],
  inequalities: [
    "Неравенства",
    [
      "compare",
      "inverses",
      "squaretop",
      "dividebyx",
      "cancel",
      "negative",
      "rational",
      "intervals",
      "quartic",
      "shared",
      "irrational",
    ],
  ],
  systems: ["Системы", ["system", "substitute", "proportional"]],
  expressions: ["Выражения", ["expression"]],
};
function configureFamilies(select, groups, choices, mode, preview) {
  const bar = select.parentElement.querySelector(".families");
  bar.hidden = !groups;
  const entries = Object.entries(groups || {});
  const option = (key, label) => `<option value="${key}">${label}</option>`;
  const options = (keys) =>
    keys.map((k) => option(k, choices[k].label)).join("");
  bar.innerHTML = groups
    ? [["mix", ["Все"]], ...entries]
        .map(
          ([key, [label]]) =>
            `<button type="button" data-family="${key}">${label}</button>`,
        )
        .join("")
    : "";
  function show(family, value) {
    const group = groups?.[family];
    for (const button of bar.children)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.family === family),
      );
    select.innerHTML = group
      ? (group[1].length > 1 ? option(family, group[0] + " · все виды") : "") +
        options(group[1])
      : option("mix", "Все типы вперемешку") +
        (groups
          ? entries
              .map(
                ([, [label, keys]]) =>
                  `<optgroup label="${label}">${options(keys)}</optgroup>`,
              )
              .join("")
          : options(Object.keys(choices)));
    select.value = group?.[1].length === 1 ? group[1][0] : value;
    select.disabled = group?.[1].length === 1;
    preview(select.value);
  }
  for (const button of bar.children)
    button.onclick = () => show(button.dataset.family, button.dataset.family);
  select.onchange = () => preview(select.value);
  show(
    entries.find(([k, [, keys]]) => mode === k || keys.includes(mode))?.[0] ||
      "mix",
    mode,
  );
}
function configureEquations(mode) {
  configureFamilies(
    $("#subtype"),
    equationFamilies,
    equations.templates,
    mode,
    (key) => {
      const items = equations.types(key);
      $("#eq-preview").innerHTML =
        items.length === 1
          ? "Пример " +
            katex.renderToString(equations.create(items[0], 17).expr)
          : (key === "mix"
              ? "7 линейных и 4 квадратных подтипа"
              : key === "linear"
                ? "7 видов линейных уравнений"
                : "4 вида квадратных уравнений") +
            ". Сначала по одному заданию каждого вида.";
    },
  );
}

function resolveTask(id) {
  return (
    bank.find((a) => a.id === id) ||
    equationTask(equations.parse(id)) ||
    generated(
      variants.parse(id) || ogeGenerators.parse(id) || ogeBlocks.parse(id),
    )
  );
}
function makeBlock(key = mix(ogeBlocks.keys)[0], previous = "") {
  const ids = Array.from({ length: ogeBlocks.size(key) }, (_, i) => i).filter(
    (i) => !previous.startsWith("b1-" + key + "-" + i + "-"),
  );
  return ogeBlocks.make(key, mix(ids)[0]).map(generated);
}
function generateSet(n, amount, exclude = [], mode = "mix") {
  if (n === 9) return equationSet(mode, amount, exclude);
  const keys =
    mode === "mix"
      ? Object.keys(typeChoices(n))
      : (n === 20 && algebraFamilies[mode]?.[1]) || [mode];
  const pools = keys.map((key) => {
    const base = key === "basic";
    const size = base ? ogeGenerators.size(n) : variants.catalog[n][key].size;
    const ids = mix(Array.from({ length: size }, (_, i) => i)).filter(
      (i) => !exclude.includes(base ? `g1-${n}-${i}` : `v1-${n}-${key}-${i}`),
    );
    return () => {
      const i = ids.pop();
      return i === undefined
        ? null
        : generated(
            base ? ogeGenerators.create(n, i) : variants.create(n, key, i),
          );
    };
  });
  const list = [];
  while (list.length < amount) {
    const before = list.length;
    for (const draw of mix(pools)) {
      const task = draw();
      if (task) list.push(task);
      if (list.length === amount) break;
    }
    if (before === list.length) break;
  }
  return list;
}
function typeChoices(n) {
  return {
    ...(n < 20 ? { basic: { label: ogeGenerators.name(n) } } : {}),
    ...variants.catalog[n],
  };
}
const topicName = (n) => (n === 9 ? "Уравнения" : variants.names[n]);
function generatorDialog(mode = "mix", examples = null, initial = 9) {
  dialog.close();
  popup(
    examples ? "№ " + initial + " · " + topicName(initial) : "Генератор задач",
    `<div ${examples ? "hidden" : ""}>
  <label for="template">Задание ОГЭ</label>
  <select id="template"><optgroup label="Практические задачи">${ogeBlocks.keys.map((key) => `<option value="${key}">№ 1–5 · ${ogeBlocks.name(key)}</option>`).join("")}</optgroup><optgroup label="Часть 1">${topics
    .filter((t) => !t.grouped)
    .map(
      ({ n }) =>
        `${n === 20 ? '</optgroup><optgroup label="Часть 2">' : ""}<option value="${n}" ${n === initial ? "selected" : ""}>№ ${n} · ${topicName(n)}</option>`,
    )
    .join("")}</optgroup></select></div>
  <div id="equation-controls"><label for="subtype">Тип уравнения</label>
  <div class="families" role="group" aria-label="Вид уравнения"></div>
  <select id="subtype"></select><div id="eq-preview" aria-live="polite"></div></div>
  <div id="other-controls" hidden><label for="kind">Тип задачи</label><div class="families" role="group" aria-label="Раздел алгебры"></div><select id="kind"></select><small id="kind-note" aria-live="polite"></small></div>
  <label class="row quantity">Количество заданий<input id="amount" type="number" min="1" max="20" required value="5"></label>
  <button class="primary" id="practice">${icon("Shuffle")} Сгенерировать</button>${examples?.length ? '<button class="plain" id="original">Решать примеры из банка OpenMath</button>' : ""}`,
  );
  configureEquations(initial === 9 ? mode : "mix");
  if (examples?.length)
    $("#original").onclick = () => start(mix(examples), topicName(initial));
  const template = $("#template"),
    kind = $("#kind");
  template.onchange = () => {
    const n = Number(template.value);
    $("#equation-controls").hidden = n !== 9;
    $("#other-controls").hidden = !n || n === 9;
    $("#amount").disabled = !n;
    if (!n) $("#amount").value = 5;
    if (!n || n === 9) return;
    const choices = typeChoices(n);

    configureFamilies(
      kind,
      n === 20 ? algebraFamilies : null,
      choices,
      n === initial ? mode : "mix",
      (key) => {
        const note = $("#kind-note");
        if (n === 20) {
          const keys = algebraFamilies[key]?.[1] || Object.keys(choices);
          note.innerHTML = choices[key]
            ? `<strong>Пример</strong> ${generated(variants.create(n, key, 0)).q}`
            : `Типов задач — ${keys.length}. Сначала без повторов.`;
          note.innerHTML += "<span>С решением и самопроверкой.</span>";
        } else
          note.textContent =
            (choices[key]?.theory ||
              "Сначала по одному заданию каждого типа.") +
            (n >= 20
              ? " Развёрнутое решение с самопроверкой."
              : n === 19
                ? " В варианте с нумерацией ОГЭ выбирается одно утверждение."
                : "");
      },
    );
  };
  template.onchange();
  $("#practice").onclick = () => {
    const key = template.value;
    if (ogeBlocks.keys.includes(key))
      return start(makeBlock(key), ogeBlocks.name(key));
    if (!$("#amount").reportValidity()) return;
    const n = Number(key);
    const subtype = n === 9 ? $("#subtype").value : kind.value;
    start(
      generateSet(n, Number($("#amount").value), [], subtype),
      topicName(n),
    );
  };
}
function formatHint(a) {
  if (a.format === "digits")
    return "Запиши последовательность цифр без пробелов.";
  if (a.format === "match")
    return "Запиши номера формул для А, Б, В подряд без пробелов.";
  if (a.format === "choice") return "Ответ — номер варианта от 1 до 4.";
  if (a.format === "single") return "Ответ — номер верного утверждения.";
  if (a.sequence) return "Запиши номера по возрастанию без пробелов.";
  return "";
}

function randomList() {
  return course.topics.flatMap((t) => {
    if (course.id === "math-oge" && ogeGenerators.numbers.includes(t.n)) {
      if ([7, 9, 11, 13, 19].includes(t.n) || Math.random() < 0.5)
        return generateSet(
          t.n,
          1,
          [],
          t.n === 19 ? mix(["basic", "facts"])[0] : "mix",
        );
    }
    const list = all.filter((a) => a.t === t && a.id !== "10-rain");
    return t.grouped ? makeBlock() : [mix(list)[0]];
  });
}
const mix = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
let saved = [];
try {
  saved = JSON.parse(localStorage.openmath || "[]");
} catch {}
const symbols = {
  6: '<span class="frac"><i>3</i><i>4</i></span>',
  7: '<svg width="38" height="32" viewBox="0 0 38 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17H36L32 13M36 17L32 21M7 14v6m8-6v6m8-6v6"/><circle cx="23" cy="17" r="3" fill="currentColor"/></svg>',
  8: "√<em>x</em>",
  9: "<i>x</i> = ?",
  10: icon("Dices", 30),
  11: '<svg width="35" height="35" viewBox="0 0 36 36" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M18 3V33M4 23H33M15 6L18 3L21 6M30 20L33 23L30 26"/><path d="M6 7Q18 47 30 7" stroke-width="2.4"/></svg>',
  15: icon("Triangle", 30),
  16: icon("CircleDot", 30),
};
const count = (n) =>
  n +
  " " +
  (n % 100 >= 11 && n % 100 <= 14
    ? "заданий"
    : n % 10 === 1
      ? "задание"
      : n % 10 >= 2 && n % 10 <= 4
        ? "задания"
        : "заданий");
const badge = (t) =>
  `<span aria-hidden="true" class="badge b${course.id === "math-oge" ? t.n : 6 + t.n}">${(course.id === "math-oge" && symbols[t.n]) || icon(t.icon, 29)}</span>`;
function hero() {
  const size = course.topics.reduce((sum, t) => sum + (t.grouped ? 5 : 1), 0);
  return `<section class="hero ${course.subject}"><h1>${heading(course)}</h1><p>${course.level ? course.level + " · " : ""}${course.id === "math-oge" ? "Случайный вариант или тренировка по темам" : count(all.length) + " в банке · " + count(size) + " в тренировке"}</p><div class="actions"><button class="primary" id="random">${icon("Shuffle")} ${course.id === "math-oge" ? "Часть 1 · 19 заданий" : "Случайный вариант"}</button>${course.id === "math-oge" ? '<button id="full">Весь вариант · 25</button>' : ""}<button id="custom">${icon("SlidersHorizontal")} Собрать вариант</button></div></section>`;
}
function home() {
  dialog.close();
  const path = location.hash.slice(1);
  const [key, section] = path.split("/");
  const match = courses.find((c) => c.id === key);
  const page = match ? section || "home" : path || "home";
  course =
    match ||
    (key === "task" && bank.find((a) => a.id === section)?.course) ||
    courses[0];
  topics = courseTopics(course);
  all = bank.filter((a) => a.course === course);
  document.title = titleFor(course) + " — OpenMath";
  const url = route(course.id);
  $(".brand").setAttribute("href", url);
  document.querySelectorAll("nav a").forEach((a, i) => {
    const tab = ["home", "theory", "saved"][i];
    a.setAttribute("href", route(course.id, tab));
    a.classList.toggle("active", tab === page || (key === "task" && i === 0));
  });
  window.scrollTo(0, 0);
  if (page.startsWith("task/")) {
    const task = resolveTask(page.slice(5));
    if (task?.block) {
      const set = ogeBlocks
        .make(task.block, Number(task.id.split("-")[2]))
        .map(generated);
      return start(set, ogeBlocks.name(task.block), task.position - 1);
    }
    if (task) return start([task], task.t.title);
    main.innerHTML =
      '<h2>Задание не найдено</h2><p>Проверь ссылку или выбери другую задачу.</p><a class="btn" href="#home">К тренировке</a>';
    return;
  }
  if (page === "saved") {
    const list = saved.map(resolveTask).filter((a) => a?.course === course);
    main.innerHTML =
      switcher(page) +
      "<h2>Избранное</h2>" +
      (list.length
        ? '<div class="grid">' +
          list
            .map(
              (a, i) =>
                `<button class="card" data-i="${i}">${badge(a.t)}<span>${a.t.title}<small>${numberFor(a)}${a.skill}</small></span>${icon("ChevronRight")}</button>`,
            )
            .join("") +
          "</div>"
        : '<p>Нажми на закладку в задании, чтобы сохранить его здесь.</p><a class="btn" href="' +
          url +
          '">К тренировке</a>');
    main
      .querySelectorAll(".card")
      .forEach(
        (b) =>
          (b.onclick = () => start(list, "Избранное", Number(b.dataset.i))),
      );
    return;
  }
  const theory = page === "theory";
  main.innerHTML =
    switcher(page) +
    (theory ? "" : hero()) +
    (!theory && course.id === "math-oge"
      ? `<div class="generator-bar"><button class="plain" id="generator">${icon("Dices")} Генератор задач ${icon("ChevronRight", 16)}</button><a href="https://github.com/MeT3ger/openmath/blob/main/FIPI.md" target="_blank" rel="noopener">Сверка с ФИПИ · 2027</a></div>`
      : "") +
    `<div class="section"><h2>${theory ? "Теория" : "Задания по темам"}</h2><label class="search">${icon("Search", 19)}<input type="search" placeholder="Поиск по темам и навыкам" aria-label="Поиск по темам и навыкам"></label></div><div class="grid"></div>`;
  if (!theory) {
    $("#random").onclick = () => start(randomList(), "Случайный вариант");
    $("#custom").onclick = custom;
    if ($("#full"))
      $("#full").onclick = () =>
        start(
          [
            ...randomList(),
            ...extendedTopics.flatMap((t) => generateSet(t.n, 1)),
          ],
          "Вариант · обе части",
        );
    if ($("#generator")) $("#generator").onclick = () => generatorDialog();
  }
  function render() {
    const norm = (text) => text.toLowerCase().replaceAll("ё", "е").trim();
    const q = norm($("input").value.replace("№", ""));
    const groups = topics
      .map((t) => {
        const matches =
          (t.grouped &&
            ogeBlocks.keys.some((key) =>
              norm(ogeBlocks.name(key)).includes(q),
            )) ||
          norm(t.title).includes(q) ||
          (course.id === "math-oge" &&
            (String(t.n) === q || (t.grouped && /^[2-5]$/.test(q))));
        const list = all.filter(
          (a) =>
            a.t === t && (matches || norm(a.skill).includes(q) || a.id === q),
        );
        const names = [...new Set(list.map((a) => a.skill))];
        const types =
          course.id === "math-oge" && variants.catalog[t.n]
            ? Object.entries(typeChoices(t.n)).filter(([, v]) =>
                norm(v.label).includes(q),
              )
            : [];
        const mode = !matches && types.length === 1 ? types[0][0] : "mix";
        return {
          t,
          list,
          visible: (t.n >= 20 && matches) || (!list.length && types.length),
          mode,
          label:
            mode !== "mix" && !list.length
              ? types[0][1].label
              : !matches && names.length === 1
                ? names[0]
                : t.title,
        };
      })
      .filter((g) => g.list.length || g.visible);
    $(".grid").innerHTML =
      groups
        .map(
          ({ t, list, label }) =>
            `${t.n >= 20 && groups.find((g) => g.t.n >= 20)?.t === t ? '<h3 class="part">Часть 2 · самопроверка</h3>' : ""}<button class="card" data-n="${t.n}">${badge(t)}<span>${label}<small>${course.id === "math-oge" ? "№ " + (t.grouped ? "1–5" : t.n) + " <b>·</b> " : ""}${course.id === "math-oge" && t.n === 9 && list.length === t.tasks.length ? "11 подтипов · генератор" : t.grouped && list.length === t.tasks.length ? "7 сюжетов · 9 типов" : course.id === "math-oge" && variants.catalog[t.n] && (list.length === t.tasks.length || !list.length) ? "Генератор · типов " + Object.keys(typeChoices(t.n)).length : count(list.length)}</small></span>${icon("ChevronRight")}</button>`,
        )
        .join("") ||
      "<p>Ничего не найдено. Попробуй другое название или номер темы.</p>";
    main.querySelectorAll(".card").forEach(
      (b) =>
        (b.onclick = () => {
          const {
            t,
            list,
            label,
            mode: kind,
          } = groups.find((g) => g.t.n == b.dataset.n);
          const go = () => {
            if (course.id === "math-oge" && t.n === 9) {
              const mode = q.includes("линейн")
                ? "linear"
                : q.includes("квадратн")
                  ? "quadratic"
                  : "mix";
              return generatorDialog(mode, list);
            }
            if (
              course.id === "math-oge" &&
              !t.grouped &&
              (list.length === t.tasks.length || !list.length)
            )
              return generatorDialog(kind, list, t.n);
            if (!t.grouped) return start(mix(list), label);
            const groups = groupsOf(list);
            if (groups.length === 1) return start(groups[0], label);
            dialog.close();
            popup(
              "Практические задачи",
              "<p>Новый блок из пяти вопросов</p>" +
                ogeBlocks.keys
                  .map(
                    (key) =>
                      `<button class="story block" data-key="${key}">${ogeBlocks.name(key)} ${icon("Shuffle", 16)}</button>`,
                  )
                  .join("") +
                '<details class="warmups"><summary>Разминка · простые сюжеты</summary>' +
                groups
                  .map(
                    (g) =>
                      `<button class="story warm">${g[0].context.split(".")[0]} · ${count(g.length)} ${icon("ChevronRight")}</button>`,
                  )
                  .join("") +
                "</details>",
            );
            dialog
              .querySelectorAll(".block")
              .forEach(
                (el) =>
                  (el.onclick = () =>
                    start(
                      makeBlock(el.dataset.key),
                      ogeBlocks.name(el.dataset.key),
                    )),
              );
            dialog
              .querySelectorAll(".warm")
              .forEach((el, i) => (el.onclick = () => start(groups[i], label)));
          };
          if (!theory) return go();
          popup(
            t.title,
            "<p>" +
              t.theory +
              '</p><button class="primary" id="go">Решать задания</button>',
          );
          $("#go").onclick = go;
        }),
    );
  }
  $("input").oninput = render;
  render();
  if (path === "equations") {
    history.replaceState(null, "", "#home");
    main.querySelector('[data-n="9"]').click();
  }
}
function popup(title, body) {
  dialog.innerHTML = `<div class="row"><h2>${title}</h2><button class="plain" aria-label="Закрыть" id="close">${icon("X")}</button></div>${body}`;
  $("#close").onclick = () => dialog.close();
  dialog.showModal();
}
function custom() {
  popup(
    "Собрать вариант",
    `<p>Выбери темы</p>${topics.map((t) => `<label class="choice"><input type="checkbox" value="${t.n}">${t.title}${t.grouped ? " (блок из 5)" : ""}</label>`).join("")}<div class="row quantity">Количество заданий<input type="number" aria-label="Количество заданий" min="1" value="4" required></div><button class="primary" id="go">Начать тренировку</button>`,
  );
  const num = $(".quantity input"),
    go = $("#go");
  let pools = [],
    block = [];
  function update() {
    const selected = Array.from(dialog.querySelectorAll(":checked"), (el) =>
      topics.find((t) => t.n == el.value),
    );
    block = selected.some((t) => t.grouped) ? makeBlock() : [];
    pools = selected
      .filter((t) => !t.grouped)
      .map((t) =>
        course.id === "math-oge"
          ? generateSet(t.n, 20)
          : mix(all.filter((a) => a.t === t)),
      );
    const max = pools.flat().length + block.length;
    num.max = max;
    num.min = Math.max(1, pools.length + block.length);
    if (max) num.value = Math.max(+num.min, Math.min(max, +num.value));
    go.disabled = !max;
  }
  dialog
    .querySelectorAll("[type=checkbox]")
    .forEach((el) => (el.onchange = update));
  update();
  go.onclick = () => {
    if (!num.reportValidity()) return;
    const list = [...block];
    while (list.length < +num.value)
      for (const p of mix(pools))
        if (p.length && list.length < +num.value) list.push(p.pop());
    start(list, "Свой вариант");
  };
}
function taskActions(task) {
  const url = new URL(location.href);
  url.search = "";
  url.hash = "task/" + task.id;
  const issue = new URL("https://github.com/" + repo + "/issues/new");
  const local =
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.protocol === "file:";
  issue.searchParams.set(
    "title",
    "Ошибка в задании " + task.id + " · " + titleFor(course),
  );
  issue.searchParams.set(
    "body",
    [
      "Задание " + task.id,
      local ? "Локальная версия" : url.href,
      "Версия банка — " + bankVersion,
      "",
      "Что нужно исправить?",
      "",
    ].join("\n"),
  );
  $("#report").href = issue.href;
  const share = $("#share");
  share.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url.href);
      share.textContent = "Ссылка скопирована";
      setTimeout(
        () => (share.innerHTML = icon("Link", 17) + " Скопировать ссылку"),
        2200,
      );
    } catch {
      popup(
        "Ссылка на задание",
        '<p>Выдели и скопируй адрес.</p><input id="address" aria-label="Адрес задания" readonly>',
      );
      $("#address").value = url.href;
      $("#address").select();
    }
  };
}
function start(list, title, index = 0) {
  dialog.close();
  const state = list.map(() => ({ value: "", result: null }));
  const direct = location.hash.startsWith("#task/");
  const leave = () => {
    if (direct) location.hash = route(course.id);
    else home();
  };
  const back = `<button class="plain back">${icon("ArrowLeft")} ${direct ? "К тренировке" : "Назад"}</button>`;
  function show(i) {
    window.scrollTo(0, 0);
    const a = list[i],
      s = state[i];
    const canGenerate = course.id === "math-oge" && a.t.n >= 6;
    const intro =
      !a.generated &&
      course.id === "math-oge" &&
      ([1, 7, 11, 13, 19].includes(a.t.n) || a.id === "10-rain");
    main.innerHTML = `<section class="lesson"><div class="row lesson-context">${back}<small>${titleFor(course)}</small></div><h2 tabindex="-1">${title}</h2><div class="steps" ${list.length === 1 ? "hidden" : ""}>${state.map((v, j) => `<button class="${v.result === true ? "yes" : v.result === false ? "no" : ""} ${i === j ? "current" : ""}">${j + 1}</button>`).join("")}</div><article><div class="row"><strong>${numberFor(a)}${a.skill}${intro ? "<small>Разминка</small>" : a.generated ? "<small>Сгенерировано</small>" : ""}</strong><button id="save" class="plain" aria-label="Добавить в избранное">${icon("Bookmark", 23)}</button></div>${a.context ? `<div class="context">${a.context}</div>` : ""}<div class="question">${a.q}${formatHint(a) ? "<small>" + formatHint(a) + "</small>" : ""}</div><form><input aria-label="Ответ" placeholder="Твой ответ" aria-describedby="feedback" autocomplete="off"><button class="primary">Проверить</button></form><p id="feedback" role="status"></p><details><summary>${icon("BookOpen")}Теория ${icon("ChevronDown")}</summary><p>${a.theory || a.t.theory}</p></details><details id="solution"><summary>${icon("ListChecks")}Решение ${icon("ChevronDown")}</summary><p>${a.s}</p><strong>Ответ: ${String(a.a).replace(".", ",")}</strong></details><div class="tools">${canGenerate ? `<button class="plain" id="more">${icon("Dices", 17)} Ещё по теме</button>` : ""}<button class="plain" id="share" aria-live="polite">${icon("Link", 17)} Скопировать ссылку</button><a id="report" target="_blank" rel="noopener noreferrer" aria-label="Сообщить об ошибке на GitHub в новой вкладке">${icon("Flag", 16)} Сообщить об ошибке</a></div></article><div class="row"><span>Задание ${i + 1} из ${list.length}</span><button id="next">${i + 1 === list.length ? "Завершить" : "Дальше"} ${icon("ArrowRight")}</button></div></section>`;
    taskActions(a);
    if (a.subtype) $("#more").lastChild.textContent = " Ещё такого типа";
    if (
      a.block &&
      i === list.length - 1 &&
      list.every((x) => x.block === a.block)
    ) {
      const again = document.createElement("button");
      again.className = "plain";
      again.id = "again";
      again.textContent = "Новый блок";
      $(".tools").prepend(again);
      again.onclick = () => {
        const group = makeBlock(a.block, a.id);
        if (direct) location.hash = "task/" + group[0].id;
        else start(group, ogeBlocks.name(a.block));
      };
    }
    if (canGenerate)
      $("#more").onclick = () => {
        const [extra] = generateSet(
          a.t.n,
          1,
          list.map((t) => t.id),
          a.subtype || "mix",
        );
        if (!extra) {
          popup(
            "Тема пройдена",
            "Все варианты этого шаблона уже в тренировке.",
          );
          return;
        }
        if (direct) {
          location.hash = "task/" + extra.id;
          return;
        }
        list.push(extra);
        state.push({ value: "", result: null });
        show(list.length - 1);
      };
    $(".back").onclick = leave;
    $(".lesson h2").focus({ preventScroll: true });
    const save = $("#save");
    function mark() {
      save.setAttribute("aria-pressed", saved.includes(a.id));
      save.setAttribute(
        "aria-label",
        saved.includes(a.id) ? "Удалить из избранного" : "Добавить в избранное",
      );
    }
    mark();
    save.onclick = () => {
      saved = saved.includes(a.id)
        ? saved.filter((id) => id !== a.id)
        : [...saved, a.id];
      try {
        localStorage.openmath = JSON.stringify(saved);
      } catch {
        popup(
          "Избранное",
          "Браузер не разрешил сохранить закладки. Они доступны до перезагрузки страницы.",
        );
      }
      mark();
    };
    if (a.extended) {
      $("form").outerHTML =
        '<label>Твоё решение<textarea rows="4" placeholder="Запиши рассуждения здесь или реши на бумаге"></textarea></label><small>Сравни ход решения и ответ с разбором. Оценку ставишь ты. Черновик хранится до выхода из тренировки.</small>';
      const notes = $("textarea");
      notes.value = s.value;
      const solution = $("#solution");
      solution.insertAdjacentHTML(
        "beforeend",
        '<div class="actions"><button id="yes">Решено верно</button><button id="no">Нужно повторить</button></div>',
      );
      function assess(result) {
        s.result = result;
        $(".current").className =
          "current " + (result === null ? "" : result ? "yes" : "no");
        $("#feedback").textContent =
          result === null
            ? ""
            : result
              ? "Самопроверка · решено верно"
              : "Самопроверка · нужно повторить";
      }
      notes.oninput = () => {
        s.value = notes.value;
        assess(null);
      };
      $("#yes").onclick = () => assess(true);
      $("#no").onclick = () => assess(false);
      assess(s.result);
    } else {
      const input = $("form input"),
        status = $("[role=status]");
      input.value = s.value;
      function feedback() {
        status.textContent =
          s.result === null
            ? ""
            : s.result
              ? "Верно!"
              : "Пока неверно. Попробуй ещё раз.";
        status.style.color = s.result ? "#008159" : "#b44127";
      }
      feedback();
      input.oninput = () => {
        s.value = input.value;
        s.result = null;
        feedback();
        $(".current").className = "current";
      };
      $("form").onsubmit = (e) => {
        e.preventDefault();
        if (a.sequence && !/^[1-3]{1,3}$/.test(input.value.trim())) {
          status.style.color = "#b44127";
          status.textContent =
            "Укажи от одной до трёх цифр от 1 до 3 без пробелов.";
          return;
        }
        const raw = input.value.trim();
        if (a.format === "digits" && !/^[0-9]+$/.test(raw)) {
          status.style.color = "#b44127";
          status.textContent = formatHint(a);
          return;
        }
        if (
          (a.format === "choice" && !/^[1-4]$/.test(raw)) ||
          (a.format === "single" && !/^[1-3]$/.test(raw)) ||
          (a.format === "match" &&
            (!/^[1-3]{3}$/.test(raw) || new Set(raw).size !== 3))
        ) {
          status.style.color = "#b44127";
          status.textContent = formatHint(a);
          return;
        }
        const value = decimal(input.value);
        if (value === null) {
          status.style.color = "#b44127";
          status.textContent = !input.value.trim()
            ? "Введи ответ."
            : input.value.trim().length > 64
              ? "Слишком длинный ответ. Максимум 64 символа."
              : "Введи целое число или десятичную дробь.";
          return;
        }
        s.result =
          a.sequence || a.format
            ? input.value.trim() === a.a
            : value === decimal(a.a);
        $(".current").className = "current " + (s.result ? "yes" : "no");
        feedback();
      };
    }
    document
      .querySelectorAll(".steps button")
      .forEach((b, j) => (b.onclick = () => show(j)));
    $("#next").onclick = () => {
      if (i + 1 < list.length) return show(i + 1);
      const self = state.filter((_, j) => list[j].extended);
      const auto = state.filter((_, j) => !list[j].extended);
      const score = (arr, label) =>
        arr.length
          ? `${label} ${arr.filter((v) => v.result).length} из ${arr.length}. `
          : "";
      const missed = state.findIndex((v) => !v.result);
      popup(
        "Результат",
        `<p>${score(auto, "Верно решено")}${score(self, "По самопроверке верно")} Без проверки осталось ${state.filter((v) => v.result === null).length}.</p><div class="actions">${missed < 0 ? "" : '<button id="retry">Дорешать</button>'}<button class="primary" id="done">Завершить</button></div>`,
      );
      if (missed >= 0)
        $("#retry").onclick = () => {
          dialog.close();
          show(missed);
        };
      $("#done").onclick = leave;
    };
  }
  show(index);
}
$("#github").onclick = () =>
  window.open("https://github.com/" + repo, "_blank", "noopener");
window.onhashchange = home;
document.querySelectorAll("header a").forEach(
  (a) =>
    (a.onclick = () => {
      if (a.hash === (location.hash || "#home")) home();
    }),
);
home();
