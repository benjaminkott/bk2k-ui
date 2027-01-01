/**
 * The shared chart frame: everything a chart is made of apart from its plot.
 *
 *   ChartController  container width via ResizeObserver, mark specs read from the --bk-chart-*
 *                    tokens, the tooltip (top-layer popover, hover + keyboard), text measuring
 *   renderFrame()    heading, description, "Show as table" toggle, legend slot, plot or table,
 *                    and the visually hidden table that is always there for screen readers
 *   chartStyles      frame, axes, marks, focus, table, tooltip, forced colours
 *
 * Charts are content (AGENTS.md "Composition model"): no background, border, shadow, radius or
 * outer padding of their own. Put them in a `<bk-surface>` or `<bk-card>`.
 */
import { nothing, type LitElement, type ReactiveController, type TemplateResult } from "lit";
import "#bk/i18n/parts/en/charts/frame.js";
import "#bk/i18n/parts/de/charts/frame.js";
/** One series of a chart: `key` is the row field holding its values. */
export interface ChartSeries {
    key: string;
    label: string;
    /** Any CSS colour instead of the categorical slot (for example `var(--bk-chart-other)` for context series). */
    color?: string;
    /** Categorical slot 1–8 to pin the colour to an entity (default: position in `series`). */
    slot?: number;
    /** In a `toggleable` `bk-chart-line`: the series starts hidden, and the user shows it through the legend. */
    hidden?: boolean;
    /** In a `bk-chart-line`: `break` or `connect` for this series. It overrides the `gaps` attribute of the chart. */
    gaps?: "break" | "connect";
    /** In a vertical `bk-chart-bar`: `line` draws the series as a line with dots over the bars (default `bar`). */
    type?: "bar" | "line";
    /** In a `bk-chart-bar`: `end` gives a line series the value axis at the end of the plot (default `start`, the axis of the bars). */
    axis?: "start" | "end";
    /** In a `bk-chart-bar`: Intl.NumberFormat options of the values of this series (default: the `value-format` of the chart). */
    format?: Intl.NumberFormatOptions;
}
export type ChartRow = Record<string, unknown>;
/** Anything coloured like a series: series, stacked-bar parts, legend items. */
type Colored = Pick<ChartSeries, "color" | "slot">;
export interface TableModel {
    caption: string;
    columns: string[];
    /** First cell of each row is the row header. */
    rows: string[][];
}
export interface TooltipRow {
    label: string;
    value: string;
    color?: string;
    marker?: "rect" | "line";
    active?: boolean;
}
export interface TooltipModel {
    title: string;
    rows: TooltipRow[];
    /** Anchor in plot coordinates (px from the plot's top left). */
    x: number;
    y: number;
    /** `above` the anchor (default, marks) or `beside` it (crosshairs: keeps the lines visible). */
    placement?: "above" | "beside";
}
/** Mark specs read from the tokens (px). */
export interface MarkSpecs {
    barMax: number;
    radius: number;
    gap: number;
    lineWidth: number;
    marker: number;
    ring: number;
    hitMin: number;
    /** Largest bubble diameter (scatter). */
    bubbleMax: number;
    labelSize: number;
    /** Clearance of labels from lines, bars and each other (--bk-space-1). */
    clear: number;
    /** Thickness of the mark of a chosen category (--bk-chart-indicator-width, default --bk-indicator-width). */
    indicator: number;
    font: string;
}
/**
 * The colour of series `i` of `count`: its own `color`, its pinned `slot`, the app accent
 * (--bk-chart-single) when it is the only series, else slot i + 1; past 8 the "other" grey.
 */
export declare function seriesColor(s: Colored, i: number, count?: number): string;
/** The slot number for forced-colours textures (1–8, 0 for custom colours or past 8). */
export declare function seriesSlot(s: Colored, i: number): number;
/** The colour of a part of a whole: its `color`, then its `slot`, then the solid colour of its `tone`, then the slot of its position. */
export declare function partColor(p: Colored & {
    tone?: string;
}, i: number): string;
/** The slot of a part for the textures in forced colours: a part with a tone has none. */
export declare function partSlot(p: Colored & {
    tone?: string;
}, i: number): number;
/** The series in effect: the given ones, else every numeric field of the first row except `x`. */
export declare function inferSeries(series: ChartSeries[] | undefined, data: ChartRow[] | undefined, x: string): ChartSeries[];
/** A number out of a row field (numbers and numeric strings), else null. */
export declare function num(v: unknown): number | null;
/**
 * Rendered width of `text` in px (canvas measureText: no layout read). A width measured while the
 * font still loads is the fallback font's: the chart does not cache it, and the charts render again when the
 * fonts are in (ChartController).
 */
