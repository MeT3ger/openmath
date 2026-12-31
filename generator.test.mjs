import assert from "node:assert/strict";
import gen from "./generators.js";
import { readFileSync } from "node:fs";

// Проверяем опубликованные формулировки, а не только исходные параметры.
const numbers = (s) =>
  Array.from(
    s
      .replaceAll("−", "-")
      .replaceAll(",", ".")
      .matchAll(/-?\d+(?:\.\d+)?/g),
    (m) => Number(m[0]),
  );
function solve(t) {
  const text = t.q.split("<ol")[0];
  const [x, y, z] = numbers(text);
  const variants = Array.from(t.q.matchAll(/<li>(.*?)<\/li>/g), (m) => m[1]);
  function select(test) {
    const hits = variants
      .map((v, i) => (test(v) ? i + 1 : null))
      .filter(Boolean);
    assert.equal(hits.length, 1, t.id);
    return hits[0];
  }
  switch (t.n) {
    case 6:
      return Number((x * y).toFixed(2));
    case 7:
      return select((v) => {
        const [a, b] = numbers(v);
        return a < Math.sqrt(x) && Math.sqrt(x) < b;
      });
    case 8:
      return Math.sqrt(x * y);
    case 9:
      return (z - (text.includes("x −") ? -y : y)) / x;
    case 10:
      return Number((1 - y / x).toFixed(4));
    case 11: {
      const equations = variants.map((f) => {
        const [, sign, scale, op, v] = f.match(/^y = (−?)(\d*)x ([+−]) (\d+)$/);
        return [
          (sign ? -1 : 1) * Number(scale || 1),
          (op === "+" ? 1 : -1) * Number(v),
        ];
      });
      const lines = Array.from(
        t.q.matchAll(
          /d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)" stroke="#00865e"/g,
        ),
      );
      assert.equal(lines.length, 3);
      const answer = lines.map((m) => {
        const [x1, y1, x2, y2] = m.slice(1).map(Number);
        const k = (y1 - y2) / (x2 - x1),
          b = (70 - y1 - k * (x1 - 70)) / 15;
        return (
          equations.findIndex(
            ([a, c]) => Math.abs(k - a) < 1e-8 && Math.abs(b - c) < 1e-8,
          ) + 1
        );
      });
      assert.equal(answer.slice().sort().join(""), "123");
      return answer.join("");
    }
    case 12:
      return (y * x) / z;
    case 13: {
      const [, u, , v] = numbers(text);
      const samples = Array.from({ length: 81 }, (_, i) => i / 2 - 20);
      return select((option) => {
        const [a, b] = numbers(option);
        return samples.every(
          (r) =>
            (-2 * r < u && 3 * r <= v) ===
            ((option.startsWith("[") ? r >= a : r > a) &&
              (option.endsWith("]") ? r <= b : r < b)),
        );
      });
    }
    case 14:
      return Array.from({ length: z }, (_, i) => x + i * y).at(-1);
    case 15:
      return 180 - x - (180 - y);
    case 16:
      return 4 * x * x;
    case 17:
      return x + (y - x) / 2;
    case 18: {
      const [a, b, c, d, e, f] = t.q
        .match(/points="([^"]+)"/)[1]
        .split(/[ ,]/)
        .map(Number);
      return Math.abs(a * d + c * f + e * b - b * c - d * e - f * a) / 2;
    }
    case 19:
      return select((v) => {
        const [a, b] = numbers(v);
        return v.startsWith("Вертикальный")
          ? a === b
          : a + b === (v.startsWith("Если") ? 90 : 180);
      });
    default:
      throw Error(t.id);
  }
}
const seen = new Set();
for (const n of gen.numbers) {
  for (let i = 0; i < gen.size(n); i++) {
    const t = gen.create(n, i);
    assert.ok(!seen.has(t.q), t.id);
    seen.add(t.q);
    assert.deepEqual(gen.parse(t.id), t);
    assert.equal(t.a, String(solve(t)), t.id);
    assert.ok(t.s && !/NaN|undefined|Infinity/.test(t.q + t.s));
  }
  assert.equal(gen.create(n, gen.size(n)), null);
}
console.log("Проверены все условия генераторов:", seen.size);
for (const bad of ["g1-5-0", "g1-9--1", "g1-9-00", "g1-9-1000000", "g1-11-2x"])
  assert.equal(gen.parse(bad), null);

// Контрольные расчёты по исходным данным 65 упражнений на дату аудита.
const answers = {
  "01": [
    26 + 2,
    Math.ceil(28 / 15),
    4200 * 2,
    250 * 26,
    (250 - 200) * 26,
    6 * 4,
    2 * (6 + 4),
    Math.ceil(24 / 2.5),
    10 * 2.5 - 24,
    10 * 1500 + 600,
    250,
    100 + 40 * 4,
    250 + 40 * 2,
    150 / 2,
    90 * 2 - 150,
  ],
  "06": [23 / 20, 7 / 8 / (7 / 4), 4 / 10, (-12 * 5) / 10],
  "07": [(-7 + 3) / 2, 2 + 3.5, 4 - 9, Math.ceil(-4.2)],
  "08": [
    Math.sqrt(144) - Math.sqrt(25),
    (2 ** 7 * 2 ** 3) / 2 ** 6,
    Math.abs(-9),
    Math.sqrt(36),
  ],
  "09": [
    25 / 5,
    (5 - Math.sqrt(25 - 24)) / 2,
    (-1 - 6) / (3 - 2),
    Math.sqrt(100 / 4),
  ],
  10: [3 / 10, 3 / 6, ((1 / 2) * 1) / 2, 65 / 100],
  11: [6 / 3, (-3) ** 2 - 1, (7 - 1) / 2, (7 - 1) / (2 + 1)],
  12: [210 / 3, (15 * 9) / 5 + 32, 120 / 2],
  13: [Math.ceil(15 / 3) - 1, Math.ceil(6 / -2), Math.floor(6 / 2) - -2],
  14: [12 + 8 * 2, 5 * 2 ** 5, ((8 + 14) * 4) / 2],
  15: [180 - 35 - 65, Math.hypot(6, 8), Math.sqrt(169 - 25), (7 * 5) / 2],
  16: [124 / 2, 7.5 * 2, Math.sqrt(49), 18 / 2],
  17: [(8 * 15) / 2, 84 / 12, (16 * 4) / 2],
  18: [(6 * 4) / 2, Math.hypot(4, 3), ((6 + 3) * 4) / 2],
  19: ["13", "23", "12"],
};
for (const [file, expected] of Object.entries(answers)) {
  const rows = [
    ...readFileSync("tasks/" + file + ".md", "utf8").matchAll(
      /^Ответ: (.+)$/gm,
    ),
  ];
  assert.deepEqual(
    rows.slice(0, expected.length).map((x) => x[1]),
    expected.map(String),
    file,
  );
}
