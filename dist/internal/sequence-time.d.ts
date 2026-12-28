/** Times on the axis of a sequence: numbers in the unit of the app (seconds, frames), with `rate` units in one second. */
/** The next multiple of `step`, without float noise (0.1 + 0.2 gives 0.3). Without a positive `step` the time stays as it is. */
export declare function roundToStep(time: number, step: number): number;
/** The decimals of a step: 2 for 0.01, 0 for 1 (at most 3). */
export declare const decimals: (step: number) => number;
/** The units that the ruler counts as one second: a rate of 29.97 has 30 frames in each second of its timecode. */
export declare const countedRate: (rate: number) => number;
/** The distances between the ticks with a text (`major`) and between all ticks (`minor`). Both are at least as wide as the given widths, in units. */
export declare function rulerTicks(rate: number, step: number, majorMin: number, minorMin: number): {
    major: number;
    minor: number;
};
/** A time for a screen reader: "1 minute, 5.2 seconds". */
export declare function spokenTime(locale: string, seconds: number, digits: number): string;
//# sourceMappingURL=sequence-time.d.ts.map