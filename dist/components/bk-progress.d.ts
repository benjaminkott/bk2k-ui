import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-progress.js";
import "#bk/i18n/parts/de/components/bk-progress.js";
import "#bk/i18n/parts/load/components/bk-progress.js";
/**
 * Progress of a task: a bar or a ring with a known `value`, or an indeterminate animation without one.
 *
 * `variant="ring"` draws a circle for tight places (a button row, a card corner, a file row): the
 * label is beside it and `show-value` shows the percentage in its centre.
 *
 * `unit` shows the amount instead of the percentage: "42 of 120 MB". Its value is a unit of `Intl.NumberFormat`
 * (`megabyte`, `second`, `kilometer`, …). The component formats the amount in the locale. For a count of things that are not a unit
 * (files, records), the app puts a plural message in the default slot.
 *
 * ```html
 * <bk-progress label="Export" value="42" max="120" unit="megabyte" show-value>Packing the attachments.</bk-progress>
 * ```
 *
 * `eta` estimates the time left from the speed since the first value of the bar: "About 20 seconds
 * left". The estimate shows after the bar has moved by 1 % and at least one second has passed. A value that goes back starts the
 * count again.
 *
 * `segments` shows the bar in parts of the same width, for a task with a known number of steps (the chunks of an
 * export, the files of an upload). The value fills the parts from the start: with `max="3"` and `segments="3"`, the
 * value 1.5 fills the first part and half of the second one. An indeterminate bar and the ring have no parts.
 *
 * ```html
 * <bk-progress label="Generating" value="1.5" max="3" segments="3">Part 2 of 3</bk-progress>
 * ```
 *
 * A screen reader announces it as a progressbar with the name from `label`. With `hide-label` the label names the bar but is not visible.
 * Use it for a bar whose context already says what it is (a row in a job list, a card).
 *
 * @tag bk-progress
 * @slot - Extra text under the bar (for example "12 of 40 files").
 * @csspart track - The bar's track.
 * @csspart indicator - The filled part.
 * @csspart segment - One part of a bar with `segments`.
 * @csspart label - The label row.
 * @cssprop --bk-progress-height - Bar height (default --bk-space-1-5; sm --bk-space-1, lg --bk-space-2-5).
 * @cssprop --bk-progress-track - Track colour (default --bk-track).
 * @cssprop --bk-progress-radius - Corner radius (default --bk-radius-full).
 * @cssprop --bk-progress-segment-gap - Space between the parts of a bar with `segments` (default --bk-space-1).
 * @cssprop --bk-progress-fill - Fill colour, overriding the tone. The ring takes only a colour, no gradient.
 * @cssprop --bk-progress-{tone} - Fill per tone (default --bk-{tone}-solid; accent --bk-accent-fill, a gradient with --bk-gradient, in the ring --bk-accent-solid; neutral --bk-text-muted). The ring takes only a colour, no gradient.
 * @cssprop --bk-progress-ring-size - Ring diameter (default from `size`: --bk-control-sm, --bk-control-md, --bk-control-lg).
 * @cssprop --bk-progress-ring-width - Ring stroke width in units of a 24 box (default 3).
 * @cssprop --bk-progress-ring-track - Ring track colour (default --bk-progress-track, else --bk-track).
 * @cssprop --bk-progress-ring-value-size - Size of the percentage in the ring (default 24% of the ring, at most --bk-text-xs, so "100%" stays inside).
 * @cssprop --bk-progress-label-color - Label colour (default --bk-text).
 * @cssprop --bk-progress-value-color - Value colour (default --bk-text-muted).
 * i18n keys: `progress` (the name without a label), `progressAmount`, `progressEta`.
 * @a11y A `progressbar` with a name from `label` (`hide-label` keeps the name and hides the text). It has `aria-valuenow`, `aria-valuemax` and `aria-valuetext` (with the time left of `eta`); an indeterminate bar has no value.
 */
export declare class BkProgress extends LitElement {
    static properties: {
        value: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        label: {};
        showValue: {
            type: BooleanConstructor;
            attribute: string;
        };
        hideLabel: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        unit: {};
        eta: {
            type: BooleanConstructor;
        };
        segments: {
            type: NumberConstructor;
        };
    };
    /** Current value; omit for an indeterminate bar. */
    value: number | undefined;
    /** Maximum (default 100). */
    max: number;
    /** Visible label and accessible name. */
    label: string;
    /** A unit of `Intl.NumberFormat` (`megabyte`, `second`, …): the value reads as an amount, "42 of 120 MB". */
    unit: string | undefined;
    /** Shows the value next to the label: the percentage, or the amount with `unit`. */
    showValue: boolean;
    /** Uses `label` as the accessible name but does not show it. */
    hideLabel: boolean;
    /** `accent` (default), `neutral`, `info`, `success`, `warning`, `danger`, `attention`. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
    /** Shows the estimated time left, from the speed since the first value. */
    eta: boolean;
    /** Number of parts of the bar (2 or more). The value fills them from the start. */
    segments: number | undefined;
    /** Bar height: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** `bar` (default) or `ring`. */
    variant: "bar" | "ring";
    constructor();
    static styles: import("lit").CSSResult[];
    private i18n;
    private slots;
    private get pct();
    /** The fill of each part of a bar with `segments`: undefined without parts or without a value. */
    private get parts();
    /** The first value and its time: the speed counts from here, so a task that resumes at 40 % does not count the 40 % as instant. */
    private start?;
    protected willUpdate(changed: PropertyValues): void;
    /** "About 20 seconds left", from the speed since the first value; undefined while there is too little to go on. */
    private timeLeft;
    /** "42 of 120 MB" with `unit`; undefined without one or with a unit that Intl does not know. */
    private amount;
    /** The ring shows the percentage in its centre (an amount does not fit); its value text is the amount. */
    private renderRing;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-progress": BkProgress;
    }
}
//# sourceMappingURL=bk-progress.d.ts.map