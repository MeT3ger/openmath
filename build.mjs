import {
  readFileSync as read,
  writeFileSync as write,
  cpSync as copy,
  mkdirSync,
  readdirSync,
} from "node:fs";
import katex from "katex";
import lucide from "lucide";
const file = (p) => read(p, "utf8");
const html = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function math(s) {
  const parts = s.trim().split("$");
  if (!(parts.length % 2)) throw Error("Незакрытая формула " + s);
  return parts
    .map((p, i) =>
      i % 2 ? katex.renderToString(p, { maxExpand: 500, maxSize: 6 }) : html(p),
    )
    .join("");
}
const ids = new Set();
function diagram(text) {
  if (!text.startsWith("[grid ")) return math(text);
  const match = text.match(
    /^\[grid ([0-8],[0-6](?: [0-8],[0-6]){1,7})\] (.+)$/,
  );
  if (!match) throw Error("Проверь координаты сетки: " + text);
  const points = match[1].split(" ");
  const coords = points.map((pair) => pair.split(",").map(Number));
  const lines =
    Array.from({ length: 9 }, (_, x) => "M" + x + " 0v6").join("") +
    Array.from({ length: 7 }, (_, y) => "M0 " + y + "h8").join("");
  const tag = points.length === 2 ? "polyline" : "polygon";
  return (
    math(match[2]) +
    '<svg class="graph" role="img" aria-label="Координаты точек от левого нижнего угла ' +
    points.map((x) => "(" + x.replace(",", " и ") + ")").join(", ") +
    '" viewBox="-.2 -.2 8.4 6.4"><g transform="translate(0 6) scale(1 -1)"><path stroke="#abc6c2" stroke-width=".025" d="' +
    lines +
    '"/><' +
    tag +
    ' points="' +
    match[1] +
    '" stroke="#007953" fill="#00ad791a" stroke-width=".085"/>' +
    coords
      .map(
        ([x, y]) =>
          '<circle cx="' + x + '" cy="' + y + '" r=".105" fill="#00543e"/>',
      )
      .join("") +
    "</g></svg>"
  );
}
function practical(text) {
  const lines = text.trim().split("\n");
  const first = lines.findIndex((l) => l.startsWith("|"));
  if (first < 0) return math(text);
  const rows = lines
    .slice(first)
    .filter((l) => l.startsWith("|"))
    .map((l) => l.slice(1, -1).split("|"));
  if (rows.length < 2 || rows.some((row) => row.length !== rows[0].length))
    throw Error("Проверь таблицу " + text);
  return (
    math(lines.slice(0, first).join(" ")) +
    "<table>" +
    rows
      .map((row, i) => {
        const tag = i ? "td" : "th";
        return (
          "<tr>" +
          row
            .map((cell) => "<" + tag + ">" + math(cell) + "</" + tag + ">")
            .join("") +
          "</tr>"
        );
      })
      .join("") +
    "</table>" +
    math(lines.slice(first + rows.length).join(" "))
  );
}
const catalog = JSON.parse(file("courses.json"));
function readTopics(course) {
  const { folder } = course;
  return readdirSync(folder)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => {
      const n = parseInt(f);
      const [base, ...blocks] = file(folder + "/" + f)
        .replaceAll("\r", "")
        .trim()
        .split(/^### /m);
      const [head, ...plain] = base.split(/^## /m);
      const grouped = course.id === "math-oge" && n === 1;
      if (grouped !== Boolean(blocks.length) || (grouped && plain.length))
        throw Error("Проверь блоки " + f);
      const rows = grouped
        ? blocks.flatMap((block, group) => {
            const [context, ...items] = block.split(/^## /m);
            if (!context.trim() || items.length !== 5)
              throw Error("В блоке должно быть пять задач");
            return items.map((row, i) => ({
              row,
              group,
              context: practical(context),
              position: i + 1,
            }));
          })
        : plain.map((row) => ({ row }));
      const [title, ...intro] = head.split("\n");
      if (
        !/^\d\d\.md$/.test(f) ||
        !title.startsWith("# ") ||
        !intro.join("").trim() ||
        !rows.length
      )
        throw Error(f);

      const tasks = rows.map(({ row, ...meta }) => {
        const match = row
          .trim()
          .match(
            /^([\w-]+)(?: \| ([^|\n]+))?\n([\s\S]+?)\nОтвет: (-?\d+(?:\.\d+)?)\n([\s\S]+)$/,
          );
        if (!match)
          throw Error(f + " — неверный формат блока " + row.split("\n")[0]);
        const [, key, label, q, a, s] = match;
        // Старые заголовки без навыка имели короткий ID внутри темы.
        const id = label ? key : n + "-" + key;
        const skill = label?.trim() ?? title.slice(2);
        if (/^[gbev]1-/.test(id) || ids.has(id)) throw Error("Повтор ID " + id);
        if (!skill || !q.trim() || !s.trim() || a.length > 64)
          throw Error(f + " — проверь навык, условие, ответ и решение " + id);
        ids.add(id);
        const sequence = course.id === "math-oge" && n === 19;
        if (sequence && !/^(?:1?2?3?)$/.test(a)) throw Error(id);
        return {
          id,
          ...meta,
          sequence,
          skill: html(skill),
          q: diagram(q.trim()),
          a,
          s: math(s),
        };
      });
      return {
        n,
        grouped,
        icon: course.icons[n] || "Calculator",
        title: html(title.slice(2)),
        theory: math(intro.join(" ")),
        tasks,
      };
    });
}
const courses = catalog.map((c) => ({
  id: c.id,
  subject: c.subject,
  exam: c.exam,
  level: c.level,
  topics: readTopics(c),
}));
if (new Set(courses.map((c) => c.id)).size !== courses.length)
  throw Error("Повтор ID курса");
for (const c of courses) {
  if (
    !/^[a-z-]+$/.test(c.id) ||
    !["info", "math"].includes(c.subject) ||
    !["ОГЭ", "ЕГЭ"].includes(c.exam) ||
    ![undefined, "База", "Профиль"].includes(c.level) ||
    !c.topics.length
  )
    throw Error("Проверь курс " + c.id);
}
const icons = {};
for (const key of [
  ...new Set(catalog.flatMap((c) => Object.values(c.icons))),
  "Monitor",
  "Sigma",
  "Link",
  "Flag",
  "Shuffle",
  "SlidersHorizontal",
  "Search",
  "ChevronRight",
  "Bookmark",
  "ArrowLeft",
  "ArrowRight",
  "BookOpen",
  "X",
  "Check",
  "RotateCcw",
  "ExternalLink",
  "Plus",
  "Minus",
  "ChevronDown",
  "Dices",
  "Triangle",
  "CircleDot",
  "ChartSpline",
  "Radical",
  "SquareFunction",
  "Calculator",
  "ListChecks",
]) {
  icons[key] = lucide[key]
    .map(
      ([tag, attrs]) =>
        "<" +
        tag +
        " " +
        Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("");
}
mkdirSync("dist", { recursive: true });
for (const p of ["fonts", "katex.min.css", "katex.min.js"])
  copy("node_modules/katex/dist/" + p, "dist/" + p, { recursive: true });
for (const lang of ["latin", "cyrillic"])
  copy(
    "node_modules/@fontsource-variable/manrope/files/manrope-" +
      lang +
      "-wght-normal.woff2",
    "dist/" + lang + ".woff2",
  );
for (const p of [
  "answers.js",
  "generators.js",
  "variants.js",
  "equations.js",
  "blocks.js",
  "app.js",
  "style.css",
  "hero.svg",
  "computer.svg",
  "index.html",
])
  copy(p, "dist/" + p);
copy("LICENSE", "dist/MIT.txt");
copy("LICENSE-CONTENT.txt", "dist/LICENSE-CONTENT.txt");
for (const pkg of ["katex", "lucide", "@fontsource-variable/manrope"])
  copy(
    "node_modules/" + pkg + "/LICENSE",
    "dist/" + pkg.split("/").pop() + ".txt",
  );
write(
  "dist/data.js",
  "const courses=" +
    JSON.stringify(courses) +
    ", icons=" +
    JSON.stringify(icons) +
    ", repo=" +
    JSON.stringify(process.env.GITHUB_REPOSITORY || "MeT3ger/openmath") +
    ", bankVersion=" +
    JSON.stringify(process.env.GITHUB_SHA || "локальная сборка"),
);
console.log(courses.flatMap((c) => c.topics).length, "тем,", ids.size, "задач");
