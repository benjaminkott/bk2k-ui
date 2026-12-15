/** Number helpers shared by bk-input-slider and bk-input-number. */
/** Number of decimals of a step, so values and labels keep its precision (0.05 → 2). */
export declare function stepDecimals(step: number): number;
/**
 * Clamps `value` into [min, max] and snaps it to the nearest step, counted from `min` (or from 0
 * without a finite `min`), like a native range input. `step` 0 does not snap. Bounds can be
 * ±Infinity.
 */
export declare function snapToStep(value: number, min: number, max: number, step: number): number;
/** Intl options that print a value with the precision of `step` (step 0: up to `maxDecimals`). */
export declare function stepFormat(step: number, maxDecimals?: number): Intl.NumberFormatOptions;
/**
 * Reads a number typed in `locale`: accepts the locale's decimal and group separators, a plain
 * "." as decimal mark where it cannot be a group separator, and the Unicode minus. The function
 * ignores units and other text around the number. Returns NaN for text without a number.
 */
export declare function parseNumber(text: string, locale: string): number;
//# sourceMappingURL=number.d.ts.map