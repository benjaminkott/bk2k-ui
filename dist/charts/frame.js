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
import { css, html, nothing, svg } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { srOnly, interactive, headingType } from "../internal/styles.js";
import { chartT } from "./i18n.js";
import { CHART_SLOTS, slotColor } from "./chart-tokens.js";
const DEFAULT_SPECS = { barMax: 24, radius: 4, gap: 2, lineWidth: 2, marker: 8, ring: 2, hitMin: 24, bubbleMax: 40, labelSize: 12, clear: 4, font: "system-ui, sans-serif" };
/* ------------------------------------------------------------------ helpers */
/**
 * The colour of series `i` of `count`: its own `color`, its pinned `slot`, the app accent
 * (--bk-chart-single) when it is the only series, else slot i + 1; past 8 the "other" grey.
 */
export function seriesColor(s, i, count = 2) {
    if (s.color)
        return s.color;
    if (count === 1 && s.slot === undefined)
        return "var(--bk-chart-single)";
    return slotColor((s.slot ?? i + 1) - 1);
}
/** The slot number for forced-colours textures (1–8, 0 for custom colours or past 8). */
export function seriesSlot(s, i) {
    if (s.color)
        return 0;
    const slot = s.slot ?? i + 1;
    return slot >= 1 && slot <= CHART_SLOTS ? slot : 0;
}
/** The series in effect: the given ones, else every numeric field of the first row except `x`. */
export function inferSeries(series, data, x) {
    if (series?.length)
        return series;
    const first = data?.[0];
    if (!first)
        return [];
    return Object.keys(first).filter((k) => k !== x && num(first[k]) !== null).map((k) => ({ key: k, label: k }));
}
/** A number out of a row field (numbers and numeric strings), else null. */
export function num(v) {
    if (typeof v === "number")
        return Number.isFinite(v) ? v : null;
    if (typeof v === "string" && v.trim() !== "") {
        const n = Number(v);
        return Number.isFinite(n) ? n : null;
    }
    return null;
}
let ctx;
const widths = new Map();
/** True when the faces of `font` are loaded (or need no loading): only then is a measured width final. */
function fontReady(font) {
    try {
        return globalThis.document?.fonts?.check(font) ?? true;
    }
    catch {
        return true;
    }
}
/**
 * Rendered width of `text` in px (canvas measureText: no layout read). A width measured while the
 * font still loads is the fallback font's: the chart does not cache it, and the charts render again when the
 * fonts are in (ChartController).
 */
export function measureText(text, size, font, weight = 400) {
    const key = `${weight}|${size}|${font}|${text}`;
    let w = widths.get(key);
    if (w !== undefined)
        return w;
    if (ctx === undefined) {
        try {
            ctx = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1).getContext("2d") : document.createElement("canvas").getContext("2d");
        }
        catch {
            ctx = null;
        }
    }
    if (ctx) {
        ctx.font = `${weight} ${size}px ${font}`;
        w = ctx.measureText(text).width;
        if (!fontReady(ctx.font))
            return w;
    }
    else
        w = text.length * size * 0.6;
    if (widths.size > 5000)
        widths.clear();
    widths.set(key, w);
    return w;
}
/** Shortens `text` with an ellipsis to fit `max` px. */
export function fitText(text, max, size, font) {
    if (measureText(text, size, font) <= max)
        return text;
    let lo = 0, hi = text.length;
    while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (measureText(text.slice(0, mid) + "…", size, font) <= max)
            lo = mid;
        else
            hi = mid - 1;
    }
    return lo ? text.slice(0, lo) + "…" : "";
}
/**
 * Path of a bar with a rounded data end and a square baseline end. `end` is the side away from
 * the baseline; the function clamps `r` to the bar size.
 */