export declare function measureText(text: string, size: number, font: string, weight?: number): number;
/** Shortens `text` with an ellipsis to fit `max` px. */
export declare function fitText(text: string, max: number, size: number, font: string): string;
/**
 * Path of a bar with a rounded data end and a square baseline end. `end` is the side away from
 * the baseline; the function clamps `r` to the bar size.
 */
export declare function barPath(x: number, y: number, w: number, h: number, r: number, end: "top" | "bottom" | "left" | "right" | "none"): string;
/** Rounded rectangle path (all corners), for segmented bars. */
export declare function roundRectPath(x: number, y: number, w: number, h: number, r: number): string;
type Host = LitElement;
/**
 * Size, mark specs and tooltip of a chart. Observes the element matching `selector` in the
 * shadow root (the plot box) and re-renders the host when its size changes, and when fonts finish
 * loading (the fallback font measured the earlier labels).
 */
export declare class ChartController implements ReactiveController {
    private ownHeight;
    width: number;
    height: number;
    specs: MarkSpecs;
    tooltip: TooltipModel | null;
    /** The extra tokens of the host in px (the `extra` of the constructor), read with the mark specs. */
    extra: Record<string, number>;
    private ro?;
    private el?;
    private tipPos;
    private readonly host;
    private readonly selector;
    private readonly extraTokens;
    /**
     * `extra` maps more length tokens of the host to their fallbacks in px (`{ "--bk-chart-donut-width": 24 }`). `ownHeight` tells that
     * the chart makes the height of its plot from its width and its data. Then a new height is its own work and renders nothing.
     */
    constructor(host: Host, selector?: string, extra?: Record<string, number>, ownHeight?: () => boolean);
    private kept;
    /** The host renders only for the tooltip or the highlight of a mark. */
    private quiet;
    /** Renders the host for the tooltip or the highlight of a mark: everything from `keep()` stays. */
    repaint(): void;
    /**
     * What does not depend on the pointer (the layout, the data table, the summary). The chart computes it again only when
     * something else than the tooltip changes: a move of the pointer over 1000 points then costs no work on the 1000 points.
     */
    keep<T>(name: string, make: () => T): T;
    hostUpdated(): void;
    hostConnected(): void;
    hostDisconnected(): void;
    /** Text was measured in the fallback font while the fonts loaded: lay the chart out again. */
    private fontsLoaded;
    private resized;
    /** Reads the mark-spec tokens once per resize (not in a hot path), as resolved lengths in px. */
    private readSpecs;
    /** Shows the tooltip for a model in plot coordinates (null hides it). */
    showTooltip(model: TooltipModel | null): void;
    hideTooltip(): void;
    /** Esc closes a shown tooltip without moving the pointer (WCAG 1.4.13). The listener exists only while it shows. */
    private onEscape;
    private escapeOn;
    private syncEscape;
    /** The tooltip popover (aria-hidden: the focused mark's name carries the same text). */
    renderTooltip(): TemplateResult;
}
export interface FrameOptions {
    locale: string;
    heading?: string;
    level?: number;
    description?: string;
    bare?: boolean;
    table: boolean;
    onToggle: () => void;
    legend?: TemplateResult | typeof nothing;
    plot: TemplateResult;
    model: TableModel;
    tooltip?: TemplateResult;
    /** Accessible name of the figure when there is no heading. */
    label?: string;
    /** The one-line summary of the data: the description of the figure; visible with `showSummary`. */
    summary?: string;
    showSummary?: boolean;
    /** Controls above the plot (reset zoom). */
    tools?: TemplateResult | typeof nothing;
    /** A status text for screen readers (polite live region), for example the range being selected. */
    status?: string;
}
export declare function renderTable(model: TableModel, hidden: boolean): TemplateResult;
/** The plot box of a chart without data: "No data" in the middle. */
export declare function renderEmptyPlot(locale: string, width: number, height: number): TemplateResult;
/**
 * Heading row (heading, description and the table toggle; only with a heading or description and
 * not `bare`), legend, plot or table, the hidden table, the tooltip.
 */
export declare function renderFrame(o: FrameOptions): TemplateResult;
/**
 * SVG patterns for forced-colours mode, where hue can't carry identity: one directional line fill
 * per slot (45° / 135° only, spacing steps), inked in CanvasText. Slot 1 stays solid.
 */
export declare const textureDefs: () => TemplateResult<2>;
export declare const chartStyles: import("lit").CSSResult[];
export {};
//# sourceMappingURL=frame.d.ts.map