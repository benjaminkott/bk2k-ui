const LIMIT = 2e3;
const isPlain = (value) => {
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};
function copy(value, budget) {
  if (--budget.left < 0)
    return void 0;
  if (typeof value !== "object" || value === null || Object.isFrozen(value))
    return value;
  if (value instanceof Date)
    return new Date(value);
  if (Array.isArray(value))
    return value.map((item) => copy(item, budget));
  if (!isPlain(value))
    return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, copy(item, budget)]));
}
function sameData(a, b) {
  if (Object.is(a, b))
    return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b)
    return false;
  if (a instanceof Date)
    return b instanceof Date && a.getTime() === b.getTime();
  if (Array.isArray(a))
    return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameData(item, b[i]));
  if (!isPlain(a) || !isPlain(b))
    return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && sameData(a[key], b[key]));
}
const contents = /* @__PURE__ */ new WeakMap();
const dataChanged = (value, old) => {
  const before = typeof old === "object" && old !== null ? contents.get(old) : old;
  if (typeof value === "object" && value !== null) {
    if (value === old)
      return false;
    const budget = { left: LIMIT }, now = copy(value, budget);
    if (budget.left < 0)
      return true;
    contents.set(value, now);
    return before === void 0 || !sameData(now, before);
  }
  return !Object.is(value, old);
};
export {
  dataChanged,
  sameData
};
//# sourceMappingURL=same-data.js.map
