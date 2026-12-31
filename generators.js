// Формат g1-<номер>-<индекс>. Сохраняем порядок параметров версии 1 для старых ссылок.
const ogeGenerators = (() => {
  const ru = (n) => String(n).replace(".", ",").replace("-", "−");
  const signed = (x) => (x < 0 ? " − " + -x : " + " + x);
  const options = (items) =>
    '<ol class="variants">' +
    items.map((x) => "<li>" + x + "</li>").join("") +
    "</ol>";
  function choice(items, index) {
    const correct = items[0];
    const list = items.slice(1);
    list.splice(index, 0, correct);
    return { q: options(list), a: index + 1, format: "choice", list };
  }
  const permutations = ["123", "132", "213", "231", "312", "321"];
  function graph(k, b, label) {
    const line = (x, y, u, v) => `M${x} ${y}L${u} ${v}`;
    let grid = "";
    for (let i = 10; i <= 130; i += 15)
      grid += line(i, 10, i, 130) + line(10, i, 130, i);
    const ends = [-4, 4].map((y) => Math.max(-4, Math.min(4, (y - b) / k)));
    const path = line(
      ...ends.flatMap((x) => [70 + 15 * x, 70 - 15 * (k * x + b)]),
    );
    return `<figure><figcaption>${label}</figcaption><svg viewBox="0 0 140 140" role="img" aria-label="Прямая проходит через точки (0, ${b}) и (1, ${k + b})"><path d="${grid}" stroke="#cee1dc"/><path d="M4 70H136l-5 -3m5 3l-5 3M70 136V4l-3 5m3 -5l3 5" fill="none" stroke="#40525a"/><path d="${path}" stroke="#00865e" stroke-width="2.5"/><g font-size="10"><text x="129" y="64">x</text><text x="76" y="12">y</text><text x="82" y="82">1</text><text x="60" y="58">1</text></g></svg></figure>`;
  }
  function triangle(w, h, x) {
    let lines = "";
    for (let i = 0; i <= 10; i++) lines += "M" + i + " 0v8";
    for (let i = 0; i <= 8; i++) lines += "M0 " + i + "h10";
    return `<svg class="graph" viewBox="-.2 -.2 10.4 8.4" role="img" aria-label="От левого верхнего угла вправо и вниз. Вершины (1,7), (${1 + w},7), (${1 + x},${7 - h})"><path d="${lines}" stroke="#b6cfc9" stroke-width=".035"/><polygon points="1,7 ${1 + w},7 ${1 + x},${7 - h}" fill="#00865e19" stroke="#007956" stroke-width=".09"/></svg>`;
  }
  const specs = {
    6: [
      "Десятичные дроби",
      [81, 51],
      (i, j) => {
        const a = i + 11,
          b = j + 12;
        return {
          q: `Вычисли ${ru((a / 10).toFixed(1))} · ${ru((b / 10).toFixed(1))}.`,
          a: (a * b) / 100,
          s: `Умножим целые числа ${a} и ${b}. Получим ${a * b}. В обоих множителях всего два знака после запятой, поэтому делим произведение на 100.`,
        };
      },
    ],
    7: [
      "Оценка квадратного корня",
      [25, 6, 4],
      (i, j, p) => {
        const a = i + 4,
          m = a * a + j + 1;
        const interval = (n) => `(${n} ; ${n + 1})`;
        const c = choice([a, a - 1, a + 1, a - 2].map(interval), p);
        return {
          ...c,
          q: `В каком промежутке находится число √${m}?` + c.q,
          s: `Поскольку ${a}² = ${a * a}, а ${a + 1}² = ${(a + 1) ** 2}, корень лежит между ${a} и ${a + 1}.`,
        };
      },
    ],
    8: [
      "Квадратные корни",
      [25, 12],
      (i, j) => {
        const x = i + 3,
          y = j + 2;
        return {
          q: `Вычисли √${x * x * y} · √${y}.`,
          a: x * y,
          s: `Под одним корнем получится ${x * x * y} · ${y} = ${(x * y) ** 2}. Положительный квадратный корень равен ${x * y}.`,
        };
      },
    ],
    9: [
      "Линейные уравнения",
      [8, 21, 20],
      (i, j, k) => {
        const a = i + 2,
          x = j - 10,
          b = k < 10 ? k - 10 : k - 9,
          c = a * x + b;
        return {
          q: `Реши уравнение ${a}x${signed(b)} = ${ru(c)}.`,
          a: x,
          s: `Перенесём свободный член вправо. Получим ${a}x = ${ru(c)}${signed(-b)} = ${ru(a * x)}. Разделим обе части на ${a}.`,
        };
      },
    ],
    10: [
      "Равновозможные исходы",
      [19, 4],
      (i, j) => {
        const total = [20, 25, 40, 50][j],
          n = i + 1;
        return {
          q: `В коробке ${total} одинаковых на ощупь шаров. Из них красных — ${n}, остальные синие. Найди вероятность наугад вынуть синий шар.`,
          a: (total - n) / total,
          s: `Синих шаров ${total} − ${n} = ${total - n}. Делим число подходящих исходов на общее число шаров, получаем ${total - n}/${total}.`,
        };
      },
    ],
    11: [
      "Графики прямых",
      [2, 2, 3, 2, 6],
      (i, j, h, r, p) => {
        const k = i + 1,
          l = j + 1,
          b = h + 1,
          d = r ? 1 : -1;
        const pairs = [
          [k, b * d],
          [-l, b * d],
          [k, -b * d],
        ];
        const formula = ([m, v]) =>
          "y = " +
          (m < 0 ? "−" : "") +
          (Math.abs(m) === 1 ? "" : Math.abs(m)) +
          "x" +
          signed(v);
        const a = permutations[p],
          order = [...a].map((x) => pairs[x - 1]);
        return {
          format: "match",
          a,
          pairs,
          order,
          q:
            "Сопоставь графики А, Б, В с формулами. Сторона клетки равна 1." +
            '<div class="plots">' +
            order.map(([m, v], n) => graph(m, v, "АБВ"[n])).join("") +
            "</div>" +
            options(pairs.map(formula)),
          s: order
            .map(
              ([m, v], n) =>
                `${"АБВ"[n]} пересекает ось y в точке (0, ${ru(v)}). При увеличении x на 1 значение y меняется на ${ru(m)}. Это формула ${a[n]}.`,
            )
            .join(" "),
        };
      },
    ],
    12: [
      "Площадь треугольника по формуле",
      [22, 15],
      (i, j) => {
        const b = i + 4,
          h = j + 3,
          S = (b * h) / 2;
        return {
          q: `Площадь треугольника равна S = ah/2. Найди высоту h в сантиметрах, если S = ${ru(S)} см², а основание a = ${b} см.`,
          a: h,
          s: `Выразим высоту h = 2S/a. Удвоенная площадь равна ${2 * S}, делим её на ${b}.`,
        };
      },
    ],
    13: [
      "Системы неравенств",
      [15, 7, 4],
      (i, j, p) => {
        const a = i - 8,
          b = a + j + 2;
        const c = choice(
          [
            `(${ru(a)}; ${ru(b)}]`,
            `[${ru(a)}; ${ru(b)})`,
            `(${ru(a)}; ${ru(b)})`,
            `[${ru(a)}; ${ru(b)}]`,
          ],
          p,
        );
        return {
          ...c,
          q:
            `Укажи решение системы неравенств −2x < ${ru(-2 * a)} и 3x ≤ ${ru(3 * b)}.` +
            c.q,
          s: `Делим первое неравенство на −2 и меняем знак. Получаем x > ${ru(a)}. Второе даёт x ≤ ${ru(b)}. Левая граница исключена, правая включена.`,
        };
      },
    ],
    14: [
      "Арифметическая прогрессия",
      [15, 5, 14],
      (i, j, k) => {
        const a = i + 8,
          d = j + 1,
          n = k + 4;
        return {
          q: `В первом ряду зала ${a} мест. В каждом следующем ряду на ${d} больше, чем в предыдущем. Сколько мест в ряду № ${n}?`,
          a: a + d * (n - 1),
          s: `От первого ряда до нужного происходит ${n - 1} переходов. К ${a} прибавим ${n - 1} · ${d} = ${d * (n - 1)}.`,
        };
      },
    ],
    15: [
      "Внешний угол",
      [45, 40],
      (i, j) => {
        const a = i + 25,
          b = j + 90;
        return {
          q: `Угол A треугольника ABC равен ${a}°. Внешний угол при вершине C равен ${b}°. Найди угол B в градусах.`,
          a: b - a,
          s: `Внутренний угол C равен 180° − ${b}° = ${180 - b}°. Из суммы углов треугольника вычтем ${a}° и ${180 - b}°.`,
        };
      },
    ],
    16: [
      "Описанный квадрат",
      [55],
      (i) => {
        const r = (i + 3) / 2;
        return {
          q: `В квадрат вписана окружность радиуса ${ru(r)}. Найди площадь квадрата.`,
          a: (2 * r) ** 2,
          s: `Сторона квадрата равна диаметру, то есть ${2 * r}. Возводим длину стороны в квадрат.`,
        };
      },
    ],
    17: [
      "Средняя линия трапеции",
      [25, 14],
      (i, j) => {
        const a = i + 2,
          b = a + j + 1;
        return {
          q: `Основания трапеции равны ${a} и ${b}. Найди длину её средней линии.`,
          a: (a + b) / 2,
          s: `Средняя линия равна полусумме оснований. Сложим ${a} и ${b}, затем разделим ${a + b} на 2.`,
        };
      },
    ],
    18: [
      "Площадь на сетке",
      [6, 5, 7],
      (i, j, k) => {
        const w = i + 3,
          h = j + 2;
        return {
          q:
            "Найди площадь треугольника. Сторона клетки равна 1." +
            triangle(w, h, k + 1),
          a: (w * h) / 2,
          s: `По клеткам основание равно ${w}, высота к нему равна ${h}. Площадь равна половине произведения ${w} и ${h}.`,
        };
      },
    ],
    19: [
      "Истинное утверждение",
      [35, 3],
      (i, p) => {
        const x = i + 21;
        const type = i % 3;
        const statements = [
          `Угол, смежный с углом ${x}°, равен ${180 - x + (type === 0 ? 0 : 1)}°.`,
          `Вертикальный угол к углу ${x}° равен ${type === 1 ? x : 180 - x}°.`,
          `Если один острый угол прямоугольного треугольника равен ${x}°, другой равен ${(type === 2 ? 90 : 91) - x}°.`,
        ];
        const correct = statements.splice(type, 1)[0];
        const c = choice([correct, ...statements], p);
        return {
          format: "single",
          q: "Какое утверждение истинно?" + c.q,
          a: c.a,
          s: `Смежные углы в сумме дают 180°, вертикальные углы равны. Второй острый угол равен 90° − ${x}° = ${90 - x}°.`,
        };
      },
    ],
  };
  function size(n) {
    return specs[n][1].reduce((v, k) => v * k, 1);
  }
  function create(n, index) {
    if (
      !Object.hasOwn(specs, n) ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= size(n)
    )
      return null;
    const [skill, limits, make] = specs[n];
    let rest = index;
    const args = limits.map((max) => {
      const v = rest % max;
      rest = Math.floor(rest / max);
      return v;
    });
    const task = make(...args);
    return {
      ...task,
      id: `g1-${n}-${index}`,
      a: String(task.a),
      skill,
      n,
      args,
    };
  }
  function parse(id) {
    const match = /^g1-([1-9]\d?)-(0|[1-9]\d{0,5})$/.exec(id);
    return match ? create(+match[1], +match[2]) : null;
  }
  return {
    create,
    parse,
    size,
    numbers: Object.keys(specs).map(Number),
    name: (n) => specs[n][0],
  };
})();
if (typeof module !== "undefined") module.exports = ogeGenerators;
