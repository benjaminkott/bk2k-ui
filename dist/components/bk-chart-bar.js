import { LitElement, css, html, nothing, svg } from "lit";
import { styleMap } from "../internal/style-map.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { emitDetail } from "../internal/events.js";
import { LinkController } from "../internal/link.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { axisFormatter, formatPercent, formatTime, formatValue } from "../charts/format.js";
import { bandScale, linearScale, niceTicks } from "../charts/scale.js";
import { Brush } from "../charts/brush.js";
import { markExtent, markStyles, marksSummary, readMarks, renderMarks } from "../charts/marks.js";
import { categorySummary, changeText } from "../charts/summary.js";
import { ChartController, barPath, chartStyles, fitText, inferSeries, measureText, num, renderEmptyPlot, renderFrame, seriesColor, seriesSlot, textureDefs, } from "../charts/frame.js";
import "./bk-chart-legend.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/grid.js";
// end of icons
adoptChartTokens();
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
 * Follows the dataviz method: thin bars (capped at --bk-chart-bar-max) with a rounded data end and
 * a square baseline, a 2px surface gap between touching bars and stacked segments, one value axis
 * with round ticks (compact from 10,000), recessive hairline grid, categorical colours in fixed
 * order (a series keeps its colour: pin it with `slot` when filtering), a legend for two or more
 * series, a tooltip per bar on hover and keyboard focus (one tab stop, arrow keys move between
 * bars), and a data table: visually hidden by default, shown with "Show as table".
 *
 * Reference marks are `<bk-chart-mark>` children (a target line, a shaded band, a highlighted
 * category). `compare` takes the rows of a previous period: grouped bars get a narrow outlined
 * ghost bar beside each bar, and tooltip and table list both values and the change. With
 * `selectable` a drag over the plot, two clicks, or Shift + arrow keys then Enter select a range
 * of categories: the chart zooms to it unless the app cancels the cancelable `select` event. Every
 * chart describes its data in one line for screen readers (`show-summary` shows it, `summary` replaces it).
 *
 * **Clickable categories.** With `href` (a template such as `?day={x}`) each category is a real `<a>` over its band
 * and its label. With `clickable` each category is a button that fires a cancelable `select` with `{ category, index }`;
 * when no listener cancels it, the category becomes `current`. `current` marks the chosen category: its bars keep
 * their colour, the bars of the other categories take `--bk-chart-bar-rest`.
 *
 * ```html
 * <bk-chart-bar aria-label="Views per day" x="day" href="?day={date}" current="2026-12-02" .data=${days}></bk-chart-bar>
 * ```
 *
 * Content, no surface: put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-bar
 * @slot - `bk-chart-mark` elements (reference lines, bands). They draw nothing in the light DOM.
 * @fires {CustomEvent<ChartBarSelectDetail>} select - The range of a `selectable` chart. Detail `{ from, to, fromIndex, toIndex }`; cancelable. After a reset: `from` and `to` are null. With `clickable`: the chosen category, `{ category, index }` (also in `from` and `to`); cancelable.
 * @fires {CustomEvent<NavigateDetail>} navigate - With `href`: a plain click on the link of a category. Detail `{ href }`; bubbles, composed, cancelable (the router of the app takes over).
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart reset - The "Reset zoom" button of a zoomed `selectable` chart.
 * @csspart figure - The figure around heading, legend and plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @csspart category - The link (`href`) or the button (`clickable`) of a category.
 * @cssprop --bk-chart-height - Plot height of columns, axis labels included (default 240px). Horizontal bars size to their rows.
 * @cssprop --bk-chart-bar-max - Bar thickness cap (default 24px).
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
 * @cssprop --bk-chart-gap - Space between heading, legend and plot (default --bk-space-3).
 * @cssprop --bk-chart-heading-size - Heading size (default --bk-type-lead, the size of a card heading).
 * @cssprop --bk-chart-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-chart-heading-color - Heading colour (default --bk-text).
 * @cssprop --bk-chart-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-chart-toggle-color - Colour of the "Show as table" button (default --bk-link).
 * @cssprop --bk-chart-tooltip-bg - Tooltip background (default --bk-layer-overlay-bg).
 * @cssprop --bk-chart-tooltip-border - Tooltip border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-chart-tooltip-shadow - Tooltip shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-chart-tooltip-max-width - Tooltip width cap (default --bk-popup-width-md).
 * @cssprop --bk-chart-bar-rest - Colour of the bars of the categories that are not `current` (default --bk-chart-other).
 * @cssprop --bk-chart-bar-current-label - Colour of the label of the `current` category (default --bk-text).
 * @cssprop --bk-chart-category-hover - Background of the link or button of a category under the pointer (default --bk-hover).
 * @cssprop --bk-chart-category-radius - Radius of the link or button of a category (default --bk-radius-sm).
 * @keyboard ←, → - Move to the previous or next category (↑ and ↓ in a horizontal chart).
 * @keyboard ↑, ↓ - Move between the series of a category (← and → in a horizontal chart).
 * @keyboard Home, End - Move to the first or last category.
 * @keyboard Shift + ←, Shift + → - With `selectable`: extend the range.
 * @keyboard Enter - With `selectable`: select the range.
 * @keyboard Escape - Cancel the range and hide the tooltip.
 * @keyboard Tab - With `href`: move to the link of the next category.
 * @keyboard Enter - With `href`: follow the link. With `clickable`: choose the category.
 * @keyboard Space - With `clickable`: choose the category.
 * @a11y A `figure` named by its heading. The bars are one tab stop of `img` marks. With `href` the categories are links in the tab order, named by the category and its values; `aria-current="page"` marks `current`. With `clickable` they are buttons in a `toolbar` (one tab stop, arrow keys) with `aria-current="true"`.
 */
