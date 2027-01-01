# Математика ОГЭ · каталог генераторов

[Тренажёр](https://met3ger.github.io/openmath/) · [Блоки 1–5](FIPI.md#блоки-15) · [Уравнения № 9](EQUATIONS.md) · [Исходный код](variants.js)

[Проверка решений, исправления и недостающие типы ФИПИ](AUDIT.md)

## Как составляли каталог

В [открытом банке ФИПИ](https://oge.fipi.ru/bank/index.php?proj=DE0E276E497AB3784C3FC4CC20248DC0) просмотрена выдача по математике ОГЭ. При обходе 389 страниц извлечены 3 884 уникальных номера. По типу ответа в выдаче было 2 412 карточек с кратким ответом, 909 с развёрнутым, 400 с выбором одного ответа, 62 с выбором нескольких и 101 на соответствие. Развёрнутые ответы дополнительно сверялись через отдельный фильтр. У связанных задач общее условие и отдельные вопросы могут иметь собственные номера.

Для первичной группировки использовали текст, тип ответа и первый видимый код содержания. Часть обозначений и рисунков не попадает в текст, некоторые карточки относятся к нескольким разделам. Ручная проверка примеров выборочная. Особенно осторожно следует интерпретировать соответствия для рисунков № 7, 10, 11, 13, 18 и формул № 20. Например, 0C154A подтверждает семейство задач с диаграммой Эйлера. Операции над событиями для тренировки выбраны в OpenMath.

Номера позиций и названия групп в таблицах — методическая группировка OpenMath по навыкам и способу решения. Пример ФИПИ показывает родственную постановку. Формулы, параметры, наборы ответов и степень сложности могут различаться. Для проверки введи шестизначный номер в поиске по номеру задания в банке ФИПИ. Нажатие на название открывает авторский пример OpenMath.

## Границы проверки

- Для № 1–5 используются семь сюжетов и девять вариантов блока. Внутри сюжетов встречаются и другие составы вопросов. Для № 9 есть [покарточная сверка](equation-sources.json).
- Ниже собраны 229 дополнительных шаблонов серии v1. У каждого по 24 набора параметров. Сохранились ранее опубликованные генераторы g1. В № 19 несколько верных ответов встречаются в тематической тренировке. В случайном варианте выбирается одно утверждение.
- Для № 20–25 ученик сам сравнивает ход решения с разбором. Часть доказательств различается только данными условия. Эскизы № 22 иллюстрируют разбор, точные координаты и ограничения указаны в тексте.
- Охват всех 25 позиций не гарантирует воспроизведение каждого варианта формулировки и рисунка. Нужна независимая проверка методов, решений и распределения сложности. Если нашёл пропущенное семейство, укажи в [обращении](https://github.com/MeT3ger/openmath/issues/new) номер карточки и существенное отличие в способе решения.

## № 6 · Вычисления

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Сложение и вычитание дробей](https://met3ger.github.io/openmath/#task/v1-6-sum-0) | 097E41 |
| [Произведение дробей](https://met3ger.github.io/openmath/#task/v1-6-product-0) | 711640 |
| [Сложение десятичных дробей](https://met3ger.github.io/openmath/#task/v1-6-decimal-0) | 21014E |
| [Деление десятичных дробей](https://met3ger.github.io/openmath/#task/v1-6-division-0) | FD4058 |
| [Деление обыкновенных дробей](https://met3ger.github.io/openmath/#task/v1-6-divide-0) | AA2745 |
| [Вычитание десятичных дробей](https://met3ger.github.io/openmath/#task/v1-6-subtract-0) | 7E16BF |
| [Составная дробь](https://met3ger.github.io/openmath/#task/v1-6-compound-0) | D39BF5 |

## № 7 · Числовая прямая

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Точка и обыкновенная дробь](https://met3ger.github.io/openmath/#task/v1-7-point-0) | 393749 |
| [Число между дробями](https://met3ger.github.io/openmath/#task/v1-7-between-0) | 4D9EF5 |
| [Промежуток для дроби](https://met3ger.github.io/openmath/#task/v1-7-segment-0) | 02F0F3 |
| [Корень на промежутке](https://met3ger.github.io/openmath/#task/v1-7-radical-0) | 9029F5 |
| [Знаки выражений](https://met3ger.github.io/openmath/#task/v1-7-sign-0) | 453B45 |
| [Порядок десятичных дробей](https://met3ger.github.io/openmath/#task/v1-7-decimal-0) | 983402 |
| [Какая точка соответствует корню](https://met3ger.github.io/openmath/#task/v1-7-rootpoint-0) | 9DCF4D |
| [Оценка выражения с одной переменной](https://met3ger.github.io/openmath/#task/v1-7-compare-0) | A796FE |
| [Отрицательная разность](https://met3ger.github.io/openmath/#task/v1-7-order-0) | 3ACC7D |
| [Целые границы дроби](https://met3ger.github.io/openmath/#task/v1-7-bounds-0) | F2CF43 |
| [Дробь на отрезке](https://met3ger.github.io/openmath/#task/v1-7-fractionpoint-0) | 73D345 |

## № 8 · Выражения

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Произведение и частное степеней](https://met3ger.github.io/openmath/#task/v1-8-powers-0) | F89C42 |
| [Степень степени](https://met3ger.github.io/openmath/#task/v1-8-nested-0) | 75A243 |
| [Произведение и частное корней](https://met3ger.github.io/openmath/#task/v1-8-roots-0) | B7F941 |
| [Квадрат суммы с корнем](https://met3ger.github.io/openmath/#task/v1-8-expand-0) | F36046 |
| [Полный квадрат](https://met3ger.github.io/openmath/#task/v1-8-square-0) | 238A42 |
| [Корень из квадрата](https://met3ger.github.io/openmath/#task/v1-8-module-0) | ED0F47 |
| [Степени нескольких переменных](https://met3ger.github.io/openmath/#task/v1-8-variables-0) | 1B7BF7 |
| [Отрицательная степень](https://met3ger.github.io/openmath/#task/v1-8-negative-0) | D29804 |
| [Степени чисел](https://met3ger.github.io/openmath/#task/v1-8-numeric-0) | 19C376 |
| [Сопряжённые выражения](https://met3ger.github.io/openmath/#task/v1-8-conjugate-0) | A7BC0A |
| [Раскрытие скобок с корнями](https://met3ger.github.io/openmath/#task/v1-8-distribute-0) | 3A65F7 |
| [Квадрат корня в дроби](https://met3ger.github.io/openmath/#task/v1-8-fraction-0) | 70D149 |
| [Корень из произведения степеней](https://met3ger.github.io/openmath/#task/v1-8-rootpower-0) | 52A077 |
| [Сопряжённые знаменатели](https://met3ger.github.io/openmath/#task/v1-8-rationalize-0) | A63D02 |

## № 10 · Вероятность

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Противоположное событие](https://met3ger.github.io/openmath/#task/v1-10-complement-0) | AD5102 |
| [Относительная частота](https://met3ger.github.io/openmath/#task/v1-10-frequency-0) | FD6745 |
| [Жеребьёвка](https://met3ger.github.io/openmath/#task/v1-10-order-0) | AF1E46 |
| [Выбор без возвращения](https://met3ger.github.io/openmath/#task/v1-10-conditional-0) | 7407F8 |
| [Бросок с известным итогом](https://met3ger.github.io/openmath/#task/v1-10-coin-0) | F02B46 |
| [Благоприятные исходы](https://met3ger.github.io/openmath/#task/v1-10-simple-0) | 98F2BF |
| [Дерево вероятностей](https://met3ger.github.io/openmath/#task/v1-10-tree-0) | 3E7FF9 |
| [Диаграмма Эйлера · объединение](https://met3ger.github.io/openmath/#task/v1-10-union-0) | 0C154A |
| [Диаграмма Эйлера · пересечение](https://met3ger.github.io/openmath/#task/v1-10-intersection-0) | 0C154A |
| [Диаграмма Эйлера · разность событий](https://met3ger.github.io/openmath/#task/v1-10-only-0) | 0C154A |
| [Диаграмма Эйлера · дополнение объединения](https://met3ger.github.io/openmath/#task/v1-10-outside-0) | 0C154A |
| [Два броска кубика](https://met3ger.github.io/openmath/#task/v1-10-dice-0) | 27FFA4 |

## № 11 · Графики

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Знаки k и b](https://met3ger.github.io/openmath/#task/v1-11-lines-0) | 4041A0 |
| [Знаки a и c](https://met3ger.github.io/openmath/#task/v1-11-parabolas-0) | FADB4B |
| [Разные виды функций](https://met3ger.github.io/openmath/#task/v1-11-mixed-0) | 5D5DA2 |

## № 12 · Формулы

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Перевод температуры](https://met3ger.github.io/openmath/#task/v1-12-convert-0) | F42F42 |
| [Выразить множитель](https://met3ger.github.io/openmath/#task/v1-12-power-0) | 494C47 |
| [Перевод в градусы Фаренгейта](https://met3ger.github.io/openmath/#task/v1-12-fahrenheit-0) | 510C4E |
| [Скорость по энергии](https://met3ger.github.io/openmath/#task/v1-12-kinetic-0) | 4B2C4D |
| [Масса по энергии](https://met3ger.github.io/openmath/#task/v1-12-potential-0) | 533D41 |
| [Сила Архимеда](https://met3ger.github.io/openmath/#task/v1-12-volume-0) | 44D347 |
| [Радиус по ускорению](https://met3ger.github.io/openmath/#task/v1-12-acceleration-0) | CA6040 |
| [Диагональ по площади](https://met3ger.github.io/openmath/#task/v1-12-diagonal-0) | 2AFEF1 |
| [Фиксированная и переменная стоимость](https://met3ger.github.io/openmath/#task/v1-12-cost-0) | 0A4D44 |

## № 13 · Неравенства

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Линейное неравенство](https://met3ger.github.io/openmath/#task/v1-13-linear-0) | 72B7F0 |
| [Квадратное неравенство](https://met3ger.github.io/openmath/#task/v1-13-quadratic-0) | 2FAC43 |
| [Знак произведения](https://met3ger.github.io/openmath/#task/v1-13-product-0) | 37EB4D |
| [От рисунка к неравенству](https://met3ger.github.io/openmath/#task/v1-13-reverse-0) | 4F79F5 |
| [Система с двумя нижними границами](https://met3ger.github.io/openmath/#task/v1-13-same-0) | 244745 |
| [Совместность условий](https://met3ger.github.io/openmath/#task/v1-13-empty-0) | C29246 |
| [Нестрогое квадратное неравенство](https://met3ger.github.io/openmath/#task/v1-13-closed-0) | E34C05 |

## № 14 · Последовательности

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Два известных члена](https://met3ger.github.io/openmath/#task/v1-14-two-0) | A55400 |
| [Рост в несколько раз](https://met3ger.github.io/openmath/#task/v1-14-growth-0) | A3E245 |
| [Период полураспада](https://met3ger.github.io/openmath/#task/v1-14-decay-0) | ACC044 |
| [Первый член ниже порога](https://met3ger.github.io/openmath/#task/v1-14-threshold-0) | 4C0E02 |
| [Равномерное охлаждение](https://met3ger.github.io/openmath/#task/v1-14-cool-0) | AC63F5 |
| [Торможение · сумма прогрессии](https://met3ger.github.io/openmath/#task/v1-14-brake-0) | 22B640 |
| [Разгон · сумма прогрессии](https://met3ger.github.io/openmath/#task/v1-14-sum-0) | 170FFF |

## № 15 · Треугольники

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Гипотенуза](https://met3ger.github.io/openmath/#task/v1-15-hyp-0) | 760E4B |
| [Катет](https://met3ger.github.io/openmath/#task/v1-15-leg-0) | 760845 |
| [Острые углы](https://met3ger.github.io/openmath/#task/v1-15-acute-0) | D4F4F0 |
| [Равнобедренный треугольник](https://met3ger.github.io/openmath/#task/v1-15-equal-0) | DB94FB |
| [Биссектриса](https://met3ger.github.io/openmath/#task/v1-15-half-0) | 39A249 |
| [Равносторонний треугольник](https://met3ger.github.io/openmath/#task/v1-15-height-0) | 4E59F7 |
| [Синус](https://met3ger.github.io/openmath/#task/v1-15-sin-0) | 20BC46 |
| [Косинус](https://met3ger.github.io/openmath/#task/v1-15-cos-0) | C3A5F2 |
| [Тангенс и катет](https://met3ger.github.io/openmath/#task/v1-15-tan-0) | 08FD08 |
| [Катет по синусу](https://met3ger.github.io/openmath/#task/v1-15-inverse-0) | B972FB |
| [Площадь по высоте](https://met3ger.github.io/openmath/#task/v1-15-area-0) | 22C21A |
| [Площадь через синус](https://met3ger.github.io/openmath/#task/v1-15-sinearea-0) | 86F9F5 |
| [Сумма углов](https://met3ger.github.io/openmath/#task/v1-15-third-0) | 32B7F7 |
| [Угол при высоте](https://met3ger.github.io/openmath/#task/v1-15-foot-0) | AA90F7 |
| [Средняя линия](https://met3ger.github.io/openmath/#task/v1-15-midline-0) | 97C0BA |
| [Площадь по катетам](https://met3ger.github.io/openmath/#task/v1-15-legs-0) | 916443 |

## № 16 · Окружность

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Вписанный угол](https://met3ger.github.io/openmath/#task/v1-16-inscribed-0) | 473A79 |
| [Пересечение диаметров](https://met3ger.github.io/openmath/#task/v1-16-diameters-0) | 5ED7FC |
| [Угол над диаметром](https://met3ger.github.io/openmath/#task/v1-16-diameter-0) | 9F8E45 |
| [Две касательные](https://met3ger.github.io/openmath/#task/v1-16-tangent-0) | EC1F63 |
| [Вписанный четырёхугольник](https://met3ger.github.io/openmath/#task/v1-16-cyclic-0) | C2DCFD |
| [Описанный четырёхугольник](https://met3ger.github.io/openmath/#task/v1-16-around-0) | 709006 |
| [Вписанная окружность и площадь](https://met3ger.github.io/openmath/#task/v1-16-radius-0) | 239EF1 |
| [Радиус по теореме синусов](https://met3ger.github.io/openmath/#task/v1-16-circum-0) | F216F4 |
| [Окружность в правильном треугольнике](https://met3ger.github.io/openmath/#task/v1-16-regular-0) | 41D84A |
| [Квадрат вокруг круга](https://met3ger.github.io/openmath/#task/v1-16-square-0) | 7D797D |
| [Описанная окружность и треугольник](https://met3ger.github.io/openmath/#task/v1-16-regularouter-0) | E566FC |
| [Квадрат в окружности](https://met3ger.github.io/openmath/#task/v1-16-squareouter-0) | CF5BF1 |
| [Касание двух оснований](https://met3ger.github.io/openmath/#task/v1-16-trapezoid-0) | F794FE |
| [Углы над одной дугой](https://met3ger.github.io/openmath/#task/v1-16-same-0) | 847AFF |
| [Площадь вписанного прямоугольника](https://met3ger.github.io/openmath/#task/v1-16-rect-0) | 967D41 |

## № 17 · Четырёхугольники

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Диагонали параллелограмма](https://met3ger.github.io/openmath/#task/v1-17-diag-0) | F77141 |
| [Углы параллелограмма](https://met3ger.github.io/openmath/#task/v1-17-parallelogram-0) | E63248 |
| [Диагональ квадрата](https://met3ger.github.io/openmath/#task/v1-17-square-0) | FA194C |
| [Площадь ромба](https://met3ger.github.io/openmath/#task/v1-17-rhombus-0) | C6D6F9 |
| [Высота ромба](https://met3ger.github.io/openmath/#task/v1-17-height-0) | 12BC49 |
| [Биссектриса в ромбе](https://met3ger.github.io/openmath/#task/v1-17-angle-0) | 9764FC |
| [Углы трапеции](https://met3ger.github.io/openmath/#task/v1-17-trapezoid-0) | 4F5745 |
| [Основание равнобедренной трапеции](https://met3ger.github.io/openmath/#task/v1-17-base-0) | 1F937D |
| [Средняя линия и диагональ](https://met3ger.github.io/openmath/#task/v1-17-split-0) | 146E47 |
| [Высоты параллелограмма](https://met3ger.github.io/openmath/#task/v1-17-heights-0) | 925604 |
| [Угол между диагоналями](https://met3ger.github.io/openmath/#task/v1-17-rectangle-0) | 9C43F6 |
| [Биссектриса параллелограмма](https://met3ger.github.io/openmath/#task/v1-17-bisector-0) | E13348 |
| [Сумма углов трапеции](https://met3ger.github.io/openmath/#task/v1-17-sumangles-0) | 3A1E7F |
| [Высота по диагонали трапеции](https://met3ger.github.io/openmath/#task/v1-17-projection-0) | 427144 |
| [Большее основание](https://met3ger.github.io/openmath/#task/v1-17-larger-0) | D5D947 |
| [Площадь по диагоналям](https://met3ger.github.io/openmath/#task/v1-17-rhombdiag-0) | 465D48 |
| [Расстояние до середины стороны](https://met3ger.github.io/openmath/#task/v1-17-midpoint-0) | 85B940 |
| [Меньшая диагональ ромба](https://met3ger.github.io/openmath/#task/v1-17-small-0) | DEE4F1 |
| [Высота и диагональ ромба](https://met3ger.github.io/openmath/#task/v1-17-perp-0) | AEE74D |
| [Площадь параллелограмма](https://met3ger.github.io/openmath/#task/v1-17-area-0) | B08979 |

## № 18 · Клетчатая бумага

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Площадь трапеции](https://met3ger.github.io/openmath/#task/v1-18-trap-0) | 383C46 |
| [Средняя линия трапеции](https://met3ger.github.io/openmath/#task/v1-18-mid-0) | 45A5FF |
| [Площадь параллелограмма](https://met3ger.github.io/openmath/#task/v1-18-para-0) | 566A4E |
| [Площадь ромба](https://met3ger.github.io/openmath/#task/v1-18-diamond-0) | 704DB1 |
| [Большая диагональ ромба](https://met3ger.github.io/openmath/#task/v1-18-large-0) | 1C594B |
| [Средняя линия треугольника](https://met3ger.github.io/openmath/#task/v1-18-triangle-0) | D2D94B |
| [Больший катет](https://met3ger.github.io/openmath/#task/v1-18-long-0) | ED1F0E |
| [Расстояние между точками](https://met3ger.github.io/openmath/#task/v1-18-distance-0) | FF5073 |
| [Отношение площадей кругов](https://met3ger.github.io/openmath/#task/v1-18-circles-0) | 6884FB |
| [Отношение отрезков](https://met3ger.github.io/openmath/#task/v1-18-ratio-0) | 0FD2F4 |
| [Длина наклонного отрезка](https://met3ger.github.io/openmath/#task/v1-18-segment-0) | C07243 |

## № 19 · Утверждения

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Свойства фигур](https://met3ger.github.io/openmath/#task/v1-19-facts-0) | 45B944 |
| [Несколько утверждений · тренировка](https://met3ger.github.io/openmath/#task/v1-19-multiple-0) | 59CF4E |

## № 20 · Алгебра

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Кубическое уравнение](https://met3ger.github.io/openmath/#task/v1-20-cubic-0) | 4AF24D |
| [Разность квадратов](https://met3ger.github.io/openmath/#task/v1-20-fourth-0) | 478148 |
| [Биквадратное уравнение со сдвигом](https://met3ger.github.io/openmath/#task/v1-20-shift-0) | 571126 |
| [Общий множитель](https://met3ger.github.io/openmath/#task/v1-20-factor-0) | 9947F1 |
| [Замена в дробном уравнении](https://met3ger.github.io/openmath/#task/v1-20-reciprocal-0) | 758215 |
| [Сумма квадратов](https://met3ger.github.io/openmath/#task/v1-20-squares-0) | B3F219 |
| [Область определения корня](https://met3ger.github.io/openmath/#task/v1-20-domain-0) | 4BCAFD |
| [Система · сложение](https://met3ger.github.io/openmath/#task/v1-20-system-0) | 7CB2F7 |
| [Система · подстановка](https://met3ger.github.io/openmath/#task/v1-20-substitute-0) | 8E6FA9 |
| [Пропорциональные левые части](https://met3ger.github.io/openmath/#task/v1-20-proportional-0) | 817AD0 |
| [Неравенство с кратным корнем](https://met3ger.github.io/openmath/#task/v1-20-intervals-0) | F5A849 |
| [Произведение трёхчленов](https://met3ger.github.io/openmath/#task/v1-20-quartic-0) | 166F42 |
| [Неравенство с корнем в коэффициенте](https://met3ger.github.io/openmath/#task/v1-20-irrational-0) | D2F0FF |
| [Дробное неравенство](https://met3ger.github.io/openmath/#task/v1-20-rational-0) | C62D48 |
| [Кубическое уравнение · группировка](https://met3ger.github.io/openmath/#task/v1-20-grouping-0) | C0EC49 |
| [Биквадратное · иррациональные корни](https://met3ger.github.io/openmath/#task/v1-20-surds-0) | 154A3F |
| [Замена на обратную величину](https://met3ger.github.io/openmath/#task/v1-20-inverse-0) | 7A30BC |
| [Дробь и линейное выражение](https://met3ger.github.io/openmath/#task/v1-20-compare-0) | D842F6 |
| [Сравнение обратных величин](https://met3ger.github.io/openmath/#task/v1-20-inverses-0) | A5ABF3 |
| [Полный квадрат в числителе](https://met3ger.github.io/openmath/#task/v1-20-squaretop-0) | CDC8F5 |
| [Сравнение x и дроби с x в знаменателе](https://met3ger.github.io/openmath/#task/v1-20-dividebyx-0) | 6FF9F5 |
| [Сокращение дроби и ОДЗ](https://met3ger.github.io/openmath/#task/v1-20-cancel-0) | A510D6 |
| [Отрицательный числитель](https://met3ger.github.io/openmath/#task/v1-20-negative-0) | C62D48 |
| [Два трёхчлена с общим корнем](https://met3ger.github.io/openmath/#task/v1-20-shared-0) | 2A0B4A |
| [Выражение по условию](https://met3ger.github.io/openmath/#task/v1-20-expression-0) | E06DFB |

## № 21 · Текстовые задачи

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Велопробег](https://met3ger.github.io/openmath/#task/v1-21-bike-0) | CB584C |
| [Два автомобиля](https://met3ger.github.io/openmath/#task/v1-21-car-0) | 1A11FD |
| [Остановка в пути](https://met3ger.github.io/openmath/#task/v1-21-stop-0) | 68C109 |
| [Производительность](https://met3ger.github.io/openmath/#task/v1-21-work-0) | 7DCBF1 |
| [Заполнение резервуара](https://met3ger.github.io/openmath/#task/v1-21-pipe-0) | 44CB75 |
| [Разница времени на реке](https://met3ger.github.io/openmath/#task/v1-21-river-0) | 40EE48 |
| [Два участка реки](https://met3ger.github.io/openmath/#task/v1-21-barge-0) | DE784F |
| [Рейс со стоянкой](https://met3ger.github.io/openmath/#task/v1-21-boat-0) | 3FBD07 |
| [Плот и лодка](https://met3ger.github.io/openmath/#task/v1-21-raft-0) | 2AEB4E |
| [Встреча с остановкой](https://met3ger.github.io/openmath/#task/v1-21-meet-0) | 30AC04 |
| [Круговая трасса](https://met3ger.github.io/openmath/#task/v1-21-track-0) | 1CAC40 |
| [Поезд и пешеход](https://met3ger.github.io/openmath/#task/v1-21-train-0) | ADA209 |
| [Две половины пути](https://met3ger.github.io/openmath/#task/v1-21-halves-0) | 1D4AF7 |
| [Средняя скорость на трёх участках](https://met3ger.github.io/openmath/#task/v1-21-segments-0) | 60CF49 |
| [Одновременный финиш](https://met3ger.github.io/openmath/#task/v1-21-simultaneous-0) | 4CD6F9 |
| [Сушка фруктов](https://met3ger.github.io/openmath/#task/v1-21-dry-0) | A09B46 |
| [Два раствора](https://met3ger.github.io/openmath/#task/v1-21-mixing-0) | BA1943 |

## № 22 · Построение графика

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Ломаная из трёх частей](https://met3ger.github.io/openmath/#task/v1-22-broken-0) | 13A5FD |
| [Прямая и парабола](https://met3ger.github.io/openmath/#task/v1-22-piece-0) | 90FF4E |
| [Гипербола и парабола](https://met3ger.github.io/openmath/#task/v1-22-hyper-0) | 46EEF6 |
| [Модуль квадратного трёхчлена](https://met3ger.github.io/openmath/#task/v1-22-absolute-0) | C0BD4C |
| [Квадрат и модуль](https://met3ger.github.io/openmath/#task/v1-22-symmetric-0) | 675547 |
| [Произведение x и модуля](https://met3ger.github.io/openmath/#task/v1-22-odd-0) | F486F7 |
| [Выколотая точка и горизонталь](https://met3ger.github.io/openmath/#task/v1-22-hole-0) | D35EB0 |
| [Выколотая точка и прямая y = kx](https://met3ger.github.io/openmath/#task/v1-22-slope-0) | 152E49 |
| [Модуль разности и гипербола](https://met3ger.github.io/openmath/#task/v1-22-max-0) | 158C7B |

## № 23 · Геометрия · расчёт

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Высота к гипотенузе](https://met3ger.github.io/openmath/#task/v1-23-altitude-0) | 286410 |
| [Проекция катета](https://met3ger.github.io/openmath/#task/v1-23-projection-0) | 9CB749 |
| [Прямая внутри треугольника](https://met3ger.github.io/openmath/#task/v1-23-parallel-0) | 5BE0F9 |
| [Сторона по радиусу](https://met3ger.github.io/openmath/#task/v1-23-sine-0) | AE3B14 |
| [Биссектриса параллелограмма](https://met3ger.github.io/openmath/#task/v1-23-bisector-0) | CF5F48 |
| [Высота ромба](https://met3ger.github.io/openmath/#task/v1-23-rhomb-0) | B5384B |
| [Углы ромба](https://met3ger.github.io/openmath/#task/v1-23-rhombangles-0) | EEF3FC |
| [Сечение трапеции](https://met3ger.github.io/openmath/#task/v1-23-section-0) | 55CB45 |
| [Пересечение диагоналей](https://met3ger.github.io/openmath/#task/v1-23-diagonal-0) | 2DD84F |
| [Две биссектрисы трапеции](https://met3ger.github.io/openmath/#task/v1-23-pair-0) | 5A2C47 |
| [Боковые стороны и высота](https://met3ger.github.io/openmath/#task/v1-23-leg-0) | 92214F |
| [Расстояние до хорды](https://met3ger.github.io/openmath/#task/v1-23-chord-0) | DD14BB |
| [Касание стороны треугольника](https://met3ger.github.io/openmath/#task/v1-23-touch-0) | D5F808 |
| [Окружность на высоте](https://met3ger.github.io/openmath/#task/v1-23-rectangle-0) | 2E1F4A |

## № 24 · Геометрия · доказательство

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Подобие в трапеции](https://met3ger.github.io/openmath/#task/v1-24-parallel-0) | BE9A49 |
| [Центральная симметрия](https://met3ger.github.io/openmath/#task/v1-24-center-0) | D2ED10 |
| [Встреча биссектрис](https://met3ger.github.io/openmath/#task/v1-24-middle-0) | C7AA3F |
| [Доказательство свойства биссектрисы](https://met3ger.github.io/openmath/#task/v1-24-half-0) | 4E334E |
| [Сумма площадей в параллелограмме](https://met3ger.github.io/openmath/#task/v1-24-area-0) | BD4A4E |
| [Площади и средняя линия](https://met3ger.github.io/openmath/#task/v1-24-trapezoid-0) | 7A5DF6 |
| [Равновеликие треугольники](https://met3ger.github.io/openmath/#task/v1-24-opposite-0) | 2EF3D2 |
| [Равноудалённость от прямых](https://met3ger.github.io/openmath/#task/v1-24-distance-0) | D57685 |
| [Общая хорда окружностей](https://met3ger.github.io/openmath/#task/v1-24-circles-0) | C60AED |
| [Общая касательная](https://met3ger.github.io/openmath/#task/v1-24-tangent-0) | 51ABBB |
| [Признак вписанного четырёхугольника](https://met3ger.github.io/openmath/#task/v1-24-cyclic-0) | 613B4F |
| [Высоты и вписанные углы](https://met3ger.github.io/openmath/#task/v1-24-feet-0) | DFBC4D |
| [Продолжения сторон](https://met3ger.github.io/openmath/#task/v1-24-extensions-0) | B81A7C |
| [Середина боковой стороны](https://met3ger.github.io/openmath/#task/v1-24-side-0) | ABC508 |
| [Высоты тупоугольного треугольника](https://met3ger.github.io/openmath/#task/v1-24-obtuse-0) | B35E5A |

## № 25 · Сложная геометрия

| Тренировка | Пример ФИПИ |
| --- | --- |
| [Ортоцентр и полуокружность](https://met3ger.github.io/openmath/#task/v1-25-ortho-0) | 26684F |
| [Радиус и перпендикуляр](https://met3ger.github.io/openmath/#task/v1-25-circum-0) | 10B970 |
| [Биссектриса делит высоту](https://met3ger.github.io/openmath/#task/v1-25-inradius-0) | C18F47 |
| [Медиана и биссектриса](https://met3ger.github.io/openmath/#task/v1-25-median-0) | 994A4D |
| [Внешнее касание окружностей](https://met3ger.github.io/openmath/#task/v1-25-external-0) | BE20F1 |
| [Подобие и секущие](https://met3ger.github.io/openmath/#task/v1-25-secants-0) | 27E2F1 |
| [Две точки и касание луча](https://met3ger.github.io/openmath/#task/v1-25-tangent-0) | B83171 |
| [Расстояние до секущей](https://met3ger.github.io/openmath/#task/v1-25-tangentline-0) | 26D14E |
| [Продолжения боковых сторон](https://met3ger.github.io/openmath/#task/v1-25-righttrap-0) | 4D1DBB |
| [Трапеция с вписанным кругом](https://met3ger.github.io/openmath/#task/v1-25-inscribed-0) | 51A343 |
| [Середины противоположных сторон](https://met3ger.github.io/openmath/#task/v1-25-bases-0) | 9B51F6 |
| [Биссектриса через середину стороны](https://met3ger.github.io/openmath/#task/v1-25-bisector-0) | 8D9E03 |
| [Центр вписанной окружности](https://met3ger.github.io/openmath/#task/v1-25-center-0) | 701E1F |
| [Диаметр и два угла](https://met3ger.github.io/openmath/#task/v1-25-diameter-0) | BD1CD0 |
| [Пересекающиеся хорды](https://met3ger.github.io/openmath/#task/v1-25-chords-0) | A172F9 |
