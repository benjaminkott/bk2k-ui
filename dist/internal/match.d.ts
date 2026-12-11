/** Whether `a` and `b` are the same text for a search in `locale` (case and accents ignored). */
export declare function sameText(a: string, b: string, locale?: string): boolean;
/**
 * Where the words of `query` occur in `label`, as ranges of `label`; null when a word is missing.
 * The match uses `Intl.Collator(locale, { sensitivity: "base", usage: "search" })`: "zurich" finds
 * "Zürich", and the rules of the locale apply (in Swedish "a" does not find "å"). In German the
 * plain letter also finds the umlaut: "zurich", "zuerich" and "zürich" all find "Zürich". The one text
 * match of the option lists (`<bk-combobox>`) and of the menus.
 */
export declare function matchRanges(label: string, query: string, locale?: string): [number, number][] | null;
/** Whether every word of `query` occurs in `text` (see `matchRanges`). */
export declare function matchesText(text: string, query: string, locale?: string): boolean;
/**
 * The label with each range of `matchRanges(label, query, locale)` in a `<mark>`, or the plain label when nothing
 * matches. The host styles `mark` (a token `--bk-<component>-match-color`).
 */
export declare function markMatches(label: string, query: string, locale?: string): unknown;
//# sourceMappingURL=match.d.ts.map