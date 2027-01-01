import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-scale.js";
import "#bk/i18n/parts/de/components/bk-scale.js";
/**
 * A scale with a pointer: how far a value is from where it belongs. The eye reads the direction and the distance. Use it for a
 * value that the user adjusts by hand while the scale follows (an exposure, an angle, the tension of a string).
 * For how full something is, use `<bk-meter>`. To set a value, use `<bk-input-slider>`.
 *
 * ```html
 * <bk-scale label="Exposure" value="-0.3" min="-3" max="3" major="1" minor="0.333" show-value></bk-scale>
 * <bk-scale label="Level" value="1.8" min="-4" max="4" goal="0" tolerance="0.5"></bk-scale>
 * ```
 *
 * With a `goal`, a zone as wide as the `tolerance` shows where the value belongs, with the goal below it. Inside the zone the
 * pointer gets the colour of success. Without a goal, the scale shows a number at each main step.
 *
 * A value outside the range stays at the end of the scale. Set `value` as often as it changes: the pointer
 * moves smoothly, and nothing else moves.
 *
 * For a value that is not steady, `hold` keeps the goal reached until the value is that much outside the tolerance, so the colour does not
 * flicker at the edge. `value` without a number (`null`, `NaN`) is no value yet: the scale has no pointer. `stale` marks a value that
 * is out of date: the pointer is hollow, and the goal does not count as reached. `active` marks the scale that the user works on now.
 *
 * @csspart label - The row with the label and the value.
 * @csspart value - The printed value (`show-value`).
 * @csspart track - The scale (`role="meter"`).
 * @csspart pointer - The pointer at the value.
 * @csspart zone - The zone round the goal.
 * @csspart text - A number below the scale.
 * @cssprop --bk-scale-label-color - Colour of the label (default --bk-text-muted).
 * @cssprop --bk-scale-value-color - Colour of the printed value (default --bk-text).
 * @cssprop --bk-scale-tick - Colour of the small ticks (default --bk-line-strong).
 * @cssprop --bk-scale-major-tick - Colour of the main ticks (default --bk-text-muted).
 * @cssprop --bk-scale-tick-height - Height of a main tick (default --bk-space-3).
 * @cssprop --bk-scale-text-color - Colour of the numbers (default --bk-text-muted).
 * @cssprop --bk-scale-pointer - Colour of the pointer (default --bk-text; with a goal outside of it --bk-warning-text, inside of it --bk-success-text).
 * @cssprop --bk-scale-pointer-size - Width of the pointer (default --bk-space-3).
 * @cssprop --bk-scale-zone-bg - Fill of the zone (default --bk-success-soft).
 * @cssprop --bk-scale-zone-border - Colour of its two edges (default --bk-success-solid).
 * @cssprop --bk-scale-active-color - Colour of the label and the value while `active` (default --bk-accent-text).
 * @a11y With `active`, the scale has `aria-current`. With `stale`, `aria-valuetext` says so. Without a value the scale is an `img` whose name says it: a `meter` needs a value.
 * @a11y The scale is a `meter` with `aria-valuenow`, the bounds and `aria-valuetext`: the value, and with a goal the goal too. `label` names it, else `aria-label` on the element. The colour does not convey the meaning alone: the place of the pointer shows it.
 * @tag bk-scale
 */
export declare class BkScale extends BkElement {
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
        goal: {
            type: NumberConstructor;
        };
        tolerance: {
            type: NumberConstructor;
        };
        hold: {
            type: NumberConstructor;
        };
        active: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        stale: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        major: {
            type: NumberConstructor;
        };
        minor: {
            type: NumberConstructor;
        };
        label: {};
        showValue: {
            type: BooleanConstructor;
            attribute: string;
        };
        valueText: {
            attribute: string;
        };
        formatOptions: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
    };
    /** The value that the pointer shows. `null` or `NaN`: no value yet. */
    value: number | null;
    /** Start of the scale (default 0). */
    min: number;
    /** End of the scale (default 100). */
    max: number;
    /** The value to reach. */
    goal: number | undefined;
    /** How far from the goal the value is still right (default 0: a twentieth of the range). */
    tolerance: number;
    /** How far outside the tolerance a value that was at the goal still counts as reached (default 0). */
    hold: number;
    /** The scale that the user works on now. */
    active: boolean;
    /** The value is out of date, for example because the measurement stopped. */
    stale: boolean;
    /** `sm` (a tight row: lower ticks and no numbers below them), `md` (default), `lg` (readable from a distance). */
    size: "sm" | "md" | "lg";
    /** Distance between two main ticks (default: a quarter of the range). */
    major: number | undefined;
    /** Distance between two small ticks (default: a fifth of `major`). */
    minor: number | undefined;
    /** Visible label and accessible name. */
    label: string;
    /** Shows the value at the end of the label row. */
    showValue: boolean;
    /** Text for the value instead of the number ("−0.3 EV"). */
    valueText: string | undefined;
    /** `Intl.NumberFormat` options for the value and the numbers of the scale (a unit, a sign). */
    formatOptions: Intl.NumberFormatOptions | undefined;
    private internals;
    private i18n;
    /** The goal that the last rendered value reached. */
    private reachedGoal?;
    constructor();
    static styles: import("lit").CSSResult[];
    private get lo();
    private get hi();
    private get hasGoal();
    private get room();
    private get hasValue();
    /** Whether the value is at the goal, within the tolerance. After that, `hold` more counts too. A `stale` value reaches nothing. */
    get reached(): boolean;
    private share;
    protected willUpdate(changed: PropertyValues): void;
    /** The steps of `size` inside the range, counted from 0 when 0 is in it. At most 200: a wrong step does not stop the page. */
    private steps;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-scale": BkScale;
    }
}
//# sourceMappingURL=bk-scale.d.ts.map