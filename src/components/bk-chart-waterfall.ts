import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { niceTicks } from "../charts/scale.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-right.js";
import "../icons/set/description.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-waterfall.js";
import "#bk/i18n/parts/de/components/bk-chart-waterfall.js";
import "#bk/i18n/parts/load/components/bk-chart-waterfall.js";
// end of texts

adoptChartTokens();

export type WaterfallTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

/** One step of a run: a span of time, inside its parent span. */
export interface WaterfallSpan {
  id: string;
  /** Id of the span that contains this span. Without it, the span is at the top. */
  parent?: string;
  name: string;
  /** Start, in ms from the start of the run. */
  start: number;
  /** End, in ms from the start of the run. */
  end: number;
  /** Colour of the bar by meaning (a failed step: `danger`). Default: the chart colour. */
  tone?: WaterfallTone;
  /** A second text after the name (the model, the status). */
  description?: string;
}

export interface WaterfallSelectDetail {
  span: WaterfallSpan;
}

interface Row {
  span: WaterfallSpan;
  level: number;
  children: number;
  posinset: number;
  setsize: number;
  parent?: string;
}

/**
 * The steps of a run on a time line: which step is in which step, when each step starts and how long
 * it takes. Examples are a trace of an agent turn, a request through services, a build.
 *
 * ```html
 * <bk-chart-waterfall label="Agent run" .spans=${[
 *   { id: "turn", name: "Turn", start: 0, end: 4200 },
 *   { id: "s1", parent: "turn", name: "search_docs", start: 300, end: 1500 },
 *   { id: "s2", parent: "turn", name: "answer", start: 1600, end: 4200 },
 * ]}></bk-chart-waterfall>
 * ```
 *
 * - `spans`: `{ id, parent?, name, start, end, tone?, description? }`, times in ms from the start
 *   of the run. A span with a `parent` is a row under it. The rows keep the order of `spans` among
 *   their siblings. The time axis runs from 0 to the end of the last span, in round steps.
 * - Each row has the name (indented by its level), a bar from `start` to `end` and the duration
 *   ("1.2 s", "850 ms"; `Intl` in the page locale). `tone` colours a bar by meaning.
 * - It is a tree grid (WAI-ARIA APG treegrid, the rows receive focus). ↑ and ↓ move between rows. → opens a row or
 *   moves to its first child. ← closes a row or moves to its parent. Home and End move to the first and
 *   the last row. Enter or a click selects a row and fires `select` with `{ span }`. A click on the
 *   triangle opens or closes the row. The text of the bar cell is "from 0.3 s to 1.5 s".
 * - `selected` is the id of the selected row.
 *
 * This is content without a surface. Put it in a `<bk-card>` or `<bk-surface>`.
 *
 * @csspart grid - The tree grid.
 * @csspart row - A row (also the head row).
 * @csspart name - The name cell.
 * @csspart bar - The bar of a row.
 * @csspart duration - The duration cell.
 * @cssprop --bk-chart-waterfall-bar - Colour of the bars without a tone (default --bk-chart-single).
 * @cssprop --bk-chart-waterfall-bar-height - Height of a bar (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-waterfall-bar-radius - Corner radius of a bar (default --bk-radius-xs).
 * @cssprop --bk-chart-waterfall-grid - Colour of the time lines (default --bk-chart-grid).
 * @cssprop --bk-chart-waterfall-name-width - Width of the name column, a grid track (default minmax(8rem, 30%)).
 * @cssprop --bk-chart-waterfall-indent - Indentation of each level (default --bk-space-4).
 * @cssprop --bk-chart-waterfall-gap - Space between the columns (default --bk-space-3).
 * @cssprop --bk-chart-waterfall-divider - Line between rows, a border value (default hairline --bk-line).
 * @cssprop --bk-chart-waterfall-label-color - Colour of the tick labels and the durations (default --bk-chart-label).
 * @cssprop --bk-chart-waterfall-selected-bg - Background of the selected row (default --bk-selected).
 * @fires {CustomEvent<WaterfallSelectDetail>} select - The user selects a row (Enter or click). The detail is `detail.span`. The event bubbles.
 *
 * @tag bk-chart-waterfall
 * @keyboard ↑, ↓ - Move to the previous or next row.
 * @keyboard Home, End - Move to the first or last row.
 * @keyboard → - Expand a collapsed row. On an expanded row, move to its first child. The arrow follows the writing direction.
 * @keyboard ← - Collapse an expanded row. Otherwise move to the parent row. The arrow follows the writing direction.
 * @keyboard Enter, Space - Select the row.
 */
