const $ = (s) => document.querySelector(s);
const main = $("main"),
  dialog = $("dialog");
const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const all = topics.flatMap((t) => t.tasks.map((task) => ({ ...task, t })));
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
  `<span class="badge b${t.n}">${symbols[t.n] || icon("Calculator")}</span>`;
const hero = `<section class="hero"><h1>ОГЭ по математике</h1><p>Решай задания по темам или собери свой вариант.</p><div class="actions"><button class="primary" id="random">${icon("Shuffle")} Случайный вариант</button><button id="custom">${icon("SlidersHorizontal")} Собрать вариант</button></div></section>`;
function home() {
  dialog.close();
  const page = location.hash.slice(1) || "home";
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + page));
  if (page === "saved") {
    const list = all.filter((a) => saved.includes(a.id));
    main.innerHTML =
      "<h2>Избранное</h2>" +
      (list.length
        ? '<div class="grid">' +
          list
            .map(
              (a, i) =>
                `<button class="card" data-i="${i}">${badge(a.t)}<span>${a.t.title}<small>№ ${a.t.n} · Задание ${a.t.tasks.findIndex((q) => q.id === a.id) + 1}</small></span>${icon("ChevronRight")}</button>`,
            )
            .join("") +
          "</div>"
        : '<p>Нажми на закладку в задании, чтобы сохранить его здесь.</p><a class="btn" href="#home">К тренировке</a>');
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
    (theory ? "" : hero) +
    `<div class="section"><h2>${theory ? "Теория" : "Задания по темам"}</h2><label class="search">${icon("Search", 19)}<input type="search" placeholder="Поиск по темам" aria-label="Поиск по темам"></label></div><div class="grid"></div>`;
  if (!theory) {
    $("#random").onclick = () =>
      start(
        topics.map((t) => mix(all.filter((a) => a.t === t))[0]),
        "Случайный вариант",
      );
    $("#custom").onclick = custom;
  }
  function render() {
    const q = $("input").value.toLowerCase().trim().replace("№", "").trim();
    $(".grid").innerHTML =
      topics
        .filter((t) => (t.title + " " + t.n).toLowerCase().includes(q))
        .map(
          (t) =>
            `<button class="card" data-n="${t.n}">${badge(t)}<span>${t.title}<small>№ ${t.n} <b>·</b> ${count(t.tasks.length)}</small></span>${icon("ChevronRight", 21)}</button>`,
        )
        .join("") || "<p>Темы не найдены. Попробуй другое название.</p>";
    main.querySelectorAll(".card").forEach(
      (b) =>
        (b.onclick = () => {
          const t = topics.find((t) => t.n == b.dataset.n);
          const go = () => start(mix(all.filter((a) => a.t === t)), t.title);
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
}
function popup(title, body) {
  dialog.innerHTML = `<div class="row"><h2>${title}</h2><button class="plain" aria-label="Закрыть" id="close">${icon("X")}</button></div>${body}`;
  $("#close").onclick = () => dialog.close();
  dialog.showModal();
}
function custom() {
  popup(
    "Собрать вариант",
    `<p>Выбери темы</p>${topics.map((t) => `<label class="choice"><input type="checkbox" value="${t.n}">${t.title}</label>`).join("")}<div class="row quantity">Количество заданий<input type="number" aria-label="Количество заданий" min="1" value="4" required></div><button class="primary" id="go">Начать тренировку</button>`,
  );
  const num = $(".quantity input"),
    go = $("#go");
  let pools = [];
  function update() {
    pools = Array.from(dialog.querySelectorAll(":checked"), (el) =>
      mix(all.filter((a) => a.t.n == el.value)),
    );
    const max = pools.flat().length;
    num.max = max;
    num.min = Math.max(1, pools.length);
    if (max) num.value = Math.max(pools.length, Math.min(max, +num.value));
    go.disabled = !max;
  }
  dialog
    .querySelectorAll("[type=checkbox]")
    .forEach((el) => (el.onchange = update));
  update();
  go.onclick = () => {
    if (!num.reportValidity()) return;
    const list = [];
    while (list.length < +num.value)
      for (const p of mix(pools))
        if (p.length && list.length < +num.value) list.push(p.pop());
    start(list, "Свой вариант");
  };
}
function start(list, title, index = 0) {
  dialog.close();
  const state = list.map(() => ({ value: "", result: null }));
  const back = `<button class="plain back">${icon("ArrowLeft")} Назад</button>`;
  function show(i) {
    window.scrollTo(0, 0);
    const a = list[i],
      s = state[i];
    main.innerHTML = `<section class="lesson">${back}<h2>${title}</h2><div class="steps">${state.map((v, j) => `<button class="${v.result === true ? "yes" : v.result === false ? "no" : ""} ${i === j ? "current" : ""}">${j + 1}</button>`).join("")}</div><article><div class="row"><strong>№ ${a.t.n} · ${a.t.title}</strong><button id="save" class="plain" aria-label="Добавить в избранное">${icon("Bookmark", 23)}</button></div><div class="question">${a.q}</div><form><input aria-label="Ответ" placeholder="Твой ответ" required autocomplete="off"><button class="primary">Проверить</button></form><p role="status"></p><details><summary>${icon("BookOpen")}Теория ${icon("ChevronDown")}</summary><p>${a.t.theory}</p></details><details id="solution"><summary>${icon("ListChecks")}Решение ${icon("ChevronDown")}</summary><p>${a.s}</p><strong>Ответ: ${String(a.a).replace(".", ",")}</strong></details></article><div class="row"><span>Задание ${i + 1} из ${list.length}</span><button id="next">${i + 1 === list.length ? "Завершить" : "Дальше"} ${icon("ArrowRight")}</button></div></section>`;
    $(".back").onclick = home;
    const save = $("#save");
    function mark() {
      save.setAttribute("aria-pressed", saved.includes(a.id));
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
      const value = input.value.trim().replace(",", ".").replace("−", "-");
      if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value)) {
        status.textContent = "Введи целое число или десятичную дробь.";
        return;
      }
      s.result = Number(value) === a.a;
      $(".current").className = "current " + (s.result ? "yes" : "no");
      feedback();
    };
    document
      .querySelectorAll(".steps button")
      .forEach((b, j) => (b.onclick = () => show(j)));
    $("#next").onclick = () => {
      if (i + 1 < list.length) return show(i + 1);
      const correct = state.filter((v) => v.result).length;
      const missed = state.findIndex((v) => !v.result);
      popup(
        "Результат",
        `<p>Верно решено ${correct} из ${list.length}. Без проверки осталось ${state.filter((v) => v.result === null).length}.</p><div class="actions">${missed < 0 ? "" : '<button id="retry">Дорешать</button>'}<button class="primary" id="done">Завершить</button></div>`,
      );
      if (missed >= 0)
        $("#retry").onclick = () => {
          dialog.close();
          show(missed);
        };
      $("#done").onclick = home;
    };
  }
  show(index);
}
$("#github").onclick = () => {
  if (repo)
    return window.open("https://github.com/" + repo, "_blank", "noopener");
  popup(
    "OpenMath на GitHub",
    "<p>Это локальный прототип. После публикации здесь откроется репозиторий проекта.</p><p>Чтобы добавить задачу, открой файл темы в папке tasks, впиши условие, ответ и решение в формате Markdown с LaTeX и предложи изменения через Pull Request.</p>",
  );
};
window.onhashchange = home;
document.querySelectorAll("header a").forEach(
  (a) =>
    (a.onclick = () => {
      if (a.hash === (location.hash || "#home")) home();
    }),
);
home();
