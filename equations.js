// e1 — неизменяемая нумерация внутри подтипа. Формулы строятся только из чисел.
const equations = (() => {
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const offsets = range(-10, 10).filter(Boolean);
  const divisors = [2, 4, 5, 8, 10];
  const sign = (n) => (n < 0 ? "-" : "+");
  const coeff = (n) => (n === 1 ? "" : n === -1 ? "-" : String(n));
  const term = (n) => sign(n) + Math.abs(n);
  const x = (n) => coeff(n) + "x";
  const addX = (n) => sign(n) + x(Math.abs(n));
  const dec = (n) => String(n).replace(".", "{,}");
  const fmt = (s) => "$" + s + "$";
  const transfer =
    "Собери слагаемые с x слева, а числа справа. При переносе через знак равенства меняй знак слагаемого. Раздели обе части на коэффициент при x.";
  const expand =
    "Умножь каждое слагаемое в скобках на множитель перед ними. Минус перед скобками меняет знак каждого слагаемого. Затем собери подобные члены.";
  const templates = {};
  function define(key, label, example, group, dimensions, make) {
    templates[key] = {
      key,
      label,
      example,
      group,
      dimensions,
      make,
      size: dimensions.reduce((s, v) => s * v.length, 1),
    };
  }
  function linear(expr, a, b, c, d, first = []) {
    const k = a - c,
      r = d - b;
    const answer = r / k;
    const steps = [
      ...first,
      `Переносим слагаемые с x влево, числа вправо. Получаем ${fmt(x(k) + "=" + r)}.`,
      k === 1
        ? "Коэффициент при x равен единице."
        : `Делим обе части на ${fmt(String(k))}. Получаем ${fmt("x=" + dec(answer))}.`,
    ];
    return { expr, answer, steps, theory: first.length ? expand : transfer };
  }
  // Выбираем ненулевую разность коэффициентов с конечной десятичной обратной величиной.
  const pairs = [];
  for (const a of offsets)
    for (const c of offsets)
      if ([1, ...divisors].includes(Math.abs(a - c))) pairs.push([a, c]);
  define(
    "sides",
    "Перенос слагаемых",
    "ax+b=cx",
    "linear",
    [pairs, offsets],
    ([a, c], b) => linear(x(a) + term(b) + "=" + x(c), a, b, c, 0),
  );
  define(
    "terms",
    "Число перед переменной",
    "b+ax=cx+d",
    "linear",
    [pairs, offsets, [-5, -3, -1, 1, 3, 5]],
    ([a, c], b, h) => {
      const d = b + h || b + 2 * h;
      return linear(b + addX(a) + "=" + x(c) + term(d), a, b, c, d);
    },
  );
  define(
    "reverse",
    "Число перед x справа",
    "ax−b=d+cx",
    "linear",
    [range(3, 12), range(1, 10), range(7, 20)],
    (a, b, d) =>
      linear(x(a) + "-" + b + "=" + d + addX(a - 2), a, -b, a - 2, d),
  );
  define(
    "bracket",
    "Одна скобка",
    "a(x+b)=c",
    "linear",
    [divisors, offsets, offsets],
    (a, b, c) => {
      const answer = (c - a * b) / a;
      return {
        expr: a + "(x" + term(b) + ")=" + c,
        answer,
        theory:
          "Если перед скобками ненулевой множитель, можно сначала разделить обе части на него. Затем выдели x.",
        steps: [
          `Делим обе части на ${a}. Получаем ${fmt("x" + term(b) + "=" + dec(c / a))}.`,
          `Переносим число вправо. ${fmt("x=" + dec(c / a) + term(-b) + "=" + dec(answer))}.`,
        ],
      };
    },
  );
  const factors = [2, 3, 5, 6];
  define(
    "subtract",
    "Скобка и вычитание x",
    "a(x−b)−x=c",
    "linear",
    [factors, range(1, 12), range(1, 12)],
    (a, b, c) =>
      linear(a + "(x-" + b + ")-x=" + c, a - 1, -a * b, 0, c, [
        "Раскрываем скобки. " + fmt(x(a) + "-" + a * b + "-x=" + c) + ".",
        "Приводим подобные члены. " +
          fmt(x(a - 1) + "-" + a * b + "=" + c) +
          ".",
      ]),
  );
  define(
    "right",
    "Скобка и x справа",
    "a(x−b)=x+c",
    "linear",
    [factors, range(1, 12), range(1, 12)],
    (a, b, d) =>
      linear(a + "(x-" + b + ")=x+" + d, a, -a * b, 1, d, [
        "Раскрываем скобки. " + fmt(x(a) + "-" + a * b + "=x+" + d) + ".",
      ]),
  );
  define(
    "double",
    "Две скобки",
    "a(x+b)−c(x−b)=d",
    "linear",
    [range(2, 6), range(1, 12), range(1, 12)],
    (c, b, d) => {
      const a = c + 1;
      return linear(
        a + "(x+" + b + ")-" + c + "(x-" + b + ")=" + d,
        a - c,
        (a + c) * b,
        0,
        d,
        [
          "Учитываем минус перед второй скобкой. " +
            fmt(x(a) + "+" + a * b + "-" + x(c) + "+" + c * b + "=" + d) +
            ".",
          "Приводим подобные члены. " + fmt("x+" + (a + c) * b + "=" + d) + ".",
        ],
      );
    },
  );
  function quadratic(expr, lo, hi, larger, theory, steps) {
    const target = larger ? "больший" : "меньший",
      answer = larger ? hi : lo;
    return {
      expr,
      answer,
      target,
      theory,
      steps: [
        ...steps,
        `Из корней ${fmt(dec(lo))} и ${fmt(dec(hi))} выбираем ${target}.`,
      ],
    };
  }
  define(
    "square",
    "Разность квадратов",
    "x²−a²=0",
    "quadratic",
    [range(2, 24), [0, 1]],
    (r, larger) =>
      quadratic(
        "x^2-" + r * r + "=0",
        -r,
        r,
        larger,
        "Если квадрат числа равен положительному числу, есть два противоположных корня. Учитывай оба знака.",
        [
          "Переносим число вправо. " + fmt("x^2=" + r * r) + ".",
          "Извлекаем корень с учётом двух знаков. " + fmt("x=\\pm " + r) + ".",
        ],
      ),
  );
  define(
    "factor",
    "Общий множитель",
    "ax²=bx",
    "quadratic",
    [range(1, 10), range(2, 14), [0, 1]],
    (a, r, larger) =>
      quadratic(
        x(a) + "^2=" + x(a * r),
        0,
        r,
        larger,
        "Не дели на x, иначе потеряешь нулевой корень. Перенеси всё влево и вынеси общий множитель. Произведение равно нулю, если хотя бы один множитель равен нулю.",
        [
          "Переносим правую часть влево. " +
            fmt(x(a) + "^2-" + x(a * r) + "=0") +
            ".",
          "Выносим общий множитель. " + fmt(x(a) + "(x-" + r + ")=0") + ".",
        ],
      ),
  );
  define(
    "monic",
    "Приведённое квадратное",
    "x²−bx+c=0",
    "quadratic",
    [range(1, 9), range(1, 9), [0, 1]],
    (u, h, larger) => {
      const v = u + h;
      return quadratic(
        "x^2-" + x(u + v) + "+" + u * v + "=0",
        u,
        v,
        larger,
        "По теореме Виета сумма корней приведённого квадратного уравнения равна коэффициенту при x с обратным знаком, а произведение — свободному члену.",
        [
          `Ищем два числа с суммой ${u + v} и произведением ${u * v}. Подходят ${u} и ${v}.`,
          "Проверяем разложением на множители. " +
            fmt("(x-" + u + ")(x-" + v + ")=0") +
            ".",
        ],
      );
    },
  );
  const fractions = [
    [2, 1],
    [4, 1],
    [4, 3],
    [5, 1],
    [5, 2],
    [5, 3],
    [5, 4],
  ];
  define(
    "full",
    "Коэффициент при x² ≠ 1",
    "ax²−bx+c=0",
    "quadratic",
    [fractions, range(1, 10), [0, 1]],
    ([a, p], v, larger) => {
      const b = a * v + p,
        c = p * v,
        D = b * b - 4 * a * c,
        r = Math.sqrt(D);
      return quadratic(
        x(a) + "^2-" + x(b) + "+" + c + "=0",
        p / a,
        v,
        larger,
        "Для $ax^2+bx+c=0$ вычисли $D=b^2-4ac$. Если $D>0$, два корня находятся по формуле $x=\\frac{-b\\pm\\sqrt D}{2a}$.",
        [
          `Коэффициенты равны ${fmt("a=" + a)}, ${fmt("b=-" + b)}, ${fmt("c=" + c)}.`,
          "Дискриминант " +
            fmt("D=(-" + b + ")^2-4\\cdot " + a + "\\cdot " + c + "=" + D) +
            ".",
          "Подставляем в формулу корней. " +
            fmt("x=\\frac{" + b + "\\pm " + r + "}{" + 2 * a + "}") +
            ".",
        ],
      );
    },
  );
  const keys = Object.keys(templates);
  function create(key, index) {
    if (
      !keys.includes(key) ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= templates[key].size
    )
      return null;
    const { dimensions, make, label } = templates[key];
    let rest = index;
    const args = dimensions.map((values) => {
      const v = values[rest % values.length];
      rest = Math.floor(rest / values.length);
      return v;
    });
    const { expr, answer, target, theory, steps } = make(...args);
    return {
      id: "e1-" + key + "-" + index,
      n: 9,
      subtype: key,
      skill: label,
      expr,
      target,
      theory,
      steps,
      a: String(answer),
    };
  }
  function parse(id) {
    const m = /^e1-([a-z]+)-(0|[1-9]\d{0,5})$/.exec(id);
    return m ? create(m[1], +m[2]) : null;
  }
  function types(key) {
    return keys.filter(
      (k) => key === "mix" || key === k || templates[k].group === key,
    );
  }
  return { templates, keys, create, parse, types };
})();
if (typeof module !== "undefined") module.exports = equations;
