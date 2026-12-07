import type { LocalizeController } from "../i18n.js";
import "#bk/i18n/parts/en/internal/counter.js";
import "#bk/i18n/parts/de/internal/counter.js";
import "#bk/i18n/parts/load/internal/counter.js";
/** The share of `maxlength` from which a character counter warns. */
export declare const COUNTER_WARN = 0.9;
/** `0` far from the limit, `1` from 90 % of `maxlength`, `2` at the limit or over it. */
export type CounterLevel = 0 | 1 | 2;
/** The level of a character counter. Without a valid `max` the level is always `0`. */
export declare function counterLevel(count: number, max: number | undefined): CounterLevel;
/**
 * The state of a character counter: the texts and the level. `update()` runs in `willUpdate()`. It
 * sets `live`, the polite announcement, once when the level rises (90 % of `maxlength`, then the
 * limit), and clears it when the level falls. With `announce` false (the first render) it stays silent. The count itself is in the description of the field.
 */
export declare class CounterState {
    level: CounterLevel;
    /** The text of the live region: "N characters left" when the level just rose, else "". */
    live: string;
    /** The visible counter text: `12 / 80`, or only the count. */
    visible: string;
    /** The description of the field: "12 of 80 characters". */
    label: string;
    update(i18n: LocalizeController, count: number, max: number | undefined, announce?: boolean): void;
}
//# sourceMappingURL=counter.d.ts.map