export function barPath(x, y, w, h, r, end) {
    if (w <= 0 || h <= 0)
        return "";
    const rr = end === "none" ? 0 : Math.max(0, Math.min(r, end === "top" || end === "bottom" ? Math.min(w / 2, h) : Math.min(h / 2, w)));
    if (!rr)
        return `M${x},${y}h${w}v${h}h${-w}Z`;
    switch (end) {
        case "top": return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
        case "bottom": return `M${x},${y}H${x + w}V${y + h - rr}Q${x + w},${y + h} ${x + w - rr},${y + h}H${x + rr}Q${x},${y + h} ${x},${y + h - rr}Z`;
        case "right": return `M${x},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h - rr}Q${x + w},${y + h} ${x + w - rr},${y + h}H${x}Z`;
        default: return `M${x + w},${y}V${y + h}H${x + rr}Q${x},${y + h} ${x},${y + h - rr}V${y + rr}Q${x},${y} ${x + rr},${y}Z`;
    }
}
/** Rounded rectangle path (all corners), for segmented bars. */
export function roundRectPath(x, y, w, h, r) {
    if (w <= 0 || h <= 0)
        return "";
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    return `M${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h - rr}Q${x + w},${y + h} ${x + w - rr},${y + h}H${x + rr}Q${x},${y + h} ${x},${y + h - rr}V${y + rr}Q${x},${y} ${x + rr},${y}Z`;
}
/**
 * Size, mark specs and tooltip of a chart. Observes the element matching `selector` in the
 * shadow root (the plot box) and re-renders the host when its size changes, and when fonts finish
 * loading (the fallback font measured the earlier labels).
 */
