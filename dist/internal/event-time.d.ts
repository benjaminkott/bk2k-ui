/** The number of the day `yyyy-mm-dd` since 1970-01-01. */
export declare const dayNumber: (iso: string) => number;
/** The day `yyyy-mm-dd` of a day number. */
export declare const dayOfNumber: (n: number) => string;
/** Minutes since 1970-01-01 (local wall clock) of `yyyy-mm-ddThh:mm`, or NaN. */
export declare function minutesOf(value: string): number;
/** Date (`yyyy-mm-dd`) and wall-clock minutes of the instant `ms` in the IANA zone `zone`; the zone of the browser when unset or unknown. */
export declare function wallClock(ms: number, zone: string | undefined): {
    date: string;
    minute: number;
};
/** Minutes (wall clock) of an event time. A time with an offset or `Z` is converted to `zone`; a time without one is a wall-clock time. */
export declare function eventMinutes(value: string, zone: string | undefined): number;
/** The `yyyy-mm-ddThh:mm` of a minute count. */
export declare function stampOf(abs: number): string;
/** The instant (ms) of the wall-clock minute `minute` (since 1970-01-01) in the zone `zone`. */
export declare function zonedInstant(minute: number, zone: string | undefined): number;
/**
 * Moves an event time by `delta` wall-clock minutes in `zone` and keeps the form of the value. A day (`yyyy-mm-dd`)
 * moves by whole days and stays a day. A time without an offset moves its wall clock. A time with an offset or `Z`
 * moves in `zone` and keeps its offset (the same instant in the same notation). The seconds stay. An empty or
 * unknown value stays as it is.
 */
export declare function shiftEventTime(value: string, delta: number, zone: string | undefined): string;
//# sourceMappingURL=event-time.d.ts.map