const $ = (s) => document.querySelector(s);
const main = $("main"),
  dialog = $("dialog");
const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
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
function randomList() {
  return topics.flatMap((t) => {
    const list = all.filter((a) => a.t === t);
    return t.grouped ? mix(groupsOf(list))[0] : [mix(list)[0]];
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
  const size = topics.reduce((sum, t) => sum + (t.grouped ? 5 : 1), 0);
  return `<section class="hero ${course.subject}"><h1>${heading(course)}</h1><p>${course.level ? course.level + " · " : ""}${count(all.length)} в банке · ${count(size)} в тренировке</p><div class="actions"><button class="primary" id="random">${icon("Shuffle")} Случайный вариант</button><button id="custom">${icon("SlidersHorizontal")} Собрать вариант</button></div></section>`;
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
  topics = course.topics;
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
    const task = all.find((a) => a.id === page.slice(5));
    if (task) return start([task], task.t.title);
    main.innerHTML =
      '<h2>Задание не найдено</h2><p>Проверь ссылку или выбери другую задачу.</p><a class="btn" href="#home">К тренировке</a>';
    return;
  }
  if (page === "saved") {
    const list = all.filter((a) => saved.includes(a.id));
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
    `<div class="section"><h2>${theory ? "Теория" : "Задания по темам"}</h2><label class="search">${icon("Search", 19)}<input type="search" placeholder="Поиск по темам и навыкам" aria-label="Поиск по темам и навыкам"></label></div><div class="grid"></div>`;
  if (!theory) {
    $("#random").onclick = () => start(randomList(), "Случайный вариант");
    $("#custom").onclick = custom;
  }
  function render() {
    const norm = (text) => text.toLowerCase().replaceAll("ё", "е").trim();
    const q = norm($("input").value.replace("№", ""));
    const groups = topics
      .map((t) => {
        const matches =
          norm(t.title).includes(q) ||
          (course.id === "math-oge" &&
            (String(t.n) === q || (t.grouped && /^[2-5]$/.test(q))));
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
            `<button class="card" data-n="${t.n}">${badge(t)}<span>${label}<small>${course.id === "math-oge" ? "№ " + (t.grouped ? "1–5" : t.n) + " <b>·</b> " : ""}${count(list.length)}</small></span>${icon("ChevronRight")}</button>`,
        )
        .join("") ||
      "<p>Ничего не найдено. Попробуй другое название или номер темы.</p>";
    main.querySelectorAll(".card").forEach(
      (b) =>
        (b.onclick = () => {
          const { t, list, label } = groups.find((g) => g.t.n == b.dataset.n);
          const go = () => {
            if (!t.grouped) return start(mix(list), label);
            const groups = groupsOf(list);
            if (groups.length === 1) return start(groups[0], label);
            dialog.close();
            popup(
              "Выбери сюжет",
              groups
                .map(
                  (g) =>
                    `<button class="story">${g[0].context.split(".")[0]} · ${count(g.length)} ${icon("ChevronRight")}</button>`,
                )
                .join(""),
            );
            dialog
              .querySelectorAll(".story")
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
    block = selected.some((t) => t.grouped)
      ? mix(groupsOf(all.filter((a) => a.t.grouped)))[0]
      : [];
    pools = selected
      .filter((t) => !t.grouped)
      .map((t) => mix(all.filter((a) => a.t === t)));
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
    main.innerHTML = `<section class="lesson"><div class="row lesson-context">${back}<small>${titleFor(course)}</small></div><h2 tabindex="-1">${title}</h2><div class="steps" ${list.length === 1 ? "hidden" : ""}>${state.map((v, j) => `<button class="${v.result === true ? "yes" : v.result === false ? "no" : ""} ${i === j ? "current" : ""}">${j + 1}</button>`).join("")}</div><article><div class="row"><strong>${numberFor(a)}${a.skill}</strong><button id="save" class="plain" aria-label="Добавить в избранное">${icon("Bookmark", 23)}</button></div>${a.context ? `<div class="context">${a.context}</div>` : ""}<div class="question">${a.q}${a.sequence ? "<small>Запиши номера по возрастанию без пробелов.</small>" : ""}</div><form><input aria-label="Ответ" placeholder="Твой ответ" aria-describedby="feedback" autocomplete="off"><button class="primary">Проверить</button></form><p id="feedback" role="status"></p><details><summary>${icon("BookOpen")}Теория ${icon("ChevronDown")}</summary><p>${a.t.theory}</p></details><details id="solution"><summary>${icon("ListChecks")}Решение ${icon("ChevronDown")}</summary><p>${a.s}</p><strong>Ответ: ${String(a.a).replace(".", ",")}</strong></details><div class="tools"><button class="plain" id="share" aria-live="polite">${icon("Link", 17)} Скопировать ссылку</button><a id="report" target="_blank" rel="noopener noreferrer" aria-label="Сообщить об ошибке на GitHub в новой вкладке">${icon("Flag", 16)} Сообщить об ошибке</a></div></article><div class="row"><span>Задание ${i + 1} из ${list.length}</span><button id="next">${i + 1 === list.length ? "Завершить" : "Дальше"} ${icon("ArrowRight")}</button></div></section>`;
    taskActions(a);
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
      s.result = a.sequence
        ? input.value.trim() === a.a
        : value === decimal(a.a);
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
