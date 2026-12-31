import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import katex from "katex";
import variants from "./variants.js";
const ids = new Set();
const { catalog, create, parse } = variants;
assert.deepEqual(
  Object.keys(catalog),
  Array.from({ length: 20 }, (_, i) => i + 6)
    .filter((n) => n !== 9)
    .map(String),
);
const directory = readFileSync(new URL("./TYPES.md", import.meta.url), "utf8");
const links = [
  ...directory.matchAll(/#task\/(v1-[a-z0-9-]+)\) \| ([0-9A-F]{6}) \|/g),
];
assert.equal(
  links.length,
  Object.values(catalog).flatMap((t) => Object.keys(t)).length,
);
assert.equal(new Set(links.map((m) => m[1])).size, links.length);
for (const [, id, source] of links) {
  const task = parse(id);
  assert.equal(catalog[task.n][task.subtype].source, source);
}
for (const [num, types] of Object.entries(catalog)) {
  const n = Number(num);
  for (const [key, { label, source, size }] of Object.entries(types)) {
    assert.match(source, /^[0-9A-F]{6}$/);
    assert.ok(size >= 20);
    const qs = new Set();
    for (let i = 0; i < size; i++) {
      const t = create(n, key, i),
        { id, q, s, a, format } = t;
      assert.deepEqual(parse(id), t);
      assert.equal(t.skill, label);
      assert.equal(t.extended, n >= 20);
      assert.ok(!ids.has(id) && q && s && t.theory && a, id);
      ids.add(id);
      assert.ok(!qs.has(q), id);
      qs.add(q);
      assert.doesNotMatch(q + s + a, /NaN|undefined|Infinity|null|\[object/);
      for (const [, expr] of (q + s).matchAll(/\$([^$]+)\$/g))
        katex.renderToString(expr, { throwOnError: true });
      if (n < 20) {
        if (format) {
          const opts = [...q.matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1]);
          assert.equal(new Set(opts).size, format === "choice" ? 4 : 3, id);
          if (format === "match") assert.equal([...a].sort().join(""), "123");
          else assert.ok(opts[a - 1], id);
        } else assert.match(a, /^-?\d+(\.\d{1,6})?$/, id);
      }
      // Дополнительные проверки через исходные соотношения.
      const x = i + 2,
        b = (i % 4) + 2;
      if (n === 10) {
        assert.ok(+a >= 0 && +a <= 1);
        if (key === "dice") {
          const sums = q.match(/\d+/g).map(Number);
          let wins = 0;
          for (let one = 1; one <= 6; one++)
            for (let two = 1; two <= 6; two++)
              if (sums.includes(one + two)) wins++;
          assert.equal(+a, wins / 36);
        }
        if (key === "tree") assert.equal(+a, (350 + x * (b - 7)) / 500);
        if (q.includes("кругов") || q.includes("вне —")) {
          const dots = [
            ...q.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="3.5"/g),
          ];
          assert.equal(dots.length, 20);
          const hits = dots.filter(([, u, v]) => {
            const [l, r] = [92, 168].map((c) => Math.hypot(u - c, v - 73) < 63);
            return {
              outside: !l && !r,
              only: l && !r,
              union: l || r,
              intersection: l && r,
            }[key];
          });
          assert.equal(+a, hits.length / 20, id);
        }
      }
      if (n === 14 && ["sum", "brake"].includes(key)) {
        let total = 0;
        for (let j = 0; j < b + 2; j++)
          total += key === "sum" ? x + 2 * j : 20 + x - 2 * j;
        assert.equal(+a, total / 10);
      }
      if (n === 20 && key === "fourth")
        for (const v of a.split("; ")) {
          const r = Number(v.replace("−", "-"));
          assert.equal(r ** 4, (r - x * (x + 1)) ** 2);
        }
      if (n === 21 && key === "simultaneous")
        assert.ok(Math.abs(2 / +a - 1 / (6 * x) - 1 / (+a + 4 * x)) < 1e-10);
      if (n === 21 && key === "track")
        assert.equal(3 * (+a + b), 2 * (+a + x + b));
      if (n === 21 && key === "mixing")
        assert.ok(
          Math.abs(10 * a + 2 * (2 * (x + 12) - 10 * a) - 3 * (x + 10)) < 1e-8,
        );
      if (n === 22) assert.match(s, /<svg/);
      if (n === 23 && key === "altitude")
        assert.ok(Math.abs(+a * 5 * x - 12 * x * x) < 1e-8);
      if (n === 24) assert.equal(a, "Доказано");
      if (n === 25 && key === "center")
        assert.equal(a / 2, (+a / (7 * x) + 4 * x) * 3 * x);
      if (n === 25 && key === "tangent")
        assert.equal(
          (+a) ** 2 + (6 * x) ** 2,
          (6.5 * x) ** 2 + ((21 * x) / 8) ** 2,
        );
    }
    assert.equal(create(n, key, size), null);
  }
}
for (const id of [
  "v1-20-system-24",
  "v1-21-car-01",
  "v1-9-mix-0",
  "v1-25-constructor-0",
  "v1-22-odd-0x",
])
  assert.equal(parse(id), null);
console.log("Проверены новые варианты", ids.size);
