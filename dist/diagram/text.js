import { CHARS, WIDTHS } from "./metrics.generated.js";
const INDEX = new Map([...CHARS].map((c, i) => [c, i]));
let tables;
const setTables = (t) => {
  tables = t;
};
const table = (key) => {
  const widths = tables?.[key] ?? WIDTHS[key];
  if (!widths)
    throw new Error(`no measurement for ${key} \u2014 run \`make fonts\``);
  return widths;
};
const keyOf = (face, weight) => `${face}-${weight >= 600 ? 600 : 400}`;
const sum = (s, size, widths, spacing, round) => {
  let total = 0;
  for (const c of s) {
    const i = INDEX.get(c);
    const advance = (i === void 0 ? 1e3 : widths[i] ?? 1e3) * size / 1e3;
    total += (round ? Math.round(advance) : advance) + spacing;
  }
  return total;
};
let measurer;
const setMeasurer = (m) => {
  measurer = m;
};
const measure = (s, size, face = "sans", weight = 400, spacing = 0) => {
  if (measurer)
    return measurer(s, size, face, weight) + spacing * [...s].length;
  const shipped = table(keyOf(face, weight));
  return Math.max(sum(s, size, shipped, spacing, false), sum(s, size, shipped, spacing, true));
};
const measureSet = (s, size, face = "sans", weight = 400) => measurer ? measurer(s, size, face, weight) : sum(s, size, table(keyOf(face, weight)), 0, false);
const PATH = /(?<=\/)/;
const PARTS = /(?<=[-/._])|(?<=[a-z])(?=[A-Z])/;
const pieces = (word, fits) => {
  const split = fits(word) ? [word] : word.split(PATH).flatMap((part) => fits(part) ? [part] : part.split(PARTS));
  return split.map((text, i) => ({ text, joined: i > 0 }));
};
const AFTER_ICON = /(?<![\uE000-\uF8FF]) (?!·)/;
const lines = (s, max, fits) => {
  const out = [];
  for (const paragraph of s.split("\n")) {
    let current = "";
    for (const piece of paragraph.split(AFTER_ICON).flatMap((w) => pieces(w, (t) => fits(t, max)))) {
      const next = current + (current && !piece.joined ? " " : "") + piece.text;
      if (current && !fits(next, max)) {
        out.push(current);
        current = piece.text;
      } else {
        current = next;
      }
    }
    out.push(current);
  }
  return out;
};
const byParts = (s, max, fits) => {
  const all = s.split(/(?<= ·) /);
  if (all.length < 2 || !all.every((p) => fits(p, max)))
    return void 0;
  const out = [];
  for (const p of all) {
    const last = out[out.length - 1];
    if (last !== void 0 && fits(`${last} ${p}`, max))
      out[out.length - 1] = `${last} ${p}`;
    else
      out.push(p);
  }
  return out;
};
const narrowest = (s, setting, at = PARTS) => Math.max(0, ...s.split(/(?<![\uE000-\uF8FF])\s+(?!·)/).flatMap((word) => word.split(at)).map((piece) => measure(piece, setting.size, setting.face, setting.weight, setting.spacing)));
const unbroken = (s, setting) => narrowest(s, setting, PATH);
const wrap = (s, max, setting, what) => {
  const width = (t) => measure(t, setting.size, setting.face, setting.weight, setting.spacing);
  const fits = (t, room) => width(t) <= room + 0.5;
  let out = lines(s, max, fits);
  const parted = out.length > 1 && !s.includes("\n") ? byParts(s, max, fits) : void 0;
  if (parted && parted.length <= out.length)
    return parted;
  const widow = out.length > 1 && width(out[out.length - 1] ?? "") < max / 3;
  if (widow && Number.isFinite(max)) {
    let [low, high] = [max / out.length, max];
    while (high - low > 1) {
      const mid = (low + high) / 2;
      const tried = lines(s, mid, fits);
      if (tried.length === out.length && tried.every((l) => fits(l, mid)))
        high = mid;
      else
        low = mid;
    }
    out = lines(s, high, fits);
  }
  for (const l of out) {
    if (!fits(l, max))
      throw new Error(`${what}: "${l}" is ${Math.ceil(width(l))} wide, and its box is ${Math.floor(max)}`);
  }
  return out;
};
const fit = (s, max, setting, what) => {
  const lines2 = wrap(s.replace(/\n/g, " "), Number.POSITIVE_INFINITY, setting, what);
  const one = lines2.join(" ");
  const w = measure(one, setting.size, setting.face, setting.weight, setting.spacing);
  if (w - max > 0.5 + 1e-6)
    throw new Error(`${what}: "${one}" is ${Math.ceil(w)} wide, and its room is ${Math.floor(max)}`);
  return one;
};
export {
  CHARS,
  byParts,
  fit,
  measure,
  measureSet,
  narrowest,
  setMeasurer,
  setTables,
  unbroken,
  wrap
};
//# sourceMappingURL=text.js.map
