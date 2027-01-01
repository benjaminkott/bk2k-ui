import { type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { type ChartField } from "../charts/fields.js";
import { type ChartRow, type ChartSeries } from "../charts/frame.js";
import "./bk-chart-legend.js";
import "#bk/i18n/parts/en/components/bk-chart-bar.js";
import "#bk/i18n/parts/de/components/bk-chart-bar.js";
export type { ChartRow, ChartSeries } from "../charts/frame.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * The detail of the `select` event. A `selectable` chart sets the first and last category of the range (null after a
 * reset). A `clickable` chart sets the chosen category in `category` and `index`, and the same category in `from` and `to`.
 */
export interface ChartBarSelectDetail {
    from: unknown;
    to: unknown;
    fromIndex: number;
    toIndex: number;
    /** With `clickable`: the category that the user chooses (the value of the `x` field). */
    category?: unknown;
    /** With `clickable`: the index of the chosen category in `data`. */
    index?: number;
}
/**
 * Bars for comparing magnitudes across categories: one or more series, grouped side by side,
 * stacked, or stacked to 100 % (`mode`), as columns or horizontal bars (`orientation`).
 *
 * ```html
 * <bk-chart-bar heading="Views per day" x="day"
 *   .data=${[{ day: "Mon", views: 980 }, { day: "Tue", views: 1240 }]}
 *   .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
 * ```
 *
 * It follows the dataviz method. It has thin bars (maximum thickness --bk-chart-bar-max) with a rounded data end and
 * a square baseline, and a 2px surface gap between touching bars and stacked segments. It has one value axis
 * with round ticks (compact from 10,000) and a recessive hairline grid. Categorical colours have a fixed
 * order (a series keeps its colour: pin it with `slot` when filtering). A legend shows for two or more
 * series. A tooltip shows per bar on hover and keyboard focus (one tab stop, arrow keys move between
 * bars). A data table is visually hidden by default and shows with "Show as table".
 *
 * Reference marks are `<bk-chart-mark>` children (a target line, a shaded band, a highlighted
 * category). `compare` uses the rows of a previous period. Grouped bars get a narrow outlined
 * ghost bar beside each bar, and the tooltip and the table list both values and the change. With
 * `selectable`, a drag over the plot, two clicks, or Shift + arrow keys then Enter select a range
 * of categories. The chart zooms to the range unless the app cancels the cancelable `select` event. Every
 * chart describes its data in one line for screen readers (`show-summary` shows it, `summary` replaces it).
 *
 * **Clickable categories.** With `href` (a template such as `?day={x}`), each category is a real `<a>` over its band
 * and its label. The link resolver of the app resolves each address. A template of one field (`href="{url}"`) takes
 * the address of each row as it is. With `clickable`, each category is a button that fires a cancelable `select` with
 * `{ category, index }`. When no listener cancels the event, the category becomes `current`. `current` marks the chosen
 * category. Its bars keep their colour, its label is bold, and a mark (--bk-chart-bar-current-mark) stands under its
 * label. The bars of the other categories use `--bk-chart-bar-rest`.
 *
 * **Bars and a line.** A series with `type: "line"` draws a line with a dot on each category over the bars (revenue as
 * bars, the margin as a line). With `axis: "end"`, the line has its own value axis at the end of the plot. Its ticks
 * stand on the gridlines of the bars when the values allow it. `format` gives a series its own Intl options (a margin in
 * percent). In `percent` mode, a line always uses the end axis. A horizontal chart draws every series as bars. The
 * line is not part of a stack, of the total, of `compare` or of the value labels.
 *
 * ```html
 * <bk-chart-bar heading="Revenue and margin" x="month" .data=${rows}
 *   .series=${[{ key: "revenue", label: "Revenue" }, { key: "margin", label: "Margin", type: "line", axis: "end", format: { style: "percent" } }]}></bk-chart-bar>
 * ```
 *
 * **Missing values.** A value that is null or undefined draws no bar. A short outline at the baseline shows the place
 * of the bar. A category without any value has no link or button, and its name says "no value".
 *
 * **Second label.** `detail` names a field of the row (a date, for example). The chart shows its value under the
 * category label, and the data table shows it in a column.
 *
 * ```html
 * <bk-chart-bar aria-label="Views per day" x="day" detail="date" labels href="?day={date}" current="Wed" .data=${days}></bk-chart-bar>
 * ```
 *
 * **Category labels.** Each column has its label when the labels fit level. Days, hours, years and other sequences
 * (dates, numbers, or texts that start with a digit) then show every n-th label, at an even step. The first and the
 * last shown label stay under their columns. Names never thin out: they tilt by 45° and show in full up to about 40%
 * of the chart height. The tooltip and the table show a shortened name in full. With a second label (`detail`) or
 * very narrow columns, names thin out as sequences do. For many long names, use `orientation="horizontal"`.
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-bar
 * @slot - `bk-chart-mark` elements (reference lines, bands). They draw nothing in the light DOM.
 * @fires {CustomEvent<ChartBarSelectDetail>} select - The range of a `selectable` chart. The detail is `{ from, to, fromIndex, toIndex }`. After a reset, `from` and `to` are null. With `clickable`, the detail is the chosen category, `{ category, index }` (also in `from` and `to`). The event is cancelable.
 * @fires {CustomEvent<NavigateDetail>} navigate - With `href`: the user makes a plain click on the link of a category. The detail is `{ href }`. The event bubbles, is composed and is cancelable (the router of the app handles the click).
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart reset - The "Reset zoom" button of a zoomed `selectable` chart.
 * @csspart figure - The figure around the heading, the legend and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @csspart category - The link (`href`) or the button (`clickable`) of a category.
 * @cssprop --bk-chart-height - Plot height of columns, including the axis labels (default 240px). Horizontal bars use the size of their rows.
 * @cssprop --bk-chart-bar-max - Maximum bar thickness (default 24px).
 * @cssprop --bk-chart-bar-radius - Radius of the data end (default 4px).
 * @cssprop --bk-chart-surface-gap - Gap between touching bars and segments (default 2px).
 * @cssprop --bk-chart-band-opacity - Opacity of a shaded `bk-chart-mark` band, the selection and the fill of a ghost bar (default 0.12).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @cssprop --bk-chart-single - Colour of a single series (default --bk-accent-solid).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in series order (two or more series).
 * @cssprop --bk-chart-grid - Gridlines (default --bk-line; none in `variant="minimal"`).
 * @cssprop --bk-chart-axis - Baseline (default --bk-line-mid).
 * @cssprop --bk-chart-label - Tick and category labels (default --bk-text-muted).
 * @cssprop --bk-chart-value - Value labels (default --bk-text).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-heading-size - Heading size (default --bk-type-lead, the size of a card heading).
 * @cssprop --bk-chart-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-chart-heading-color - Heading colour (default --bk-text).
 * @cssprop --bk-chart-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-chart-toggle-color - Colour of the "Show as table" button (default --bk-link).
 * @cssprop --bk-chart-tooltip-bg - Tooltip background (default --bk-layer-overlay-bg).
 * @cssprop --bk-chart-tooltip-border - Tooltip border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-chart-tooltip-shadow - Tooltip shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-chart-tooltip-max-width - Maximum tooltip width (default --bk-popup-width-md).
 * @cssprop --bk-chart-bar-rest - Colour of the bars of the categories that are not `current` (default --bk-chart-other).
 * @cssprop --bk-chart-bar-current-label - Colour of the label of the `current` category (default --bk-text).
 * @cssprop --bk-chart-bar-current-mark - Colour of the mark under the label of the `current` category (default --bk-accent-solid).
 * @cssprop --bk-chart-indicator-width - Thickness of the mark under the label of the `current` category (default --bk-indicator-width).
 * @cssprop --bk-chart-bar-detail - Colour of the second label (`detail`) under a category (default --bk-chart-label).
 * @cssprop --bk-chart-line-width - Width of a line series (default 2px).
 * @cssprop --bk-chart-marker-size - Diameter of the dots of a line series (default 8px).
 * @cssprop --bk-chart-ring - Width of the ring around the dots of a line series (default 2px).
 * @cssprop --bk-chart-surface - Colour of the ring around the dots: the surface that the chart is on (default --bk-ground).
 * @cssprop --bk-chart-bar-stub - Colour of the outline that marks a bar without a value (default --bk-chart-axis).
 * @cssprop --bk-chart-category-hover - Background of the link or button of a category under the pointer (default --bk-hover).
 * @cssprop --bk-chart-category-radius - Radius of the link or button of a category (default --bk-radius-sm).
 * @keyboard ←, → - Move to the previous or next category (↑ and ↓ in a horizontal chart). The chart draws from left to right in every writing direction, and the arrow keys follow the drawing. With `href` or `clickable`, the keys skip a category without a link or button.
 * @keyboard ↑, ↓ - Move between the series of a category (← and → in a horizontal chart).
 * @keyboard Home, End - Move to the first or last category.
 * @keyboard Shift + ←, Shift + → - With `selectable`: extend the range.
 * @keyboard Enter - With `selectable`: select the range.
 * @keyboard Escape - Cancel the range and hide the tooltip.
 * @keyboard Tab - With `href`: move to the link of the next category.
 * @keyboard Enter - With `href`: follow the link. With `clickable`: choose the category.
 * @keyboard Space - With `clickable`: choose the category.
 * @a11y A `figure` that its heading names. The bars are one tab stop of `img` marks. With `href`, the categories are links in the tab order. The category, its second label and its values name each link, and `aria-current="page"` marks `current`. With `clickable`, they are buttons in a `toolbar` (one tab stop, arrow keys) with `aria-current="true"`. A category without a value is an `img` that is not in the tab order; its name says "no value". The mark of `current` has a contrast of at least 3:1 and uses `Highlight` in forced colours.
 */