export class ChartController {
    width = 0;
    height = 0;
    specs = DEFAULT_SPECS;
    tooltip = null;
    ro;
    el;
    tipPos = { left: 0, top: 0, below: false, beside: false, align: "center" };
    host;
    selector;
    constructor(host, selector = ".plot") {
        this.host = host;
        this.selector = selector;
        host.addController(this);
    }
    hostUpdated() {
        const el = this.host.renderRoot.querySelector(this.selector);
        if (el !== this.el) {
            this.ro ??= new ResizeObserver((entries) => this.resized(entries));
            if (this.el)
                this.ro.unobserve(this.el);
            this.el = el;
            if (el)
                this.ro.observe(el);
        }
        const tip = this.host.renderRoot.querySelector(".tip");
        if (tip?.showPopover) {
            const open = tip.matches(":popover-open");
            if (this.tooltip && !open)
                tip.showPopover();
            else if (!this.tooltip && open)
                tip.hidePopover();
        }
    }
    hostConnected() {
        globalThis.document?.fonts?.addEventListener("loadingdone", this.fontsLoaded);
    }
    hostDisconnected() {
        globalThis.document?.fonts?.removeEventListener("loadingdone", this.fontsLoaded);
        this.ro?.disconnect();
        this.el = undefined;
        this.tooltip = null;
        this.syncEscape();
    }
    /** Text was measured in the fallback font while the fonts loaded: lay the chart out again. */
    fontsLoaded = () => this.host.requestUpdate();
    resized(entries) {
        const r = entries[entries.length - 1].contentRect;
        const w = Math.round(r.width), h = Math.round(r.height);
        if (w === this.width && h === this.height)
            return;
        this.width = w;
        this.height = h;
        this.readSpecs();
        this.host.requestUpdate();
    }
    /**
     * Reads the mark-spec tokens once per resize (not in a hot path). A token is often a calc() of other tokens
     * (`--bk-text-xs` grows with `--bk-text-scale`), which a custom property keeps unresolved. A hidden probe takes each
     * one as its margin, and the computed margin is the resolved length in px.
     */
    readSpecs() {
        const cs = getComputedStyle(this.host);
        const probe = document.createElement("span");
        probe.style.cssText = "position: absolute; visibility: hidden; pointer-events: none";
        (this.host.renderRoot ?? this.host).appendChild(probe);
        const probed = getComputedStyle(probe);
        const px = (name, fallback) => {
            probe.style.marginLeft = `var(${name}, -1e6px)`;
            const v = parseFloat(probed.marginLeft);
            return Number.isFinite(v) && v > -1e6 ? v : fallback;
        };
        this.specs = {
            barMax: px("--bk-chart-bar-max", 24),
            radius: px("--bk-chart-bar-radius", 4),
            gap: px("--bk-chart-surface-gap", 2),
            lineWidth: px("--bk-chart-line-width", 2),
            marker: px("--bk-chart-marker-size", 8),
            ring: px("--bk-chart-ring", 2),
            hitMin: px("--bk-chart-hit-min", 24),
            bubbleMax: px("--bk-chart-bubble-max", 40),
            labelSize: px("--bk-chart-label-size", 12) || parseFloat(cs.fontSize) * 0.85,
            clear: px("--bk-space-1", 4),
            font: cs.fontFamily || DEFAULT_SPECS.font,
        };
        probe.remove();
    }
    /** Shows the tooltip for a model in plot coordinates (null hides it). */
    showTooltip(model) {
        if (model && this.el) {
            const r = this.el.getBoundingClientRect();
            const left = r.left + model.x, top = r.top + model.y;
            const vw = document.documentElement.clientWidth;
            const beside = model.placement === "beside";
            this.tipPos = { left, top, below: top < 96, beside, align: beside ? (left > vw - 240 ? "end" : "start") : left < 120 ? "start" : left > vw - 120 ? "end" : "center" };
        }
        this.tooltip = model;
        this.syncEscape();
        this.host.requestUpdate();
    }
    hideTooltip() {
        if (!this.tooltip)
            return;
        this.tooltip = null;
        this.syncEscape();
        this.host.requestUpdate();
    }
    /** Esc closes a shown tooltip without moving the pointer (WCAG 1.4.13). The listener exists only while it shows. */
    onEscape = (e) => {
        if (e.key === "Escape")
            this.hideTooltip();
    };
    escapeOn = false;
    syncEscape() {
        const want = !!this.tooltip;
        if (want === this.escapeOn)
            return;
        this.escapeOn = want;
        if (want)
            document.addEventListener("keydown", this.onEscape);
        else
            document.removeEventListener("keydown", this.onEscape);
    }
    /** The tooltip popover (aria-hidden: the focused mark's name carries the same text). */
    renderTooltip() {
        const t = this.tooltip;
        const p = this.tipPos;
        const tx = p.beside ? (p.align === "end" ? "calc(-100% - 12px)" : "12px") : p.align === "start" ? "-12px" : p.align === "end" ? "calc(-100% + 12px)" : "-50%";
        const ty = p.beside ? "0" : p.below ? "12px" : "calc(-100% - 12px)";
        const style = { left: `${p.left}px`, top: `${p.top}px`, transform: `translate(${tx}, ${ty})` };
        return html `<div class="tip" part="tooltip" popover="manual" aria-hidden="true" style=${styleMap(style)}>
      ${t ? html `<div class="tip-title">${t.title}</div>
        ${t.rows.map((r) => html `<div class="tip-row ${r.active ? "active" : ""}">
          ${r.color ? html `<span class="key ${r.marker ?? "line"}" style=${styleMap({ "--_bk-chart-c": r.color })}></span>` : nothing}
          <span class="tip-value">${r.value}</span><span class="tip-label">${r.label}</span>
        </div>`)}` : nothing}
    </div>`;
    }
}
export function renderTable(model, hidden) {
    return html `<table class=${hidden ? "sr-only" : "data"} part=${hidden ? nothing : "table"}>
    <caption class=${hidden ? nothing : "sr-only"}>${model.caption}</caption>
    <thead><tr>${model.columns.map((c, i) => html `<th scope="col" class=${i ? "num" : ""}>${c}</th>`)}</tr></thead>
    <tbody>${model.rows.map((r) => html `<tr>${r.map((c, i) => (i ? html `<td class="num">${c}</td>` : html `<th scope="row">${c}</th>`))}</tr>`)}</tbody>
  </table>`;
}
/** The plot box of a chart without data: "No data" in the middle. */
export function renderEmptyPlot(locale, width, height) {
    return html `<div class="plot" part="plot"><svg width=${width} height=${height} aria-hidden="true">
    <text class="empty" x=${width / 2} y=${height / 2} text-anchor="middle">${chartT(locale, "chartNoData")}</text></svg></div>`;
}
/**
 * Heading row (heading, description and the table toggle; only with a heading or description and
 * not `bare`), legend, plot or table, the hidden table, the tooltip.
 */
