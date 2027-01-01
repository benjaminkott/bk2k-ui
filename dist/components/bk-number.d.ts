import { BkElement } from "../internal/element.js";
/** The number of an attribute. An empty attribute has no number (`Number("")` is 0). */
declare const toNumber: (value: string | null) => number | undefined;
/**
 * A number, a percentage, an amount of money or a measure, in the locale the element renders in (closest `lang`).
 *
 * ```html
 * <bk-number value="12400"></bk-number>                           "12,400"
 * <bk-number value="0.463" percent digits="1"></bk-number>        "46.3%"
 * <bk-number value="19.9" currency="EUR"></bk-number>             "€19.90"
 * <bk-number value="12" unit="kilometer"></bk-number>             "12 km"
 * <bk-number value="12400" notation="compact"></bk-number>        "12.4K"
 * ```
 *
 * `percent` multiplies by 100: 0.46 is "46%". `currency` takes an ISO 4217 code, `unit` a unit of `Intl.NumberFormat`
 * (`kilometer`, `celsius`, `kilometer-per-hour`). Use one of the three. `digits` sets the number of decimals.
 *
 * `notation="compact"` shortens a number from 10,000. The exact number is the tooltip and the text for screen readers.
 *
 * The element renders a `<data value>` with its own writing direction. Content in the default slot shows while `value`
 * is missing or not a number, and for an unknown currency or unit.
 *
 * `bk-delta` shows a change, and `bk-stat` a figure with a label. `formatNumber` in `src/format.ts` is the same
 * formatting as a function.
 *
 * @slot - Fallback text for a missing or invalid number, currency or unit.
 * @csspart number - The `<data>` element.
 *
 * @tag bk-number
 * @a11y Screen readers announce the exact number, also with `notation="compact"`.
 */
export declare class BkNumber extends BkElement {
    static properties: {
        value: {
            converter: typeof toNumber;
        };
        percent: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        currency: {};
        unit: {};
        digits: {
            converter: typeof toNumber;
        };
        notation: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The number. */
    value: number | undefined;
    /** The number is a share: 0.46 shows "46%". */
    percent: boolean;
    /** Currency code (`EUR`, `USD`): the number is an amount of money. */
    currency: string | undefined;
    /** Unit of `Intl.NumberFormat` (`kilometer`, `celsius`, `kilometer-per-hour`): the number is a measure. */
    unit: string | undefined;
    /** The number of decimals (0 to 20). Default: as many as the number has, at most 3; a currency its own number, a percentage 0. */
    digits: number | undefined;
    /** `standard` (default) shows the full number; `compact` shortens from 10,000 (12.4K). */
    notation: "standard" | "compact";
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The exact text and the short one; undefined when the element cannot format the number. */
    private formatted;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-number": BkNumber;
    }
}
export {};
//# sourceMappingURL=bk-number.d.ts.map