/**
 * The Intl formatters of the library. `format.ts` (the public functions) and `charts/format.ts` (axes, data values)
 * build on them.
 */
/** The formatter of `key`. The first call makes it. */
export declare function cached<T>(key: string, make: () => T): T;
/** A cached Intl.NumberFormat for `locale` (English when the locale is invalid). Invalid options throw. */
export declare function numberFormat(locale: string, opts: Intl.NumberFormatOptions): Intl.NumberFormat;
/** A cached Intl.DateTimeFormat for `locale` (English when the locale is invalid). Invalid options throw. */
export declare function dateFormat(locale: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat;
/** Formats a share 0..1 as a percentage ("46 %" in German). */
export declare function formatPercent(locale: string, share: number, digits?: number): string;
/** A calendar day without a time ("2026-11-14"). Format it in UTC: in a zone west of UTC it is the day before. */
export declare const DATE_ONLY: RegExp;
//# sourceMappingURL=intl.d.ts.map