export function renderFrame(o) {
    const hasHead = !o.bare && (o.heading || o.description);
    const heading = o.heading
        ? o.level ? html `<div class="heading" id="heading" role="heading" aria-level=${o.level} part="heading">${o.heading}</div>`
            : html `<div class="heading" id="heading" part="heading">${o.heading}</div>`
        : nothing;
    const toggle = o.bare ? nothing : html `<button type="button" class="toggle interactive" part="toggle" @click=${o.onToggle}>
    ${chartT(o.locale, o.table ? "chartShowChart" : "chartShowTable")}</button>`;
    const labelled = hasHead && !!o.heading;
    const name = labelled ? undefined : o.label || o.heading;
    return html `<figure part="figure" aria-labelledby=${labelled ? "heading" : nothing} aria-label=${name || nothing}
    aria-describedby=${[hasHead && o.description ? "description" : "", o.summary ? "summary" : ""].filter(Boolean).join(" ") || nothing}>
    ${hasHead ? html `<div class="head">
      <div class="titles">${heading}${o.description ? html `<p class="description" id="description" part="description">${o.description}</p>` : nothing}</div>
      ${toggle}
    </div>` : nothing}
    ${o.tools ?? nothing}
    ${o.table ? renderTable(o.model, false) : html `${o.legend ?? nothing}${o.plot}${renderTable(o.model, true)}`}
    ${o.summary ? html `<p class=${o.showSummary ? "summary" : "sr-only"} id="summary" part=${o.showSummary ? "summary" : nothing}>${o.summary}</p>` : nothing}
    ${o.status !== undefined ? html `<div class="sr-only" role="status">${o.status}</div>` : nothing}
    ${o.tooltip ?? nothing}
  </figure>`;
}
/**
 * SVG patterns for forced-colours mode, where hue can't carry identity: one directional line fill
 * per slot (45° / 135° only, spacing steps), inked in CanvasText. Slot 1 stays solid.
 */
