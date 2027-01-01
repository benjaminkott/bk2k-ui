import { html } from "lit";
const collators = /* @__PURE__ */ new Map();
function collator(locale) {
  const key = locale || "";
  let c = collators.get(key);
  if (!c) {
    c = new Intl.Collator(locale || void 0, { sensitivity: "base", usage: "search" });
    collators.set(key, c);
  }
  return c;
}
const lenientLanguages = /* @__PURE__ */ new Set(["de"]);
const root = new Intl.Collator("en", { sensitivity: "base" });
const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "");
function equal(a, b, locale) {
  if (collator(locale).compare(a, b) === 0)
    return true;
  const language = (locale || "").split("-")[0].toLowerCase();
  return lenientLanguages.has(language) && root.compare(fold(a), fold(b)) === 0;
}
const plainLanguages = /* @__PURE__ */ new Set(["en", "de", "fr", "es", "it", "nl", "pt", "sv", "da", "nb", "fi", "pl", "cs"]);
const isPlain = (s) => /^[a-z0-9 ]*$/i.test(s);
const units = (s) => s.match(/\P{M}\p{M}*/gu) ?? [];
const words = (query) => query.trim().split(/\s+/).filter(Boolean);
function sameText(a, b, locale) {
  return equal(a.trim(), b.trim(), locale);
}
function matchRanges(label, query, locale) {
  const q = words(query);
  if (!q.length)
    return [];
  if (isPlain(label) && isPlain(query) && plainLanguages.has((locale || "").split("-")[0].toLowerCase())) {
    const text = label.toLowerCase(), plain = [];
    for (const w of q) {
      const at2 = text.indexOf(w.toLowerCase());
      if (at2 < 0)
        return null;
      plain.push([at2, at2 + w.length]);
    }
    return merge(plain);
  }
  const parts = units(label);
  const at = [0];
  for (const p of parts)
    at.push(at[at.length - 1] + p.length);
  const ranges = [];
  for (const w of q) {
    const n = units(w).length;
    const lengths = [n, n - 1, n + 1].filter((l) => l > 0);
    let found = null;
    for (let s = 0; s < parts.length && !found; s++) {
      for (const l of lengths) {
        if (s + l > parts.length)
          continue;
        if (equal(label.slice(at[s], at[s + l]), w, locale)) {
          found = [at[s], at[s + l]];
          break;
        }
      }
    }
    if (!found)
      return null;
    ranges.push(found);
  }
  return merge(ranges);
}
function merge(ranges) {
  ranges.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const r of ranges) {
    const last = merged.at(-1);
    if (last && r[0] <= last[1])
      last[1] = Math.max(last[1], r[1]);
    else
      merged.push([...r]);
  }
  return merged;
}
function matchesText(text, query, locale) {
  return matchRanges(text, query, locale) !== null;
}
function markMatches(label, query, locale) {
  const ranges = matchRanges(label, query, locale);
  if (!ranges?.length)
    return label;
  const out = [];
  let pos = 0;
  for (const [a, b] of ranges) {
    out.push(label.slice(pos, a), html`<mark>${label.slice(a, b)}</mark>`);
    pos = b;
  }
  out.push(label.slice(pos));
  return out;
}
export {
  markMatches,
  matchRanges,
  matchesText,
  sameText
};
//# sourceMappingURL=match.js.map
