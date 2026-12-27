import type { LocalizeController, MessageKey } from "../i18n.js";
import "#bk/i18n/parts/en/internal/counter.js";
import "#bk/i18n/parts/de/internal/counter.js";
import "#bk/i18n/parts/load/internal/counter.js";
/** The share of the limit from which a counter warns. */
export declare const COUNTER_WARN = 0.9;
/** `0` far from the limit, `1` from 90 % of the limit, `2` at the limit or over it. */
export type CounterLevel = 0 | 1 | 2;
/** The level of a counter. Without a valid `max` the level is always `0` (a removed attribute gives `null`). */
export declare function counterLevel(count: number, max: number | null | undefined): CounterLevel;
/**
 * The state of the counter of a field: the texts and the level. `update()` runs in `willUpdate()`. It
 * sets `live`, the polite announcement, once when the level rises (90 % of the limit, then the
 * limit), and clears it when the level falls. With `announce` false (the first render) it stays silent.
 * The count itself is in the description of the field. The counter counts characters. A field that counts
 * something else gives the keys of its own texts.
 */
export declare class CounterState {
    private labelKey;
    private leftKey;
    level: CounterLevel;
    /** The text of the live region: "N characters left" when the level just rose, else "". */
    live: string;
    /** The visible counter text: `12 / 80`, or only the count. */
    visible: string;
    /** The description of the field: "12 of 80 characters". */
    label: string;
    constructor(labelKey?: MessageKey, leftKey?: MessageKey);
    update(i18n: LocalizeController, count: number, max: number | null | undefined, announce?: boolean): void;
}
/** The counter at the end of the row below the box (`footEnd` of fieldTemplate). The control points aria-describedby at `counter`. */
export declare function counterTemplate(counter: CounterState): import("lit-html").TemplateResult<1>;
/** The colours of the counter: --bk-input-counter-color, -warning-color and -limit-color. */
export declare const counterStyles: import("lit").CSSResult;
//# sourceMappingURL=counter.d.ts.map