// Сравниваем десятичные записи без округления до точности Number.
function decimal(raw) {
  const text = raw.trim().replace(",", ".").replace("−", "-");
  if (text.length > 64 || !/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text))
    return null;
  const [whole, tail = ""] = text.replace(/^[+-]/, "").split(".");
  const fraction = tail.replace(/0+$/, "");
  const number =
    (whole.replace(/^0+/, "") || "0") + (fraction ? "." + fraction : "");
  return text.startsWith("-") && number !== "0" ? "-" + number : number;
}
