/**
 * `resolveRelative()` in an IANA time zone: "now" is the wall clock of `zone`, `now-1d/d` rounds to midnight there, and a
 * date or `yyyy-mm-ddThh:mm` is a wall-clock time there. The result is the real instant. Without a (known) zone it is the
 * browser's zone, as `resolveRelative()`.
 */
export declare function resolveInZone(value: string, now: Date, end: boolean, zone: string | undefined): Date | null;
/** The calendar day (`yyyy-mm-dd`) of an instant in `zone`; the browser's zone for none or an unknown one. */
export declare function dayInZone(d: Date, zone: string | undefined): string;
//# sourceMappingURL=time-zone.d.ts.map