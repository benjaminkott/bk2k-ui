import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";

export type TableSortDir = "asc" | "desc";
/** Detail of the `sort` event: the column key and the direction the user asks for. */
export type TableSortDetail = { key: string; dir: TableSortDir };

/**
 * Styles of the slotted native table, adopted into the root the element lives in. Its cells are
 * light DOM, out of reach of the shadow styles; the layer lets any app CSS win.
 */
const tableStyles = css`
  @layer bk.components {
    bk-table > table {
      inline-size: 100%; border-collapse: separate; border-spacing: 0;
      font-family: var(--bk-font); font-size: var(--bk-table-font-size, var(--bk-type-small));
      line-height: var(--bk-leading-body); color: var(--bk-table-fg, var(--bk-text));
    }
    bk-table > table > caption {
      caption-side: top; text-align: start; padding-block-end: var(--bk-table-caption-gap, var(--bk-space-2));
      color: var(--bk-table-caption-fg, var(--bk-text-muted)); font-size: var(--bk-type-small);
    }
    bk-table > table > * > tr > :is(th, td) {
      padding: var(--_bk-table-pad) var(--bk-table-cell-pad-inline, var(--bk-space-3));
      text-align: start; vertical-align: middle;
      border-block-end: var(--bk-border-width) solid var(--bk-table-border, var(--bk-line));
    }
    bk-table > table > thead > tr > th {
      font-weight: var(--bk-table-head-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium)))); color: var(--bk-table-head-fg, var(--bk-group-label-color, var(--bk-text-muted)));
      font-size: var(--bk-table-head-size, var(--bk-group-label-size, 1em));
      line-height: var(--bk-table-head-leading, var(--bk-leading-heading));
      text-transform: var(--bk-group-label-transform, var(--bk-label-transform, none)); letter-spacing: var(--bk-group-label-tracking, var(--bk-label-tracking, normal));
      background: var(--bk-table-head-bg, transparent); white-space: nowrap;
    }
    bk-table > table > tbody > tr > th { font-weight: var(--bk-table-row-head-weight, var(--bk-weight-medium)); }
    bk-table > table > tbody:last-child > tr:last-child > :is(th, td) { border-block-end: 0; }
    bk-table > table > tfoot > tr > :is(th, td) {
      font-weight: var(--bk-weight-medium); border-block-start: var(--bk-border-width) solid var(--bk-table-border-strong, var(--bk-line-strong)); border-block-end: 0;
    }
    bk-table > table > * > tr > [data-type="number"] { text-align: end; font-variant-numeric: tabular-nums; }
    bk-table[variant="striped"] > table > tbody > tr:nth-child(even) > :is(th, td) { background: var(--bk-table-stripe, var(--bk-hover)); }
    bk-table[variant="grid"] > table > * > tr > :is(th, td):not(:last-child) { border-inline-end: var(--bk-border-width) solid var(--bk-table-border, var(--bk-line)); }
    bk-table > table > tbody > tr[aria-selected="true"] > :is(th, td) { background: var(--bk-table-selected, var(--bk-selected)); }
    @media (hover: hover) {
      /* An overlay, so the hover shows on stripes and selected rows too. */
      bk-table[hover-rows] > table > tbody > tr:hover > :is(th, td) {
        background-image: linear-gradient(var(--bk-table-row-hover, var(--bk-hover)), var(--bk-table-row-hover, var(--bk-hover)));
      }
    }
    bk-table > table > thead > tr > th > .bk-table-sort {
      display: inline-flex; align-items: center; gap: var(--bk-table-sort-gap, var(--bk-space-1));
      min-block-size: var(--bk-target-min); margin: 0 calc(-1 * var(--bk-table-sort-pad, var(--bk-space-1)));
      padding: 0 var(--bk-table-sort-pad, var(--bk-space-1)); border: 0; border-radius: var(--bk-table-sort-radius, var(--bk-radius-xs));
      background: none; color: inherit; font: inherit; letter-spacing: inherit; text-transform: inherit; text-align: inherit;
      cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) {
      bk-table > table > thead > tr > th > .bk-table-sort:hover { background: var(--bk-table-sort-hover, var(--bk-hover)); color: var(--bk-table-sort-active-fg, var(--bk-text)); }
    }
    bk-table > table > thead > tr > th > .bk-table-sort:active { background: var(--bk-pressed); }
    bk-table > table > thead > tr > th > .bk-table-sort:focus { outline: none; }
    bk-table > table > thead > tr > th > .bk-table-sort:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    bk-table > table > thead > tr > th[aria-sort] > .bk-table-sort { color: var(--bk-table-sort-active-fg, var(--bk-text)); }
    /* Numbers align to the end: the icon goes first, so the labels line up with the figures. */
    bk-table > table > thead > tr > th[data-type="number"] > .bk-table-sort { flex-direction: row-reverse; }
    bk-table > table > thead > tr > th > .bk-table-sort > .bk-table-sort-icon {
      --bk-icon-size: var(--bk-table-sort-icon-size, var(--bk-icon-sm)); color: var(--bk-table-sort-icon-fg, var(--bk-text-faint));
    }
    bk-table > table > thead > tr > th[aria-sort] > .bk-table-sort > .bk-table-sort-icon { color: inherit; }
    bk-table[sticky-header] > table > thead > tr > th {
      position: sticky; inset-block-start: 0; z-index: 1;
      background: var(--bk-table-head-bg, var(--bk-layer-sticky-bg));
    }
  }
`;

