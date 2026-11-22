import { LitElement, type PropertyValues } from "lit";
/**
 * Progress of a task: a bar with a known `value`, or an indeterminate animation without one.
 * Announced as a progressbar named by `label`. With `hide-label` the label names the bar but does
 * not show: for a bar whose context already says what it is (a row in a job list, a card).
 *
 * @tag bk-progress
 * @slot - Extra text under the bar (e.g. "12 of 40 files", an ETA).
 * @csspart track - The bar's track.
 * @csspart indicator - The filled part.
 * @csspart label - The label row.
 * @cssprop --bk-progress-height - Bar height (default --bk-space-1-5; sm --bk-space-1, lg --bk-space-2-5).
 * @cssprop --bk-progress-track - Track colour (default --bk-track).
 * @cssprop --bk-progress-radius - Corner radius (default --bk-radius-full).
 * @cssprop --bk-progress-fill - Fill colour, overriding the tone.
 * @cssprop --bk-progress-{tone} - Fill per tone (default --bk-{tone}-solid; accent --bk-accent-fill, a gradient with --bk-gradient; neutral --bk-text-muted).
 * @cssprop --bk-progress-label-color - Label colour (default --bk-text).
 * @cssprop --bk-progress-value-color - Value colour (default --bk-text-muted).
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
        };
        size: {
            reflect: boolean;
        };
    };
    /** Current value; omit for an indeterminate bar. */
    value: number | undefined;
    /** Maximum (default 100). */
    max: number;
    /** Visible label and accessible name. */
    label: string;
    /** Shows the percentage next to the label. */
    showValue: boolean;
    /** Keeps `label` as the accessible name but does not show it. */
    hideLabel: boolean;
    /** `accent` (default), `neutral`, `info`, `success`, `warning`, `danger`, `attention`. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
    /** Bar height: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    constructor();
    static styles: import("lit").CSSResult[];
    private i18n;
    private slots;
    private get pct();
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-progress": BkProgress;
    }
}
//# sourceMappingURL=bk-progress.d.ts.map