import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import equations from "./equations.js";
import katex from "katex";

// Проверяем именно видимое уравнение. Разбираем сумму одночленов и скобок,
// находим коэффициенты разности частей по значениям в точках 0, 1 и −1.
function evaluate(side, x) {
  const expanded = side
    .replace(/(\d+)\(x([+-]\d+)\)/g, (_, m, d) => m * (x + Number(d)))
    .replaceAll("--", "+");
  const terms = expanded.match(/[+-]?(?:\d*x(?:\^2)?|\d+)/g);
  assert.equal(terms.join(""), expanded);
  return terms.reduce((sum, term) => {
    if (!term.includes("x")) return sum + Number(term);
    const [coef, power] = term.split("x");
    const a = coef === "-" ? -1 : coef === "+" || !coef ? 1 : Number(coef);
    return sum + a * (power ? x * x : x);
  }, 0);
}
function solve(item) {
  const [left, right] = item.expr.split("=");
  const f = (x) => evaluate(left, x) - evaluate(right, x);
  const c = f(0),
    b = (f(1) - f(-1)) / 2,
    a = f(1) - b - c;
  if (!a) {
    assert.notEqual(b, 0);
    assert.equal(item.target, undefined);
    return -c / b;
  }
  assert.ok(["меньший", "больший"].includes(item.target));
  const d = b * b - 4 * a * c;
  assert.ok(d > 0 && Number.isInteger(Math.sqrt(d)));
  const roots = [(-b + Math.sqrt(d)) / (2 * a), (-b - Math.sqrt(d)) / (2 * a)];
  return item.target === "меньший" ? Math.min(...roots) : Math.max(...roots);
}
const ids = JSON.parse(readFileSync("equation-sources.json", "utf8"));
assert.deepEqual(Object.keys(ids), equations.keys);
assert.equal(new Set(Object.values(ids).flat()).size, 111);
assert.equal(Object.values(ids).flat().length, 111);
const seen = new Set(),
  formulae = new Set();
for (const key of equations.keys) {
  const { size } = equations.templates[key];
  assert.ok(size >= 20);
  for (let i = 0; i < size; i++) {
    const item = equations.create(key, i);
    const signature = item.expr + "|" + item.target;
    assert.ok(!seen.has(signature), signature);
    seen.add(signature);
    assert.deepEqual(equations.parse(item.id), item);
    assert.equal(String(solve(item)), item.a, item.id);
    assert.match(item.a, /^-?\d+(?:\.\d{1,3})?$/);
    assert.ok(item.steps.length >= 2);
    for (const s of [item.theory, ...item.steps]) {
      const parts = s.split("$");
      assert.ok(parts.length % 2);
      for (let j = 1; j < parts.length; j += 2) formulae.add(parts[j]);
    }
  }
  assert.equal(equations.create(key, size), null);
}
for (const formula of formulae) katex.renderToString(formula);
for (const invalid of [
  "e1-sides--1",
  "e1-full-01",
  "e1-full-140",
  "e1-unknown-10",
  "e1-constructor-0",
])
  assert.equal(equations.parse(invalid), null);
console.log("№ 9. Проверены все условия и варианты выбора корня:", seen.size);