export class BkChartBar extends LitElement {
    static properties = {
        data: { attribute: false },
        series: { attribute: false },
        x: {},
        xLabel: { attribute: "x-label" },
        orientation: { reflect: true, useDefault: true },
        mode: { reflect: true, useDefault: true },
        labels: { type: Boolean, reflect: true },
        seriesLabels: { attribute: "series-labels", reflect: true, useDefault: true },
        contiguous: { type: Boolean, reflect: true },
        compare: { attribute: false },
        compareLabel: { attribute: "compare-label" },
        selectable: { type: Boolean, reflect: true },
        href: {},
        target: {},
        rel: {},
        clickable: { type: Boolean, reflect: true },
        current: { reflect: true },
        summary: {},
        showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
        range: { state: true },
        heading: {},
        level: { type: Number },
        description: {},
        table: { type: Boolean, reflect: true },
        bare: { type: Boolean, reflect: true },
        variant: { reflect: true, useDefault: true },
        valueFormat: { attribute: "value-format", type: Object },
    };
    i18n = new LocalizeController(this);
    chart = new ChartController(this);
    hot = null;
    active = { i: 0, j: 0 };
    ring = false;
    viewStart = 0;
    viewRows = [];
    layoutCache = null;
    brush = new Brush((a, b) => this.applyRange(a, b));
    links = new LinkController(this);
    constructor() {
        super();
        this.data = [];
        this.series = [];
        this.x = "label";
        this.orientation = "vertical";
        this.mode = "grouped";
        this.labels = false;
        this.seriesLabels = "auto";
        this.contiguous = false;
        this.table = false;
        this.bare = false;
        this.variant = "default";
        this.selectable = false;
        this.clickable = false;
        this.showSummary = false;
        this.range = null;
    }
    /** Back to all categories (after a zoom). Fires `select` with a null range. */
    reset() {
        if (!this.range)
            return;
        this.range = null;
        this.brush.cancel();
        this.chart.hideTooltip();
        emitDetail(this, "select", { from: null, to: null, fromIndex: -1, toIndex: -1 });
    }
    applyRange(a, b) {
        const fa = this.viewStart + a, fb = this.viewStart + b;
        const detail = { from: this.data[fa]?.[this.x], to: this.data[fb]?.[this.x], fromIndex: fa, toIndex: fb };
        if (emitDetail(this, "select", detail, true)) {
            this.range = [fa, fb];
            this.chart.hideTooltip();
        }
        this.requestUpdate();
    }
    /** How a category reacts to a click: a link (`href`), a button (`clickable`), or nothing. */
    get pickMode() {
        if (this.selectable)
            return null;
        return this.href !== undefined ? "link" : this.clickable ? "button" : null;
    }
    /** The value of a category in `current`, `select` and the `href` template (a date as its ISO string). */
    rawKey(v) {
        return v instanceof Date ? v.toISOString() : v === undefined || v === null ? "" : String(v);
    }
    isCurrent(row) {
        const c = this.current;
        if (c === undefined || c === null || c === "")
            return false;
        const v = row?.[this.x];
        return this.rawKey(v) === c || (v instanceof Date && this.rawKey(v).startsWith(c)) || this.category(row) === c;
    }
    /** The `href` of the link of a category: the template with the values of its row. */
    categoryHref(row) {
        return (this.href ?? "").replace(/\{([\w-]+)\}/g, (m, key) => {
            if (key in row)
                return encodeURIComponent(this.rawKey(row[key]));
            if (key === "x")
                return encodeURIComponent(this.rawKey(row[this.x]));
            return m;
        });
    }
    /** Fires `select` for the category `i` of the view; when no listener cancels it, the category becomes `current`. */
    choose(i) {
        const index = this.viewStart + i;
        const category = this.data[index]?.[this.x];
        const detail = { category, index, from: category, to: category, fromIndex: index, toIndex: index };
        if (emitDetail(this, "select", detail, true))
            this.current = this.rawKey(category);
    }
    /** The name of the link or button of a category: the category and its values. */
    categoryLabel(i) {
        const bars = this.layoutCache?.bars.filter((b) => b.i === i) ?? [];
        return bars.map((b) => this.markLabel(b)).join("; ");
    }
    static styles = [base, ...chartStyles, css `
    .plot { height: var(--bk-chart-height); }
    :host([orientation="horizontal"]) .plot { height: auto; }
    .ghost { fill: var(--_bk-chart-c); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--_bk-chart-c); stroke-width: 1; }
    .selection { fill: var(--bk-accent-solid); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--bk-accent-solid); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    :host([selectable]) svg { touch-action: pan-y; }
    /* Categories as links or buttons: one box over the band of each category, its label included. */
    .cats { position: absolute; inset: 0; }
    .cat {
      position: absolute; display: block; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit;
      border-radius: var(--bk-chart-category-radius, var(--bk-radius-sm));
      --_bk-interactive-hover: var(--bk-chart-category-hover, var(--bk-hover));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .mark.rest { fill: var(--bk-chart-bar-rest, var(--bk-chart-other)); }
    text.current { fill: var(--bk-chart-bar-current-label, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    @media (forced-colors: active) {
      .ghost { fill: none; stroke: CanvasText; } .selection { fill: Highlight; stroke: Highlight; }
      .mark.rest { fill: GrayText; }
      .cat:hover { outline: var(--bk-border-width) solid Highlight; outline-offset: var(--bk-focus-offset-inset); }
    }
  `, markStyles];
    /** The series in effect (given, or inferred from the first row). */
    get effectiveSeries() {
        return inferSeries(this.series, this.data, this.x);
    }
    category(row) {
        const v = row?.[this.x];
        if (v instanceof Date)
            return formatTime(this.i18n.locale, v.getTime());
        return v === undefined || v === null ? "" : String(v);
    }
    fmt(v) {
        return formatValue(this.i18n.locale, v, this.valueFormat);
    }
    willUpdate(changed) {
        if (changed.has("data") || changed.has("range")) {
            if (this.range && this.range[1] >= (this.data?.length ?? 0))
                this.range = null;
            this.viewStart = this.range?.[0] ?? 0;
            this.viewRows = this.range ? (this.data ?? []).slice(this.range[0], this.range[1] + 1) : this.data ?? [];
        }
        if (changed.has("data") || changed.has("series") || changed.has("mode") || changed.has("range")) {
            const n = this.viewRows.length, k = this.effectiveSeries.length;
            this.active = { i: Math.min(this.active.i, Math.max(0, n - 1)), j: Math.min(this.active.j, Math.max(0, k - 1)) };
        }
    }
    /* ---------------------------------------------------------------- geometry */
    layout() {
        const { width: W } = this.chart;
        const s = this.chart.specs;
        const series = this.effectiveSeries;
        const rows = this.viewRows;
        const n = rows.length, k = series.length;
        const horizontal = this.orientation === "horizontal";
        const stacked = this.mode !== "grouped";
        // A previous period beside each bar (grouped bars only): a ghost bar of half the thickness
        const cmpRows = this.compare?.length && !stacked && !this.contiguous ? this.compare : null;
        const ghostOf = (i, j) => (cmpRows ? num(cmpRows[this.viewStart + i]?.[series[j].key]) : null);
        const gh = cmpRows ? 0.5 : 0;
        const marks = readMarks(this);
        const percent = this.mode === "percent";
        const values = rows.map((r) => series.map((se) => num(r[se.key])));
        const totals = values.map((vs) => vs.reduce((a, v) => a + (v && v > 0 ? v : 0), 0));
        const negTotals = values.map((vs) => vs.reduce((a, v) => a + (v && v < 0 ? v : 0), 0));
        const locale = this.i18n.locale;
        // Value domain
        let lo = 0, hi = 0;
        if (percent)
            hi = 1;
        else if (stacked) {
            lo = Math.min(0, ...negTotals);
            hi = Math.max(0, ...totals);
        }
        else
            for (const vs of values)
                for (const v of vs)
                    if (v !== null) {
                        lo = Math.min(lo, v);
                        hi = Math.max(hi, v);
                    }
        if (cmpRows && !percent)
            for (let i = 0; i < n; i++)
                for (let j = 0; j < k; j++) {
                    const g = ghostOf(i, j);
                    if (g !== null) {
                        lo = Math.min(lo, g);
                        hi = Math.max(hi, g);
                    }
                }
        const ext = percent ? null : markExtent(marks);
        if (ext) {
            lo = Math.min(lo, ext[0]);
            hi = Math.max(hi, ext[1]);
        }
        const fs = s.labelSize, font = s.font;
        const cats = rows.map((r) => this.category(r));
        const catW = Math.max(0, ...cats.map((c) => measureText(c, fs, font)));
        const groupThick = (band) => {
            if (this.contiguous)
                return { t: Math.max(1, band - s.gap), groupW: Math.max(1, band - s.gap) };
            const per = stacked ? 1 : Math.max(1, k);
            const pad = gh ? s.gap : 0;
            const t = Math.max(1, Math.min(s.barMax, (band * 0.72 - s.gap * (per - 1) - per * pad) / (per * (1 + gh))));
            return { t, groupW: per * (t * (1 + gh) + pad) + (per - 1) * s.gap };
        };
        // Plot box
        let H, x0, x1, y0, y1;
        const labelPad = this.labels ? fs + 4 + s.clear + s.gap : 0;
        let ticks, fmtTick;
        if (!horizontal) {
            H = this.chart.height;
            y0 = Math.max(labelPad, fs / 2 + 2);
            y1 = H - (fs + 10 + s.clear);
            ticks = niceTicks(lo, hi, Math.max(2, Math.round((y1 - y0) / 48)));
            if (percent)
                ticks = niceTicks(0, 1, 4);
            fmtTick = axisFormatter(locale, ticks.ticks, percent ? { style: "percent" } : this.valueFormat);
            const tickW = Math.max(...ticks.ticks.map((t) => measureText(fmtTick(t), fs, font)));
            x0 = this.variant === "minimal" ? 0 : Math.ceil(tickW + 8);
            x1 = W - 4;
        }
        else {
            const per = stacked ? 1 : Math.max(1, k);
            const groupW = this.contiguous ? s.barMax : per * (s.barMax * (1 + gh) + (gh ? s.gap : 0)) + (per - 1) * s.gap;
            const band = Math.max(groupW / 0.7, s.hitMin + 8);
            x0 = Math.ceil(Math.min(catW, W * 0.35) + 8);
            y0 = 2;
            y1 = y0 + n * band;
            H = this.variant === "minimal" ? y1 + 2 : y1 + fs + 10 + s.clear;
            ticks = percent ? niceTicks(0, 1, 4) : niceTicks(lo, hi, Math.max(2, Math.round((W - x0) / 90)));
            fmtTick = axisFormatter(locale, ticks.ticks, percent ? { style: "percent" } : this.valueFormat);
            const lastW = measureText(fmtTick(ticks.ticks[ticks.ticks.length - 1]), fs, font);
            let right = this.variant === "minimal" ? 2 : lastW / 2 + 2;
            if (this.labels && !percent) {
                const maxLabel = Math.max(0, ...values.flatMap((vs, i) => (stacked ? [totals[i]] : vs)).map((v) => measureText(this.fmt(v), fs, font)));
                right = Math.max(right, maxLabel + 8);
            }
            x1 = W - right;
        }
        // Direct series labels: stacked columns with 2–4 series, at the last category (right margin).
        let seriesLabels = [];
        if (!horizontal && stacked && k >= 2 && k <= 4 && n > 0 && this.seriesLabels !== "none") {
            const maxW = Math.max(...series.map((se) => measureText(se.label, fs, font)));
            if (W - x0 - (maxW + 12) >= 200) {
                x1 = W - (maxW + 12);
                seriesLabels = series.map((se, j) => ({ j, y: 0, text: se.label }));
            }
        }
        const valueScale = horizontal ? linearScale([ticks.min, ticks.max], [x0, x1]) : linearScale([ticks.min, ticks.max], [y1, y0]);
        const bands = horizontal ? bandScale(n, [y0, y1]) : bandScale(n, [x0, x1]);
        const { t, groupW } = groupThick(bands.width);
        const zero = valueScale(0);
        const bars = [];
        const ghosts = [];
        for (let i = 0; i < n; i++) {
            const start = bands.center(i) - groupW / 2;
            let pos = 0, neg = 0;
            const lastPos = stacked ? values[i].reduce((a, v, j) => (v && v > 0 ? j : a), -1) : -1;
            const lastNeg = stacked ? values[i].reduce((a, v, j) => (v && v < 0 ? j : a), -1) : -1;
            for (let j = 0; j < k; j++) {
                const raw = values[i][j];
                const total = totals[i] || 1;
                const v = raw === null ? null : percent ? Math.max(0, raw) / total : raw;
                const share = raw !== null && totals[i] ? Math.max(0, raw) / totals[i] : 0;
                let a = 0, b = v ?? 0, outer = true, first = true;
                if (stacked && v !== null) {
                    if (v >= 0) {
                        a = pos;
                        b = pos + v;
                        first = pos === 0;
                        pos = b;
                        outer = j === lastPos;
                    }
                    else {
                        a = neg;
                        b = neg + v;
                        first = neg === 0;
                        neg = b;
                        outer = j === lastNeg;
                    }
                }
                const slot = t * (1 + gh) + (gh ? s.gap : 0);
                const off = stacked ? start : start + j * (slot + s.gap) + (gh ? t * gh + s.gap : 0);
                let pa = valueScale(a), pb = valueScale(b);
                // Surface gap between stacked segments: trim the baseline side of every segment but the first.
                if (stacked && !first && v !== null && v !== 0) {
                    const dir = Math.sign(pb - pa);
                    pa += dir * s.gap;
                    if (Math.sign(pb - pa) !== dir)
                        pa = pb;
                }
                const negative = (v ?? 0) < 0;
                let bar;
                if (!horizontal) {
                    const y = Math.min(pa, pb), h = Math.abs(pb - pa);
                    const end = !outer ? "none" : negative ? "bottom" : "top";
                    const hw = stacked ? Math.max(t, Math.min(s.hitMin, bands.width)) : Math.max(t + s.gap, Math.min(s.hitMin, bands.width / Math.max(1, k)));
                    const hx = off + t / 2 - hw / 2;
                    const [hy, hh] = stacked ? [y - s.gap / 2, Math.max(h + s.gap, 4)] : [y0, y1 - y0];
                    bar = { i, j, value: raw, share, path: v === null ? "" : barPath(off, y, t, h, s.radius, end), x: off, y, w: t, h, hx, hy, hw, hh, ax: off + t / 2, ay: negative ? y + h : y };
                }
                else {
                    const x = Math.min(pa, pb), w = Math.abs(pb - pa);
                    const end = !outer ? "none" : negative ? "left" : "right";
                    const hh = stacked ? Math.max(t, Math.min(s.hitMin, bands.width)) : Math.max(t + s.gap, Math.min(s.hitMin, bands.width / Math.max(1, k)));
                    const hy = off + t / 2 - hh / 2;
                    const [hx, hw] = stacked ? [x - s.gap / 2, Math.max(w + s.gap, 4)] : [x0, x1 - x0];
                    bar = { i, j, value: raw, share, path: v === null ? "" : barPath(x, off, w, t, s.radius, end), x, y: off, w, h: t, hx, hy, hw, hh, ax: negative ? x : x + w, ay: off + t / 2 };
                }
                bars.push(bar);
                const g = ghostOf(i, j);
                if (g !== null) {
                    const gOff = off - t * gh - s.gap, gt = t * gh;
                    const pg = valueScale(g), end = g < 0 ? (horizontal ? "left" : "bottom") : horizontal ? "right" : "top";
                    ghosts.push({ j, path: horizontal ? barPath(Math.min(zero, pg), gOff, Math.abs(pg - zero), gt, s.radius, end) : barPath(gOff, Math.min(zero, pg), gt, Math.abs(pg - zero), s.radius, end) });
                }
            }
        }
        // Series labels at the last column: centred on each segment, dropped as a set if any collide. A segment lower than
        // the text gets none: its label would stand beside another series' colour (the legend still names it).
        if (seriesLabels.length) {
            const last = bars.filter((b) => b.i === n - 1);
            seriesLabels = seriesLabels.map((l) => {
                const b = last.find((bb) => bb.j === l.j);
                return { ...l, y: b && b.value && b.h >= fs ? b.y + b.h / 2 : NaN };
            }).filter((l) => Number.isFinite(l.y));
            const ys = seriesLabels.map((l) => l.y).sort((a, b) => a - b);
            if (ys.some((y, idx) => idx && y - ys[idx - 1] < fs + 2))
                seriesLabels = [];
        }
        return { H, x0, x1, y0, y1, ticks, fmtTick, valueScale, bands, bars, ghosts, marks, cmp: !!cmpRows, t, zero, cats, values, totals, seriesLabels, horizontal, stacked, percent, series, n, k };
    }
    /* ---------------------------------------------------------------- interaction */
    markLabel(b) {
        const se = this.effectiveSeries[b.j];
        const cat = this.category(this.viewRows[b.i]);
        const value = this.mode === "percent" && b.value !== null ? `${formatPercent(this.i18n.locale, b.share, 1)} (${this.fmt(b.value)})` : this.fmt(b.value);
        return chartT(this.i18n.locale, "chartMark", { category: cat, series: se?.label ?? "", value });
    }
    tooltipFor(b) {
        const series = this.effectiveSeries;
        const row = this.viewRows[b.i];
        const locale = this.i18n.locale;
        const total = series.reduce((a, se) => a + Math.max(0, num(row[se.key]) ?? 0), 0);
        const rows = series.map((se, j) => {
            const v = num(row[se.key]);
            const value = this.mode === "percent" && v !== null ? `${formatPercent(locale, total ? Math.max(0, v) / total : 0, 1)} · ${this.fmt(v)}` : this.fmt(v);
            return { label: se.label, value, color: seriesColor(se, j, series.length), marker: "rect", active: j === b.j && series.length > 1 };
        });
        if (this.layoutCache?.cmp) {
            const cmpLabel = this.compareLabel || chartT(locale, "chartPrevious");
            series.forEach((se, j) => {
                const before = num(this.compare[this.viewStart + b.i]?.[se.key] ?? null);
                const v = num(row[se.key]);
                const change = v !== null && before !== null ? ` (${changeText(locale, v, before, (n) => this.fmt(n))})` : "";
                rows.push({ label: series.length > 1 ? `${se.label} · ${cmpLabel}` : cmpLabel, value: this.fmt(before) + change, color: seriesColor(se, j, series.length), marker: "rect", active: false });
            });
        }
        if (this.mode !== "grouped" && series.length > 1)
            rows.push({ label: chartT(locale, "chartTotal"), value: this.fmt(total), color: "", marker: "rect", active: false });
        return { title: this.category(row), rows, x: b.ax, y: b.ay };
    }
    enter(b) {
        this.hot = { i: b.i, j: b.j };
        this.chart.showTooltip(this.tooltipFor(b));
    }
    onFocus(e, b) {
        this.active = { i: b.i, j: b.j };
        this.ring = e.target.matches(":focus-visible");
        this.enter(b);
    }
    onBlur() {
        this.ring = false;
        this.hot = null;
        this.chart.hideTooltip();
    }
    onLeave() {
        if (this.renderRoot.querySelector(".hit:focus, .cat:focus"))
            return;
        this.hot = null;
        this.chart.hideTooltip();
    }
    /** The category under a pointer event. */
    indexAt(e) {
        const L = this.layoutCache;
        if (!L || !L.n)
            return -1;
        const r = e.currentTarget.getBoundingClientRect();
        const pos = L.horizontal ? e.clientY - r.top - L.y0 : e.clientX - r.left - L.x0;
        return Math.max(0, Math.min(L.n - 1, Math.floor(pos / L.bands.width)));
    }
    onDown(e) {
        if (!this.selectable || e.button !== 0)
            return;
        const i = this.indexAt(e);
        if (i >= 0)
            this.brush.pointerDown(i);
    }
    onMove(e) {
        if (!this.selectable)
            return;
        const i = this.indexAt(e);
        if (i >= 0 && this.brush.pointerMove(i))
            this.requestUpdate();
    }
    onUp(e) {
        if (!this.selectable)
            return;
        const i = this.indexAt(e);
        if (i >= 0)
            this.brush.pointerUp(i);
        this.requestUpdate();
    }
    async onKey(e) {
        const n = this.viewRows.length, k = this.effectiveSeries.length;
        if (!n || !k)
            return;
        let { i, j } = this.active;
        const h = this.orientation === "horizontal";
        const nextCat = h ? "ArrowDown" : "ArrowRight", prevCat = h ? "ArrowUp" : "ArrowLeft";
        const nextSer = h ? "ArrowRight" : this.mode === "grouped" ? "ArrowDown" : "ArrowUp";
        const prevSer = h ? "ArrowLeft" : this.mode === "grouped" ? "ArrowUp" : "ArrowDown";
        switch (e.key) {
            case nextCat:
                i = Math.min(n - 1, i + 1);
                break;
            case prevCat:
                i = Math.max(0, i - 1);
                break;
            case nextSer:
                j = Math.min(k - 1, j + 1);
                break;
            case prevSer:
                j = Math.max(0, j - 1);
                break;
            case "Home":
                i = 0;
                break;
            case "End":
                i = n - 1;
                break;
            case "Enter":
                if (this.selectable && this.brush.commit(i)) {
                    e.preventDefault();
                    this.requestUpdate();
                }
                return;
            case "Escape":
                if (this.selectable && this.brush.cancel()) {
                    e.stopPropagation();
                    this.requestUpdate();
                }
                this.chart.hideTooltip();
                return;
            default: return;
        }
        e.preventDefault();
        if (this.selectable && i !== this.active.i) {
            if (e.shiftKey)
                this.brush.extend(this.active.i, i);
            else
                this.brush.follow(i);
        }
        this.active = { i, j };
        this.requestUpdate();
        await this.updateComplete;
        this.renderRoot.querySelector(`.hit[data-i="${i}"][data-j="${j}"]`)?.focus();
    }
    /** Keys on the links or buttons of the categories: arrow keys, Home and End move the focus; Escape hides the tooltip. */
    onCategoryKey = async (e) => {
        const n = this.viewRows.length;
        const from = e.target.closest(".cat");
        if (!n || !from)
            return;
        const h = this.orientation === "horizontal";
        let i = Number(from.dataset.i);
        switch (e.key) {
            case h ? "ArrowDown" : "ArrowRight":
                i = Math.min(n - 1, i + 1);
                break;
            case h ? "ArrowUp" : "ArrowLeft":
                i = Math.max(0, i - 1);
                break;
            case "Home":
                i = 0;
                break;
            case "End":
                i = n - 1;
                break;
            case "Escape":
                this.chart.hideTooltip();
                return;
            default: return;
        }
        e.preventDefault();
        this.active = { i, j: this.active.j };
        this.requestUpdate();
        await this.updateComplete;
        this.renderRoot.querySelector(`.cat[data-i="${i}"]`)?.focus();
    };
    toggleTable() {
        this.table = !this.table;
        this.chart.hideTooltip();
    }
    /* ---------------------------------------------------------------- render */
    tableModel() {
        const locale = this.i18n.locale;
        const series = this.effectiveSeries;
        const stacked = this.mode !== "grouped" && series.length > 1;
        const cmp = !!this.compare?.length && this.mode === "grouped" && !this.contiguous;
        const cmpLabel = this.compareLabel || chartT(locale, "chartPrevious");
        const columns = [this.xLabel || chartT(locale, "chartCategory")];
        for (const se of series)
            columns.push(se.label, ...(cmp ? [`${se.label} · ${cmpLabel}`, `${se.label} · ${chartT(locale, "chartChange")}`] : []));
        if (stacked)
            columns.push(chartT(locale, "chartTotal"));
        const rows = (this.data ?? []).map((r, i) => {
            const vs = series.map((s) => num(r[s.key]));
            const cells = [this.category(r)];
            vs.forEach((v, j) => {
                cells.push(this.fmt(v));
                if (cmp) {
                    const before = num(this.compare[i]?.[series[j].key] ?? null);
                    cells.push(this.fmt(before), v !== null && before !== null ? changeText(locale, v, before, (n) => this.fmt(n)) : "–");
                }
            });
            if (stacked)
                cells.push(this.fmt(vs.reduce((a, v) => a + (v ?? 0), 0)));
            return cells;
        });
        return { caption: this.heading || chartT(locale, "chartData"), columns, rows };
    }
    renderPlot() {
        const W = this.chart.width;
        if (!W || (!this.chart.height && this.orientation !== "horizontal"))
            return html `<div class="plot" part="plot"></div>`;
        const L = this.layout();
        this.layoutCache = L;
        const s = this.chart.specs;
        const fs = s.labelSize, font = s.font;
        const locale = this.i18n.locale;
        if (!L.n || !L.k)
            return renderEmptyPlot(locale, W, this.chart.height || 120);
        const h = L.horizontal;
        // Value axis: gridlines + ticks
        const minimal = this.variant === "minimal";
        const grid = L.ticks.ticks.filter((t) => !minimal || t === 0).map((t) => {
            const p = L.valueScale(t);
            if (minimal)
                return h
                    ? svg `<line class="axis" x1=${Math.round(p) + 0.5} x2=${Math.round(p) + 0.5} y1=${L.y0} y2=${L.y1}></line>`
                    : svg `<line class="axis" x1=${L.x0} x2=${L.x1} y1=${Math.round(p) + 0.5} y2=${Math.round(p) + 0.5}></line>`;
            return h
                ? svg `<line class=${t === 0 ? "axis" : "grid"} x1=${Math.round(p) + 0.5} x2=${Math.round(p) + 0.5} y1=${L.y0} y2=${L.y1}></line>
          <text class="tick" x=${p} y=${L.y1 + fs + 4 + s.clear} text-anchor="middle">${L.fmtTick(t)}</text>`
                : svg `<line class=${t === 0 ? "axis" : "grid"} x1=${L.x0} x2=${L.x1} y1=${Math.round(p) + 0.5} y2=${Math.round(p) + 0.5}></line>
          <text class="tick" x=${L.x0 - 8} y=${p} dy="0.32em" text-anchor="end">${L.fmtTick(t)}</text>`;
        });
        // The chosen category (`current`): its bars keep their colour, the others rest.
        const cur = this.viewRows.map((r) => this.isCurrent(r));
        const anyCur = cur.some(Boolean);
        // Category axis: thinned out when labels don't fit their band
        let catLabels;
        if (!h) {
            const maxW = Math.max(...L.cats.map((c) => measureText(c, fs, font)));
            // A label stays inside the plot: the first and last ones don't run into the value axis or past the end.
            const place = (text, i) => {
                const half = measureText(text, fs, font) / 2;
                return Math.min(Math.max(L.bands.center(i), L.x0 + half), L.x1 - half);
            };
            // Every n-th label, n as small as it can be: the labels that move inward at the ends must stay clear too.
            const pick = (every) => L.cats.map((c, i) => {
                if (i % every)
                    return null;
                const text = fitText(c, L.bands.width * every - 4, fs, font);
                return { text, x: place(text, i), w: measureText(text, fs, font) };
            });
            const clear = (shown) => shown.filter((p) => p !== null)
                .every((p, j, all) => j === 0 || p.x - p.w / 2 >= all[j - 1].x + all[j - 1].w / 2 + 4);
            let every = Math.max(1, Math.ceil((maxW + 8) / Math.max(1, L.bands.width)));
            let shown = pick(every);
            while (every < L.cats.length && !clear(shown))
                shown = pick(++every);
            catLabels = shown.map((p, i) => p ? svg `<text class=${cur[i] ? "current" : ""} x=${p.x} y=${L.y1 + fs + 4 + s.clear} text-anchor="middle">${p.text}</text>` : svg ``);
        }
        else {
            catLabels = L.cats.map((c, i) => svg `<text class=${cur[i] ? "current" : ""} x=${L.x0 - 8} y=${L.bands.center(i)} dy="0.32em" text-anchor="end">${fitText(c, L.x0 - 8, fs, font)}</text>`);
        }
        const series = L.series;
        const hot = this.hot;
        const ghosts = L.ghosts.map((g) => svg `<path class="ghost" style=${styleMap({ "--_bk-chart-c": seriesColor(series[g.j], g.j, series.length) })} d=${g.path}></path>`);
        const markGeo = renderMarks(L.marks, {
            vertical: !h, inset: s.clear, x0: L.x0, x1: L.x1, y0: L.y0, y1: L.y1, fs, font, value: L.valueScale, fmt: (v) => this.fmt(v),
            span: (raw) => {
                let i = L.cats.indexOf(String(raw));
                if (i < 0)
                    i = this.viewRows.findIndex((r) => (r[this.x] instanceof Date ? r[this.x].toISOString().startsWith(String(raw)) : String(r[this.x]) === String(raw)));
                if (i < 0)
                    return null;
                const a = L.bands.start(i);
                return [a, a + L.bands.width];
            },
        }, locale);
        const sel = this.brush.span;
        const selection = sel && this.selectable
            ? (h ? svg `<rect class="selection" x=${L.x0} y=${L.bands.start(sel[0])} width=${L.x1 - L.x0} height=${(sel[1] - sel[0] + 1) * L.bands.width}></rect>`
                : svg `<rect class="selection" x=${L.bands.start(sel[0])} y=${L.y0} width=${(sel[1] - sel[0] + 1) * L.bands.width} height=${L.y1 - L.y0}></rect>`) : nothing;
        const marks = L.bars.map((b) => b.path ? svg `<path class="mark ${hot && hot.i === b.i && hot.j === b.j ? "hot" : ""} ${anyCur && !cur[b.i] ? "rest" : ""}" data-slot=${seriesSlot(series[b.j], b.j)}
      style=${styleMap({ "--_bk-chart-c": seriesColor(series[b.j], b.j, series.length) })} d=${b.path}></path>` : svg ``);
        // Value labels at bar ends (stack totals when stacked); skipped when they don't fit
        const valueLabels = [];
        if (this.labels && !L.percent) {
            const ends = L.stacked
                ? L.totals.map((tot, i) => {
                    const col = L.bars.filter((b) => b.i === i && b.path);
                    if (!col.length)
                        return null;
                    const far = h ? col.reduce((a, b) => (b.x + b.w > a.x + a.w ? b : a)) : col.reduce((a, b) => (b.y < a.y ? b : a));
                    return { b: far, v: tot, neg: false };
                }).filter((e) => e !== null)
                : L.bars.filter((b) => b.value !== null).map((b) => ({ b, v: b.value, neg: b.value < 0 }));
            const slot = h ? Infinity : L.stacked ? L.bands.width : L.t + s.gap + Math.max(0, (L.bands.width - (L.t + s.gap) * L.k) / L.k);
            for (const e of ends) {
                if (!e)
                    continue;
                const text = this.fmt(e.v);
                const tw = measureText(text, fs, font);
                if (tw > slot)
                    continue;
                // Never into the axis band: a label without room outside the bar end lives in tooltip and table.
                if (!h && e.neg && e.b.y + e.b.h + fs + 2 > L.y1)
                    continue;
                if (h && e.neg && e.b.x - tw - 4 < L.x0)
                    continue;
                valueLabels.push(h
                    ? svg `<text class="value-label" x=${e.neg ? e.b.x - 4 : e.b.x + e.b.w + 4} y=${e.b.y + e.b.h / 2} dy="0.32em" text-anchor=${e.neg ? "end" : "start"}>${text}</text>`
                    : svg `<text class="value-label" x=${e.b.x + e.b.w / 2} y=${e.neg ? e.b.y + e.b.h + fs : e.b.y - s.clear - s.gap} text-anchor="middle">${text}</text>`);
            }
        }
        const seriesLabels = L.seriesLabels.map((l) => svg `<text x=${L.x1 + 8} y=${l.y} dy="0.32em">${l.text}</text>`);
        const a = this.active;
        const mode = this.pickMode;
        if (mode) {
            // One link or button per category over its band, its label included: real elements in the tab order.
            const box = (i) => {
                const p0 = Math.round(L.bands.start(i)), p1 = Math.round(L.bands.start(i) + L.bands.width);
                return h ? { left: "0px", top: `${p0}px`, width: `${Math.round(W)}px`, height: `${p1 - p0}px` }
                    : { left: `${p0}px`, top: "0px", width: `${p1 - p0}px`, height: `${Math.round(L.H)}px` };
            };
            const first = (i) => L.bars.find((b) => b.i === i && b.j === Math.min(a.j, L.k - 1)) ?? L.bars.find((b) => b.i === i);
            const on = {
                enter: (i) => this.enter(first(i)),
                focus: (i) => { this.active = { i, j: a.j }; this.enter(first(i)); },
            };
            const cats = L.cats.map((_, i) => mode === "link"
                ? html `<a class="cat interactive" part="category" data-i=${i} href=${this.links.href(this.categoryHref(this.viewRows[i]))}
            target=${ifDefined(this.target)} rel=${ifDefined(this.rel)} aria-current=${cur[i] ? "page" : nothing} aria-label=${this.categoryLabel(i)}
            style=${styleMap(box(i))} @click=${this.links.click} @pointerenter=${() => on.enter(i)} @focus=${() => on.focus(i)} @blur=${this.onBlur}></a>`
                : html `<button type="button" class="cat interactive" part="category" data-i=${i} tabindex=${i === a.i ? 0 : -1}
            aria-current=${cur[i] ? "true" : nothing} aria-label=${this.categoryLabel(i)}
            style=${styleMap(box(i))} @click=${() => this.choose(i)} @pointerenter=${() => on.enter(i)} @focus=${() => on.focus(i)} @blur=${this.onBlur}></button>`);
            return html `<div class="plot" part="plot" style=${styleMap(h ? { height: `${L.H}px` } : {})}>
        <svg width=${W} height=${L.H} aria-hidden="true">
          ${textureDefs()}
          <g>${grid}${catLabels}</g>
          <g>${markGeo.back}${ghosts}${marks}${markGeo.front}</g>
          <g>${valueLabels}${seriesLabels}</g>
        </svg>
        <div class="cats" role=${mode === "button" ? "toolbar" : "group"} aria-orientation=${ifDefined(mode === "button" ? (h ? "vertical" : "horizontal") : undefined)}
          aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
          @keydown=${this.onCategoryKey} @pointerleave=${this.onLeave}>${cats}</div>
      </div>`;
        }
        const hits = L.bars.map((b) => svg `<rect class="hit" data-i=${b.i} data-j=${b.j} role="img" aria-label=${this.markLabel(b)}
      tabindex=${b.i === a.i && b.j === a.j ? 0 : -1} x=${b.hx} y=${b.hy} width=${Math.max(1, b.hw)} height=${Math.max(1, b.hh)}
      @pointerenter=${() => this.enter(b)} @focus=${(e) => this.onFocus(e, b)} @blur=${this.onBlur}></rect>`);
        const ab = this.ring ? L.bars.find((b) => b.i === a.i && b.j === a.j) : undefined;
        const pad = 3;
        const ring = ab ? svg `<rect class="ring" x=${ab.x - pad} y=${ab.y - pad} width=${ab.w + 2 * pad}
      height=${Math.max(ab.h, 1) + 2 * pad} rx=${s.radius + 2}></rect>` : nothing;
        return html `<div class="plot" part="plot" style=${styleMap(h ? { height: `${L.H}px` } : {})}>
      <svg width=${W} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp}>
        ${textureDefs()}
        <g aria-hidden="true">${grid}${catLabels}</g>
        <g aria-hidden="true">${markGeo.back}${selection}${ghosts}${marks}${markGeo.front}</g>
        <g aria-hidden="true">${valueLabels}${seriesLabels}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
    </div>`;
    }
    summaryText() {
        if (this.summary !== undefined)
            return this.summary;
        const locale = this.i18n.locale;
        const series = this.effectiveSeries;
        const rows = this.viewRows;
        if (!rows.length || !series.length)
            return "";
        const fmt = (v) => this.fmt(v);
        const names = rows.map((r) => this.category(r));
        const parts = [];
        if (this.mode !== "grouped" && series.length > 1) {
            const items = rows.map((r, i) => ({ name: names[i], value: series.reduce((a, se) => a + Math.max(0, num(r[se.key]) ?? 0), 0) }));
            parts.push(categorySummary(locale, this.heading || chartT(locale, "chartTotal"), items, fmt));
        }
        else {
            series.slice(0, 3).forEach((se) => parts.push(categorySummary(locale, se.label, rows.map((r, i) => ({ name: names[i], value: num(r[se.key]) })), fmt)));
        }
        if (this.compare?.length && this.mode === "grouped" && !this.contiguous) {
            const now = rows.reduce((a, r) => a + (num(r[series[0].key]) ?? 0), 0);
            const before = rows.reduce((a, _, i) => a + (num(this.compare[this.viewStart + i]?.[series[0].key] ?? null) ?? 0), 0);
            parts.push(chartT(locale, "chartSummaryCompare", { previous: this.compareLabel || chartT(locale, "chartPrevious"), change: changeText(locale, now, before, fmt) }));
        }
        parts.push(marksSummary(locale, readMarks(this), fmt, (raw) => String(raw)));
        return parts.filter(Boolean).join(" ");
    }
    selectionStatus() {
        if (!this.selectable)
            return undefined;
        const locale = this.i18n.locale;
        const sp = this.brush.span;
        const text = (i) => this.category(this.viewRows[i] ?? {});
        if (sp)
            return sp[0] === sp[1] ? chartT(locale, "chartSelectionStart", { from: text(sp[0]) }) : chartT(locale, "chartSelectionRange", { from: text(sp[0]), to: text(sp[1]) });
        if (this.range)
            return chartT(locale, "chartZoomed", { from: text(0), to: text(this.viewRows.length - 1) });
        return "";
    }
    render() {
        const locale = this.i18n.locale;
        const series = this.effectiveSeries;
        const items = series.map((s, i) => ({ label: s.label, color: seriesColor(s, i, series.length) }));
        if (this.compare?.length && this.mode === "grouped" && !this.contiguous)
            items.push({ label: this.compareLabel || chartT(locale, "chartPrevious"), color: items[0]?.color, pattern: "outlined" });
        const legend = items.length >= 2
            ? html `<bk-chart-legend marker="rect" .items=${items}></bk-chart-legend>`
            : nothing;
        const tools = this.range ? html `<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${chartT(locale, "chartResetZoom")}</button></div>` : nothing;
        return renderFrame({
            locale,
            heading: this.heading, level: this.level, description: this.description, bare: this.bare,
            table: this.table, onToggle: () => this.toggleTable(),
            legend, plot: this.renderPlot(), model: this.tableModel(), tooltip: this.chart.renderTooltip(),
            label: this.getAttribute("aria-label") ?? undefined,
            summary: this.summaryText(), showSummary: this.showSummary, tools, status: this.selectionStatus(),
        });
    }
}
define("bk-chart-bar", BkChartBar);
//# sourceMappingURL=bk-chart-bar.js.map