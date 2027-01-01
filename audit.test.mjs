// Проверки математики серии v1. Не импортируем функции расчёта из генераторов.
import assert from "node:assert/strict";
import variants from "./variants.js";
const number = (s) => Number(String(s).replaceAll("−", "-").replace(",", "."));
const nums = (s) =>
  [...s.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => number(m[0]));
const near = (a, b) => Math.abs(a - b) < 1e-7;
const sq = (x) => x * x;
const rad = (a) => (Math.PI * a) / 180;
const sin = (a) => Math.sin(rad(a));
const leg = (c, a) => Math.sqrt(c * c - a * a);
const fmt = (a) => String(a).replace("-", "−").replace(".", ",");
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
function audit(t, i) {
  const { q, s, id, n, subtype: k, a } = t;
  const ok = (p) => assert.ok(p, id + " " + a);
  const equal = (v) => assert.equal(a, String(v), id);
  const check = (v) =>
    assert.ok(near(number(a), v), id + " expected " + v + " got " + a);
  const [u, v, w, z, h, j, l] = nums(q.split("<svg")[0].split("<ol")[0]);
  const x = i + 2,
    b = (i % 4) + 2;
  const opts = [...q.matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1]);
  const select = (f) =>
    assert.deepEqual(
      opts.map((o, r) => (f(o) ? r + 1 : null)).filter(Boolean),
      [+a],
      id,
    );
  const ticks = [...q.matchAll(/<text x="([\d.]+)"[^>]*>(.*?)<\/text>/g)].map(
    (m) => [+m[1], m[2]],
  );
  switch (n) {
    case 6:
      return check(
        {
          sum: u / v + (q.includes("−") ? -w : w) / z,
          product: (u * w) / (v * z),
          decimal: u + v,
          division: u / v,
          divide: (u * z) / (v * w),
          subtract: u - v,
          compound: u / (v / w + z / h),
        }[k],
      );
    case 7: {
      const rat = (o) => {
        const [num, den] = nums(o);
        return num / den;
      };
      const range = (o) => nums(o);
      const greater = (l, r) =>
        ticks.find((t) => t[1] === l)[0] > ticks.find((t) => t[1] === r)[0];
      switch (k) {
        case "point":
          return select((o) =>
            near(
              rat(o),
              (ticks[1][0] - ticks[0][0]) / (ticks[2][0] - ticks[0][0]),
            ),
          );
        case "between":
          return select((o) => u / v < number(o) && number(o) < w / z);
        case "segment":
          return select((o) => range(o)[0] <= u / v && u / v <= range(o)[1]);
        case "radical":
          return select(
            (o) => u <= Math.sqrt(nums(o)[0]) && Math.sqrt(nums(o)[0]) <= v,
          );
        case "sign": {
          const positive = greater("x", "0") ? "x" : "y";
          return select((o) => o.endsWith(positive + "² < 0"));
        }
        case "decimal": {
          const sorted = [-x, x, x + 3, x + 7].map((r) => r / 100);
          const target = number(q.match(/находится (.*?)\?/)[1]);
          return select(
            (o) => sorted[ticks.findIndex((t) => t[1] === o)] === target,
          );
        }
        case "rootpoint":
          return select((o) =>
            near(
              +ticks[0][1] + (ticks.find((t) => t[1] === o)[0] - 20) / 220,
              Math.sqrt(u),
            ),
          );
        case "compare":
          return select((o) => o === ticks[2][1] + " − a > 0");
        case "order":
          return select((o) => greater(o.at(-1), o[0]));
        case "bounds":
          return select((o) => range(o)[0] < u / v && u / v < range(o)[1]);
        case "fractionpoint":
          return select((o) => rat(o) >= u && rat(o) <= v);
      }
      break;
    }
    case 8:
      return check(
        {
          powers: z ** (u + v - w),
          nested: z ** (v * u - w),
          roots: Math.sqrt((u * v) / w),
          expand: sq(Math.sqrt(u) + v) - w * Math.sqrt(u),
          square: w * w + u * w * z + v * z * z,
          module: Math.sqrt(h * h - v * h * j + w * j * j),
          variables: Math.pow(z, u - w) * Math.pow(Math.sqrt(h), v - w),
          negative: z ** (w * v - u),
          numeric: w ** z / u ** v,
          conjugate:
            (Math.sqrt(u) - Math.sqrt(v)) * (Math.sqrt(w) + Math.sqrt(z)),
          distribute: (Math.sqrt(u) + Math.sqrt(v)) * Math.sqrt(w),
          fraction: (u * Math.sqrt(v)) ** w / z,
          rootpower: Math.sqrt(u * z ** v * h ** w),
          rationalize: u / (v + Math.sqrt(w)) + z / (h - Math.sqrt(j)),
        }[k],
      );
    case 10: {
      // Точки диаграмм и пары на кубике независимо перебираются в variants.test.mjs.
      if (["union", "intersection", "outside", "only", "dice"].includes(k))
        return;
      return check(
        {
          complement: 1 - u,
          frequency: v / u,
          order: 1 - (v + w) / u,
          conditional: (u - 1) / (u + v - 1),
          coin: 1 - v / u,
          simple: v / u,
          tree: (x / 50) * (b / 10) + (1 - x / 50) * 0.7,
        }[k],
      );
    }
    case 11: {
      const paths = [...q.matchAll(/<path d="(M[^"]+)" stroke="#00865e"/g)];
      assert.equal(paths.length, 3, id);
      return equal(
        paths
          .map(([, d]) => {
            if (k === "mixed" && d.split("M").length === 3) return 1;
            const y = new Map(
              [...d.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((m) => [
                +m[1],
                70 - Number(m[2]),
              ]),
            );
            const change = y.get(85) - y.get(70);
            if (k === "mixed") return change > 0 ? 3 : 2;
            return change < 0 ? 2 : y.get(70) > 0 ? 1 : 3;
          })
          .join(""),
      );
    }
    case 12:
      return check(
        {
          convert: ((z - u) * v) / w,
          power: v / sq(u),
          fahrenheit: v - u * w,
          kinetic: Math.sqrt((2000 * w) / v),
          potential: u / (v * w),
          volume: w / u / v,
          acceleration: u / sq(v),
          diagonal: (u * v * h) / (w * z),
          cost: u + v * w,
        }[k],
      );
    case 13: {
      if (k === "reverse")
        return select(
          (o) => o.includes("≤") && nums(o)[0] === sq(number(ticks.at(-1)[1])),
        );
      const holds = (r) =>
        ({
          linear: -3 * r - v > w * r + z,
          quadratic: q.includes("² − " + u + " <") ? r * r < u : r * r > u,
          product: u * r - r * r > 0,
          same: r + u >= 0 && r - w >= 0,
          empty: r > u && r < (q.includes(" + ") ? v + w : v - w),
          closed: u * r * r <= v,
        })[k];
      const inside = (o, r) =>
        o.split(" ∪ ").some((part) => {
          if (part === "нет решений") return false;
          const [p, t] = part
            .slice(1, -1)
            .split("; ")
            .map((a) => number(a.replace("∞", "Infinity")));
          return (
            (part[0] === "[" ? p <= r : p < r) &&
            (part.at(-1) === "]" ? r <= t : r < t)
          );
        });
      return select((o) =>
        Array.from({ length: 129 }, (_, j) => j / 2 - 32).every(
          (r) => holds(r) === inside(o, r),
        ),
      );
    }
    case 14: {
      if (k === "threshold") {
        let r = u,
          count = 1;
        while (r >= v) {
          r /= 2;
          count++;
        }
        return check(count);
      }
      return check(
        {
          two: v + ((h - u) * (z - v)) / (w - u),
          growth: u * 2 ** v,
          decay: v / 2 ** (w / u),
          cool: u - v * w,
          brake: w * (u - (v * (w - 1)) / 2),
          sum: w * (u + (v * (w - 1)) / 2),
        }[k],
      );
    }
    case 15:
      return check(
        {
          hyp: Math.hypot(u, v),
          leg: leg(u, v),
          acute: 90 - u,
          equal: (180 - u) / 2,
          half: u / 2,
          height: (u * Math.sqrt(3)) / sin(60),
          sin: u / v,
          cos: u / v,
          tan: (u * w) / v,
          inverse: (u * w) / v,
          area: (u * v) / 2,
          sinearea: (u * v * w) / (2 * z),
          third: 180 - u - v,
          foot: 90 - u,
          midline: w / 2,
          legs: (u * v) / 2,
        }[k],
      );
    case 16:
      return check(
        {
          inscribed: u / 2,
          diameters: 90 - u / 2,
          diameter: 90 - u,
          tangent: (180 - (180 - u)) / 2,
          cyclic: 180 - u,
          around: u + w - v,
          radius: (u * v) / 2,
          circum: (v * Math.sqrt(w)) / 2 / sin(u),
          regular: (6 * u * Math.sqrt(v)) / Math.sqrt(3),
          square: sq(2 * u),
          regularouter: u * Math.sqrt(v) * Math.sqrt(3),
          squareouter: u * Math.sqrt(v) * Math.sqrt(2),
          trapezoid: 2 * u,
          same: 90 - u,
          rect: u * v * leg(u, u * v),
        }[k],
      );
    case 17:
      return check(
        {
          diag: v / 2,
          parallelogram: 180 - u - v,
          square: u * Math.sqrt(v) * Math.sqrt(2),
          rhombus: sq(u / 4) * sin(v),
          height: u * sin(v),
          angle: (180 - u) / 2,
          trapezoid: 180 - u,
          base: v - u,
          split: Math.max(u, v) / 2,
          heights: w / Math.min(u, v),
          rectangle: 180 - 2 * u,
          bisector: 2 * u,
          sumangles: 180 - u / 2,
          projection: (v + w) / 2,
          larger: u + 2 * v,
          rhombdiag: (u * v) / 2,
          midpoint: sq(u) / 1.25,
          small: (180 - u) / 2,
          perp: 2 * u,
          area: u * v,
        }[k],
      );
    case 18: {
      if (k === "circles") {
        const radii = [...q.matchAll(/ r="(\d+)"/g)].map((m) => +m[1]);
        return check(sq(Math.max(...radii) / Math.min(...radii)));
      }
      if (k === "distance") {
        const [p, r] = [...q.matchAll(/cx="(\d+)" cy="(\d+)"/g)];
        return check(Math.hypot(p[1] - r[1], p[2] - r[2]));
      }
      if (k === "segment") {
        const [dx, dy] = nums(q.match(/l(\d+ \d+)"/)[1]);
        return check(Math.hypot(dx, dy));
      }
      const pts = q
        .match(/points="([^"]+)"/)[1]
        .split(" ")
        .map((pair) => pair.split(",").map(Number));
      const xs = pts.map((pt) => pt[0]),
        width = Math.max(...xs) - Math.min(...xs);
      if (k === "ratio")
        return check(width / Number(q.match(/h([\d.]+)" stroke="#be471a"/)[1]));
      if (k === "mid") return check((width + Math.abs(xs[2] - xs[3])) / 2);
      if (k === "large" || k === "long") return check(width);
      if (k === "triangle") return check(width / 2);
      return check(
        Math.abs(
          sum(
            pts.map(([a, b], r) => {
              const [c, d] = pts[(r + 1) % pts.length];
              return a * d - b * c;
            }),
          ),
        ) / 2,
      );
    }
    case 19:
      return equal(
        opts
          .map((o, r) => {
            const [p, t] = nums(o);
            const valid =
              o.includes("со стороной") && o.includes("Площадь")
                ? p * p === t
                : o.includes("площади")
                  ? t * t === p
                  : o.includes("периметр")
                    ? 4 * p === t
                    : o.includes("линия") || o.includes("диаметра")
                      ? p === 2 * t
                      : o.includes("Смежный")
                        ? p + t === 180
                        : false;
            return valid ? r + 1 : "";
          })
          .join(""),
      );
    default:
      return extended(t, i);
  }
  throw Error(id);
}

function extended({ q, a, n, id, subtype: k, s }, i) {
  const [u, v, w, z, h, j] = nums(q);
  const ok = (p) => assert.ok(p, id + " " + a);
  const equal = (res) => assert.equal(a, String(res), id);
  const check = (res) => ok(near(number(a), res));
  const r = number(a);
  switch (n) {
    case 20: {
      // Восстанавливаем коэффициенты исходных многочленов из шагов разбора.
      const steps = (pattern) => {
        const match = s.match(pattern);
        ok(match);
        return match.slice(1).map(Number);
      };
      switch (k) {
        case "grouping": {
          const [c, p, r] = steps(/\(x \+ (\d+)\)\(x − (\d+)\)\(x \+ (\d+)\)/);
          ok(c + r - p === u && c * r - p * (c + r) === -v && c * p * r === w);
          break;
        }
        case "surds":
        case "inverse": {
          const [p, r] = steps(/\(t − (\d+)\)\(t \+ (\d+)\)/);
          ok(r - p === (k === "surds" ? v : w) && p * r === z);
          break;
        }
        case "shared": {
          const [p, c, r] = steps(/\(x \+ (\d+)\)\(x − (\d+)\)²\(x − (\d+)\)/);
          ok(p - c === u && p * c === v && c + r === w && c * r === z);
          ok(s.includes(q.includes("≥") ? "неотрицательно" : "неположительно"));
          break;
        }
        case "cancel": {
          const [p, r] = steps(/\(x − (\d+)\)\(x − (\d+)\)/);
          ok(p + r === v && p * r === w && p === z && s.includes(`x ≤ ${r}`));
          break;
        }
        case "squaretop": {
          const [p, r] = steps(/равен (\d+)\(x − (\d+)\)²/);
          ok(p === u && 2 * p * r === w && p * r * r === z);
          break;
        }
        case "dividebyx": {
          const [p, r] = steps(/\(x-(\d+)\)\(x\+(\d+)\)/);
          ok(p === r && p * r === u);
          break;
        }
        case "inverses":
          ok(s.includes(`\\frac{-${w}}{x(x-${w})}`));
          break;
        case "compare":
          ok(s.includes(`\\frac{${v}x}{x-${v}}`));
          break;
        case "negative":
          ok(
            s.includes(`центр`) &&
              s.includes(`${q.includes("x+") ? "−" : ""}${v} и радиусом √${z}`),
          );
          break;
      }

      if (k === "surds") {
        ok(u === w && z > 0);
        const d = (Math.sqrt(v * v + 4 * z) - v) / 2;
        ok(!Number.isInteger(Math.sqrt(d)) && s.includes(`t = ${d}.`));
        equal(`${u} − √${d}; ${u} + √${d}`);
        for (const t of [u - Math.sqrt(d), u + Math.sqrt(d)])
          ok(near((t - u) ** 4 + v * sq(t - w), z));
        return;
      }
      if (k === "inverse") {
        const roots = a.split("; ").map((o) => {
          const [p, r] = o.split("/").map(number);
          return p / r;
        });
        ok(roots.length === 2 && roots[0] < roots[1] && s.includes("x ≠ 0"));
        for (const t of roots) ok(t !== 0 && near(u / t ** v + w / t, z));
        return;
      }

      // Собираем множество корней на сетке, содержащей все рациональные корни этих семейств.
      const residual = {
        grouping: (t) => t ** 3 + u * t * t - v * t - w,
        cubic: (t) => t ** 3 + u * t * t - v * t - w,
        fourth: (t) => t ** 4 - sq(t - u),
        shift: (t) => (t + u) ** 4 + v * sq(t + w) - z,
        factor: (t) => (t - u) * (t * t + v * t + w) - z * (t + h),
        reciprocal: (t) => u / (t - v) ** w - z / (t - h) - j,
        squares: (t) => sq(t * t - u) + sq(t * t + v * t - w),
        domain: (t) => t * t - v * t + Math.sqrt(w - t) - Math.sqrt(z - t) - h,
      }[k];
      if (residual) {
        const roots = Array.from({ length: 361 }, (_, j) => j / 6 - 30).filter(
          (t) => near(residual(t), 0),
        );
        const values = a
          .split("; ")
          .map((o) =>
            o.includes("+")
              ? number(o.split(" ")[0]) + nums(o)[1] / nums(o)[2]
              : number(o),
          );
        assert.equal(roots.length, values.length, id);
        return roots.forEach((root, j) => ok(near(root, values[j])));
      }
      switch (k) {
        case "system": {
          const [p, t] = nums(a);
          ok(a.includes("±") && p > 0);
          return ok(p * p + t === u && v * p * p - t === w);
        }
        case "substitute": {
          const vals = a.replaceAll("−", "-").match(/-?\d+/g).map(Number);
          ok(vals.length === 4 && vals[0] !== vals[2]);
          for (const [p, t] of [vals.slice(0, 2), vals.slice(2)])
            ok(t === p * p - u * p && t === p - v);
          return;
        }
        case "proportional": {
          const [p, t] = nums(a);
          ok(a.includes("±√") && t > 0);
          return ok(p * p + t === u && v * p * p + w * t === z * p);
        }
        case "compare":
        case "inverses":
        case "squaretop":
        case "dividebyx":
        case "cancel":
        case "shared":
        case "negative":
        case "intervals":
        case "quartic":
        case "irrational":
        case "rational": {
          const inSet = (t) =>
            a.split(" ∪ ").some((o) => {
              if (o.startsWith("{")) return t === nums(o)[0];
              function endpoint(part) {
                if (part.includes("∞"))
                  return number(part.replace("∞", "Infinity"));
                if (!part.includes("√")) return number(part);
                const [p, t] = nums(part);
                return (
                  (part.startsWith("−") ? -p : p) +
                  (part.includes(" − ") ? -1 : 1) * Math.sqrt(t)
                );
              }
              const [lo, hi] = o.slice(1, -1).split("; ").map(endpoint);
              return (
                (o.startsWith("[") ? t >= lo : t > lo) &&
                (o.endsWith("]") ? t <= hi : t < hi)
              );
            });
          const holds = {
            compare: (t) => t !== v && t ** u / (t - v) < t,
            inverses: (t) => t !== 0 && t !== w && u / t >= v / (t - w),
            squaretop: (t) =>
              t !== -h && (u * t ** v - w * t + z) / (t + h) <= 0,
            dividebyx: (t) => t !== 0 && t <= u / t,
            cancel: (t) => t !== z && (t ** u - v * t + w) / (t - z) <= 0,
            shared: (t) => {
              const product = (t * t + u * t - v) * (t * t - w * t + z);
              return q.includes("≥") ? product >= 0 : product <= 0;
            },
            negative: (t) => {
              const denominator = (t - (q.includes("x+") ? -v : v)) ** w - z;
              return !near(denominator, 0) && -u / denominator >= 0;
            },

            intervals: (t) => (u - t) * (t * t + t - v) >= 0,
            quartic: (t) => (t * t + t - u) * (t * t + t - v) <= 0,
            irrational: (t) => sq(t - u) - Math.sqrt(v) * (t - w) < -1e-8,
            rational: (t) => (t - v) ** w - z > 1e-8,
          }[k];
          // Все целые границы, соседние точки и промежутки между ними.
          for (let l = -32; l <= 32; l++)
            for (const dt of [-0.001, 0, 0.001, 0.5])
              ok(inSet(l + dt) === holds(l + dt));
          if (
            [
              "compare",
              "inverses",
              "squaretop",
              "dividebyx",
              "cancel",
              "negative",
            ].includes(k)
          ) {
            const banned = {
              compare: [v],
              inverses: [0, w],
              squaretop: [-h],
              dividebyx: [0],
              cancel: [z],
              negative: [],
            }[k];
            for (const t of banned)
              ok(!inSet(t) && s.includes("x ≠ " + fmt(t)));
            if (k === "negative") ok(s.includes("± √" + z) && q.includes("{-"));
          }
          for (const point of [
            u + Math.sqrt(v),
            -v - Math.sqrt(z),
            -v + Math.sqrt(z),
            v - Math.sqrt(z),
            v + Math.sqrt(z),
          ].filter(Number.isFinite))
            for (const dt of [-0.001, 0, 0.001])
              ok(inSet(point + dt) === holds(point + dt));
          return;
        }
        case "expression": {
          // a+b+z=2(ha−jb+1)
          const [, , , c, f, d, e, g] = nums(q);
          for (const y of [0, 1, 3]) {
            const p = ((g * d + 1) * y + c - g * e) / (g * f - 1);
            if (near(f * p - d * y + e, 0)) continue;
            ok(near((p + y + c) / (f * p - d * y + e), g));
            check(u * p - v * y + w);
          }
          return;
        }
      }
      break;
    }
    case 21: {
      ok(r > 0);
      switch (k) {
        case "bike":
        case "car":
        case "stop":
        case "work":
        case "pipe": {
          const faster = k === "pipe" || k === "stop";
          const distance = ["work", "pipe"].includes(k) ? v : u;
          const gap = ["work", "pipe"].includes(k) ? u : v;
          const low = faster ? r - gap : r;
          return ok(
            low > 0 && near(distance / low - distance / (low + gap), w),
          );
        }
        case "river":
          return ok(r > w && near(u / (r - w) - u / (r + w), v));
        case "boat":
        case "barge":
        case "raft": {
          const duration = k === "raft" ? w / u - 1 : k === "boat" ? z - h : z;
          const upstream = k === "raft" ? v : w;
          // Сверяем множители из разбора с уравнением времени после снятия знаменателей.
          const [root, lead, offset] = nums(
            s.split("разложения на множители ")[1].split(" = 0")[0],
          );
          ok(lead === duration && root === r && offset > 0);
          for (const t of [0, 1, 2])
            ok(
              (t - root) * (lead * t + offset) ===
                duration * (sq(t) - sq(u)) - v * (t - u) - upstream * (t + u),
            );
          return ok(
            r > u &&
              near(v / (r + u) + (k === "raft" ? v : w) / (r - u), duration),
          );
        }
        case "meet":
          return ok(near((r / z - w / 60) * v + r, u));
        case "track":
          return ok(near(r + u, (r + w) * (1 - v / 60)));
        case "train":
          return check(((u + (q.includes("навстречу") ? w : -w)) * v) / 3.6);
        case "halves":
          return check(2 / (1 / u + 1 / v));
        case "segments":
          return check((u + w + h) / (u / v + w / z + h / j));
        case "simultaneous":
          return ok(near(2 / r, 1 / u + 1 / (r + v)));
        case "dry":
          return ok(r * (100 - v) === w * (100 - u));
        case "mixing": {
          const first = r / u,
            second = (2 * z) / 100 - first;
          return ok(
            first > 0 &&
              second > 0 &&
              near(r + second * v, ((u + v) * w) / 100),
          );
        }
      }
      break;
    }
    case 22: {
      // Считаем корни отдельно на каждой ветви, исключая дубли в точках стыка.
      if (k === "slope") {
        const p = w,
          d = v;
        const atHole = -(p * p + d) / p;
        const tangent = 2 * Math.sqrt(d);
        ok(!near(Math.abs(atHole), tangent));
        return equal("±" + tangent + " и " + fmt(atHole));
      }
      if (k === "hole") {
        ok(v === w);
        return check(-sq(v));
      }
      const param =
        k === "piece"
          ? w
          : k === "hyper"
            ? v
            : k === "symmetric" || k === "odd"
              ? u / 2
              : k === "absolute"
                ? Math.sqrt(u)
                : u;
      const p = param;
      const cuts = {
        broken: [0, p],
        piece: [0, p * p],
        hyper: [0, p * p],
        absolute: [0, p * p],
        symmetric: [-p * p, 0],
        odd: [-p * p, p * p],
        max: [-1, 0, 1],
      }[k];
      const count = (m) => {
        const xs = [];
        const put = (value, allowed = true) => {
          if (
            allowed &&
            Number.isFinite(value) &&
            !xs.some((x) => near(x, value))
          )
            xs.push(value);
        };
        for (const sign of [-1, 1]) {
          const t = p + sign * Math.sqrt(m);
          switch (k) {
            case "broken":
              put(m - u, m - u < v);
              put(w - m, m >= 0 && m <= h);
              put(j + m, m > 0);
              break;
            case "piece":
              put(m - u, m - u < v);
              put(t, t >= 0);
              break;
            case "hyper":
              put(-u / m, -u / m < -v);
              put(sign * Math.sqrt(m), sign * Math.sqrt(m) >= -v);
              break;
            case "absolute":
              put(sign * Math.sqrt(u + m), m >= 0);
              put(sign * Math.sqrt(u - m), m >= 0);
              break;
            case "symmetric":
            case "odd": {
              const height = k === "odd" ? sign * m : m;
              for (const b of [-1, 1]) {
                const t = p + b * Math.sqrt(p * p + height);
                put(sign * t, t >= 0);
              }
              break;
            }
            case "max":
              for (const t of [m * p, p / m])
                put(t, t !== 0 && near(Math.max(t / p, p / t), m));
              break;
          }
        }
        return xs.length;
      };
      const samples = [
        cuts[0] - 1,
        ...cuts,
        ...cuts.slice(1).map((c, i) => (cuts[i] + c) / 2),
        cuts.at(-1) + 1,
      ];
      if (k === "absolute") return check(Math.max(...samples.map(count)));
      const values = samples
        .filter(
          (m) => count(m) === (k === "symmetric" ? 3 : k === "max" ? 1 : 2),
        )
        .sort((a, b) => a - b);
      assert.deepEqual(
        a.startsWith("±")
          ? [-number(a.slice(1)), number(a.slice(1))]
          : a.split(" и ").map(number),
        values,
        id,
      );
      return;
    }
    case 23: {
      if (k === "rhombangles")
        return equal(
          fmt(Math.round((Math.asin((2 * u) / v) * 360) / Math.PI)) +
            "° и 120°",
        );
      if (k === "leg")
        return ok(
          near(nums(a)[0] * Math.sqrt(nums(a)[1]) * sin(u), w * sin(v)),
        );
      const hyp = q.includes("BC =") ? Math.hypot(u, v) : v;
      return check(
        {
          altitude: (u * leg(hyp, u)) / hyp,
          projection: Math.sqrt(u * v),
          parallel: (w * u) / (v - u),
          sine: 2 * w * sin(180 - u - v),
          bisector: 2 * (2 * u + v),
          rhomb: leg(u + v, u),
          section: (u * w + v * z) / (w + z),
          diagonal: (w * v) / (u + v),
          pair: Math.hypot(u, v),
          chord: leg(Math.hypot(u / 2, w), v / 2),
          touch: Math.hypot(u / 2, v) + u / 2,
          rectangle: u,
        }[k],
      );
    }
    case 24:
      return proofModel(k, u, v, w, i, id, a, s);
    case 25: {
      switch (k) {
        case "ortho":
          return check(u - (v * v) / u);
        case "circum":
          return ok(near((v - r) * v, u * u));
        case "inradius":
          return ok(near(2 * r * leg(u, v), u * w));
        case "median": {
          // Проверяем длину медианы, длину биссектрисы и условие AB=BD
          const lengths = a.split(", ").map((o) => {
            const [c, d, e] = nums(o);
            return (c * Math.sqrt(d)) / e;
          });
          const [ab, bc, ac] = lengths;
          ok(near(ab, bc / 2));
          ok(near((2 * ab * ab + 2 * ac * ac - bc * bc) / 4, u * u));
          return ok(near(ab * bc * (1 - sq(ac / (ab + bc))), u * u));
        }
        case "external":
          return check(u + v - sq(v - u) / (u + v));
        case "secants":
          return check((u * w) / v);
        case "tangent": {
          const center = (u + v) / 2,
            y = leg(r, (v - u) / 2);
          return ok(near((center * w + y * leg(z, w)) / z, Math.sqrt(u * v)));
        }
        case "tangentline":
          return ok(near(r * r, u * v));
        case "righttrap":
          return ok(near((r + w / 2) * v, (r - w / 2) * u));
        case "inscribed": {
          const height = (4 * v) / u,
            base = u / 4 - leg(u / 4, height);
          ok(height > 0 && height < u / 4 && base > 0);
          ok(
            s.includes(
              "высота равна 2 · " + v + " / " + u / 2 + " = " + height + ".",
            ),
          );
          ok(s.endsWith("= " + a + "."));
          return check((height * base) / (u / 2));
        }
        case "bases": {
          const [p, t] = nums(a);
          return ok(
            u + v === 90 && p + t === 2 * w && Math.abs(p - t) === 2 * z,
          );
        }
        case "bisector": {
          const d = v - 2 * w,
            proj = (sq(u) + sq(d) - sq(v)) / (2 * d);
          return check((leg(u, proj) * v) / 2);
        }
        case "center": {
          const base = r / (v + w);
          return ok(near((base * (v + w)) / 2, (base + leg(u, w)) * w));
        }
        case "diameter":
          return check(w / sin(270 - u - v));
        case "chords":
          return ok(z === 90 && near(4 * r * r, u * u + v * v * w));
      }
      break;
    }
  }
  throw Error(id);
}

// Контрольные построения для №24. Численные примеры могут опровергнуть утверждение,
// но не заменяют проверку общего доказательства.
function proofModel(k, u, v, w, i, id, a, s) {
  assert.equal(a, "Доказано");
  assert.ok(s.length > 70, id);
  const eq = (p, q) => assert.ok(near(p, q), id);
  const sub = ([x, y], [u, v]) => [x - u, y - v];
  const dot = ([x, y], [u, v]) => x * u + y * v;
  const cross = ([x, y], [u, v]) => x * v - y * u;
  const dist = (a, b) => Math.hypot(...sub(a, b));
  const along = (a, b, t) => a.map((x, j) => x + t * (b[j] - x));
  const projection = (p, a, b) =>
    along(a, b, dot(sub(p, a), sub(b, a)) / sq(dist(a, b)));
  const area = (a, b, c) => Math.abs(cross(sub(a, b), sub(c, b))) / 2;
  const cos = (a, b, c) =>
    dot(sub(a, b), sub(c, b)) / (dist(a, b) * dist(c, b));
  const O = [0, 0],
    X = [1, 0],
    Y = [0, 1],
    angle = (d) => [Math.cos(rad(d)), sin(d)];
  const f = (i + 1) / 26;
  switch (k) {
    case "parallel": {
      const A = O,
        D = [v, 0],
        B = [v - 0.6 * w, 0.8 * w],
        C = [B[0] + u, B[1]];
      eq(cos(C, B, D), cos(B, D, A));
      return eq(dist(C, B) / dist(B, D), dist(B, D) / dist(D, A));
    }
    case "center": {
      const A = O,
        B = [u, 0],
        D = [1, 2],
        C = [1 + u, 2],
        E = along(A, B, f),
        F = along(E, along(A, C, 0.5), 2);
      return eq(dist(A, E), dist(C, F));
    }
    case "middle": {
      const A = O,
        B = [u, 0],
        D = [0.3 * u, 0.4 * u],
        C = [1.3 * u, 0.4 * u],
        N = [0.8 * u, 0.4 * u];
      eq(cos(D, A, N), cos(N, A, B));
      eq(cos(A, B, N), cos(N, B, C));
      return eq(dist(C, N), dist(D, N));
    }
    case "half": {
      const D = O,
        C = [v, 0],
        B = [v + u * 0.6, u * 0.8],
        A = [u * 0.6, u * 0.8],
        K = along(B, C, 0.5);
      return eq(cos(C, D, K), cos(K, D, A));
    }
    case "area": {
      const A = O,
        B = [u, 0],
        C = [u + 1, 1],
        D = [1, 1],
        E = along(along(A, B, f), along(D, C, f), 0.3);
      return eq(area(B, E, C) + area(A, E, D), v);
    }
    case "trapezoid":
    case "side": {
      const A = O,
        D = [1.5 * u, 0],
        B = [0.3 * u, 1],
        C = [0.8 * u, 1],
        K = along(C, D, 0.5),
        F = along(along(A, B, 0.5), K, f);
      return eq(
        k === "side" ? area(K, A, B) : area(B, F, C) + area(A, F, D),
        v,
      );
    }
    case "opposite": {
      const A = O,
        D = [u, 0],
        B = [2, 4],
        C = [2 + v, 4],
        P = along(A, C, u / (u + v));
      return eq(area(A, P, B), area(C, P, D));
    }
    case "distance": {
      // C=(0,0), D=(1,0), угол D прямой. Пересекаем внутренние биссектрисы.
      const P = along(O, angle(u / 2), 1 / (Math.cos(rad(u / 2)) + sin(u / 2)));
      eq(dist(P, projection(P, O, angle(u))), P[1]);
      return eq(P[1], 1 - P[0]);
    }
    case "circles": {
      const I = O,
        J = [v, 0],
        x = (u * u) / (2 * v),
        y = leg(u, x),
        A = [x, y],
        B = [x, -y];
      eq(dist(A, J), v);
      eq(dist(B, I), u);
      return eq(dot(sub(A, B), sub(I, J)), 0);
    }
    case "tangent": {
      const P = [-3 * u, 4 * u],
        Q = [3 * v, -4 * v];
      return eq(dist(P, O) / dist(Q, O), Math.abs(P[1] / Q[1]));
    }
    case "cyclic": {
      const A = angle(-40),
        B = X,
        C = angle(2 * u),
        D = angle(170);
      eq(cos(C, D, B), Math.cos(rad(u)));
      eq(cos(C, D, B), cos(C, A, B));
      return eq(cos(B, C, A), cos(B, D, A));
    }
    case "feet":
    case "obtuse": {
      const B = O,
        A = X,
        C = along(O, angle(u), 1 + f / 5),
        P = projection(A, B, C),
        Q = projection(C, B, A);
      if (k === "feet") return eq(cos(C, Q, P), cos(C, A, P));
      eq(cos(P, B, Q), cos(A, B, C));
      return eq(cos(B, P, Q), cos(B, A, C));
    }
    case "extensions": {
      const K = O,
        A = [-u / 2, -2 * u],
        B = [u / 2, -2 * u],
        C = along(K, B, 0.5),
        D = along(K, A, 0.5);
      eq(cos(K, A, B), cos(K, C, D));
      return eq(cos(A, K, B), cos(C, K, D));
    }
    default:
      throw Error(id);
  }
}

let total = 0;
for (const [n, types] of Object.entries(variants.catalog))
  for (const [key, spec] of Object.entries(types))
    for (let i = 0; i < spec.size; i++) {
      audit(variants.create(+n, key, i), i);
      total++;
    }
console.log(
  "Математические проверки v1, включая контрольные построения для доказательств:",
  total,
);

// Регрессия 5fcbf84: прежние площадь и ответ должны отбраковываться независимо.
const trap = variants.create(25, "inscribed", 0);
assert.match(trap.q, /Периметр 40, площадь 80\./);
assert.equal(trap.a, "1,6");
assert.match(trap.s, /8 \/ 5 = 1,6/);
assert.throws(
  () => audit({ ...trap, q: trap.q.replace("площадь 80", "площадь 160") }, 0),
  assert.AssertionError,
);
assert.throws(() => audit({ ...trap, a: "3,2" }, 0), assert.AssertionError);
