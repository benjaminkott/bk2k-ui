import { LitElement } from "lit";
import "./bk-icon.js";
import "../icons/set/trending-down.js";
import "../icons/set/trending-up.js";
import "#bk/i18n/parts/en/components/bk-stat.js";
import "#bk/i18n/parts/de/components/bk-stat.js";
import "#bk/i18n/parts/load/components/bk-stat.js";
/**
 * A KPI for a single current value, where a chart would be a bar chart with one bar. It is the stat tile or
 * hero number of the dataviz references.
 *
 * Label (sentence case, no colon), value (proportional figures in full: 242,118;
 * `notation="compact"` shortens to 242.1K), optional unit, a signed delta against a named period
 * with a trend icon and text, a note, and a `chart` slot for a sparkline or meter.
 *
 * ```html
 * <bk-stat label="Monthly active users" value="12940" delta="0.084" delta-format='{"style":"percent"}'
 *   delta-label="vs September"><bk-chart-sparkline slot="chart" label="Monthly active users" .values=${trend}></bk-chart-sparkline></bk-stat>
 * ```
 *
 * `value-text` shows ready text instead of the formatted `value`, for a figure that the app has already formatted
 * ("345.867"). A plain numeric string in `value` is still a number, and the stat formats it. `delta-text` does the same
 * for the change. The text is shown as it is, and screen readers read it. `value` and `delta` still give the number,
 * the direction and the tone.
 *
 * The colour of the delta shows whether the change is good. Up is good by default. Set `inverted` for
 * measures where down is good (costs, latency, error rate). Status colours show that meaning only
 * here, always with the icon and a word for screen readers, never with colour alone. `variant="chip"`
 * shows the change on a soft tone pill, for dense tiles where the change must stand out. `size="lg"` is
 * the hero figure (≥ 48px). Use exactly one per view. `size="xl"` is the highlight figure of a marketing page:
 * a huge value beside a picture, with one sentence under it in the lead register
 * (`<bk-stat size="xl" order="value-first" value="39 %" label="fewer support tickets in the first month.">`).
 *
 * `order="value-first"` puts the figure above the label (a big number with its name under it);
 * `order="delta-first"` puts the change on top, then the figure, then the label.
 * `tone` colours the value (a figure that needs attention), always with words that say why.
 * The `start` slot is for a visual before the figures, such as a `<bk-icon-tile>`.
 *
 * In a centred band (`<bk-page-section align="center">`) the stat centres all its rows: the value, the unit, the
 * label, the change and the note. The chart keeps the full width.
 *
 * It is content and has no surface. Put tiles in a `<bk-surface>` or `<bk-card>`, and rows of tiles in
 * `<bk-stat-group>` or `<bk-grid>`.
 *
 * @tag bk-stat
 * @slot - Note under the value (instead of `note`).
 * @slot start - A visual before the figures (an icon tile).
 * @slot label - Rich label instead of the `label` attribute, for example with a footnote marker.
 * @slot value - Rich value instead of the formatted `value`, for example "up to 155 €" with a footnote marker. `value` still gives the number.
 * @slot chart - A sparkline or meter under the figures.
 * @csspart start - The box around the `start` slot.
 * @csspart label - The label.
 * @csspart value - The value.
 * @csspart unit - The unit.
 * @csspart delta - The delta row.
 * @csspart change - The signed change inside the delta row.
 * @csspart note - The note.
 * @csspart chart - The box around the `chart` slot.
 * @cssprop --bk-stat-gap - Space between the rows (default --bk-space-1; xl --bk-space-4).
 * @cssprop --bk-stat-start-gap - Space between the `start` slot and the figures (default --bk-space-3).
 * @cssprop --bk-stat-label-color - Label colour (default --bk-text-muted).
 * @cssprop --bk-stat-label-transform - Label text transform (default none).
 * @cssprop --bk-stat-label-tracking - Label letter spacing (default normal; for uppercase use --bk-tracking-label).
 * @cssprop --bk-stat-label-size - Label size (default --bk-type-small; xl --bk-type-lead).
 * @cssprop --bk-stat-value-color - Value colour (default --bk-text; with `tone` --bk-{tone}-text).
 * @cssprop --bk-stat-value-size - Value size (default sm --bk-type-h3, md --bk-type-h2, lg --bk-chart-hero-size, xl twice --bk-type-display, at most 8/3 of --bk-text-3xl, 80px by default: a fluid display size does not make it larger).
 * @cssprop --bk-stat-value-weight - Value weight (default --bk-weight-semibold).
 * @cssprop --bk-stat-good - Colour of a good change (default --bk-success-text).
 * @cssprop --bk-stat-bad - Colour of a bad change (default --bk-danger-text).
 * @cssprop --bk-stat-flat - Colour of no change (default --bk-text-muted).
 * @cssprop --bk-stat-good-bg - Pill of a good change in `variant="chip"` (default --bk-success-soft).
 * @cssprop --bk-stat-bad-bg - Pill of a bad change in `variant="chip"` (default --bk-danger-soft).
 * @cssprop --bk-stat-flat-bg - Pill of no change in `variant="chip"` (default --bk-surface-3).
 * @cssprop --bk-stat-chip-radius - Pill radius (default --bk-radius-full).
 * @cssprop --bk-stat-chip-padding - Pill padding (default 0 --bk-space-1-5).
 */