/**
 * A data table: wraps a native `<table>` and styles it, so the semantics, the markup and the
 * accessibility of the platform stay (`<caption>`, `<th scope>`, `<thead>`/`<tbody>`/`<tfoot>`).
 *
 * ```html
 * <bk-table density="compact">
 *   <table>
 *     <caption>Endpoints</caption>
 *     <thead><tr><th scope="col">Endpoint</th><th scope="col" data-type="number">p95</th></tr></thead>
 *     <tbody><tr><td>/v1/deployments</td><td data-type="number">48 ms</td></tr></tbody>
 *   </table>
 * </bk-table>
 * ```
 *
 * - `data-type="number"` on a cell aligns it to the end with tabular figures.
 * - `aria-selected="true"` on a body row shows it selected.
 * - `variant`: `line` (default, a hairline under each row), `striped` (alternating rows), `grid`
 *   (hairlines between columns too).
 * - `density` sets the row padding from `--bk-row-pad-compact|default|comfortable`.
 * - A wide table scrolls sideways inside the element. While it overflows, the element is a
 *   focusable, named region (from `label`, else the caption), so the keyboard can scroll it.
 * - `sticky-header` keeps the header row in view while the table scrolls vertically; give the
 *   element a height (`max-block-size`, or fill a `<bk-pane>`).
 * - `hover-rows` shows the row under the pointer (for rows that open or select something).
 *
 * **Sorting.** With `sortable`, every header cell with `data-sort="<key>"` becomes a sort button
 * (the WAI-ARIA APG sortable table): the element puts the cell content into a native `<button>`
 * (or uses a `<button>` the cell already has) and adds an arrow icon. `sort-key` and `sort-dir`
 * (`asc`, `desc`) hold the state; the sorted column gets `aria-sort`. A click (or Enter, Space)
 * fires a cancelable `sort` event with `detail` `{ key, dir }`: the same key flips the direction,
 * a new key starts with `data-sort-dir` of the cell (default `asc`). Unless cancelled, `sort-key`
 * and `sort-dir` take the new values.
 *
 * The element does not reorder the rows: the app owns the data (it often sorts on the server, or
 * pages through it), so it sorts in the `sort` handler and renders the rows again.
 *
 * ```html
 * <bk-table sortable sort-key="name">
 *   <table>
 *     <thead><tr><th scope="col" data-sort="name">Name</th><th scope="col" data-sort="size" data-sort-dir="desc" data-type="number">Size</th></tr></thead>
 *     ...
 *   </table>
 * </bk-table>
 * ```
 *
 * Content without a surface: put it in a `<bk-card>` or `<bk-surface>` for a frame.
 *
 * @slot - The native `<table>`.
 * @csspart scroller - The scroll container around the table.
 * @cssprop --bk-table-font-size - Font size (default --bk-type-small).
 * @cssprop --bk-table-fg - Text colour (default --bk-text).
 * @cssprop --bk-table-cell-pad-block - Block padding of the cells (default from `density`: --bk-row-pad-*).
 * @cssprop --bk-table-cell-pad-inline - Inline padding of the cells (default --bk-space-3).
 * @cssprop --bk-table-border - Row (and in `grid` column) hairlines (default --bk-line).
 * @cssprop --bk-table-border-strong - Line above the footer (default --bk-line-strong).
 * @cssprop --bk-table-head-fg - Header text colour (default --bk-text-muted).
 * @cssprop --bk-table-head-weight - Header font weight (default --bk-weight-medium).
 * @cssprop --bk-table-head-size - Header font size (default: --bk-group-label-size, else the table size).
 * @cssprop --bk-table-head-leading - Header line height (default --bk-leading-heading).
 * @cssprop --bk-table-head-bg - Header background (default transparent; --bk-layer-sticky-bg with `sticky-header`).
 * @cssprop --bk-table-row-head-weight - Weight of `<th>` in body rows (default --bk-weight-medium).
 * @cssprop --bk-table-caption-fg - Caption colour (default --bk-text-muted).
 * @cssprop --bk-table-caption-gap - Space under the caption (default --bk-space-2).
 * @cssprop --bk-table-stripe - Background of every other row in `striped` (default --bk-hover).
 * @cssprop --bk-table-selected - Background of rows with `aria-selected="true"` (default --bk-selected).
 * @cssprop --bk-table-row-hover - Overlay of the row under the pointer with `hover-rows` (default --bk-hover).
 * @cssprop --bk-table-sort-gap - Space between a sort label and its icon (default --bk-space-1).
 * @cssprop --bk-table-sort-pad - Inline padding of a sort button, given back by a negative margin (default --bk-space-1).
 * @cssprop --bk-table-sort-radius - Corner radius of a sort button (default --bk-radius-xs).
 * @cssprop --bk-table-sort-hover - Sort button background on hover (default --bk-hover).
 * @cssprop --bk-table-sort-active-fg - Text colour of the sorted column and of a hovered sort button (default --bk-text).
 * @cssprop --bk-table-sort-icon-fg - Icon colour of unsorted columns (default --bk-text-faint; the sorted column: its text colour).
 * @cssprop --bk-table-sort-icon-size - Size of the sort icon (default --bk-icon-sm).
 * @fires sort - A sortable header was activated; `detail` is `{ key, dir }`. Bubbles, composed, cancelable: `preventDefault()` keeps `sort-key` and `sort-dir`.
 *
 * @tag bk-table
 */
