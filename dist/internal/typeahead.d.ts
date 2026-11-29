/**
 * Typeahead for lists (APG): repeated presses of one letter cycle through items starting with it;
 * typing a word jumps to the first item starting with it. The buffer resets after 500ms.
 *
 *   private typeahead = new Typeahead();
 *   const i = this.typeahead.find(e.key, labels, activeIndex, (i) => !items[i].disabled);
 */
export declare class Typeahead {
    private buffer;
    private timer?;
    /** True if `key` is a printable character typeahead should handle. */
    static accepts(e: KeyboardEvent): boolean;
    get active(): boolean;
    /** Index of the next match, or -1. */
    find(char: string, labels: string[], from: number, enabled?: (i: number) => boolean): number;
    reset(): void;
}
//# sourceMappingURL=typeahead.d.ts.map