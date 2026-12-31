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
const topics = readdirSync("tasks")
  .filter((f) => f.endsWith(".md"))
  .sort()
  .map((f) => {
    const n = parseInt(f);
    const [head, ...rows] = file("tasks/" + f)
      .replaceAll("\r", "")
      .trim()
      .split(/^## /m);
    const [title, ...intro] = head.split("\n");
    if (
      !/^\d\d\.md$/.test(f) ||
      !title.startsWith("# ") ||
      !intro.join("").trim() ||
      !rows.length
    )
      throw Error(f);

    const tasks = rows.map((row) => {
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
      if (ids.has(id)) throw Error("Повтор ID " + id);
      if (!skill || !q.trim() || !s.trim() || a.length > 64)
        throw Error(f + " — проверь навык, условие, ответ и решение " + id);
      ids.add(id);
      return { id, skill: html(skill), q: math(q), a, s: math(s) };
    });
    return {
      n,
      title: html(title.slice(2)),
      theory: math(intro.join(" ")),
      tasks,
    };
  });
const icons = {};
for (const key of [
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
for (const p of ["fonts", "katex.min.css"])
  copy("node_modules/katex/dist/" + p, "dist/" + p, { recursive: true });
for (const lang of ["latin", "cyrillic"])
  copy(
    "node_modules/@fontsource-variable/manrope/files/manrope-" +
      lang +
      "-wght-normal.woff2",
    "dist/" + lang + ".woff2",
  );
for (const p of ["answers.js", "app.js", "style.css", "hero.svg", "index.html"])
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
  "const topics=" +
    JSON.stringify(topics) +
    ", icons=" +
    JSON.stringify(icons) +
    ", repo=" +
    JSON.stringify(process.env.GITHUB_REPOSITORY || "MeT3ger/openmath") +
    ", bankVersion=" +
    JSON.stringify(process.env.GITHUB_SHA || "локальная сборка"),
);
console.log(
  topics.length,
  "тем,",
  topics.flatMap((t) => t.tasks).length,
  "задач",
);
