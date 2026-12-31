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
  if (page.startsWith("task/")) {
    const task = all.find((a) => a.id === page.slice(5));
    if (task) return start([task], task.t.title);
    main.innerHTML =
      '<h2>Задание не найдено</h2><p>Проверь ссылку или выбери другую задачу.</p><a class="btn" href="#home">К тренировке</a>';
    return;
  }
  if (page === "saved") {
    const list = all.filter((a) => saved.includes(a.id));
    main.innerHTML =
      "<h2>Избранное</h2>" +
      (list.length
        ? '<div class="grid">' +
          list
            .map(
              (a, i) =>
                `<button class="card" data-i="${i}">${badge(a.t)}<span>${a.t.title}<small>№ ${a.t.n} · ${a.skill}</small></span>${icon("ChevronRight")}</button>`,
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
    `<div class="section"><h2>${theory ? "Теория" : "Задания по темам"}</h2><label class="search">${icon("Search", 19)}<input type="search" placeholder="Поиск по темам и навыкам" aria-label="Поиск по темам и навыкам"></label></div><div class="grid"></div>`;
  if (!theory) {
    $("#random").onclick = () =>
      start(
        topics.map((t) => mix(all.filter((a) => a.t === t))[0]),
        "Случайный вариант",
      );
    $("#custom").onclick = custom;
  }
  function render() {
    const norm = (text) => text.toLowerCase().replaceAll("ё", "е").trim();
    const q = norm($("input").value.replace("№", ""));
    const groups = topics
      .map((t) => {
        const matches = norm(t.title).includes(q) || String(t.n) === q;
        const list = all.filter(
          (a) =>
            a.t === t && (matches || norm(a.skill).includes(q) || a.id === q),
        );
        const names = [...new Set(list.map((a) => a.skill))];
        return {
          t,
          list,
          label: !matches && names.length === 1 ? names[0] : t.title,
        };
      })
      .filter((g) => g.list.length);
    $(".grid").innerHTML =
      groups
        .map(
          ({ t, list, label }) =>
            `<button class="card" data-n="${t.n}">${badge(t)}<span>${label}<small>№ ${t.n} <b>·</b> ${count(list.length)}</small></span>${icon("ChevronRight")}</button>`,
        )
        .join("") ||
      "<p>Ничего не найдено. Попробуй другое название или номер темы.</p>";
    main.querySelectorAll(".card").forEach(
      (b) =>
        (b.onclick = () => {
          const { t, list, label } = groups.find((g) => g.t.n == b.dataset.n);
          const go = () => start(mix(list), label);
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
    "Ошибка в задании " + task.id + " · № " + task.t.n,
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
    if (direct) location.hash = "home";
    else home();
  };
  const back = `<button class="plain back">${icon("ArrowLeft")} ${direct ? "К тренировке" : "Назад"}</button>`;
  function show(i) {
    window.scrollTo(0, 0);
    const a = list[i],
      s = state[i];
    main.innerHTML = `<section class="lesson">${back}<h2 tabindex="-1">${title}</h2><div class="steps" ${list.length === 1 ? "hidden" : ""}>${state.map((v, j) => `<button class="${v.result === true ? "yes" : v.result === false ? "no" : ""} ${i === j ? "current" : ""}">${j + 1}</button>`).join("")}</div><article><div class="row"><strong>№ ${a.t.n} · ${a.skill}</strong><button id="save" class="plain" aria-label="Добавить в избранное">${icon("Bookmark", 23)}</button></div><div class="question">${a.q}</div><form><input aria-label="Ответ" placeholder="Твой ответ" aria-describedby="feedback" autocomplete="off"><button class="primary">Проверить</button></form><p id="feedback" role="status"></p><details><summary>${icon("BookOpen")}Теория ${icon("ChevronDown")}</summary><p>${a.t.theory}</p></details><details id="solution"><summary>${icon("ListChecks")}Решение ${icon("ChevronDown")}</summary><p>${a.s}</p><strong>Ответ: ${String(a.a).replace(".", ",")}</strong></details><div class="tools"><button class="plain" id="share" aria-live="polite">${icon("Link", 17)} Скопировать ссылку</button><a id="report" target="_blank" rel="noopener noreferrer" aria-label="Сообщить об ошибке на GitHub в новой вкладке">${icon("Flag", 16)} Сообщить об ошибке</a></div></article><div class="row"><span>Задание ${i + 1} из ${list.length}</span><button id="next">${i + 1 === list.length ? "Завершить" : "Дальше"} ${icon("ArrowRight")}</button></div></section>`;
    taskActions(a);
    $(".back").onclick = leave;
    $(".lesson h2").focus({ preventScroll: true });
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
      s.result = value === decimal(a.a);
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