export declare class BkStat extends LitElement {
    static properties: {
        label: {};
        value: {};
        valueText: {
            attribute: string;
        };
        unit: {};
        valueFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
        notation: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        delta: {
            type: NumberConstructor;
        };
        deltaFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
        deltaText: {
            attribute: string;
        };
        deltaLabel: {
            attribute: string;
        };
        inverted: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        note: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        order: {
            reflect: boolean;
            useDefault: boolean;
        };
        tone: {
            reflect: boolean;
        };
    };
    /** What is measured. */
    label: string;
    /** The value: a number (formatted in full in the locale) or ready text. */
    value: number | string | undefined;
    /** Ready text for the value, shown as it is instead of the formatted `value` (like `aria-valuetext`). Use it for a figure that the app has formatted. */
    valueText: string | undefined;
    /** Unit after the value ("ms", "GB"); for currencies and percent use `value-format`. */
    unit: string | undefined;
    /** Intl.NumberFormat options for the value (`{"minimumFractionDigits":2}` shows 13.10). */
    valueFormat: Intl.NumberFormatOptions | undefined;
    /** `standard` (default) shows the full number; `compact` shortens from 10,000 (12.9K). */
    notation: "standard" | "compact";
    /** `default` (the change as coloured text) or `chip` (the change on a soft tone pill). */
    variant: "default" | "chip";
    /** Change against the comparison period; its sign sets the direction. */
    delta: number | undefined;
    /** Intl.NumberFormat options for the delta (`{"style":"percent"}` reads 0.084 as +8.4 %). */
    deltaFormat: Intl.NumberFormatOptions | undefined;
    /** Ready text for the change, shown as it is instead of the formatted `delta`. The sign of `delta` still sets the direction and the tone. */
    deltaText: string | undefined;
    /** The comparison period ("vs last month"). */
    deltaLabel: string | undefined;
    /** Down is good (costs, latency, error rate). */
    inverted: boolean;
    /** A short note under the figures. */
    note: string | undefined;
    /** `sm`, `md` (default), `lg` (the hero figure, ≥ 48px) or `xl` (the highlight figure of a marketing page, twice the display size, at most 8/3 of --bk-text-3xl; the label and the note in the lead register). */
    size: "sm" | "md" | "lg" | "xl";
    /** `label-first` (default): label, value, change. `value-first`: value, label, change. `delta-first`: change, value, label. */
    order: "label-first" | "value-first" | "delta-first";
    /** Colour of the value: `accent`, `info`, `success`, `warning`, `danger`, `attention` (default: plain text). */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;
    private i18n;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    private formattedValue;
    private renderDelta;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-stat": BkStat;
    }
}
//# sourceMappingURL=bk-stat.d.ts.map