export class BkChartWaterfall extends BkElement {
  static properties = {
    spans: { attribute: false },
    label: {},
    selected: { reflect: true },
    closed: { state: true },
    focusId: { state: true },
  };

  /** The spans of the run. */
  declare spans: WaterfallSpan[];
  /** Accessible name of the tree grid. */
  declare label: string | undefined;
  /** Id of the selected span. */
  declare selected: string | undefined;
  private declare closed: Set<string>;
  private declare focusId: string | undefined;
  private rows: Row[] = [];
  private visible: Row[] = [];

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.spans = [];
    this.closed = new Set();
  }

  static styles = [base, srOnly, css`
    :host {
      display: block; min-width: 0; container-type: inline-size;
      --_bk-chart-waterfall-pad: var(--bk-row-pad);
      font-size: var(--bk-type-small); color: var(--bk-text);
      --_bk-wf-label: var(--bk-chart-waterfall-label-color, var(--bk-chart-label, var(--bk-text-muted)));
    }
    .grid {
      display: grid; column-gap: var(--bk-chart-waterfall-gap, var(--bk-space-3));
      grid-template-columns: var(--bk-chart-waterfall-name-width, minmax(8rem, 30%)) minmax(0, 1fr) auto;
    }
    .row {
      display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center;
      padding: var(--_bk-chart-waterfall-pad) var(--bk-row-pad-inline); border-radius: var(--bk-radius-row, var(--bk-radius-sm));
    }
    .row + .row { border-block-start: var(--bk-chart-waterfall-divider, var(--bk-border-width) solid var(--bk-line)); }
    .span { cursor: pointer; }
    @media (hover: hover) { .span:hover { background: var(--bk-hover); } }
    .span:focus { outline: none; }
    .span:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .span[aria-selected="true"] { background: var(--bk-chart-waterfall-selected-bg, var(--bk-selected)); }
    .head { padding-block: var(--bk-space-1); color: var(--_bk-wf-label); font-size: var(--bk-text-xs); }
    .name { display: flex; align-items: center; gap: var(--bk-space-1); min-width: 0; padding-inline-start: calc(var(--_bk-chart-waterfall-level) * var(--bk-chart-waterfall-indent, var(--bk-space-4))); }
    .toggle {
      flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-icon-sm); block-size: var(--bk-icon-sm);
      color: var(--bk-text-faint); --bk-icon-size: var(--bk-icon-sm); transition: rotate var(--bk-duration-fast) var(--bk-ease);
    }
    .toggle.open { rotate: 90deg; }
    :host(:dir(rtl)) .toggle { scale: -1 1; }
    :host(:dir(rtl)) .toggle.open { rotate: -90deg; }
    .toggle.leaf { visibility: hidden; }
    .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .description { color: var(--bk-text-muted); margin-inline-start: var(--bk-space-1); }
    /* The time lines: one hairline at each tick, drawn as a background so a row costs no extra nodes. */
    .track {
      position: relative; block-size: max(var(--bk-chart-waterfall-bar-height, var(--bk-chart-segment-thin)), 1lh);
      background: repeating-linear-gradient(to right, var(--bk-chart-waterfall-grid, var(--bk-chart-grid, var(--bk-line))) 0 var(--bk-border-width), transparent var(--bk-border-width) var(--_bk-chart-waterfall-step));
    }
    :host(:dir(rtl)) .track { background: repeating-linear-gradient(to left, var(--bk-chart-waterfall-grid, var(--bk-chart-grid, var(--bk-line))) 0 var(--bk-border-width), transparent var(--bk-border-width) var(--_bk-chart-waterfall-step)); }
    .bar {
      position: absolute; inset-block: 0; margin-block: auto; block-size: var(--bk-chart-waterfall-bar-height, var(--bk-chart-segment-thin));
      inset-inline-start: var(--_bk-chart-waterfall-from); inline-size: max(var(--_bk-chart-waterfall-width), var(--bk-border-width));
      border-radius: var(--bk-chart-waterfall-bar-radius, var(--bk-radius-xs)); background: var(--_bk-wf-color, var(--bk-chart-waterfall-bar, var(--bk-chart-single)));
    }
    .ticks { display: block; position: relative; block-size: 1lh; }
    .tick { position: absolute; inset-inline-start: var(--_bk-chart-waterfall-at); translate: -50% 0; white-space: nowrap; font-variant-numeric: tabular-nums; }
    :host(:dir(rtl)) .tick { translate: 50% 0; }
    .tick:first-child { translate: 0 0; }
    .tick:last-child { translate: -100% 0; }
    :host(:dir(rtl)) .tick:last-child { translate: 100% 0; }
    .duration { text-align: end; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--_bk-wf-label); }
    .empty { grid-column: 1 / -1; padding: var(--_bk-chart-waterfall-pad) var(--bk-row-pad-inline); color: var(--bk-text-muted); }
    /* Narrow: the time lines give way to the bar alone (thresholds can't be tokens). */
    @container (max-width: 24rem) { .grid { grid-template-columns: minmax(0, 1fr) minmax(4rem, 1fr) auto; } .description { display: none; } }
    @media (forced-colors: active) {
      .bar { background: CanvasText; }
      .span[aria-selected="true"] { outline: var(--bk-border-width) solid Highlight; }
    }
  `];

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("spans")) {
      const spans = (this.spans ?? []).filter((s) => s && Number.isFinite(s.start) && Number.isFinite(s.end));
      const ids = new Set(spans.map((s) => s.id));
      const kids = new Map<string | undefined, WaterfallSpan[]>();
      for (const s of spans) {
        const p = s.parent && ids.has(s.parent) && s.parent !== s.id ? s.parent : undefined;
        if (!kids.has(p)) kids.set(p, []);
        kids.get(p)!.push(s);
      }
      const rows: Row[] = [];
      const seen = new Set<string>();
      const walk = (parent: string | undefined, level: number) => {
        const list = kids.get(parent) ?? [];
        list.forEach((span, i) => {
          if (seen.has(span.id)) return;
          seen.add(span.id);
          rows.push({ span, level, children: kids.get(span.id)?.length ?? 0, posinset: i + 1, setsize: list.length, parent });
          walk(span.id, level + 1);
        });
      };
      walk(undefined, 1);
      this.rows = rows;
    }
    // Rows under a closed row do not show.
    const hidden = new Set<string>();
    this.visible = this.rows.filter((r) => {
      if (r.parent && (hidden.has(r.parent) || this.closed.has(r.parent))) {
        hidden.add(r.span.id);
        return false;
      }
      return true;
    });
    if (!this.visible.some((r) => r.span.id === this.focusId)) this.focusId = this.visible.find((r) => r.span.id === this.selected)?.span.id ?? this.visible[0]?.span.id;
  }

  private duration(ms: number) {
    const s = ms >= 1000;
    return new Intl.NumberFormat(this.i18n.locale, {
      style: "unit", unit: s ? "second" : "millisecond", unitDisplay: "short", maximumFractionDigits: s ? (ms >= 10000 ? 0 : 1) : 0,
    }).format(s ? ms / 1000 : ms);
  }

  private toggle(id: string, open?: boolean) {
    const closed = new Set(this.closed);
    const isOpen = !closed.has(id);
    if ((open ?? !isOpen) === isOpen) return;
    if (isOpen) closed.add(id);
    else closed.delete(id);
    this.closed = closed;
  }

  private select(row: Row) {
    this.selected = row.span.id;
    this.focusId = row.span.id;
    emitDetail<WaterfallSelectDetail>(this, "select", { span: row.span });
  }

  private moveTo(id: string | undefined) {
    if (!id) return;
    this.focusId = id;
    this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus());
  }

  private onKeydown(e: KeyboardEvent, row: Row) {
    const list = this.visible;
    const at = list.indexOf(row);
    const rtl = getComputedStyle(this).direction === "rtl";
    const key = rtl ? ({ ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" } as Record<string, string>)[e.key] ?? e.key : e.key;
    const open = row.children > 0 && !this.closed.has(row.span.id);
    let handled = true;
    if (key === "ArrowDown") this.moveTo(list[at + 1]?.span.id);
    else if (key === "ArrowUp") this.moveTo(list[at - 1]?.span.id);
    else if (key === "Home") this.moveTo(list[0]?.span.id);
    else if (key === "End") this.moveTo(list[list.length - 1]?.span.id);
    else if (key === "ArrowRight") {
      if (row.children && !open) this.toggle(row.span.id, true);
      else if (open) this.moveTo(list[at + 1]?.span.id);
    } else if (key === "ArrowLeft") {
      if (open) this.toggle(row.span.id, false);
      else this.moveTo(row.parent);
    } else if (e.key === "Enter" || e.key === " ") this.select(row);
    else handled = false;
    if (handled) e.preventDefault();
  }

  render() {
    const rows = this.visible;
    const locale = this.i18n.locale;
    const end = Math.max(0, ...this.rows.map((r) => r.span.end));
    const ticks = niceTicks(0, end || 1, 5);
    const total = ticks.max || 1;
    const pct = (v: number) => `${(Math.max(0, v) / total) * 100}%`;
    return html`<div class="grid" part="grid" role="treegrid" aria-label=${this.label ?? nothing} aria-readonly="true">
      <div class="row head" part="row" role="row">
        <span role="columnheader">${this.i18n.t("waterfallStep")}</span>
        <span role="columnheader"><span class="sr-only">${this.i18n.t("waterfallTime")}</span>
          <span class="ticks" aria-hidden="true">${ticks.ticks.map((t) => html`<span class="tick" style=${styleMap({ "--_bk-chart-waterfall-at": pct(t) })}>${this.duration(t)}</span>`)}</span></span>
        <span role="columnheader" class="duration">${this.i18n.t("waterfallDuration")}</span>
      </div>
      ${rows.length ? rows.map((r) => {
        const s = r.span;
        const open = r.children > 0 && !this.closed.has(s.id);
        const color = s.tone ? (s.tone === "neutral" ? "var(--bk-neutral-solid)" : `var(--bk-${s.tone}-solid)`) : undefined;
        return html`<div class="row span" part="row" role="row" data-id=${s.id} aria-level=${r.level} aria-posinset=${r.posinset} aria-setsize=${r.setsize}
            aria-expanded=${r.children ? String(open) : nothing} aria-selected=${String(this.selected === s.id)}
            tabindex=${this.focusId === s.id ? "0" : "-1"} @keydown=${(e: KeyboardEvent) => this.onKeydown(e, r)}
            @click=${() => this.select(r)} @focus=${() => { this.focusId = s.id; }}>
          <span class="name" part="name" role="gridcell" style=${styleMap({ "--_bk-chart-waterfall-level": String(r.level - 1) })}>
            <bk-icon class="toggle ${open ? "open" : ""} ${r.children ? "" : "leaf"}" name="arrow-right" aria-hidden="true"
              @click=${(e: Event) => { if (r.children) { e.stopPropagation(); this.toggle(s.id); } }}></bk-icon>
            <span class="text" title=${s.name}>${s.name}${s.description ? html`<span class="description">${s.description}</span>` : nothing}</span>
          </span>
          <span class="track" role="gridcell" style=${styleMap({ "--_bk-chart-waterfall-step": pct(ticks.step) })}>
            <span class="sr-only">${this.i18n.t("waterfallRange", { from: this.duration(s.start), to: this.duration(s.end) })}</span>
            <span class="bar" part="bar" aria-hidden="true" style=${styleMap({ "--_bk-chart-waterfall-from": pct(s.start), "--_bk-chart-waterfall-width": pct(s.end - s.start), "--_bk-wf-color": color })}></span>
          </span>
          <span class="duration" part="duration" role="gridcell">${this.duration(Math.max(0, s.end - s.start))}</span>
        </div>`;
      }) : html`<div class="empty" role="row"><span role="gridcell">${chartT(locale, "chartNoData")}</span></div>`}
    </div>`;
  }
}

define("bk-chart-waterfall", BkChartWaterfall);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-waterfall": BkChartWaterfall; }
}
