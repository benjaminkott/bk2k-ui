import type { PropertyDeclaration } from "lit";

/** Above this number of values, the comparison costs more than it saves: such data counts as changed. */
const LIMIT = 2000;

const isPlain = (value: object) => {
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

/** A copy of the lists, plain objects and dates. Everything else (elements, files, functions) stays the same reference. */
function copy(value: unknown, budget: { left: number }): unknown {
  if (--budget.left < 0) return undefined;
  if (typeof value !== "object" || value === null || Object.isFrozen(value)) return value;
  if (value instanceof Date) return new Date(value);
  if (Array.isArray(value)) return value.map((item) => copy(item, budget));
  if (!isPlain(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, copy(item, budget)]));
}

/** Whether two values have the same content. */
export function sameData(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (a instanceof Date) return b instanceof Date && a.getTime() === b.getTime();
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameData(item, b[i]));
  if (!isPlain(a) || !isPlain(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && sameData((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}

/** What a value contained when an element got it. An app can change a list in place and then set a copy of it. */
const contents = new WeakMap<object, unknown>();

/**
 * `hasChanged` for a property with data. A template of an app often makes a new list or object with the same content on
 * each render. The element then has nothing to do. It keeps the new object, but it does not render again.
 */
export const dataChanged: NonNullable<PropertyDeclaration["hasChanged"]> = (value: unknown, old: unknown) => {
  const before = typeof old === "object" && old !== null ? contents.get(old) : old;
  if (typeof value === "object" && value !== null) {
    if (value === old) return false;
    const budget = { left: LIMIT }, now = copy(value, budget);
    if (budget.left < 0) return true;
    contents.set(value, now);
    return before === undefined || !sameData(now, before);
  }
  return !Object.is(value, old);
};