export class BkTable extends LitElement {
  static properties = {
    variant: { reflect: true },
    density: { reflect: true },
    stickyHeader: { type: Boolean, reflect: true, attribute: "sticky-header" },
    hoverRows: { type: Boolean, reflect: true, attribute: "hover-rows" },
    sortable: { type: Boolean, reflect: true },
    sortKey: { reflect: true, attribute: "sort-key" },
    sortDir: { reflect: true, attribute: "sort-dir" },
    label: {},
    scrolling: { state: true },
  };

  /** `line` (default), `striped` or `grid`. */
  declare variant: "line" | "striped" | "grid";
  /** Row padding: `compact`, `default`, `comfortable`. */
  declare density: "compact" | "default" | "comfortable";
  /** Keeps the header row in view while the table scrolls vertically (needs a height on the element). */
  declare stickyHeader: boolean;
  /** Shows a hover background on body rows. */
  declare hoverRows: boolean;
  /** Turns header cells with `data-sort` into sort buttons. */
  declare sortable: boolean;
  /** The `data-sort` key of the sorted column (none: unsorted). */
  declare sortKey: string | undefined;
  /** Direction of the sorted column: `asc` (default) or `desc`. */
  declare sortDir: TableSortDir;
  /** Name of the scroll region while the table overflows (default: the caption, else i18n `table`). */
  declare label: string | undefined;
  private declare scrolling: boolean;

  private i18n = new LocalizeController(this);
  private sizes = new ResizeObserver(() => this.measure());
  private observedTable: Element | null = null;
  /** Re-applies the sort buttons when the app renders the header again. */
  private heads = new MutationObserver((records) => {
    if (records.some((r) => r.target === this.observedTable || (r.target as Element).closest?.("thead"))) this.syncSort();
  });

  constructor() {
    super();
    this.variant = "line";
    this.density = "default";
    this.stickyHeader = false;
    this.hoverRows = false;
    this.sortable = false;
    this.sortDir = "asc";
    this.scrolling = false;
    this.addEventListener("click", this.onClick);
  }

  static styles = [base, css`
    :host {
      display: block; min-inline-size: 0;
      --_bk-table-pad: var(--bk-table-cell-pad-block, var(--bk-row-pad-default));
    }
    :host([density="compact"]) { --_bk-table-pad: var(--bk-table-cell-pad-block, var(--bk-row-pad-compact)); }
    :host([density="comfortable"]) { --_bk-table-pad: var(--bk-table-cell-pad-block, var(--bk-row-pad-comfortable)); }
    .scroller { overflow: auto; max-block-size: inherit; block-size: inherit; overscroll-behavior-inline: contain; }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
  `];