export const textureDefs = () => svg `<defs aria-hidden="true">${[2, 3, 4, 5, 6, 7, 8].map((slot) => {
    const size = [0, 0, 4, 4, 6, 6, 8, 8, 3][slot];
    const angle = slot % 2 ? 135 : 45;
    return svg `<pattern id="bk-tex-${slot}" width=${size} height=${size} patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
    <rect class="tex-bg" width=${size} height=${size}></rect><line class="tex-line" x1="0" y1="0" x2="0" y2=${size}></line></pattern>`;
})}</defs>`;
export const chartStyles = [srOnly, interactive, css `
  :host { display: block; min-width: 0; color: var(--bk-text); }
  figure { margin: 0; display: grid; gap: var(--bk-chart-gap, var(--bk-space-3)); min-width: 0; }
  .head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--bk-space-3); min-width: 0; }
  .titles { display: grid; gap: var(--bk-space-0); min-width: 0; }
  /* The heading has the type of a card heading: a chart in a card reads like the card next to it. */
  .heading {
    font-size: var(--bk-chart-heading-size, var(--bk-type-lead));
    font-weight: var(--bk-chart-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); ${headingType}
    line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); color: var(--bk-chart-heading-color, var(--bk-text));
  }
  .description { margin: 0; font-size: var(--bk-type-small); color: var(--bk-chart-description-color, var(--bk-text-muted)); line-height: var(--bk-line-height-body); }
  .summary { margin: 0; font-size: var(--bk-type-small); color: var(--bk-chart-summary-color, var(--bk-text-muted)); line-height: var(--bk-line-height-body); }
  .tools { display: flex; justify-content: flex-end; }
  .toggle {
    flex: none; font: inherit; font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium);
    color: var(--bk-chart-toggle-color, var(--bk-link)); background: none; border: 0;
    min-height: var(--bk-chart-hit-min); padding: 0 var(--bk-space-2); border-radius: var(--bk-radius-sm);
  }
  .plot { position: relative; min-width: 0; }
  svg { display: block; overflow: visible; font-family: inherit; }
  svg text { font-size: var(--bk-chart-label-size); fill: var(--bk-chart-label); }
  .tick { font-variant-numeric: tabular-nums; }
  .value-label { fill: var(--bk-chart-value); font-variant-numeric: tabular-nums; }
  .grid { stroke: var(--bk-chart-grid); stroke-width: 1; shape-rendering: crispEdges; }
  .axis { stroke: var(--bk-chart-axis); stroke-width: 1; shape-rendering: crispEdges; }
  .mark { fill: var(--_bk-chart-c); transition: fill var(--bk-duration-fast); }
  .mark.hot { fill: oklch(from var(--_bk-chart-c) calc(l + 0.07) c h); }
  .hit { fill: transparent; outline: none; cursor: default; }
  .hit:focus-visible { stroke: none; } /* a .ring drawn around the focused mark shows focus */
  .ring { fill: none; stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); pointer-events: none; }
  .empty { fill: var(--bk-text-muted); }
  .tex-bg { fill: Canvas; } .tex-line { stroke: CanvasText; stroke-width: 1.5; }

  table.data { width: 100%; border-collapse: collapse; font-size: var(--bk-type-small); }
  table.data th, table.data td {
    text-align: start; padding: var(--bk-space-1) var(--bk-space-2);
    border-bottom: var(--bk-border-width) solid var(--bk-line); font-weight: var(--bk-weight-regular);
  }
  /* Like bk-table: lines separate the rows, the last row has none (the container gives the end). */
  table.data tbody tr:last-child > * { border-bottom: 0; }
  table.data thead th { color: var(--bk-text-muted); font-weight: var(--bk-weight-medium); }
  table.data .num { text-align: end; font-variant-numeric: tabular-nums; }

  .tip {
    position: fixed; inset: auto; margin: 0; pointer-events: none; z-index: var(--bk-z-dropdown);
    min-width: max-content; max-width: var(--bk-chart-tooltip-max-width, var(--bk-popup-width-md));
    padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--bk-radius-md);
    background: var(--bk-chart-tooltip-bg, var(--bk-layer-overlay-bg)); color: var(--bk-text);
    border: var(--bk-border-width) solid var(--bk-chart-tooltip-border, var(--bk-layer-overlay-border));
    box-shadow: var(--bk-chart-tooltip-shadow, var(--bk-layer-overlay-shadow));
    font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight);
  }
  .tip:not(:popover-open) { display: none; }
  .tip-title { color: var(--bk-text-muted); margin-bottom: var(--bk-space-1); }
  .tip-row { display: flex; align-items: center; gap: var(--bk-space-1-5); padding-block: var(--bk-space-0); }
  .tip-value { font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; color: var(--bk-text); }
  .tip-label { color: var(--bk-text-muted); }
  .tip-row.active .tip-label { color: var(--bk-text); }
  .key { flex: none; display: inline-block; width: var(--bk-space-3); background: var(--_bk-chart-c); }
  .key.line { height: var(--bk-chart-line-width); border-radius: var(--bk-radius-full); }
  .key.rect { height: var(--bk-space-2-5); border-radius: var(--bk-space-0); }

  @media (forced-colors: active) {
    .mark, .mark.hot { fill: CanvasText; }
    .mark[data-slot="2"] { fill: url(#bk-tex-2); } .mark[data-slot="3"] { fill: url(#bk-tex-3); }
    .mark[data-slot="4"] { fill: url(#bk-tex-4); } .mark[data-slot="5"] { fill: url(#bk-tex-5); }
    .mark[data-slot="6"] { fill: url(#bk-tex-6); } .mark[data-slot="7"] { fill: url(#bk-tex-7); }
    .mark[data-slot="8"] { fill: url(#bk-tex-8); }
    .grid, .axis { stroke: GrayText; }
    svg text { fill: CanvasText; }
    .ring { stroke: Highlight; }
    .key { background: CanvasText; }
  }
`];
//# sourceMappingURL=frame.js.map