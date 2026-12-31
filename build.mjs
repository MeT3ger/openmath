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
    const ids = new Set();
    const tasks = rows.map((row) => {
      const match = row
        .trim()
        .match(/^([\w-]+)\n([\s\S]+?)\nОтвет: (-?\d+(?:\.\d+)?)\n([\s\S]+)$/);
      if (!match || ids.has(match[1])) throw Error(f + " " + row);
      const [, id, q, a, s] = match;
      ids.add(id);
      return { id: n + "-" + id, q: math(q), a: Number(a), s: math(s) };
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
for (const p of ["app.js", "style.css", "hero.svg", "index.html"])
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
    JSON.stringify(process.env.GITHUB_REPOSITORY || ""),
);
console.log(
  topics.length,
  "тем,",
  topics.flatMap((t) => t.tasks).length,
  "задач",
);
