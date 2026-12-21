import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-meter.js";
import "#bk/i18n/parts/de/components/bk-meter.js";
import "#bk/i18n/parts/load/components/bk-meter.js";
export type MeterTone = "info" | "success" | "warning" | "danger" | "attention";
/**
 * Tone of a value inside a range, as the native `<meter>` does: `low` and `high` split the range
 * into regions, and `optimum` shows which region is good. The optimum region is `success`, the
 * neighbouring region is `warning`, and the far region is `danger`. With the optimum in the middle, both outer
 * regions are `warning`.
 */
export declare function meterTone(o: {
    value: number;
    min?: number;
    max?: number;
    low?: number;
    high?: number;
    optimum?: number;
}): MeterTone;
/**
 * A gauge for a value within a known range (disk usage, quota, password strength), like the
 * native `<meter>`.
 *
 * `value`, `min`, `max`, `low`, `high` and `optimum` work as on the native element and select
 * the colour (`success`, `warning`, `danger`) automatically. Set `tone` to choose the colour yourself.
 *
 * For the progress of a task use `<bk-progress>` instead. Without a visible `label`, name it with
 * `aria-label` on the element.
 *
 * ```html
 * <bk-meter label="Storage" value="82" max="100" low="60" high="80" optimum="0" show-value></bk-meter>
 * ```
 *
 * `variant="ring"` draws the gauge as a small ring in the line of text (a context window in a
 * toolbar). The label names it for screen readers only. `show-value` shows the value after the ring
 * in the text colour of the tone. The default slot follows the value.
 *
 * @tag bk-meter
 * @slot - Extra text under the bar ("8.2 of 10 GB").
 * @csspart label - The label row.
 * @csspart track - The track (role="meter").
 * @csspart indicator - The filled part.
 * @cssprop --bk-meter-height - Bar height (default --bk-space-1-5; sm --bk-space-1, lg --bk-space-2-5).
 * @cssprop --bk-meter-track - Track colour (default --bk-track).
 * @cssprop --bk-meter-radius - Corner radius (default --bk-radius-full).
 * @cssprop --bk-meter-fill - Fill colour, overriding the tone.
 * @cssprop --bk-meter-{tone} - Fill per tone (default --bk-{tone}-solid; neutral --bk-text-muted).
 * @cssprop --bk-meter-label-color - Label colour (default --bk-text).
 * @cssprop --bk-meter-value-color - Value colour (default --bk-text-muted; ring: the tone's text colour).
 * @cssprop --bk-meter-{tone}-text - Value colour per tone in the ring (default --bk-{tone}-text; neutral --bk-text-muted).
 * @cssprop --bk-meter-ring-size - Diameter of the ring (default --bk-icon-sm; sm --bk-icon-xs, lg --bk-icon-md).
 * @cssprop --bk-meter-ring-width - Thickness of the ring (default a fifth of its size).
 * @a11y The track is a `meter` with `aria-valuenow`, the bounds and `aria-valuetext`. `label` names it, else `aria-label` on the element. The tone never conveys the meaning alone: the value is in the text.
 */
export declare class BkMeter extends LitElement {
    static properties: {
        value: {
            type: NumberConstructor;
        };
        min: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        low: {
            type: NumberConstructor;
        };
        high: {
            type: NumberConstructor;
        };
        optimum: {
            type: NumberConstructor;
        };
        tone: {
            reflect: boolean;
        };
        label: {};
        showValue: {
            type: BooleanConstructor;
            attribute: string;
        };
        valueText: {
            attribute: string;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The measured value, clamped to the range. */
    value: number;
    /** Lower bound (default 0). */
    min: number;
    /** Upper bound (default 1, as on the native element; set 100 for percentages). */
    max: number;
    /** Upper end of the low region. */
    low: number | undefined;
    /** Lower end of the high region. */
    high: number | undefined;
    /** The ideal value; it decides which region is good (default: the middle). */
    optimum: number | undefined;
    /** Fixed colour instead of the automatic one: `success`, `warning`, `danger`, `attention`, or `accent`/`neutral`. */
    tone: MeterTone | "accent" | "neutral" | undefined;
    /** Visible label and accessible name. */
    label: string;
    /** Shows the value (as a locale percentage of the range) next to the label. */
    showValue: boolean;
    /** Text for the value instead of the percentage, shown and announced ("8.2 of 10 GB"). */
    valueText: string | undefined;
    /** Bar height: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** `bar` (default) or `ring`: a small ring in the line of text. */
    variant: "bar" | "ring";
    private i18n;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    private get range();
    /** The tone in effect: `tone` if set, else derived from the regions. */
    get currentTone(): "accent" | "neutral" | MeterTone;
    protected willUpdate(changed: PropertyValues): void;
    private text;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-meter": BkMeter;
    }
}
//# sourceMappingURL=bk-meter.d.ts.map