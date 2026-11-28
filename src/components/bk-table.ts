import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { announce } from "../internal/announcer.js";
import { emitDetail, emitToggle } from "../internal/events.js";
import { StateController } from "../internal/state.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnlyRules } from "../internal/styles.js";
import "./bk-checkbox.js";
import "./bk-icon.js";
import "./bk-menu-context.js";
import "./bk-menu-item.js";
import type { BkMenuContext } from "./bk-menu-context.js";

export type TableSortDir = "asc" | "desc";
/** Detail of the `select` event: the keys (`data-key` of the rows) that are selected after the change. */
export type TableSelectDetail = { keys: string[] };
type BoxLike = HTMLElement & { checked: boolean; indeterminate: boolean };

const MIN_COLUMN = 48;
const COLUMN_STEP = 16;
const COLUMN_STEP_LARGE = 64;
/** How far the pointer moves before a press on a resize handle is a drag, not a click (px). */
const DRAG_THRESHOLD = 3;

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
      color: var(--bk-table-caption-fg, var(--bk-text-muted)); font-size: var(--bk-table-caption-size, var(--bk-type-small));
    }
    bk-table > table > * > tr > :is(th, td) {
      padding: var(--_bk-table-pad) var(--bk-table-cell-pad-inline, var(--bk-space-3));
      text-align: start; vertical-align: middle; box-sizing: border-box;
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
      font-weight: var(--bk-table-foot-weight, var(--bk-weight-medium)); border-block-start: var(--bk-border-width) solid var(--bk-table-border-strong, var(--bk-line-strong)); border-block-end: 0;
    }
    bk-table > table > * > tr > [data-type="number"] { text-align: end; font-variant-numeric: tabular-nums; }
    bk-table[variant="striped"] > table > tbody > tr:nth-child(even) > :is(th, td) { background: var(--bk-table-stripe, var(--bk-hover)); }
    bk-table[variant="grid"] > table > * > tr > :is(th, td):not(:last-child) { border-inline-end: var(--bk-border-width) solid var(--bk-table-border, var(--bk-line)); }
    bk-table > table > tbody > tr:is([data-selected], [aria-selected="true"]) > :is(th, td) { background: var(--bk-table-selected, var(--bk-selected)); }
    @media (hover: hover) {
      /* An overlay, so the hover shows on stripes and selected rows too. */
      bk-table[hover-rows] > table > tbody > tr:hover > :is(th, td) {
        background-image: linear-gradient(var(--bk-table-row-hover, var(--bk-hover)), var(--bk-table-row-hover, var(--bk-hover)));
      }
    }
    bk-table > table > thead > tr > th > .bk-table-sort {
      display: inline-flex; align-items: center; gap: var(--bk-table-sort-gap, var(--bk-space-1));
      position: relative; min-block-size: var(--bk-space-6); margin: 0 calc(-1 * var(--bk-table-sort-pad, var(--bk-space-1)));
      padding: 0 var(--bk-table-sort-pad, var(--bk-space-1)); border: 0; border-radius: var(--bk-table-sort-radius, var(--bk-radius-xs));
      background: none; color: inherit; font: inherit; letter-spacing: inherit; text-transform: inherit; text-align: inherit;
      cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    bk-table > table > thead > tr > th > .bk-table-sort::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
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
    bk-table > table > thead > tr > th > .bk-table-sr { ${srOnlyRules} }
    /* Selection column: narrow, the checkbox centred on the row. */
    bk-table > table > * > tr > [data-bk-select] { inline-size: 1px; white-space: nowrap; }
    /* Expandable rows: a disclosure button in the first cell. */
    bk-table > table > tbody > tr > * > .bk-table-disclosure {
      display: inline-flex; align-items: center; justify-content: center; vertical-align: middle;
      position: relative; inline-size: var(--bk-space-6); block-size: var(--bk-space-6); margin: calc(-1 * var(--bk-space-1)) var(--bk-space-1) calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1));
      padding: 0; border: 0; border-radius: var(--bk-table-disclosure-radius, var(--bk-radius-xs));
      background: none; color: var(--bk-table-disclosure-fg, var(--bk-text-muted)); cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    bk-table > table > tbody > tr > * > .bk-table-disclosure::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    bk-table > table > tbody > tr > * > .bk-table-disclosure > bk-icon {
      --bk-icon-size: var(--bk-table-disclosure-icon-size, var(--bk-icon-sm));
      transition: rotate var(--bk-duration-fast);
    }
    bk-table > table > tbody > tr > * > .bk-table-disclosure[aria-expanded="true"] > bk-icon { rotate: 90deg; }
    bk-table > table > tbody > tr > * > .bk-table-disclosure:dir(rtl) > bk-icon { scale: -1 1; }
    @media (hover: hover) {
      bk-table > table > tbody > tr > * > .bk-table-disclosure:hover { background: var(--bk-table-disclosure-hover, var(--bk-hover)); color: var(--bk-text); }
    }
    bk-table > table > tbody > tr > * > .bk-table-disclosure:active { background: var(--bk-pressed); }
    bk-table > table > tbody > tr > * > .bk-table-disclosure:focus { outline: none; }
    bk-table > table > tbody > tr > * > .bk-table-disclosure:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    bk-table > table > tbody > tr[data-detail] > td { background: var(--bk-table-detail-bg, transparent); }
    /* Resizable columns: a separator handle on the end edge of the header cell. */
    :where(bk-table > table > thead > tr > th[data-resizable]) { position: relative; }
    bk-table > table > thead > tr > th > .bk-table-resize {
      position: absolute; inset-block: 0; inset-inline-end: calc(var(--bk-target-min) / -2); z-index: 3;
      inline-size: var(--bk-target-min); cursor: col-resize; touch-action: none; -webkit-tap-highlight-color: transparent;
    }
    bk-table > table > thead > tr > th > .bk-table-resize::after {
      content: ""; position: absolute; inset-block: var(--bk-space-1); inset-inline-start: calc(50% - var(--bk-border-width) / 2);
      inline-size: var(--bk-border-width); background: var(--bk-table-resize-fg, var(--bk-line-strong));
    }
    @media (hover: hover) {
      bk-table > table > thead > tr > th > .bk-table-resize:hover::after { background: var(--bk-table-resize-active-fg, var(--bk-accent-solid)); inline-size: var(--bk-table-resize-active-size, calc(var(--bk-border-width) * 2)); }
    }
    bk-table > table > thead > tr > th > .bk-table-resize:focus { outline: none; }
    bk-table > table > thead > tr > th > .bk-table-resize:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    bk-table > table > thead > tr > th > .bk-table-resize:focus-visible::after,
    bk-table > table > thead > tr > th > .bk-table-resize[data-dragging]::after { background: var(--bk-table-resize-active-fg, var(--bk-accent-solid)); }
    /* Pinned columns stay at the inline start; opaque, so the scrolled cells pass beneath. */
    bk-table > table > * > tr > :is(th, td)[data-pin="start"] {
      position: sticky; inset-inline-start: var(--_bk-table-pin, 0); z-index: 1;
      background: var(--bk-table-pin-bg, var(--bk-layer-base-bg));
    }
    bk-table > table > thead > tr > th[data-pin="start"] { z-index: 2; background: var(--bk-table-pin-bg, var(--bk-layer-sticky-bg)); }
    bk-table > table > tbody > tr:is([data-selected], [aria-selected="true"]) > :is(th, td)[data-pin="start"] {
      background: linear-gradient(var(--bk-table-selected, var(--bk-selected)), var(--bk-table-selected, var(--bk-selected))), var(--bk-table-pin-bg, var(--bk-layer-base-bg));
    }
    bk-table > table > * > tr > :is(th, td)[data-pin-edge] { border-inline-end: var(--bk-border-width) solid var(--bk-table-pin-border, var(--bk-line-strong)); }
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
 * - `data-selected` on a body row shows it selected (`aria-selected` is not valid on the rows of
 *   a table; the look still follows it for older markup).
 * - `variant`: `line` (default, a hairline under each row), `striped` (alternating rows), `grid`
 *   (hairlines between columns too).
 * - `density` sets the row padding from `--bk-row-pad-compact|default|comfortable`.
 * - A wide table scrolls sideways inside the element. While it overflows, the element is a
 *   focusable, named region (from `label`, else the caption), so the keyboard can scroll it.
 * - `sticky-header` keeps the header row in view while the table scrolls vertically; give the
 *   element a height (`max-block-size`, or fill a `<bk-pane>`). The scroller keeps a scroll padding as
 *   high as the header, so a focused cell never hides under it.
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
 * **Selection.** With `selection="multiple"` (or `single`) every body row with `data-key="<key>"` gets a
 * checkbox cell, and the header gets a select-all checkbox (indeterminate while some rows are selected).
 * A click on a checkbox (or Space on it), or Shift+click (a range from the last choice) asks for a
 * change: the cancelable `select` event has `detail` `{ keys }` (the keys after the change). Unless
 * cancelled, `selectedKeys` takes the keys, the rows get `data-selected` and the selected look. Arrow Up
 * and Down move between the checkboxes of the rows.
 *
 * The table stays a native table (role `table`, with its row and column headers): the checkbox of a
 * row is its only state and its only focus stop. A table row has no `aria-selected` state, and a
 * `grid` role would turn every cell into a widget and replace the reading keys of a screen reader. Set `selectedKeys` (an array of keys) from the app, for example after it
 * loads another page. The app owns the rows: it acts on the keys, as it does for `sort`.
 *
 * ```html
 * <bk-table selection="multiple" @select=${(e) => (selected = e.detail.keys)}>
 *   <table>
 *     <thead><tr><th scope="col">Name</th></tr></thead>
 *     <tbody><tr data-key="a"><th scope="row">Alpha</th></tr></tbody>
 *   </table>
 * </bk-table>
 * ```
 *
 * **Columns.** `th[data-resizable]` gets a drag handle: a focusable separator with the width as its
 * value (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` "240 pixels"). Arrow Left and
 * Right change the width, with Shift in larger steps, Home resets it. A click on the handle (no drag) opens a
 * menu with Wider, Narrower and Reset width, so one pointer without a drag can resize too. With `persist-key` the widths stay in the app state
 * (entry `table:<persist-key>:widths`, by the `data-key` of the header cell, else `data-sort`, else its
 * position). `th[data-pin="start"]` keeps that column at the inline start while the table scrolls sideways.
 *
 * **Expandable rows.** A `tr[data-expandable]` followed by a `tr[data-detail]` gets a disclosure button in
 * its first cell (`aria-expanded`, `aria-controls`). The state is the `data-expanded` attribute of the row;
 * the detail row is hidden until then. The row fires a `toggle` event (`ToggleEvent`, no bubbling). Let
 * the detail cell span the table (`colspan`).
 *
 * **Announcements.** After a sort, a selection change or a page the user chose, a polite live region
 * announces the new state ("Sorted by Name, ascending", "3 selected").
 *
 * i18n keys: `tableSortedAscending`, `tableSortedDescending`, `tableSelectRow`, `tableSelectAll`, `tableSelection`,
 * `tableExpandRow`, `tableCollapseRow`, `tableResizeColumn`, `tableColumnWidth`, `tableColumnWider`,
 * `tableColumnNarrower`, `tableColumnReset`, `selectedCount`.
 *
 * Content without a surface: put it in a `<bk-card>` or `<bk-surface>` for a frame.
 *
 * @slot - The native `<table>`.
 * @csspart scroller - The scroll container around the table.
 * @csspart column-menu - The menu of a resize handle (Wider, Narrower, Reset width).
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
 * @cssprop --bk-table-caption-size - Caption font size (default --bk-type-small).
 * @cssprop --bk-table-foot-weight - Font weight of the footer cells (default --bk-weight-medium).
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
 * @cssprop --bk-table-disclosure-fg - Colour of the disclosure button of expandable rows (default --bk-text-muted).
 * @cssprop --bk-table-disclosure-radius - Corner radius of the disclosure button (default --bk-radius-xs).
 * @cssprop --bk-table-disclosure-hover - Disclosure button background on hover (default --bk-hover).
 * @cssprop --bk-table-disclosure-icon-size - Size of the disclosure icon (default --bk-icon-sm).
 * @cssprop --bk-table-detail-bg - Background of a detail row (default transparent).
 * @cssprop --bk-table-resize-fg - Colour of the resize handle line (default --bk-line-strong).
 * @cssprop --bk-table-resize-active-fg - Colour of the resize handle on hover, focus and drag (default --bk-accent-solid).
 * @cssprop --bk-table-resize-active-size - Width of the handle line on hover (default twice --bk-border-width).
 * @cssprop --bk-table-pin-bg - Background of pinned columns (default --bk-layer-base-bg; the header cells --bk-layer-sticky-bg).
 * @cssprop --bk-table-pin-border - Line at the end of the last pinned column (default --bk-line-strong).
 * @fires select - The user changed the selection; `detail` is `{ keys }`. Bubbles, composed, cancelable: `preventDefault()` keeps `selectedKeys`.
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
    selection: { reflect: true },
    persistKey: { attribute: "persist-key" },
    label: {},
    scrolling: { state: true },
    resizable: { state: true },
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
  /** `single` or `multiple`: adds a checkbox column for the rows with `data-key`. Unset: no selection. */
  declare selection: "single" | "multiple" | undefined;
  /** Keeps the widths of resizable columns in the app state (entry `table:<persist-key>:widths`). */
  declare persistKey: string | undefined;
  /** Name of the scroll region while the table overflows (default: the caption, else i18n `table`). */
  declare label: string | undefined;
  private declare scrolling: boolean;
  /** A header cell has `data-resizable`: the column menu is rendered. */
  private declare resizable: boolean;
  /** The header cell the column menu is open for. */
  private menuColumn: HTMLTableCellElement | null = null;

  private i18n = new LocalizeController(this);
  private keys = new Set<string>();
  private anchor: string | undefined;
  private shift = false;
  private shiftDown = false;
  private widths = new StateController<Record<string, number>>(this, () => this.persistKey && `table:${this.persistKey}:widths`);
  private sizes = new ResizeObserver(() => this.measure());
  private observedTable: Element | null = null;
  /** Re-applies the sort buttons, checkboxes and handles when the app renders the rows again. */
  private heads = new MutationObserver(() => this.syncAll());

  constructor() {
    super();
    this.variant = "line";
    this.density = "default";
    this.stickyHeader = false;
    this.hoverRows = false;
    this.sortable = false;
    this.sortDir = "asc";
    this.scrolling = false;
    this.resizable = false;
    this.addEventListener("click", this.onClick);
    // Shift+click, and Shift+Space on a checkbox (a key press gives its click no shiftKey), choose a range.
    this.addEventListener("click", (e) => { this.shift = e.shiftKey || this.shiftDown; setTimeout(() => (this.shift = false)); }, true);
    this.addEventListener("keydown", (e) => (this.shiftDown = e.shiftKey), true);
    this.addEventListener("keyup", (e) => (this.shiftDown = e.shiftKey), true);
    this.addEventListener("focusout", () => (this.shiftDown = false));
    this.addEventListener("change", this.onChange);
    this.addEventListener("keydown", this.onKeydown);
  }

  /** The `data-key`s of the selected rows. Set it from the app; the user changes it through the `select` event. */
  get selectedKeys(): string[] {
    return [...this.keys];
  }
  set selectedKeys(value: string[] | undefined) {
    this.keys = new Set(value ?? []);
    this.requestUpdate("selectedKeys");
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
    if (changed.has("sortable") || changed.has("sortKey") || changed.has("sortDir") || changed.has("selection")
      || changed.has("selectedKeys") || changed.has("persistKey")) this.syncAll();
    // An entry that changed elsewhere re-renders without a property change.
    else if (this.persistKey) this.syncColumns();
    if (changed.has("stickyHeader")) this.measure();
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
    this.syncAll();
  }

  private syncAll() {
    this.syncSort();
    this.syncSelection();
    this.syncExpand();
    this.syncColumns();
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
    const disclosure = (e.target as Element | null)?.closest?.("button.bk-table-disclosure");
    if (disclosure && disclosure.closest("bk-table") === this) return this.onDisclosure(disclosure);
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
    announce(this.i18n.t(dir === "desc" ? "tableSortedDescending" : "tableSortedAscending", { column: th.textContent?.replace(/\s+/g, " ").trim() ?? key }));
  };


  /* ---- Selection ------------------------------------------------------------------------------ */

  private get table() {
    return this.querySelector<HTMLTableElement>(":scope > table");
  }

  /** Body rows with a key (only the own table). */
  private get keyedRows() {
    return [...this.querySelectorAll<HTMLTableRowElement>(":scope > table > tbody > tr[data-key]")];
  }

  private get number() {
    return new Intl.NumberFormat(this.i18n.locale);
  }

  private rowName(row: HTMLTableRowElement) {
    const cell = [...row.cells].find((c) => !c.hasAttribute("data-bk-select") && c.textContent?.trim());
    return cell?.textContent?.replace(/\s+/g, " ").trim() ?? row.dataset.key ?? "";
  }

  private box(cell: HTMLElement) {
    let box = cell.querySelector<BoxLike>(":scope > bk-checkbox");
    if (!box) {
      box = document.createElement("bk-checkbox") as BoxLike;
      box.setAttribute("data-bk-select", "");
      cell.append(box);
    }
    return box;
  }

  /** Light DOM: the checkbox cells, `aria-selected` and the select-all box (after updates only). */
  private syncSelection() {
    const table = this.table;
    if (!table) return;
    const on = this.selection === "single" || this.selection === "multiple";
    const lead = (row: HTMLTableRowElement) => row.firstElementChild?.hasAttribute("data-bk-select") ? row.firstElementChild as HTMLElement : null;
    const heads = [...table.querySelectorAll<HTMLTableRowElement>(":scope > thead > tr")];
    const bodies = [...table.querySelectorAll<HTMLTableRowElement>(":scope > tbody > tr")];
    if (!on) {
      for (const row of [...heads, ...bodies]) {
        lead(row)?.remove();
        if (row.hasAttribute("data-bk-selectable")) { row.removeAttribute("data-selected"); row.removeAttribute("data-bk-selectable"); }
      }
      return;
    }
    const all = this.keyedRows;
    const count = all.filter((r) => this.keys.has(r.dataset.key!)).length;
    heads.forEach((row, i) => {
      let cell = lead(row);
      if (!cell) {
        cell = document.createElement("th");
        cell.setAttribute("data-bk-select", "");
        cell.setAttribute("scope", "col");
        row.prepend(cell);
      }
      if (i > 0 || this.selection !== "multiple") {
        cell.querySelector("bk-checkbox")?.remove();
        // An empty header cell has no name: a hidden text names the column.
        if (i === 0 && !cell.querySelector(".bk-table-sr")) {
          const text = document.createElement("span");
          text.className = "bk-table-sr";
          cell.append(text);
        }
        const sr = cell.querySelector(".bk-table-sr");
        if (sr && sr.textContent !== this.i18n.t("tableSelection")) sr.textContent = this.i18n.t("tableSelection");
        return;
      }
      cell.querySelector(".bk-table-sr")?.remove();
      const box = this.box(cell);
      box.setAttribute("aria-label", this.i18n.t("tableSelectAll"));
      box.setAttribute("data-bk-all", "");
      box.checked = all.length > 0 && count === all.length;
      box.indeterminate = count > 0 && count < all.length;
    });
    for (const row of bodies) {
      let cell = lead(row);
      const key = row.dataset.key;
      if (!cell) {
        if (row.hasAttribute("data-detail")) continue;
        cell = document.createElement("td");
        cell.setAttribute("data-bk-select", "");
        row.prepend(cell);
      }
      if (key === undefined) continue;
      const selected = this.keys.has(key);
      row.setAttribute("data-bk-selectable", "");
      row.toggleAttribute("data-selected", selected);
      const box = this.box(cell);
      box.setAttribute("aria-label", this.i18n.t("tableSelectRow", { row: this.rowName(row) }));
      if (box.checked !== selected) box.checked = selected;
    }
    // Keys of rows that are gone (another page) stay: the app owns them.
  }

  /** Asks for a new selection; applies it unless the app cancels. */
  private choose(next: Set<string>) {
    const keys = [...next];
    if (!emitDetail<TableSelectDetail>(this, "select", { keys }, true)) {
      this.syncSelection();
      return;
    }
    this.keys = next;
    this.syncSelection();
    announce(this.i18n.t("selectedCount", { count: this.number.format(this.keys.size) }));
  }

  private toggleRow(key: string, on: boolean, range: boolean) {
    const next = new Set(this.selection === "single" ? [] : this.keys);
    const order = this.keyedRows.map((r) => r.dataset.key!);
    const keys = range && this.anchor !== undefined && order.includes(this.anchor) && this.selection === "multiple"
      ? order.slice(Math.min(order.indexOf(this.anchor), order.indexOf(key)), Math.max(order.indexOf(this.anchor), order.indexOf(key)) + 1)
      : [key];
    for (const k of keys) on ? next.add(k) : next.delete(k);
    this.anchor = key;
    this.choose(next);
  }

  private onChange = (e: Event) => {
    const box = e.target as BoxLike | null;
    if (!box?.hasAttribute?.("data-bk-select") || box.parentElement?.closest("bk-table") !== this) return;
    e.stopPropagation();
    if (box.hasAttribute("data-bk-all")) {
      const next = new Set(this.keys);
      for (const row of this.keyedRows) box.checked ? next.add(row.dataset.key!) : next.delete(row.dataset.key!);
      this.choose(next);
      return;
    }
    const row = box.closest("tr");
    if (row?.dataset.key !== undefined) this.toggleRow(row.dataset.key, box.checked, this.shift);
  };

  private onKeydown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (e.defaultPrevented || !target || e.altKey || e.ctrlKey || e.metaKey) return;
    const handle = target.closest?.(".bk-table-resize");
    if (handle) return this.onHandleKey(e, handle as HTMLElement);
    if (this.selection !== "single" && this.selection !== "multiple") return;
    const row = target.closest("tr[data-bk-selectable]") as HTMLTableRowElement | null;
    if (!row || row.closest("bk-table") !== this) return;
    const box = row.querySelector<BoxLike>(":scope > [data-bk-select] > bk-checkbox");
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && target === box) {
      const rows = this.keyedRows;
      const next = rows[rows.indexOf(row) + (e.key === "ArrowDown" ? 1 : -1)];
      if (!next) return;
      e.preventDefault();
      next.querySelector<HTMLElement>(":scope > [data-bk-select] > bk-checkbox")?.focus();
    }
  };

  /* ---- Expandable rows ------------------------------------------------------------------------- */

  private syncExpand() {
    let n = 0;
    for (const row of this.querySelectorAll<HTMLTableRowElement>(":scope > table > tbody > tr[data-expandable]")) {
      const detail = row.nextElementSibling instanceof HTMLTableRowElement && row.nextElementSibling.hasAttribute("data-detail") ? row.nextElementSibling : null;
      const cell = [...row.cells].find((c) => !c.hasAttribute("data-bk-select"));
      if (!cell || !detail) continue;
      let button = cell.querySelector<HTMLButtonElement>(":scope > button.bk-table-disclosure");
      if (!button) {
        button = document.createElement("button");
        button.type = "button";
        button.className = "bk-table-disclosure";
        const icon = document.createElement("bk-icon");
        icon.setAttribute("name", "chevron-right");
        button.append(icon);
        cell.prepend(button);
      }
      if (!detail.id) detail.id = `bk-table-detail-${++n}-${Math.random().toString(36).slice(2, 7)}`;
      const open = row.hasAttribute("data-expanded");
      button.setAttribute("aria-controls", detail.id);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", this.i18n.t(open ? "tableCollapseRow" : "tableExpandRow"));
      detail.hidden = !open;
    }
  }

  private onDisclosure(button: Element) {
    const row = button.closest("tr");
    if (!row) return;
    row.toggleAttribute("data-expanded");
    this.syncExpand();
    emitToggle(row, row.hasAttribute("data-expanded"));
  }

  /* ---- Columns --------------------------------------------------------------------------------- */

  private columnKey(th: HTMLTableCellElement) {
    return th.dataset.key ?? th.dataset.sort ?? String(th.cellIndex);
  }

  /** The widest a column can get: the visible width of the table (read on a key, a click or a drag start). */
  private maxWidth() {
    return Math.max(MIN_COLUMN * 2, this.clientWidth);
  }

  private clampWidth(width: number, max = this.maxWidth()) {
    return Math.round(Math.min(max, Math.max(MIN_COLUMN, width)));
  }

  /** Writes the value of the separator: now, min, max and a spoken text in pixels. */
  private setValue(th: HTMLTableCellElement, width: number, max = this.maxWidth()) {
    const handle = th.querySelector<HTMLElement>(":scope > .bk-table-resize");
    if (!handle) return;
    const now = Math.round(width);
    handle.setAttribute("aria-valuenow", String(now));
    handle.setAttribute("aria-valuemin", String(MIN_COLUMN));
    handle.setAttribute("aria-valuemax", String(Math.max(now, Math.round(max))));
    handle.setAttribute("aria-valuetext", this.i18n.t("tableColumnWidth", { width: this.number.format(now) }));
  }

  private setWidth(th: HTMLTableCellElement, width: number, max?: number) {
    th.style.inlineSize = th.style.minInlineSize = `${width}px`;
    this.setValue(th, width, max);
  }

  private saveWidth(th: HTMLTableCellElement, width: number) {
    if (this.persistKey) this.widths.set({ ...this.widths.value, [this.columnKey(th)]: Math.round(width) });
  }

  /** Sets a width the user chose (keys, menu) and keeps it. */
  private resizeTo(th: HTMLTableCellElement, width: number) {
    const next = this.clampWidth(width);
    this.setWidth(th, next);
    this.saveWidth(th, next);
    this.syncPins(th.parentElement as HTMLTableRowElement);
  }

  /** Gives the column its natural width back and forgets the stored one. */
  private resetWidth(th: HTMLTableCellElement) {
    th.style.removeProperty("inline-size");
    th.style.removeProperty("min-inline-size");
    if (this.persistKey && this.widths.value && this.columnKey(th) in this.widths.value) {
      const { [this.columnKey(th)]: _, ...rest } = this.widths.value;
      this.widths.set(rest);
    }
    this.setValue(th, th.offsetWidth);
    this.syncPins(th.parentElement as HTMLTableRowElement);
  }

  /** Resize handles, stored widths and pinned columns. */
  private syncColumns() {
    const head = this.querySelector<HTMLTableRowElement>(":scope > table > thead > tr");
    if (!head) return;
    const stored = this.widths.value;
    let resizable = false;
    for (const th of head.cells) {
      let handle = th.querySelector<HTMLElement>(":scope > .bk-table-resize");
      if (!th.hasAttribute("data-resizable")) {
        handle?.remove();
        continue;
      }
      resizable = true;
      const name = th.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const saved = stored?.[this.columnKey(th)];
      if (!handle) {
        handle = document.createElement("span");
        handle.className = "bk-table-resize";
        handle.setAttribute("role", "separator");
        handle.setAttribute("aria-orientation", "vertical");
        handle.tabIndex = 0;
        handle.addEventListener("pointerdown", (e) => this.onHandleDown(e, th, handle!));
        th.append(handle);
        if (!saved) this.setValue(th, th.offsetWidth);
      }
      if (saved && th.style.inlineSize !== `${saved}px`) this.setWidth(th, saved);
      if (!th.id) th.id = `bk-table-col-${Math.random().toString(36).slice(2, 9)}`;
      handle.setAttribute("aria-controls", th.id);
      handle.setAttribute("aria-label", this.i18n.t("tableResizeColumn", { column: name }));
    }
    if (resizable !== this.resizable) this.resizable = resizable;
    this.syncPins(head);
  }

  /** Marks the cells of the pinned columns and gives each its offset from the start edge. */
  private syncPins(head: HTMLTableRowElement) {
    const pinned = [...head.cells].filter((c) => c.getAttribute("data-pin") === "start");
    const rows = [...this.querySelectorAll<HTMLTableRowElement>(":scope > table > * > tr")];
    for (const row of rows) for (const c of row.cells) if (c.hasAttribute("data-pin") && !pinned.includes(head.cells[c.cellIndex]) && row !== head) { c.removeAttribute("data-pin"); c.removeAttribute("data-pin-edge"); c.style.removeProperty("--_bk-table-pin"); }
    if (!pinned.length) return;
    let offset = 0;
    pinned.forEach((th, i) => {
      const at = th.cellIndex;
      for (const row of rows) {
        if (row.hasAttribute("data-detail") || row.cells.length <= at) continue;
        const cell = row.cells[at];
        if (cell.getAttribute("data-pin") !== "start") cell.setAttribute("data-pin", "start");
        cell.toggleAttribute("data-pin-edge", i === pinned.length - 1);
        cell.style.setProperty("--_bk-table-pin", `${offset}px`);
      }
      offset += th.offsetWidth;
    });
  }

  private onHandleDown(e: PointerEvent, th: HTMLTableCellElement, handle: HTMLElement) {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.focus();
    handle.setPointerCapture(e.pointerId);
    const start = th.offsetWidth;
    const from = e.clientX;
    const max = this.maxWidth();
    const sign = this.matches(":dir(rtl)") ? -1 : 1;
    let dragged = false;
    const move = (m: PointerEvent) => {
      if (!dragged && Math.abs(m.clientX - from) < DRAG_THRESHOLD) return;
      if (!dragged) handle.setAttribute("data-dragging", "");
      dragged = true;
      this.setWidth(th, this.clampWidth(start + sign * (m.clientX - from), max), max);
      this.syncPins(th.parentElement as HTMLTableRowElement);
    };
    const end = (u: PointerEvent) => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      handle.removeAttribute("data-dragging");
      if (dragged) this.saveWidth(th, th.offsetWidth);
      // A click without a drag: the menu is the way to resize with one pointer and no drag (WCAG 2.5.7).
      else if (u.type === "pointerup") this.openColumnMenu(th, u.clientX, u.clientY);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }

  private onHandleKey(e: KeyboardEvent, handle: HTMLElement) {
    const th = handle.parentElement as HTMLTableCellElement | null;
    if (!th) return;
    if (e.key === "Home") {
      e.preventDefault();
      this.resetWidth(th);
      return;
    }
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const grow = (e.key === "ArrowRight") !== this.matches(":dir(rtl)");
    const step = e.shiftKey ? COLUMN_STEP_LARGE : COLUMN_STEP;
    this.resizeTo(th, th.offsetWidth + (grow ? step : -step));
  }

  private get columnMenu() {
    return this.renderRoot.querySelector<BkMenuContext>(".column-menu");
  }

  /** Opens the column menu at the pointer, for the column of `th`. */
  private async openColumnMenu(th: HTMLTableCellElement, x: number, y: number) {
    this.menuColumn = th;
    await this.updateComplete;
    // After the pointerup: the menu must not take this release as an outside click.
    setTimeout(() => this.columnMenu?.showAt(x, y, th));
  }

  private onColumnMenu(e: CustomEvent<{ value: string }>) {
    e.stopPropagation();
    const th = this.menuColumn;
    if (!th?.isConnected) return;
    const value = e.detail.value;
    if (value === "reset") return this.resetWidth(th);
    // Wider and Narrower keep the menu open: the user clicks again for one more step.
    e.preventDefault();
    this.resizeTo(th, th.offsetWidth + (value === "wider" ? COLUMN_STEP : -COLUMN_STEP));
  }

  private measure() {
    const s = this.renderRoot.querySelector<HTMLElement>(".scroller");
    const scrolling = !!s && (s.scrollWidth > s.clientWidth + 1 || s.scrollHeight > s.clientHeight + 1);
    if (scrolling !== this.scrolling) this.scrolling = scrolling;
    // A sticky head covers the first rows: the scroll padding keeps a focused cell below it (WCAG 2.4.11).
    const thead = this.querySelector<HTMLElement>(":scope > table > thead");
    const pad = this.stickyHeader && thead ? `${thead.offsetHeight}px` : "";
    if (s && s.style.scrollPaddingBlockStart !== pad) s.style.scrollPaddingBlockStart = pad;
    const head = this.querySelector<HTMLTableRowElement>(":scope > table > thead > tr");
    if (head && head.querySelector('[data-pin="start"]')) this.syncPins(head);
  }

  private get regionName() {
    const caption = this.querySelector(":scope > table > caption")?.textContent?.replace(/\s+/g, " ").trim();
    return this.label || caption || this.i18n.t("table");
  }

  render() {
    const column = this.menuColumn?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    return html`<div class="scroller" part="scroller" tabindex=${this.scrolling ? "0" : nothing}
      role=${this.scrolling ? "region" : nothing} aria-label=${this.scrolling ? this.regionName : nothing}>
      <slot @slotchange=${() => { this.observedTable = null; this.observe(); }}></slot>
    </div>
    ${this.resizable ? html`<bk-menu-context class="column-menu" exportparts="menu: column-menu"
        label=${this.i18n.t("tableResizeColumn", { column })} @select=${this.onColumnMenu}>
      <bk-menu-item value="wider" icon="add">${this.i18n.t("tableColumnWider")}</bk-menu-item>
      <bk-menu-item value="narrower" icon="remove">${this.i18n.t("tableColumnNarrower")}</bk-menu-item>
      <bk-menu-item value="reset" icon="refresh">${this.i18n.t("tableColumnReset")}</bk-menu-item>
    </bk-menu-context>` : nothing}`;
  }
}

define("bk-table", BkTable);

declare global {
  interface HTMLElementTagNameMap { "bk-table": BkTable; }
}
