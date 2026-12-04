type Token = {
    slot: RegExp;
    fixed?: undefined;
} | {
    fixed: string;
    slot?: undefined;
};
/** The tokens of a mask: a slot (a pattern for one character) or fixed text. */
export declare function parseMask(mask: string): Token[];
/** The number of characters a mask takes. */
export declare function maskLength(mask: string): number;
/** True when the mask takes only digits (a numeric keyboard fits). */
export declare function maskIsNumeric(mask: string): boolean;
/**
 * The raw characters that `text` holds for the mask: the text can hold the fixed characters or not (paste,
 * autofill). The function drops characters that do not fit a slot.
 */
export declare function maskRaw(text: string, mask: string): string;
/** The text that shows `raw`: the fixed characters come before the next raw character, never after the last one. */
export declare function maskFormat(raw: string, mask: string): string;
/** The position in the formatted text after the first `count` raw characters. */
export declare function maskCaret(formatted: string, mask: string, count: number): number;
export {};
//# sourceMappingURL=mask.d.ts.map