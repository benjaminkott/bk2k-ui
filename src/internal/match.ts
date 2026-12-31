// The one text match of the option lists, the menus and the folder browser: case and accents do not count.
import { html } from "lit";

const collators = new Map<string, Intl.Collator>();

/** The search collator of a locale: case and accents do not count, but letters of their own in the locale do (å in Swedish). */
function collator(locale?: string) {
  const key = locale || "";
  let c = collators.get(key);
  if (!c) {
    c = new Intl.Collator(locale || undefined, { sensitivity: "base", usage: "search" });
    collators.set(key, c);
  }
  return c;
}

/** Languages in which a search collation reads "ü" as "ue": the plain letter ("zurich") must find it too. */
const lenientLanguages = new Set(["de"]);
const root = new Intl.Collator("en", { sensitivity: "base" });
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");

/**
 * Whether `a` and `b` match for a search in `locale`: the collator of the locale says so, or, in a language that
 * spells "ü" as "ue" (German), both are the same once the function removes the diacritics.
 */
function equal(a: string, b: string, locale?: string) {
  if (collator(locale).compare(a, b) === 0) return true;
  const language = (locale || "").split("-")[0].toLowerCase();
  return lenientLanguages.has(language) && root.compare(fold(a), fold(b)) === 0;
}

/**
 * Languages in which two texts of plain letters and digits match exactly when they are the same without the case. Not in
 * the list: Turkish, where i and ı are two letters.
 */
const plainLanguages = new Set(["en", "de", "fr", "es", "it", "nl", "pt", "sv", "da", "nb", "fi", "pl", "cs"]);
const isPlain = (s: string) => /^[a-z0-9 ]*$/i.test(s);

/** Characters with their combining marks: a match never splits "u" from its "¨". */
const units = (s: string) => s.match(/\P{M}\p{M}*/gu) ?? [];

/** Words of a query. */
const words = (query: string) => query.trim().split(/\s+/).filter(Boolean);

/** Whether `a` and `b` are the same text for a search in `locale` (case and accents ignored). */
export function sameText(a: string, b: string, locale?: string) {
  return equal(a.trim(), b.trim(), locale);
}

/**
 * Where the words of `query` occur in `label`, as ranges of `label`; null when a word is missing.
 * The match uses `Intl.Collator(locale, { sensitivity: "base", usage: "search" })`: "zurich" finds
 * "Zürich", and the rules of the locale apply (in Swedish "a" does not find "å"). In German the
 * plain letter also finds the umlaut: "zurich", "zuerich" and "zürich" all find "Zürich". The one text
 * match of the option lists (`<bk-combobox>`) and of the menus.
 */
export function matchRanges(label: string, query: string, locale?: string): [number, number][] | null {
  const q = words(query);
  if (!q.length) return [];
  // Thousands of options for each key: plain texts need no collator.
  if (isPlain(label) && isPlain(query) && plainLanguages.has((locale || "").split("-")[0].toLowerCase())) {
    const text = label.toLowerCase(), plain: [number, number][] = [];
    for (const w of q) {
      const at = text.indexOf(w.toLowerCase());
      if (at < 0) return null;
      plain.push([at, at + w.length]);
    }
    return merge(plain);
  }
  const parts = units(label);
  const at: number[] = [0];
  for (const p of parts) at.push(at[at.length - 1] + p.length);
  const ranges: [number, number][] = [];
  for (const w of q) {
    const n = units(w).length;
    // A unit can stand for two letters ("ß" for "ss") or two units for one: try the lengths around the word's.
    const lengths = [n, n - 1, n + 1].filter((l) => l > 0);
    let found: [number, number] | null = null;
    for (let s = 0; s < parts.length && !found; s++) {
      for (const l of lengths) {
        if (s + l > parts.length) continue;
        if (equal(label.slice(at[s], at[s + l]), w, locale)) {
          found = [at[s], at[s + l]];
          break;
        }
      }
    }
    if (!found) return null;
    ranges.push(found);
  }
  return merge(ranges);
}

/** The ranges in order, and those that touch as one. */
function merge(ranges: [number, number][]) {
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged.at(-1);
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  return merged;
}

/** Whether every word of `query` occurs in `text` (see `matchRanges`). */
export function matchesText(text: string, query: string, locale?: string) {
  return matchRanges(text, query, locale) !== null;
}

/**
 * The label with each range of `matchRanges(label, query, locale)` in a `<mark>`, or the plain label when nothing
 * matches. The host styles `mark` (a token `--bk-<component>-match-color`).
 */
export function markMatches(label: string, query: string, locale?: string): unknown {
  const ranges = matchRanges(label, query, locale);
  if (!ranges?.length) return label;
  const out: unknown[] = [];
  let pos = 0;
  for (const [a, b] of ranges) {
    out.push(label.slice(pos, a), html`<mark>${label.slice(a, b)}</mark>`);
    pos = b;
  }
  out.push(label.slice(pos));
  return out;
}
