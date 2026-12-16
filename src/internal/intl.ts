/**
 * The Intl formatters of the library. `format.ts` (the public functions) and `charts/format.ts` (axes, data values)
 * build on them.
 */

// Intl formatters are costly to create, so the module reuses them across every instance.
const cache = new Map<string, unknown>();

/** The formatter of `key`. The first call makes it. */
export function cached<T>(key: string, make: () => T): T {
  let f = cache.get(key) as T | undefined;
  if (!f) cache.set(key, (f = make()));
  return f;
}

/** A cached Intl.NumberFormat for `locale` (English when the locale is invalid). Invalid options throw. */
export function numberFormat(locale: string, opts: Intl.NumberFormatOptions): Intl.NumberFormat {
  return cached(`n|${locale}|${JSON.stringify(opts)}`, () => {
    try { return new Intl.NumberFormat(locale, opts); } catch { return new Intl.NumberFormat("en", opts); }
  });
}

/** A cached Intl.DateTimeFormat for `locale` (English when the locale is invalid). Invalid options throw. */
export function dateFormat(locale: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return cached(`d|${locale}|${JSON.stringify(opts)}`, () => {
    try { return new Intl.DateTimeFormat(locale, opts); } catch { return new Intl.DateTimeFormat("en", opts); }
  });
}

/** Formats a share 0..1 as a percentage ("46 %" in German). */
export function formatPercent(locale: string, share: number, digits = 0): string {
  return numberFormat(locale, { style: "percent", maximumFractionDigits: digits }).format(Number.isFinite(share) ? share : 0);
}

/** A calendar day without a time ("2026-11-14"). Format it in UTC: in a zone west of UTC it is the day before. */
export const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