  connectedCallback() {
    super.connectedCallback();
    adoptLightStyles(this, tableStyles);
    // Moved in the DOM: no update follows, so observe again here.
    if (this.hasUpdated) this.observe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    this.heads.disconnect();
    this.observedTable = null;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.isConnected && !this.observedTable) this.observe();
    if (changed.has("sortable") || changed.has("sortKey") || changed.has("sortDir")) this.syncSort();
  }

  private observe() {
    const scroller = this.renderRoot.querySelector(".scroller");
    const table = this.querySelector(":scope > table");
    if (!scroller) return;
    if (table === this.observedTable) return;
    this.sizes.disconnect();
    this.heads.disconnect();
    this.sizes.observe(scroller);
    if (table) {
      this.sizes.observe(table);
      this.heads.observe(table, { childList: true, subtree: true });
    }
    this.observedTable = table;
    this.syncSort();
  }

  /** Header cells that sort (only in the own table's head, never in a nested table). */
  private get sortHeaders() {
    return [...this.querySelectorAll<HTMLTableCellElement>(":scope > table > thead > tr > th[data-sort]")];
  }

  /** Puts a sort button with its icon into each sortable header cell and sets `aria-sort` (light DOM: after updates only). */
  private syncSort() {
    for (const th of this.sortHeaders) {
      let button = th.querySelector<HTMLButtonElement>(":scope > button");
      if (!this.sortable) {
        if (!button?.classList.contains("bk-table-sort")) continue;
        th.removeAttribute("aria-sort");
        button.querySelector(":scope > .bk-table-sort-icon")?.remove();
        button.classList.remove("bk-table-sort");
        if (button.hasAttribute("data-bk-sort")) button.replaceWith(...button.childNodes);
        continue;
      }
      if (!button) {
        button = document.createElement("button");
        button.type = "button";
        button.setAttribute("data-bk-sort", "");
        button.append(...th.childNodes);
        th.append(button);
      }
      button.classList.add("bk-table-sort");
      let icon = button.querySelector(":scope > .bk-table-sort-icon");
      if (!icon) {
        icon = document.createElement("bk-icon");
        icon.className = "bk-table-sort-icon";
        button.append(icon);
      }
      const sorted = th.dataset.sort === this.sortKey;
      const name = sorted ? (this.sortDir === "desc" ? "arrow-down" : "arrow-up") : "unfold-more";
      if (icon.getAttribute("name") !== name) icon.setAttribute("name", name);
      if (sorted) th.setAttribute("aria-sort", this.sortDir === "desc" ? "descending" : "ascending");
      else th.removeAttribute("aria-sort");
    }
  }

  private onClick = (e: MouseEvent) => {
    if (!this.sortable) return;
    const button = (e.target as Element | null)?.closest?.("button.bk-table-sort");
    const th = button?.parentElement as HTMLTableCellElement | null | undefined;
    if (!th || !this.sortHeaders.includes(th)) return;
    const key = th.dataset.sort!;
    const dir: TableSortDir = key === this.sortKey
      ? (this.sortDir === "desc" ? "asc" : "desc")
      : (th.dataset.sortDir === "desc" ? "desc" : "asc");
    if (!emitDetail<TableSortDetail>(this, "sort", { key, dir }, true)) return;
    this.sortKey = key;
    this.sortDir = dir;
  };

  private measure() {
    const s = this.renderRoot.querySelector(".scroller");
    const scrolling = !!s && (s.scrollWidth > s.clientWidth + 1 || s.scrollHeight > s.clientHeight + 1);
    if (scrolling !== this.scrolling) this.scrolling = scrolling;
  }

  private get regionName() {
    const caption = this.querySelector(":scope > table > caption")?.textContent?.replace(/\s+/g, " ").trim();
    return this.label || caption || this.i18n.t("table");
  }

  render() {
    return html`<div class="scroller" part="scroller" tabindex=${this.scrolling ? "0" : nothing}
      role=${this.scrolling ? "region" : nothing} aria-label=${this.scrolling ? this.regionName : nothing}>
      <slot @slotchange=${() => { this.observedTable = null; this.observe(); }}></slot>
    </div>`;
  }
}

define("bk-table", BkTable);

declare global {
  interface HTMLElementTagNameMap { "bk-table": BkTable; }
}