export declare class BkChartBar extends BkElement {
    static properties: {
        data: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        series: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        x: {};
        xLabel: {
            attribute: string;
        };
        detail: {};
        detailLabel: {
            attribute: string;
        };
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        mode: {
            reflect: boolean;
            useDefault: boolean;
        };
        labels: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        seriesLabels: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        contiguous: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        compare: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        compareLabel: {
            attribute: string;
        };
        selectable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        href: {};
        target: {};
        rel: {};
        clickable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        current: {
            reflect: boolean;
        };
        summary: {};
        showSummary: {
            attribute: string;
            type: BooleanConstructor;
            reflect: boolean;
        };
        range: {
            state: boolean;
        };
        heading: {};
        level: {
            type: NumberConstructor;
        };
        description: {};
        table: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        bare: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        valueFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
        tooltipFields: {
            attribute: string;
            converter: {
                fromAttribute(value: string | null): ChartField[];
            };
        };
    };
    /** Rows, one per category. */
    data: ChartRow[];
    /** The series to draw, in fixed colour order (default: every numeric field except `x`). */
    series: ChartSeries[];
    /** Field of a row that contains the category (default `label`). */
    x: string;
    /** Column header of the categories in the data table (default "Category"). */
    xLabel: string | undefined;
    /** Field of a row that contains a second label. The chart shows it under the category label (a date, for example). */
    detail: string | undefined;
    /** Column header of the second label in the data table (default "Detail"). */
    detailLabel: string | undefined;
    /** `vertical` columns (default) or `horizontal` bars (for long or many category names). */
    orientation: "vertical" | "horizontal";
    /** `grouped` side by side (default), `stacked`, or `percent` (stacked to 100 %). */
    mode: "grouped" | "stacked" | "percent";
    /** Prints values at the bar ends (stack totals when stacked). A value that does not fit stays in the tooltip and the table. */
    labels: boolean;
    /**
     * `auto` (default): stacked columns of two to four series show the name of each series beside the last column.
     * `none`: only the legend shows the names, and the columns use the space of the labels.
     */
    seriesLabels: "auto" | "none";
    /** Bars fill their band up to the surface gap (histograms, continuous bins). */
    contiguous: boolean;
    /** Rows of the previous period, one per row of `data` (matched by position). Grouped mode only. The series keys are the same. */
    compare: ChartRow[] | undefined;
    /** Name of the compared period in legend, tooltip and table (default "Previous period"). */
    compareLabel: string | undefined;
    /** Lets the user select a range of categories (drag, two clicks, Shift + arrows) and zooms to it. */
    selectable: boolean;
    /**
     * Makes each category a link. The template can contain `{x}` (the category) and `{<field>}` (a field of the row),
     * for example `?day={x}`. The values are URL-encoded. A template of one field only (`{url}`) takes the value of the
     * field as it is: each row brings its own address. A category without a value, or without a value for a field of the
     * template, has no link. Not with `selectable`.
     */
    href: string | undefined;
    /** The `target` of the category links. */
    target: string | undefined;
    /** The `rel` of the category links. */
    rel: string | undefined;
    /** Makes each category a button that fires `select` (without `href`). Not with `selectable`. */
    clickable: boolean;
    /** The category that is chosen (the value of the `x` field). Its bars keep their colour. The other bars use --bk-chart-bar-rest. */
    current: string | undefined;
    /** Replaces the generated one-line summary (the description of the figure). */
    summary: string | undefined;
    /** Shows the summary under the chart. */
    showSummary: boolean;
    /** The zoomed range of categories, null for all. */
    range: [number, number] | null;
    /** Visible title. It names the figure. */
    heading: string | undefined;
    /** Makes the heading a heading of this level (1–6) for the document outline. */
    level: number | undefined;
    /** One line under the heading (what is measured, period, unit). */
    description: string | undefined;
    /** Shows the data table instead of the plot (the "Show as table" toggle). */
    table: boolean;
    /** Plot only: no heading row and no table toggle (the legend and the screen-reader table stay). */
    bare: boolean;
    /**
     * `default`: value axis with ticks and gridlines. `minimal`: the quiet form for small charts in
     * the own style of an app. It has the baseline and the category labels only (use it with `labels`).
     */
    variant: "default" | "minimal";
    /** Intl.NumberFormat options for values (`{"style":"currency","currency":"EUR"}`). */
    valueFormat: Intl.NumberFormatOptions | undefined;
    /**
     * Fields of the row that the tooltip, the data table and the name of each bar list without drawing them.
     * The attribute lists the keys (`tooltip-fields="prints likes"`). The property takes keys or
     * `{ key, label, format }` objects, where `label` names the field and `format` are `Intl.NumberFormat` options.
     */
    tooltipFields: (string | ChartField)[] | undefined;
    private i18n;
    private chart;
    private hot;
    private active;
    private ring;
    private viewStart;
    private viewRows;
    private layoutCache;
    private brush;
    private links;
    constructor();
    /** Back to all categories (after a zoom). Fires `select` with a null range. */
    reset(): void;
    private applyRange;
    /** How a category reacts to a click: a link (`href`), a button (`clickable`), or nothing. */
    private get pickMode();
    /** The value of a category in `current`, `select` and the `href` template (a date as its ISO string). */
    private rawKey;
    private isCurrent;
    /**
     * The `href` of the link of a category: the template with the values of its row. A template of one field takes the
     * value as it is. Null when a field of the template has no value in the row.
     */
    private categoryHref;
    /** True when no series of the row has a value: the category draws placeholders and has no link or button. */
    private isEmpty;
    /** The second label of a category (the `detail` field), or an empty string. */
    private detailText;
    /** The name of a category in tooltips and accessible names: the category and its second label. */
    private categoryName;
    /** True when the chart reserves room for the mark of a chosen category (links, buttons, or `current`). */
    private get marksCurrent();
    /** Fires `select` for the category `i` of the view. When no listener cancels the event, the category becomes `current`. */
    private choose;
    /** The name of the link or button of a category: the category and its values. */
    private categoryLabel;
    static styles: import("lit").CSSResult[];
    /** The series in use (set by the app, or derived from the first row). */
    get effectiveSeries(): ChartSeries[];
    /**
     * True when the categories form a sequence (days, hours, years, bins): dates, numbers, or texts that start with a
     * digit (`2026-11-12`, `08:00`). A sequence can show every n-th label. Names must all show.
     */
    private get ordered();
    private category;
    private fmt;
    /** A value of the series `se`: its own `format`, else the `value-format` of the chart. */
    private fmtSeries;
    /** True when the chart draws the series as a line: `type: "line"` in a vertical chart. */
    private isLine;
    /** The number of series that the chart draws as bars. */
    private get barSeriesCount();
    protected willUpdate(changed: PropertyValues): void;
    private layout;
    private markLabel;
    /** The extra fields of the tooltip (`tooltip-fields`). */
    private get extraFields();
    /** The extra fields of a row as one text: "Prints 12, Likes 3". */
    private extraText;
    private tooltipFor;
    private enter;
    private onFocus;
    private onBlur;
    private onLeave;
    /** The category under a pointer event. */
    private indexAt;
    private onDown;
    private onMove;
    private onUp;
    private onKey;
    /**
     * Keys on the links or buttons of the categories: arrow keys, Home and End move the focus; Escape hides the tooltip.
     * The keys skip a category without a link or button. The chart draws from left to right in every writing direction,
     * and the arrow keys follow the drawing.
     */
    private onCategoryKey;
    private toggleTable;
    private tableModel;
    private renderPlot;
    private summaryText;
    private selectionStatus;
    render(): TemplateResult;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-bar": BkChartBar;
    }
}
//# sourceMappingURL=bk-chart-bar.d.ts.map