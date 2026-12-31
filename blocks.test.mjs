import assert from "node:assert/strict";
import blocks from "./blocks.js";

// Контрольный расчёт с независимым обходом параметров.
function check(key, index) {
  const rows = blocks.make(key, index);
  const a = rows.map((r) => r.a);
  const cells = [...rows[0].context.matchAll(/<td>(.*?)<\/td>/g)].map(
    (m) => m[1],
  );
  const scale = (x, d) => Math.floor(x / d);
  const params = (n, m) => [
    index % n,
    scale(index, n) % m,
    scale(index, n * m),
  ];
  const plan = (order) =>
    order
      .map(
        (n) =>
          Array.from(rows[0].context.matchAll(/<text [^>]+>([1-4])<\/text>/g))[
            n
          ][1],
      )
      .join("");
  switch (key) {
    case "tyres": {
      const [d, w, h] = rows[0].context
        .match(/(\d+)\/(\d+) R(\d+)/)
        .slice(1)
        .map(Number)
        .reverse();
      const old = 254 * d + (h * w) / 5,
        next = 254 * d + (h * (w - 5)) / 5;
      assert.deepEqual(
        a,
        [
          h + 10,
          ((h + 10) * (w - 5)) / 100,
          old / 10,
          (old - next) / 10,
          Math.round(1000 * (1 - next / old)) / 10,
        ].map(String),
      );
      break;
    }
    case "flat": {
      const [i, j, k] = params(3, 3);
      const square = (5 + i) * (6 + j) * 0.25;
      const price = Math.min(
        ...[2, 3].map(
          (u) => [1200 + 100 * k, 1700][u - 2] * Math.ceil(square / u),
        ),
      );
      assert.deepEqual(
        a,
        [
          plan([1, 2, 0, 3]),
          3 + j / 2,
          square,
          100 - (5 + i) * 12.5,
          price,
        ].map(String),
      );
      break;
    }
    case "stoves": {
      const [i, j, k] = params(4, 5);
      const volume = ((22 + i) * (30 + j)) / 50;
      const selected = [0, 5, 10].filter((off) => {
        const [min, max] = cells[off + 2].split("–").map(Number);
        return min <= volume && volume <= max;
      });
      assert.equal(selected.length, 2);
      const prices = selected.map(
        (off) =>
          Number(cells[off + 4]) + (cells[off + 1] === "Электро" ? 3000 : 0),
      );
      const ids = [88, 43, 64]
        .map((m) => cells[cells.indexOf(String(m)) - 3])
        .join("");
      assert.deepEqual(
        a,
        [
          ids,
          volume,
          (4 * (52 + i + j) * 10 - 126) / 100,
          Math.abs(prices[0] - prices[1]),
          Math.hypot(12 + 3 * k, 16 + 4 * k),
        ].map(String),
      );
      break;
    }
    case "paper": {
      const [, j, k] = params(4, 3);
      const sizes = [0, 3, 6, 9]
        .map((off) => [cells[off], +cells[off + 1], +cells[off + 2]])
        .sort((a, b) => b[1] - a[1]);
      const [, x, y] = sizes[2];
      assert.deepEqual(
        a,
        [
          sizes.map((r) => r[0]).join(""),
          (2 + k) * 2 ** 3,
          [2494.8, 1247.4, 623.7][j],
          +(y / x).toFixed(2),
          Math.round((x * y * (8 + k)) / 200),
        ].map(String),
      );
      break;
    }
    case "land": {
      const [i, j, k] = params(3, 3);
      const hours = Math.ceil((30000 + 3000 * i) / (6 + j));
      assert.deepEqual(
        a,
        [
          plan([1, 3, 2, 0]),
          (8 + i * 2) * (6 + j * 2),
          14,
          Math.hypot(6, 8),
          hours,
        ].map(String),
      );
      break;
    }
    case "shopping":
    case "fuel": {
      const [i, j, k] = params(3, 3);
      assert.deepEqual(
        a.slice(0, 4),
        blocks
          .make("routes", index)
          .slice(0, 4)
          .map((t) => t.a),
      );
      if (key === "shopping") {
        const bills = [1, 2, 3, 4].map(
          (c) => 2 * cells[c] + 3 * cells[5 + c] + 4 * cells[10 + c],
        );
        assert.equal(+a[4], Math.min(...bills));
      } else assert.equal(+a[4], (7 * (10 + j * 2 + k)) / 10);
      break;
    }
    case "routes": {
      const [i, j, k] = params(3, 3),
        u = i + 1;
      const labels = [2, 4, 1, 3],
        code = [3, 1, 2].map((n) => labels[(n + i + j + k) % 4]).join("");
      const road = [105, 84, 70][j] * u,
        trail = [100, 90, 75][k] * u;
      assert.deepEqual(
        a,
        [
          code,
          21 * u,
          Math.hypot(9 * u, 12 * u),
          road,
          Math.min(road, trail),
        ].map(String),
      );
      break;
    }
    case "mobile": {
      const [, , k] = params(12, 12);
      const [min, gb] = [
        ...rows[0].context.matchAll(
          /по месяцам с января по декабрь: ([0-9, ]+)/g,
        ),
      ].map((m) => m[1].split(", ").map(Number));
      const fee = 350 + 50 * k;
      const bills = min.map(
        (v, n) =>
          fee +
          Math.max(0, 50 * v - 250) * 2 +
          Math.max(0, gb[n] - 5) * (40 + 10 * k),
      );
      assert.deepEqual(
        a,
        [
          [3, 1, 2, 9].map((v) => gb.indexOf(v) + 1).join(""),
          min.filter((v) => 50 * v > 250).length,
          bills[gb.indexOf(9)],
          (gb[0] + gb[1] + gb[2] + gb[3]) / 4,
          Math.min(
            bills.reduce((a, b) => a + b),
            12 * (fee + 180),
          ),
        ].map(String),
      );
      break;
    }
    default:
      throw Error(key);
  }
}
const seen = new Set();
for (const key of blocks.keys) {
  for (let i = 0; i < blocks.size(key); i++) {
    const rows = blocks.make(key, i);
    assert.equal(rows.length, 5);
    const signature = rows[0].context + rows.map((r) => r.q).join("");
    assert.ok(!seen.has(signature), rows[0].id);
    seen.add(signature);
    rows.forEach((r, j) => {
      assert.equal(r.context, rows[0].context);
      assert.equal(r.position, j + 1);
      assert.match(r.a, /^\d+(?:\.\d+)?$/);
      assert.ok(!/NaN|undefined|Infinity/.test(r.context + r.s + r.q));
      assert.deepEqual(blocks.parse(r.id), r);
    });
    check(key, i);
  }
  assert.equal(blocks.make(key, blocks.size(key)), null);
}
console.log("Проверены блоки 1–5:", seen.size);
