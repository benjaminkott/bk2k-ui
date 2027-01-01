/** The loudness at one place of a sound: an amplitude from 0 to 1, or the lowest and the highest sample (-1 to 1). */
export type AudioPeak = number | readonly [low: number, high: number];
/** A peak as one amplitude from 0 to 1. A value that is not a number is silence. */
export declare function amplitude(peak: AudioPeak): number;
/**
 * Puts `values` into `count` bars. Each bar shows the loudest value of its part, so a short peak stays visible. `total`
 * is the number of values of the whole sound, when only its start is there. The result then has fewer bars.
 */
export declare function toBars(values: ArrayLike<number>, count: number, total?: number): number[];
/** Puts `values` into `count` columns, as `toBars` does. Each column shows the average of its part. */
export declare function toMeans(values: ArrayLike<number>, count: number): number[];
/** The time of a sound as a clock. A short one has tenths of a second ("0.4 / 1.4s"), a longer one minutes ("0:12 / 1:30"). */
export declare function audioClock(locale: string, current: number, duration: number): string;
/** One length of time as `audioClock` writes it. */
export declare function audioLength(locale: string, time: number): string;
/** A time for a screen reader: "1.4 seconds". */
export declare const spokenSeconds: (locale: string, time: number) => string;
//# sourceMappingURL=audio.d.ts.map