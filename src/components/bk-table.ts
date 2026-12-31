import { LitElement, css, html, nothing, render, unsafeCSS, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { LayoutController } from "../internal/layout.js";
import { styleMap } from "../internal/style-map.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import { define } from "../internal/define.js";
import { toDate } from "../format.js";
import { announce } from "../internal/announcer.js";
import { LinkController, anchorOf, navigateAnchor, resolveAnchors } from "../internal/link.js";
import { emitDetail, emitToggle } from "../internal/events.js";
import { SUBMIT_BUTTON, takeEnter } from "../internal/submit.js";
import { StateController } from "../internal/state.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { SlotController } from "../internal/slots.js";
import { BusyController, busyStyles } from "../internal/busy.js";
import { LoadMoreController, VirtualController } from "../internal/virtual.js";
import { handleMenu, handleMenuStyles, openHandleMenu, type HandleAction } from "../internal/handle-menu.js";
import { containsDeep, deepActiveElement, setTriggerAria } from "../internal/anchor.js";
import { copyText } from "../internal/clipboard.js";
import { LocalizeController } from "../i18n.js";
import { base, gripRules, srOnlyRules } from "../internal/styles.js";
import { LateLoad, lateLoads } from "../internal/late.js";
import { lateParts as late } from "#bk/internal/late/bk-table.js";
import "./bk-button.js";
import "./bk-icon.js";
import type { BkMenuContext } from "./bk-menu-context.js";
import type { BkPopover } from "./bk-popover.js";
import type { FilterBarItem, FilterBarRemoveDetail } from "./bk-filter-bar.js";
import { mutationObserver, resizeObserver, lightDom } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-table.js";
import "#bk/i18n/parts/de/components/bk-table.js";
import "#bk/i18n/parts/load/components/bk-table.js";
// end of texts

// The elements of the optional features load when a table uses the feature (see internal/late.ts).
const selectParts = new LateLoad(late, "bk-checkbox");
const filterParts = new LateLoad(late, "bk-filter-bar", "bk-popover");
const menuParts = new LateLoad(late, "bk-menu-context", "bk-menu-item", "bk-menu-divider", "bk-menu-label");
const editParts = new LateLoad(late, "bk-input-number", "bk-input-text");
const skeletonParts = new LateLoad(late, "bk-skeleton");
const cardSortParts = new LateLoad(late, "bk-select");
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/arrow-back.js";
import "../icons/set/arrow-down.js";
import "../icons/set/arrow-forward.js";
import "../icons/set/arrow-up.js";
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/drag-indicator.js";
import "../icons/set/filter.js";
import "../icons/set/keyboard.js";
import "../icons/set/more-vert.js";
import "../icons/set/refresh.js";
import "../icons/set/remove.js";
import "../icons/set/unfold-more.js";
import "../icons/set/vertical-align-bottom.js";
import "../icons/set/vertical-align-top.js";
import "../icons/set/visibility-off.js";
// end of icons

export type { LoadMoreDetail } from "../internal/virtual.js";

export type TableSortDir = "asc" | "desc";
/** Detail of the `select` event: the keys (`data-key` of the rows) that are selected after the change. */
export type TableSelectDetail = { keys: string[] };
/** Detail of the `sort` event: the column key and the direction the user asks for. */
export type TableSortDetail = { key: string; dir: TableSortDir };
/** The filter values by column key (`data-filter` of the header cell). A missing or empty value is no filter. */
export type TableFilters = Record<string, unknown>;
/** Detail of the `filter` event: all filters after the change. */
export type TableFilterDetail = { filters: TableFilters };
/** Detail of the `columns` event after the change: the hidden column keys, the pinned columns and the widths in px of the columns that have one (by key). */
export type TableColumnsDetail = { hidden: string[]; pinned: Record<string, "start" | "end">; widths: Record<string, number> };
/** Detail of the `reorder` event. `from` and `to` are positions (0-based) among the rows or columns; `order` (columns only) is the new key order. */
export type TableReorderDetail = { type: "row" | "column"; key: string | undefined; from: number; to: number; order?: string[] };
/** Detail of the `edit` event: the row key, the column key, the new and the old value of a cell. */
export type TableEditDetail = { key: string | undefined; column: string; value: string; oldValue: string };
/** Options of `toCSV()`. */
export type TableCSVOptions = {
  /** Only the selected rows (default false: all rows). */
  selectedOnly?: boolean;
  /** Field separator (default `,`). */
  delimiter?: string;
  /** Start with the header row (default true). */
  header?: boolean;
};

type BoxLike = HTMLElement & { checked: boolean; indeterminate: boolean };
type FieldLike = HTMLElement & { value: unknown; values?: unknown; multiple?: boolean; checkValidity?: () => boolean; reportValidity?: () => boolean; updateComplete?: Promise<unknown> };
type ColumnsState = { hidden?: string[]; pinned?: Record<string, "start" | "end" | "none">; order?: string[] };
type Lift = { row: HTMLTableRowElement; rows: HTMLTableRowElement[]; from: number; to: number; mode: "keyboard" | "pointer" };

const MIN_COLUMN = 48;
const COLUMN_STEP = 16;
const COLUMN_STEP_LARGE = 64;
/** How far the pointer moves before a press on a handle is a drag, not a click (px). */
const DRAG_THRESHOLD = 3;
/** Rows a Page Up or Page Down moves in cell navigation when the scroller has no height. */
const PAGE_ROWS = 10;
/** Cells the element adds to every row. */
const GENERATED = "[data-bk-select], [data-bk-handle]";
/** The elements that show a raw value formatted. */
const FORMATTED = "bk-time, bk-time-relative, bk-number";
/** Elements in a cell that can receive focus (cell navigation makes them part of the grid). */
const WIDGETS = "button, a[href], input, select, textarea, bk-checkbox, bk-button, bk-switch, bk-link, bk-select, .bk-table-resize, [tabindex]:not(td, th, tr)";
/** Native fields in a cell (`navigation="field"`). The others are form-associated custom elements. */
const NATIVE_FIELDS = "select, textarea, input:not([type='hidden'], [type='button'], [type='submit'], [type='reset'], [type='image'], [type='file'])";
/** Parts of a field that use Enter themselves: a line break, a list, a button in the box. */
const OWN_ENTER = "textarea, select, button, a[href], summary, [role='button']";
/** Whether an element is a field with a value: native, of the library or of the app. Not a button. */
const isCellField = (el: Element) =>
  el.matches(NATIVE_FIELDS) || (!!(el.constructor as { formAssociated?: boolean }).formAssociated && !(SUBMIT_BUTTON in el));
/** Controls in a row with a row link (`a[data-row-link]`) that keep their own click: they stay on top of its hit area. */
const ROW_ACTIONS = "button, a[href], input, select, textarea, label, summary, [contenteditable], [role='button'], [tabindex]:not(td, th, tr), [data-row-action], bk-button, bk-button-copy, bk-button-share, bk-checkbox, bk-switch, bk-link, bk-select, bk-menu, bk-input-inline, bk-input-rating";
/** Rows of the own table that contain data or headers (not the rows the element adds). */
const OWN_ROWS = ":scope > table > :is(thead, tbody:not([data-bk-state]), tfoot) > tr:not([data-bk-spacer])";

/** One item of `virtual`: its row and, while it is open, its detail row (one template, so the rows keep their place). */
const itemTemplate = (row: unknown, detail: unknown) => html`${row}${detail}`;
const squash = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
/** The values of a yes/no cell (`data-type="check"`). */
const YES = new Set(["true", "yes"]);
const NO = new Set(["false", "no", ""]);
const isEmptyValue = (v: unknown) => v === undefined || v === null || v === "" || v === false || (Array.isArray(v) && v.length === 0);
/** One field of RFC 4180: quoted when it contains the delimiter, a quote or a line break. */
const csvField = (s: string, delimiter: string) => (s.includes(delimiter) || /["\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/**
 * Styles of the slotted native table, adopted into the root that contains the element. Its cells are
 * light DOM, out of reach of the shadow styles. The layer gives any app CSS priority.
 */
const tableStyles = css`
  @layer bk.components {
    bk-table > table {
      inline-size: 100%; border-collapse: separate; border-spacing: 0;
      font-family: var(--bk-font); font-size: var(--bk-table-font-size, var(--bk-type-small));
      line-height: var(--bk-line-height-body); color: var(--bk-table-fg, var(--bk-text));
    }
    bk-table > table > caption {
      caption-side: top; text-align: start; padding-block-end: var(--bk-table-caption-gap, var(--bk-space-2));
      color: var(--bk-table-caption-fg, var(--bk-text-muted)); font-size: var(--bk-table-caption-size, var(--bk-type-small));
    }
    /* On the surface of the table, the caption keeps the edge padding of the cells and a gap to the top border. */
    bk-table[surface]:not(:state(cards)) > table > caption {
      padding-block-start: var(--bk-table-caption-gap, var(--bk-space-2));
      padding-inline: var(--bk-table-edge, var(--_bk-table-container-edge, var(--bk-table-cell-pad-inline, var(--bk-space-3))));
    }
    bk-table > table > * > tr > :is(th, td) {
      padding: var(--_bk-table-pad) var(--bk-table-cell-pad-inline, var(--bk-space-3));
      text-align: start; vertical-align: middle; box-sizing: border-box;
      border-block-end: var(--bk-border-width) solid var(--_bk-table-divider, var(--bk-table-border, var(--bk-line)));
    }
    /* A table in a cell does not take the divider of the outer row. */
    bk-table > table { --_bk-table-divider: initial; --_bk-table-divider-last: initial; }
    bk-table > table > * > tr > :is(th, td):first-child { padding-inline-start: var(--bk-table-edge, var(--_bk-table-container-edge, var(--bk-table-cell-pad-inline, var(--bk-space-3)))); }
    bk-table > table > * > tr > :is(th, td):last-child { padding-inline-end: var(--bk-table-edge, var(--_bk-table-container-edge, var(--bk-table-cell-pad-inline, var(--bk-space-3)))); }
    bk-table[flush] { --bk-table-edge: 0px; }
    bk-table > table > thead > tr > th {
      font-weight: var(--bk-table-head-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium)))); color: var(--bk-table-head-fg, var(--bk-group-label-color, var(--bk-text-muted)));
      font-size: var(--bk-table-head-size, var(--bk-group-label-size, 1em));
      line-height: var(--bk-table-head-leading, var(--bk-line-height-heading));
      text-transform: var(--bk-table-head-transform, var(--bk-group-label-transform, var(--bk-label-transform, none))); letter-spacing: var(--bk-table-head-tracking, var(--bk-group-label-tracking, var(--bk-label-tracking, normal))); font-family: var(--bk-font-label, inherit);
      background: var(--bk-table-head-bg, transparent); white-space: nowrap;
    }
    bk-table > table > tbody > tr > th { font-weight: var(--bk-table-row-head-weight, var(--bk-weight-medium)); }
    bk-table > table > tbody:last-child > tr:last-child > :is(th, td) { border-block-end: 0; }
    bk-table > table > tfoot > tr > :is(th, td) {
      font-weight: var(--bk-table-foot-weight, var(--bk-weight-medium)); border-block-start: var(--bk-border-width) solid var(--bk-table-border-strong, var(--bk-line-strong)); border-block-end: 0;
      background: var(--bk-table-foot-bg, transparent);
    }
    /* A number keeps its unit on its line ("12 ms"). */
    bk-table > table > * > tr > [data-type="number"] { text-align: end; font-variant-numeric: tabular-nums; white-space: nowrap; }
    /* A short value (a time, "3 s ago") keeps to one line. The column grows for it. */
    bk-table > table > * > tr > [data-overflow="nowrap"] { white-space: nowrap; }
    /* A long text keeps to one line with an ellipsis, in the font of the row, so each row has the same height. */
    bk-table > table > * > tr > [data-overflow="ellipsis"] {
      max-inline-size: var(--bk-table-ellipsis-width, var(--bk-width-lg));
      overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
    }
    /* Yes/no cells: a mark in place of the value, centred in the column. A text value of the column ("Unlimited") centres too. */
    bk-table > table > * > tr > :is([data-bk-check], [data-bk-check-column], th[data-type="check"]) { text-align: center; }
    bk-table > table > * > tr > [data-bk-check] > .bk-table-check {
      display: inline-flex; align-items: center; justify-content: center; vertical-align: top;
      block-size: var(--bk-line-height-body); color: var(--bk-table-check-yes-fg, var(--bk-success-text));
    }
    bk-table > table > * > tr > [data-bk-check="no"] > .bk-table-check { color: var(--bk-table-check-no-fg, var(--bk-text-faint)); }
    bk-table > table > * > tr > [data-bk-check] > .bk-table-check > bk-icon { --bk-icon-size: var(--bk-table-check-size, var(--bk-icon-sm)); }
    /* The highlighted column: a tint and a frame from the header to the last row. Inset shadows, so the layout stays. */
    bk-table > table > * > tr > [data-bk-highlight] {
      --_bk-table-hl-w: var(--bk-table-highlight-border-width, var(--bk-border-width));
      --_bk-table-hl-c: var(--bk-table-highlight-border, var(--bk-accent-solid));
      background-color: var(--bk-table-highlight-bg, var(--bk-accent-soft));
      box-shadow: inset var(--_bk-table-hl-w) 0 0 0 var(--_bk-table-hl-c), inset calc(-1 * var(--_bk-table-hl-w)) 0 0 0 var(--_bk-table-hl-c);
    }
    bk-table > table > * > tr > [data-bk-highlight="first"] {
      box-shadow: inset var(--_bk-table-hl-w) 0 0 0 var(--_bk-table-hl-c), inset calc(-1 * var(--_bk-table-hl-w)) 0 0 0 var(--_bk-table-hl-c), inset 0 var(--_bk-table-hl-w) 0 0 var(--_bk-table-hl-c);
    }
    bk-table > table > * > tr > [data-bk-highlight="last"] {
      box-shadow: inset var(--_bk-table-hl-w) 0 0 0 var(--_bk-table-hl-c), inset calc(-1 * var(--_bk-table-hl-w)) 0 0 0 var(--_bk-table-hl-c), inset 0 calc(-1 * var(--_bk-table-hl-w)) 0 0 var(--_bk-table-hl-c);
    }
    bk-table > table > thead > tr > th[data-bk-highlight] { color: var(--bk-table-highlight-head-fg, var(--bk-accent-text)); }
    /* Stripes count the data rows only: a detail row and a subtotal do not count. In a row group the head row is the first row.
       The table is in the :is() of the row: only in a striped table, the browser then tracks :has() and the position of the rows. */
    :not(:has(> tr:first-child > th[scope="rowgroup"])) > :is(bk-table[variant="striped"] > table > tbody > tr):nth-child(even of :not([data-detail], [data-subtotal])) > :is(th, td),
    :has(> tr:first-child > th[scope="rowgroup"]) > :is(bk-table[variant="striped"] > table > tbody > tr):not(:first-child):nth-child(odd of :not([data-detail], [data-subtotal])) > :is(th, td) {
      background: var(--bk-table-stripe, var(--bk-hover));
    }
    /* Stripes are the divider: no hairline runs into the edge of a tinted row. */
    bk-table[variant="striped"] > table > tbody > tr > :is(th, td) { border-block-end-color: transparent; }
    bk-table[variant="grid"] > table > * > tr > :is(th, td):not(:last-child) { border-inline-end: var(--bk-border-width) solid var(--bk-table-border, var(--bk-line)); }
    bk-table > table > tbody > tr:is([data-selected], [aria-selected="true"]) > :is(th, td) { background: var(--bk-table-selected, var(--bk-selected)); }
    /* A tinted row has a surface: no divider line runs into its edges (above, below). */
    bk-table > table > tbody > tr:is([data-selected], [aria-selected="true"], [data-group]),
    bk-table > table > tbody > tr:has(+ tr:is([data-selected], [aria-selected="true"], [data-group])) { --_bk-table-divider: transparent; }
    /* Row links: the hit area of the link covers the row; the controls of the row stay on top of it. The row is a
       stacking context, so its controls never paint over a sticky header. */
    bk-table > table > tbody > tr:has(a[data-row-link][href]) { position: relative; z-index: 0; cursor: pointer; }
    bk-table > table > tbody > tr > * a[data-row-link][href] { color: var(--bk-table-row-link-fg, inherit); font-weight: var(--bk-table-row-link-weight, inherit); text-decoration: none; }
    bk-table > table > tbody > tr > * a[data-row-link][href]::after { content: ""; position: absolute; inset: 0; }
    bk-table > table > tbody > tr:has(a[data-row-link][href]) :is(${unsafeCSS(ROW_ACTIONS)}):not([data-row-link]) { position: relative; z-index: 1; }
    bk-table > table > tbody > tr > * a[data-row-link][href]:focus { outline: none; }
    bk-table > table > tbody > tr > * a[data-row-link][href]:focus-visible::after { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    @media (hover: hover) {
      bk-table > table > tbody > tr:hover > * a[data-row-link][href] { text-decoration: underline; }
      /* An overlay, so the hover shows on stripes and selected rows too. */
      bk-table[hover-rows] > table > tbody > tr:hover > :is(th, td) {
        background-image: linear-gradient(var(--bk-table-row-hover, var(--bk-hover)), var(--bk-table-row-hover, var(--bk-hover)));
      }
    }
    /* The sort button fills the header cell beside its tools: a click anywhere in the cell sorts. */
    bk-table > table > thead > tr > th > .bk-table-sort {
      display: inline-flex; align-items: center; gap: var(--bk-table-sort-gap, var(--bk-space-1)); box-sizing: border-box;
      inline-size: calc(100% + 2 * var(--bk-table-sort-pad, var(--bk-space-1)) - var(--_bk-table-sort-tools, 0px));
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
    bk-table > table > thead > tr > th:has(> .bk-table-tool) > .bk-table-sort {
      --_bk-table-sort-tools: calc(var(--bk-table-tool-size, var(--bk-space-6)) + var(--bk-table-tool-gap, var(--bk-space-1)));
    }
    bk-table > table > thead > tr > th:has(> .bk-table-tool ~ .bk-table-tool) > .bk-table-sort {
      --_bk-table-sort-tools: calc(2 * (var(--bk-table-tool-size, var(--bk-space-6)) + var(--bk-table-tool-gap, var(--bk-space-1))));
    }
    /* Numbers align to the end: the icon goes first, so the labels line up with the figures. In the reversed row the
       start of the content is the end of the cell. */
    bk-table > table > thead > tr > th[data-type="number"] > .bk-table-sort { flex-direction: row-reverse; }
    bk-table > table > thead > tr > th > .bk-table-sort > .bk-table-sort-icon {
      --bk-icon-size: var(--bk-table-sort-icon-size, var(--bk-icon-sm)); color: var(--bk-table-sort-icon-fg, var(--bk-text-faint));
    }
    bk-table > table > thead > tr > th[aria-sort] > .bk-table-sort > .bk-table-sort-icon { color: inherit; }
    bk-table[sticky-header] > table > thead > tr > th {
      position: sticky; inset-block-start: 0; z-index: 1;
      background: var(--bk-table-head-bg, var(--bk-layer-sticky-bg));
    }
    bk-table[sticky-footer] > table > tfoot > tr > :is(th, td) {
      position: sticky; inset-block-end: 0; z-index: 1;
      background: var(--bk-table-foot-bg, var(--bk-layer-sticky-bg));
    }
    bk-table > table > * > tr > * > .bk-table-sr, bk-table > table > * > tr > * > .bk-table-check > .bk-table-sr { ${srOnlyRules} }
    /* Header tools: the filter button and the column menu button, ghost icon buttons after the label. */
    bk-table > table > thead > tr > th > .bk-table-tool,
    bk-table > table > tbody > tr > [data-bk-handle] > .bk-table-handle {
      display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; position: relative;
      inline-size: var(--bk-table-tool-size, var(--bk-space-6)); block-size: var(--bk-table-tool-size, var(--bk-space-6));
      margin-block: calc(-1 * var(--bk-space-1)); padding: 0; border: 0;
      border-radius: var(--bk-table-tool-radius, var(--bk-radius-xs)); background: none;
      color: var(--bk-table-tool-fg, var(--bk-text-muted)); cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    bk-table > table > thead > tr > th > .bk-table-tool { margin-inline-start: var(--bk-table-tool-gap, var(--bk-space-1)); }
    bk-table > table > thead > tr > th > .bk-table-tool::before,
    bk-table > table > tbody > tr > [data-bk-handle] > .bk-table-handle::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    bk-table > table > thead > tr > th > .bk-table-tool > bk-icon,
    bk-table > table > tbody > tr > [data-bk-handle] > .bk-table-handle > bk-icon { --bk-icon-size: var(--bk-table-tool-icon-size, var(--bk-icon-sm)); }
    @media (hover: hover) {
      bk-table > table > thead > tr > th > .bk-table-tool:hover,
      bk-table > table > tbody > tr > [data-bk-handle] > .bk-table-handle:hover { background: var(--bk-table-tool-hover, var(--bk-hover)); color: var(--bk-text); }
      /* The menu button shows where the pointer or the focus is; on touch it always shows. */
      bk-table > table > thead > tr > th > .bk-table-menu { opacity: 0; }
      bk-table > table > thead > tr > th:is(:hover, :focus-within) > .bk-table-menu,
      bk-table > table > thead > tr > th > .bk-table-menu[aria-expanded="true"] { opacity: 1; }
    }
    bk-table > table > thead > tr > th > .bk-table-tool:active,
    bk-table > table > tbody > tr > [data-bk-handle] > .bk-table-handle:active { background: var(--bk-pressed); }
    bk-table > table > thead > tr > th > .bk-table-tool:focus,
    bk-table > table > tbody > tr > [data-bk-handle] > .bk-table-handle:focus { outline: none; }
    bk-table > table > thead > tr > th > .bk-table-tool:focus-visible,
    bk-table > table > tbody > tr > [data-bk-handle] > .bk-table-handle:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    bk-table > table > thead > tr > th > .bk-table-filter[data-active] { color: var(--bk-table-filter-active-fg, var(--bk-accent-text)); }
    /* Selection and handle columns: narrow. */
    bk-table > table > * > tr > :is([data-bk-select], [data-bk-handle]) { inline-size: 1px; white-space: nowrap; }
    bk-table > table > * > tr > [data-bk-handle] { padding-inline-end: 0; }
    bk-table > table > tbody > tr > [data-bk-handle] > .bk-table-handle { cursor: grab; touch-action: none; }
    bk-table > table > tbody > tr[data-bk-lifted] > :is(th, td) { background: var(--bk-table-lifted-bg, var(--bk-layer-raised-bg)); }
    bk-table > table > tbody > tr[data-bk-lifted] > [data-bk-handle] > .bk-table-handle { cursor: grabbing; color: var(--bk-text); }
    bk-table > table > tbody > tr[data-bk-drop="before"] > :is(th, td) { box-shadow: inset 0 calc(var(--bk-border-width) * 2) 0 0 var(--bk-table-drop-line, var(--bk-accent-solid)); }
    bk-table > table > tbody > tr[data-bk-drop="after"] > :is(th, td) { box-shadow: inset 0 calc(var(--bk-border-width) * -2) 0 0 var(--bk-table-drop-line, var(--bk-accent-solid)); }
    /* Expandable rows: a disclosure button in the first cell. A click on the free area of the row toggles it too (onRowToggle). */
    bk-table > table > tbody > tr[data-expandable]:not([data-row-action]):has(> * > .bk-table-disclosure) { cursor: pointer; }
    bk-table > table > tbody > tr[data-expandable] > :is([data-editable], [data-bk-select]) { cursor: auto; }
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
    bk-table > table > tbody > tr > * > .bk-table-disclosure[aria-expanded="true"] > bk-icon,
    bk-table > table > tbody > tr[aria-expanded="true"] > * > .bk-table-disclosure > bk-icon { rotate: 90deg; }
    bk-table > table > tbody > tr > * > .bk-table-disclosure:dir(rtl) > bk-icon { scale: -1 1; }
    @media (hover: hover) {
      bk-table > table > tbody > tr > * > .bk-table-disclosure:hover { background: var(--bk-table-disclosure-hover, var(--bk-hover)); color: var(--bk-text); }
    }
    bk-table > table > tbody > tr > * > .bk-table-disclosure:active { background: var(--bk-pressed); }
    bk-table > table > tbody > tr > * > .bk-table-disclosure:focus { outline: none; }
    bk-table > table > tbody > tr > * > .bk-table-disclosure:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    bk-table > table > tbody > tr[data-detail] > td { background: var(--bk-table-detail-bg, transparent); }
    /* Tree rows: the first cell moves in by the level; a leaf keeps the place of the disclosure button. */
    bk-table > table > tbody > tr[data-bk-tree] > [data-bk-indent] {
      padding-inline-start: calc(var(--bk-table-edge, var(--_bk-table-container-edge, var(--bk-table-cell-pad-inline, var(--bk-space-3)))) + var(--_bk-table-level, 0) * var(--bk-table-indent, var(--bk-space-4)));
    }
    bk-table > table > tbody > tr[data-bk-tree]:not([data-bk-parent]) > [data-bk-indent] {
      padding-inline-start: calc(var(--bk-table-edge, var(--_bk-table-container-edge, var(--bk-table-cell-pad-inline, var(--bk-space-3)))) + var(--_bk-table-level, 0) * var(--bk-table-indent, var(--bk-space-4)) + var(--bk-space-6));
    }
    bk-table > table > tbody > tr:is(tr[data-group]) > :is(th, td),
    bk-table > table > tbody > tr > th:is(th[scope="rowgroup"]),
    bk-table > table > tbody > tr > th[scope="rowgroup"] ~ :is(th, td),
    bk-table > table > tbody > tr > :is(th, td):has(~ th[scope="rowgroup"]) {
      background: var(--bk-table-group-bg, var(--bk-layer-sunken-bg)); font-weight: var(--bk-table-group-weight, var(--bk-weight-medium));
    }
    /* Row groups: the head row of a group is a tinted band, so no divider runs into its edges. */
    bk-table > table > tbody > tr:has(> th[scope="rowgroup"]) { --_bk-table-divider: transparent; }
    bk-table > table > tbody:has(+ tbody > tr:first-child > th[scope="rowgroup"]) { --_bk-table-divider-last: transparent; }
    bk-table > table > tbody > tr:last-child:not([data-selected], [aria-selected="true"], [data-group], :has(> th[scope="rowgroup"])) { --_bk-table-divider: var(--_bk-table-divider-last); }
    bk-table > table > tbody > tr > th[scope="rowgroup"] { text-align: start; }
    /* The subtotal of a group: the values of the app, in the weight of the footer. */
    bk-table > table > tbody > tr[data-subtotal] > :is(th, td) {
      font-weight: var(--bk-table-subtotal-weight, var(--bk-table-foot-weight, var(--bk-weight-medium)));
      background: var(--bk-table-subtotal-bg, transparent);
    }
    bk-table > table > tbody > tr[data-bk-tree]:focus { outline: none; }
    bk-table > table > tbody > tr[data-bk-tree]:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Cell navigation: one cell (or the one control in it) has the focus. */
    bk-table[navigation="cell"] > table > * > tr > :is(th, td):focus { outline: none; }
    bk-table[navigation="cell"] > table > * > tr > :is(th, td):focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    bk-table > table > * > tr > td[data-bk-editing] { position: relative; }
    bk-table > table > * > tr > td > .bk-table-editor {
      position: absolute; inset: 0; z-index: 2; display: grid; align-content: center;
      padding-inline: var(--bk-table-edit-pad, var(--bk-space-1)); background: var(--bk-table-edit-bg, var(--bk-layer-base-bg));
      text-align: start; font-weight: var(--bk-weight-regular, normal);
    }
    /* Resizable columns: a separator handle on the end edge of the header cell. */
    :where(bk-table > table > thead > tr > th[data-resizable]) { position: relative; }
    bk-table > table > thead > tr > th > .bk-table-resize {
      position: absolute; inset-block: 0; inset-inline-end: calc(var(--bk-target-min) / -2); z-index: 3;
      inline-size: var(--bk-target-min); cursor: col-resize; touch-action: none; -webkit-tap-highlight-color: transparent;
      --_bk-grip-color: var(--bk-table-resize-active-fg, var(--bk-accent-solid));
    }
    ${gripRules}
    bk-table > table > thead > tr > th > .bk-table-resize::after {
      content: ""; position: absolute; inset-block: var(--bk-space-1); inset-inline-start: calc(50% - var(--bk-border-width) / 2);
      inline-size: var(--bk-border-width); background: var(--bk-table-resize-fg, var(--bk-line-strong));
    }
    @media (hover: hover) {
      bk-table > table > thead > tr > th > .bk-table-resize:hover::after { background: var(--bk-table-resize-active-fg, var(--bk-accent-solid)); inline-size: var(--bk-table-resize-active-size, calc(var(--bk-border-width) * 2)); }
    }
    bk-table > table > thead > tr > th > .bk-table-resize:focus { outline: none; }
    bk-table > table > thead > tr > th > .bk-table-resize:focus-visible::after,
    bk-table > table > thead > tr > th > .bk-table-resize[data-dragging]::after { background: var(--bk-table-resize-active-fg, var(--bk-accent-solid)); }
    /*
     * Pinned columns stay at the inline start or end. While the table scrolls sideways they are opaque, in the colour
     * of the ground below the table (a card, the page), so the scrolled cells pass beneath. A table that fits its
     * width shows no pinned look: the cells have the background of their row.
     */
    bk-table > table > * > tr > :is(th, td)[data-pin] { white-space: nowrap; }
    bk-table > table > * > tr > :is(th, td)[data-pin="start"] { position: sticky; inset-inline-start: var(--_bk-table-pin, 0); z-index: 1; }
    bk-table > table > * > tr > :is(th, td)[data-pin="end"] { position: sticky; inset-inline-end: var(--_bk-table-pin, 0); z-index: 1; }
    bk-table > table > thead > tr > th[data-pin] { z-index: 2; }
    bk-table[sticky-footer] > table > tfoot > tr > [data-pin] { z-index: 2; }
    bk-table:state(scrolls-inline) > table > * > tr > :is(th, td)[data-pin] { background-color: var(--bk-table-pin-bg, var(--bk-ground)); }
    bk-table:state(scrolls-inline)[sticky-header] > table > thead > tr > th[data-pin],
    bk-table:state(scrolls-inline)[sticky-footer] > table > tfoot > tr > [data-pin] { background-color: var(--bk-table-pin-bg, var(--bk-layer-sticky-bg)); }
    /* A stripe is a tint: on a pinned cell it lies over the ground, so the scrolled cells do not show through it. */
    :not(:has(> tr:first-child > th[scope="rowgroup"])) > :is(bk-table:state(scrolls-inline)[variant="striped"] > table > tbody > tr):nth-child(even of :not([data-detail], [data-subtotal])) > :is(th, td)[data-pin],
    :has(> tr:first-child > th[scope="rowgroup"]) > :is(bk-table:state(scrolls-inline)[variant="striped"] > table > tbody > tr):not(:first-child):nth-child(odd of :not([data-detail], [data-subtotal])) > :is(th, td)[data-pin] {
      background: linear-gradient(var(--bk-table-stripe, var(--bk-hover)), var(--bk-table-stripe, var(--bk-hover))), var(--bk-table-pin-bg, var(--bk-ground));
    }
    bk-table:state(scrolls-inline) > table > tbody > tr:is([data-selected], [aria-selected="true"]) > :is(th, td)[data-pin] {
      background: linear-gradient(var(--bk-table-selected, var(--bk-selected)), var(--bk-table-selected, var(--bk-selected))), var(--bk-table-pin-bg, var(--bk-ground));
    }
    /* The line at the inner edge of the pinned columns shows only while the table scrolls sideways. */
    bk-table:state(scrolls-inline) > table > * > tr > :is(th, td)[data-pin="start"][data-pin-edge] { border-inline-end: var(--bk-border-width) solid var(--bk-table-pin-border, var(--bk-line-strong)); }
    bk-table:state(scrolls-inline) > table > * > tr > :is(th, td)[data-pin="end"][data-pin-edge] { border-inline-start: var(--bk-border-width) solid var(--bk-table-pin-border, var(--bk-line-strong)); }
    /* Hidden columns (column menu). */
    bk-table > table > * > tr > [data-bk-hidden] { display: none; }
    /* Loading: the old rows fade under the veil; the first load shows skeleton rows. */
    bk-table[busy] > table > tbody:not([data-bk-state]) > tr > :is(th, td) { opacity: var(--bk-table-busy-opacity, 1); }
    bk-table > table > tbody[data-bk-state] > tr > td { border-block-end: var(--bk-border-width) solid var(--bk-table-border, var(--bk-line)); }
    bk-table > table > tbody[data-bk-state] > tr > td > bk-skeleton { --bk-skeleton-width: var(--bk-table-skeleton-width, 70%); }
    /* An error replaces the rows: they are out of date. */
    bk-table:state(error) > table > tbody { display: none; }
    /* Virtual rows: one fixed height, so the table can compute the window. */
    bk-table[virtual] > table > tbody > tr:not([data-bk-spacer], [data-detail]) { block-size: var(--bk-table-row-height, var(--bk-control-lg)); }
    bk-table[virtual] > table > tbody > tr:not([data-bk-spacer], [data-detail]) > :is(th, td) { white-space: nowrap; padding-block: 0; }
    bk-table > table > tbody > tr[data-bk-spacer] > td { padding: 0; border: 0; }
    /* Cards on a narrow screen: every row is a card of label and value pairs; the header row keeps its controls. */
    bk-table:state(cards) > table,
    bk-table:state(cards) > table > :is(thead, tbody, tfoot),
    bk-table:state(cards) > table > * > tr { display: block; }
    bk-table:state(cards) > table > caption { display: block; }
    bk-table:state(cards) > table > thead > tr {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-table-card-gap, var(--bk-space-2));
      padding-block-end: var(--bk-table-card-gap, var(--bk-space-2));
    }
    bk-table:state(cards) > table > thead > tr > th { display: block; position: static; padding: 0; border: 0; background: none; inline-size: auto; }
    bk-table:state(cards) > table > thead > tr > th:not(:has(> .bk-table-tool, > bk-checkbox)) { ${srOnlyRules} }
    /* The select above the table sorts the cards: the sort buttons of the header cells do not show. */
    bk-table:state(cards) > table > thead > tr > th > .bk-table-sort { ${srOnlyRules} }
    bk-table:state(cards) > table > thead > tr:not(:has(> th > :is(.bk-table-tool, bk-checkbox))) { padding-block-end: 0; }
    bk-table:state(cards) > table > thead > tr > th > .bk-table-resize { display: none; }
    /*
     * The card is the surface of the row: a selected row and the row under the pointer tint the whole card, not the
     * cells inside its padding. The cells have no background of their own in card mode (no stripes, no pin surface).
     */
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr:not([data-bk-spacer]) > :is(th, td):not([data-bk-handle]) { background: none; }
    bk-table:state(cards) > table > tbody > tr:is([data-selected], [aria-selected="true"]) {
      background-image: linear-gradient(var(--bk-table-selected, var(--bk-selected)), var(--bk-table-selected, var(--bk-selected)));
    }
    @media (hover: hover) {
      bk-table:state(cards)[hover-rows] > table > tbody > tr:hover {
        background-image: linear-gradient(var(--bk-table-row-hover, var(--bk-hover)), var(--bk-table-row-hover, var(--bk-hover)));
      }
      bk-table:state(cards)[hover-rows] > table > tbody > tr:is([data-selected], [aria-selected="true"]):hover {
        background-image: linear-gradient(var(--bk-table-row-hover, var(--bk-hover)), var(--bk-table-row-hover, var(--bk-hover))),
          linear-gradient(var(--bk-table-selected, var(--bk-selected)), var(--bk-table-selected, var(--bk-selected)));
      }
    }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr {
      margin-block-end: var(--bk-table-card-gap, var(--bk-space-2)); padding: var(--bk-table-card-padding, var(--bk-space-3));
      border: var(--bk-border-width) solid var(--bk-table-card-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-table-card-radius, var(--bk-radius-container, var(--bk-radius-md)));
      background: var(--bk-table-card-bg, var(--bk-layer-raised-bg));
    }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > :is(th, td) {
      display: flex; justify-content: space-between; align-items: baseline; gap: var(--bk-table-card-label-gap, var(--bk-space-3));
      position: static; padding: var(--bk-table-card-row-pad, var(--bk-space-1)) 0; border: 0; text-align: end; inline-size: auto;
      flex: 1 0 100%; order: 1; /* only a card with a meta value is a flex container */
    }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-bk-label]::before {
      content: attr(data-bk-label) / ""; text-align: start; color: var(--bk-table-head-fg, var(--bk-text-muted));
      font-weight: var(--bk-table-head-weight, var(--bk-weight-medium));
    }
    /*
     * A text value stands at the end beside its label while it fits on the line. A longer value wraps as a whole under
     * the label: it starts at the start edge and takes the full width. A number stays at the end beside its label.
     */
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-bk-label]:not([data-bk-number], [data-type="number"], [data-bk-check]) {
      flex-wrap: wrap; row-gap: var(--bk-table-card-block-gap, var(--bk-space-1)); text-align: start;
    }
    /* A label without a value says nothing. The comments of a template library (Lit) do not count as content. */
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-bk-label]:empty { display: none; }
    /* A card has room for the whole long text: it wraps. */
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-overflow="ellipsis"] {
      max-inline-size: none; overflow: visible; white-space: normal; overflow-wrap: anywhere;
    }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-overflow="nowrap"] { white-space: normal; }
    /* th[data-card="block"]: the value always stands under its label. */
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-bk-card="block"] { display: block; text-align: start; }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-bk-card="block"][data-bk-label]::before {
      display: block; margin-block-end: var(--bk-table-card-block-gap, var(--bk-space-1));
    }
    /* A row header in the body is the title of the card, unless its column gives it another place (data-card). */
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-bk-card="title"],
    bk-table:state(cards) > table > tbody > tr > th:not([data-bk-card], ${unsafeCSS(GENERATED)}) {
      justify-content: start; text-align: start; font-size: var(--bk-table-card-title-size, var(--bk-type-body, 1em));
      font-weight: var(--bk-table-card-title-weight, var(--bk-weight-semibold, var(--bk-weight-medium)));
    }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > :is([data-bk-card="hidden"], [data-bk-handle]) { display: none; }
    /*
     * th[data-card="meta"]: a short value without its label (a position, a change) is in the head of the card,
     * in the order of the row, next to the title and the checkbox. The other cells follow in full rows.
     */
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr:has(> [data-bk-card="meta"]) {
      display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--bk-table-card-meta-gap, var(--bk-space-2));
    }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > :is([data-bk-card="meta"], [data-bk-select]) {
      flex: none; order: 0;
    }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > :is([data-bk-card="title"], th:not([data-bk-card], ${unsafeCSS(GENERATED)})) {
      /* The title keeps the width of its longest word (at most the card): a meta value that does not fit then wraps under it. */
      flex: 1 1 0; min-inline-size: min(min-content, 100%); order: 0;
    }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-bk-card="meta"] {
      justify-content: start; align-items: center; gap: var(--bk-table-card-meta-gap, var(--bk-space-2)); max-inline-size: 100%;
      text-align: start; color: var(--bk-table-card-meta-fg, var(--bk-text-muted));
    }
    /* An open row and its detail form one card. The text of the detail starts at the start edge. */
    bk-table:state(cards) > table > tbody > tr:has(+ tr[data-detail]:not([hidden])) {
      margin-block-end: 0; border-end-start-radius: 0; border-end-end-radius: 0;
    }
    bk-table:state(cards) > table > tbody > tr[data-detail] {
      border-block-start-style: dashed; border-start-start-radius: 0; border-start-end-radius: 0;
    }
    bk-table:state(cards) > table > tbody > tr[data-detail] > td { display: block; text-align: start; }
    /* The head row of a group is a heading above its cards, not a card. */
    bk-table:state(cards) > table > tbody > tr:has(> th[scope="rowgroup"]) {
      padding: 0 0 var(--bk-table-card-gap, var(--bk-space-2)); border: 0; border-radius: 0; background: none;
    }
    bk-table:state(cards) > table > tbody > tr:has(> th[scope="rowgroup"]) > th[scope="rowgroup"] {
      justify-content: start; align-items: center; text-align: start; padding-inline: 0;
      font-size: var(--bk-table-card-title-size, var(--bk-type-body, 1em)); font-weight: var(--bk-table-group-weight, var(--bk-weight-medium));
    }
    bk-table:state(cards) > table > tbody > tr:has(> th[scope="rowgroup"]) > :is([data-bk-select], [data-bk-handle]) { display: none; }
    bk-table:state(cards) > table > tbody + tbody > tr:first-child:has(> th[scope="rowgroup"]) { margin-block-start: var(--bk-table-card-group-gap, var(--bk-space-4)); }
    /* A closed detail row and the hidden rows of a closed tree stay hidden in card mode too. */
    bk-table:state(cards) > table > :is(thead, tbody, tfoot) > tr[hidden] { display: none; }
    bk-table:state(cards) > table > :is(tbody, tfoot) > tr > [data-bk-select] { justify-content: start; }
    @media (forced-colors: active) {
      bk-table > table > * > tr > [data-bk-highlight] { --_bk-table-hl-c: Highlight; forced-color-adjust: none; background-color: Canvas; color: CanvasText; }
      bk-table > table > * > tr > [data-bk-check] > .bk-table-check { color: CanvasText; }
      bk-table > table > tbody > tr[data-bk-drop] { outline: calc(var(--bk-border-width) * 2) solid Highlight; }
      bk-table > table > thead > tr > th > .bk-table-filter[data-active] { color: Highlight; }
    }
    @media (prefers-reduced-motion: reduce) {
      bk-table > table > tbody > tr > * > .bk-table-disclosure > bk-icon { transition: none; }
    }
  }
`;

/**
 * A data table. It wraps a native `<table>` and styles it. The semantics, the markup and the
 * accessibility of the platform do not change (`<caption>`, `<th scope>`, `<thead>`/`<tbody>`/`<tfoot>`).
 *
 * ```html
 * <bk-table>
 *   <table>
 *     <caption>Endpoints</caption>
 *     <thead><tr><th scope="col">Endpoint</th><th scope="col" data-type="number">p95</th></tr></thead>
 *     <tbody><tr><td>/v1/deployments</td><td data-type="number">48 ms</td></tr></tbody>
 *   </table>
 * </bk-table>
 * ```
 *
 * - `data-type="number"` on a cell aligns it to the end with tabular figures. The value stays on one line ("12 ms").
 * - `data-type="check"` on a header cell (the whole column) or on one cell shows a yes/no value as a mark. The
 *   value is `data-value`, else the text of the cell: `true` and `yes` show a check mark. `false`, `no` and
 *   an empty cell show a quiet dash. The case does not matter, and the words of the catalog count too. A number such as `1` or `0` stays text. A hidden text "Yes" or "No" (i18n `tableYes`, `tableNo`) names the mark, and the
 *   element hides the value of the app. Other values of the column ("Unlimited", a price) stay text, centred like the marks.
 * - `data-overflow="ellipsis"` on a cell keeps a long text (a URL, a user agent, an error) on one line with an ellipsis.
 *   The cell is at most `--bk-table-ellipsis-width` wide and has the font of the row, so each row has the same height.
 *   Screen readers read the whole text, and a card (`responsive="cards"`) shows it whole. For the pointer, put the
 *   whole text in `title` or link to a page with it.
 * - `data-overflow="nowrap"` on a cell keeps a short value on one line: a time, a relative time ("3 s ago"), a status.
 *   The column grows for it. Do not use it for a long text: use `ellipsis`. A card (`responsive="cards"`) wraps the value again.
 * - `data-highlight` on a header cell marks its column, for example the recommended plan of a comparison: a tint
 *   and a frame from the header to the last row. A hidden note in the header cell names it: the value of
 *   `data-highlight`, else "Recommended" (i18n `tableRecommended`).
 * - `data-pin="start"` on the first header cell keeps the row names in view while a wide table scrolls sideways
 *   (a comparison on a phone).
 * - `data-selected` on a body row shows it as selected. `aria-selected` is not valid on the rows of
 *   a table, but the look still follows it for older markup.
 * - `variant`: `line` (default, a hairline under each row), `striped` (alternating rows), `grid`
 *   (hairlines between columns too).
 * - A wide table scrolls sideways inside the element. While it overflows, the element is a
 *   focusable, named region (from `label`, else the caption), so the keyboard can scroll it.
 *   The cells fade out on each side that hides columns, beside the pinned columns. The fade disappears at the end of the scroll.
 * - `sticky-header` keeps the header row in view while the table scrolls vertically. `sticky-footer`
 *   does the same for the footer row (a total). Set a height on the element (`max-block-size`, or fill a `<bk-pane>`).
 *   The scroller has a scroll padding as high as the header and the footer, so a focused cell never
 *   hides under them.
 * - `flush` removes the edge padding of the first and last cell, so the text is in line with a heading above (a card). Tints still span the full row.
 * - `surface` sets a surface of its own on the table (background, border, radius, clipped corners): a table as a card.
 *   In card mode (`responsive="cards"`) the table has no surface, and each row card has its own.
 *   Do not put a `bk-card padding="none"` around the table: in card mode the row cards are then inside a card.
 * - `hover-rows` shows the row under the pointer (for rows that open or select something).
 *
 * **Row links.** A link with `data-row-link` in a cell makes its whole row a link (the stretched-link pattern). Its hit
 * area covers the row, so a click, a middle click and Ctrl or ⌘ + click anywhere in the row activate the real `<a>`.
 * Buttons, other links and form controls in the row stay on top and keep their own click. To keep another control of the
 * row on top too, set `data-row-action` on it. The keyboard can focus the row
 * through the link (one tab stop per row), and the focus ring goes around the row. The text of the link names the row:
 * put the link on the name (the title of the row), not on "Open". Add `hover-rows` to show the row under the pointer.
 * A plain click on the row (or Enter on the link) fires `navigate` on the link, with the same rule as the elements
 * with `href`. `preventDefault()` stops the browser. A modified or a middle click stays with the browser. The app
 * writes the raw path. The element resolves the `href` with the link resolver (`setLinkResolver()` in
 * `@bk2k/ui/links.js`), also for rows of `renderRow`. The raw value stays in `data-bk-href`.
 *
 * ```html
 * <tr><td><a data-row-link href="/models/42">Desk organiser</a></td><td>Draft</td><td><bk-button-copy …></bk-button-copy></td></tr>
 * ```
 *
 * The app controls the data: the element never sorts, filters, moves or edits rows itself. It fires an
 * event (`sort`, `filter`, `reorder`, `edit`), and the app changes its data and renders the rows again.
 *
 * **Sorting.** With `sortable`, every header cell with `data-sort="<key>"` becomes a sort button
 * (the WAI-ARIA APG sortable table): the element puts the cell content into a native `<button>`
 * (or uses a `<button>` the cell already has) and adds an arrow icon. `sort-key` and `sort-dir`
 * (`asc`, `desc`) store the state. Only the sorted column has `aria-sort`. An app with its own server rendering
 * renders the button, the icon and `aria-sort` in its markup: then the element changes nothing when it connects
 * (see USAGE.md, "Frameworks with their own server rendering"). A click (or Enter, Space)
 * fires a cancelable `sort` event with `detail` `{ key, dir }`: the same key reverses the direction.
 * A new key starts with `data-sort-dir` of the cell (default `asc`). Unless cancelled, the element sets `sort-key`
 * and `sort-dir` to the new values.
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
 * **Filters.** `th[data-filter="<key>"]` has a filter button after its label. The button opens a popover
 * with the fields of the child of the element with `slot="filter-<key>"` (a `bk-listbox`, a
 * `bk-input-text`, a `bk-chip-group selection`), and the buttons Apply and Clear filter. Apply reads the
 * value of the field (`values` of a `multiple` field, else `value`) and fires a cancelable `filter`
 * event with `detail` `{ filters }` (all filters after the change). Unless cancelled, the element
 * sets `filters` to it. Active filters show as removable chips in a `bk-filter-bar` above the table. Removing one
 * fires `filter` too. The chip text is the column name and the text of the chosen options. The button of
 * an active filter has the accent colour. Esc closes the popover, and the focus returns to the button.
 *
 * ```html
 * <bk-table @filter=${(e) => load(e.detail.filters)}>
 *   <table><thead><tr><th scope="col" data-filter="status">Status</th>…</tr></thead>…</table>
 *   <bk-listbox slot="filter-status" label="Status" multiple>…</bk-listbox>
 * </bk-table>
 * ```
 *
 * **Column menu.** `column-menu` adds a menu button to every header cell (on a device with a pointer it
 * shows on hover and focus). The menu has the actions that apply to the column: Sort ascending and
 * descending (`data-sort`), Pin to start, Pin to end, Unpin, Move left and Move right
 * (`th[data-reorderable]`), Hide column (`th[data-hideable]`), a checkbox item for every hideable column,
 * and Reset columns. The last visible column cannot be hidden. A change fires a cancelable `columns`
 * event with `detail` `{ hidden, pinned, widths }` (`widths`: px by column key); `hiddenColumns` contains the keys of the hidden columns.
 * The key of a column is its `data-key`, else `data-sort`, else `data-filter`, else its position.
 *
 * **Selection.** With `selection="multiple"` (or `single`) every body row with `data-key="<key>"` gets a
 * checkbox cell, and the header gets a select-all checkbox (indeterminate while some rows are selected).
 * A click on a checkbox (or Space on it), or Shift+click (a range from the last choice) asks for a
 * change. The cancelable `select` event has `detail` `{ keys }` (the keys after the change). Unless
 * cancelled, the element sets `selectedKeys` to the keys, sets `data-selected` on the rows and shows the selected look. Arrow Up
 * and Down move between the checkboxes of the rows.
 *
 * The table stays a native table (role `table`, with its row and column headers): the checkbox of a
 * row is its only state and its only focus stop. A table row has no `aria-selected` state. A
 * `grid` role would turn every cell into a widget and replace the reading keys of a screen reader. Set `selectedKeys` (an array of keys) from the app, for example after it
 * loads another page. The app controls the rows: it acts on the keys, as it does for `sort`.
 *
 * **Copy and export.** Ctrl+C (⌘C) with the focus in the table copies the selected rows as tab
 * separated text, for a spreadsheet (without a selection: the focused cell in cell navigation), and
 * announces it. The browser copies a text that the user selected as usual. `toCSV({ selectedOnly, delimiter })`
 * returns the rows as CSV (RFC 4180): the header row first, without the checkbox, handle and hidden
 * columns. Each field is the text of the cell, or its `data-value`. Put the raw number there, so the file is not
 * formatted for one locale. A cell with only a `bk-time` or a `bk-number` needs no `data-value`: the field is the
 * `datetime` or the `value` of the element.
 *
 * **Columns.** `th[data-resizable]` has a drag handle: a focusable separator with the width as its
 * value (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` "240 pixels"). Arrow Left and
 * Right change the width, with Shift in larger steps. Home resets it. A click on the handle (no drag) opens a
 * menu with Wider, Narrower and Reset width, so a pointer user can resize without a drag. With `persist-key` the element stores the widths in the app state
 * (entry `table:<persist-key>:widths`, by the column key). `th[data-pin="start"]` keeps that column at the inline start
 * while the table scrolls sideways, `th[data-pin="end"]` at the inline end (an actions column).
 *
 * **Reordering.** `reorderable` adds a handle cell to every body row (the WAI-ARIA pattern of `bk-sortable`):
 * Space or Enter lifts the row. Arrow Up and Down (Home, End) move it. Space or Enter drops it. Esc cancels.
 * The table announces each step. A drag with the pointer does the same, and a click on the handle (no drag) opens a menu
 * with Move up, Move down, Move to top and Move to bottom. A drop fires a cancelable `reorder` event with
 * `detail` `{ type: "row", key, from, to }`; the app moves the row. Columns with `th[data-reorderable]`
 * move with Move left and Move right in the column menu: `reorder` has `{ type: "column", key, from, to, order }`
 * (the keys in the new order, also in `columnOrder`); the app renders the columns in that order. A column
 * does not move past a pinned one.
 *
 * **Expandable rows.** A `tr[data-expandable]` followed by a `tr[data-detail]` gets a disclosure button in
 * its first cell (a native button with `aria-expanded` and `aria-controls`). The row names the button: "Expand INV-7", from
 * the text of its `th scope="row"`, else of its first cell with text. A click on the free area of the row opens and closes it
 * too. Links, buttons, fields, editable cells and `data-row-action` elements in the row keep their own click, and a click
 * that ends a text selection does nothing. A row with a row link (`a[data-row-link]`) follows the link: only its button opens
 * it. `data-row-action` on the `tr`, or `preventDefault()` on the click, leaves the click on the row to the app. The detail row contains the content of the
 * app, for example the lines of an invoice. The state is the `data-expanded` attribute of the row. The element hides
 * the detail row while the row is closed. A detail row with one cell spans all columns: the element sets its `colspan`,
 * also over the checkbox and handle columns. A detail row does not count as a row: it has no checkbox, no handle and
 * no stripe. The app renders it directly after its row, also after a sort. In a card (`responsive="cards"`) the detail shows in the card
 * of its row.
 *
 * A row that opens or closes fires `toggle` on itself (a `ToggleEvent`, no bubbling, like `<details>`). Listen on the
 * table with `capture: true`. `expandedKeys` contains the `data-key`s of the open rows and groups; set it from the app.
 * `expandAll()` and `collapseAll()` open and close all rows and groups: put them on buttons of the app, for example in
 * a toolbar above the table. With `persist-key` the element stores the open keys (`table:<persist-key>:expanded`).
 *
 * ```html
 * <tr data-key="inv-7" data-expandable><th scope="row">INV-7</th><td data-type="number">1,240.00</td></tr>
 * <tr data-detail><td><bk-table flush><table>…the lines of the invoice…</table></bk-table></td></tr>
 * ```
 *
 * **Row groups.** Each group is a `<tbody>` whose first row has a `th scope="rowgroup"` (the head row of the group,
 * the platform way to group rows). The head row is a tinted band; a `tr[data-subtotal]` row shows the subtotal of
 * the group in the weight of the footer, and the `<tfoot>` shows the total. The app computes the subtotals and the
 * total: the element never sums values, as it never sorts them. `tbody[data-expandable]` (with a `data-key`) gets a
 * disclosure button in the head cell, named by the group ("Collapse March"). While the group is closed (no
 * `data-expanded`), only its head row and its subtotal rows show. The `tbody` fires `toggle`. `expandedKeys`,
 * `expandAll()`, `collapseAll()` and `persist-key` include the groups. In card mode the head row is a heading above the
 * cards of its group. Row groups do not combine with `virtual` or with tree rows.
 *
 * ```html
 * <tbody data-key="march" data-expandable data-expanded>
 *   <tr><th scope="rowgroup" colspan="2">March</th></tr>
 *   <tr><th scope="row">INV-7</th><td data-type="number">1,240.00</td></tr>
 *   <tr data-subtotal><th scope="row">Subtotal</th><td data-type="number">1,240.00</td></tr>
 * </tbody>
 * ```
 *
 * **Groups and tree rows.** `tr[data-level="<n>"]` nests a row (0 is the top level, the default) and
 * `tr[data-group]` marks a group row (a sum, a month). A row followed by rows of a higher level is a parent:
 * it opens and closes them (state `data-expanded`, a `toggle` event). Then the table is a WAI-ARIA
 * `treegrid`: the rows receive focus (one Tab stop), with `aria-level`, `aria-setsize`, `aria-posinset` and
 * `aria-expanded`. Arrow Down and Up move between the visible rows. Arrow Right opens a closed row (or goes to
 * the first cell in cell navigation). Arrow Left closes an open row or goes to the parent. Home and End go to
 * the first and the last row. Enter opens and closes. Space selects. The first cell moves in by
 * `--bk-table-indent` for each level.
 *
 * **Cell navigation and editing.** `navigation="cell"` makes the table a WAI-ARIA `grid` with one Tab stop. The
 * arrow keys move between the cells. Home and End go to the first and the last cell of the row. Ctrl+Home and
 * Ctrl+End go to the first and the last cell of the table. Page Up and Page Down move by the rows in view. A cell with one
 * control (a checkbox, a button) moves the focus to that control. In a cell with more controls, Enter or F2 moves
 * the focus into them and Esc moves it back to the cell. A `td[data-editable]` (with `data-field="number"` for a number) opens a field
 * on Enter, F2 or a double click: Enter or leaving the cell saves, Esc cancels and the focus returns to the cell.
 * Saving fires a cancelable `edit` event with `detail` `{ key, column, value, oldValue }` (`key`: `data-key` of the
 * row, `column`: the column key); the app stores the value and renders the row again. Cancel it to keep the old
 * value. The value of a cell is its `data-value`, else its text.
 *
 * **Fields in the cells.** `navigation="field"` is for a table whose cells always show fields (`<td><bk-input-text aria-label="…">`).
 * As in a spreadsheet, Enter goes to the same column of the next row and Shift+Enter to the previous one, and the text there is selected.
 * The table keeps its roles, and Tab goes through all fields. The key passes over a row without a usable field in this column: a hidden row, a group row, a
 * subtotal, a detail row, a disabled field. At the last (or the first) row, the focus stays. The field fires its `change` in each case, and
 * Enter submits no form. A field that uses Enter itself keeps it: a field of more than one line, a select, an open list
 * of a combobox, a button. So does a key that the app cancelled with `preventDefault()`. The rows are those on the screen when the user
 * presses the key, also in a sorted table. A field is a native one or a form-associated custom element.
 *
 * **Loading, empty and error.** `busy` marks a table that loads: `aria-busy`, the table announces the shared loading text
 * once. On the first load (no rows yet) the body shows skeleton rows (`skeleton-rows`, default 5); on a reload a veil
 * with a spinner covers the old rows (as `busy` on `bk-card`). A child with `slot="empty"` (a `bk-empty-state`) shows
 * under the header when the body has no rows. A child with `slot="error"` (a `bk-alert` with a retry button) shows
 * in place of the rows while it is there (`role="alert"`); remove it when the app loads again.
 *
 * **Cards.** `responsive="cards"` shows every row as a card of label and value pairs when the element is
 * narrower than `--bk-table-cards-below` (default 1.5 × --bk-width-panel). The label of a value is the text of
 * its header cell. `th[data-card="title"]` marks the column that is the title of a card (default: the row headers,
 * `th` in the body), `th[data-card="hidden"]` leaves a column out. `th[data-card="meta"]` shows a short value (a
 * position, a change, the disclosure button of an expandable row) in the head of the card, next to the title, without
 * its label. A meta value that does not fit next to the title moves under it. A text value is at the end beside its label while it fits. A longer text wraps under its label, starts at
 * the start edge and uses the full width of the card. An empty cell (`<td></td>`) does not show. A
 * number (`data-type="number"` on the header cell or the cell) and a yes/no mark always stay at the end beside their label.
 * `th[data-card="block"]` puts the value of a column under its label in every card. A cell in a card is one flex row:
 * the label is at the start, and the children of the cell spread over the row with space between them. Put several elements of a cell (a chip
 * and a text, two lines) into one element, for example a `bk-cluster` or a `bk-lines`. The header row stays as a row of its
 * controls (select-all, filters). In a `sortable` table, one select ("Sort by") above the table sorts the cards, and a
 * button next to it changes the direction. The select contains every sortable column, also a hidden one. The sort
 * buttons of the header cells do not show. The table keeps its roles (set explicitly while it shows cards).
 * The element has the custom state `cards` while it shows cards (`bk-table:state(cards)`). It sets the labels, the
 * marks and the roles on the cells only while it shows cards, so a wide table keeps the markup of the server.
 *
 * **Virtual rows.** For long lists, `virtual` with the properties `rows` (the data) and `renderRow` (a function
 * that returns the `<tr>` template of one item) renders only the rows in view into the first `<tbody>` (leave it
 * empty). All rows have one height, `--bk-table-row-height` (default --bk-control-lg); the cells do not wrap. The
 * table has `aria-rowcount`, the rows `aria-rowindex`. The keyboard can reach every row (cell navigation,
 * selection). Selection keys stay valid for rows out of the DOM (`rowKey` returns the keys of all
 * rows for select-all). Near the end, the element fires `loadmore` (as `bk-listbox`). Set `busy` while the app fetches. Set a
 * height on the element. The search of the browser finds only the rows in the DOM. For detail rows, mark the rows with
 * `data-expandable` in `renderRow`, and set `rowKey` and `renderDetail` (a function that returns the content of the
 * detail cell of an item). The element renders the detail row below each open row. A detail row has the height of its
 * content: the element measures it and keeps the space of the rows correct.
 *
 * **Announcements.** After a sort, a selection change, a filter, a column change or a move the user chose, a polite
 * live region announces the new state ("Sorted by Name, ascending", "3 selected").
 *
 * i18n keys: `tableSortedAscending`, `tableSortedDescending`, `tableSelectRow`, `tableSelectAll`, `tableSelection`,
 * `tableExpandRow`, `tableCollapseRow`, `tableExpandGroup`, `tableCollapseGroup`, `tableResizeColumn`, `tableColumnWidth`, `tableColumnWider`,
 * `tableColumnNarrower`, `tableColumnReset`, `selectedCount`, `tableFilterColumn`, `tableFilterColumnActive`,
 * `tableFilterApply`, `tableFilterClear`, `filtersActive`, `tableColumnMenu`, `tableSortAscending`,
 * `tableSortDescending`, `tablePinStart`, `tablePinEnd`, `tableUnpin`, `tableMoveLeft`, `tableMoveRight`,
 * `tableHideColumn`, `tableColumns`, `tableResetColumns`, `tableColumnHidden`, `tableColumnShown`,
 * `tableColumnPinned`, `tableColumnUnpinned`, `tableColumnsReset`, `tableOrder`, `tableCopiedRows`, `copied`,
 * `tableCellChanged`, `loading`, the `sortable*` keys (moving rows).
 *
 * By default it is content without a surface. In a card, panel, surface or dialog, its outer cell text
 * lines up with the container content without `flush`, also through layout wrappers. A table with `surface`
 * keeps its own cell inset. For a standalone frame, use `surface`.
 *
 * @slot - The native `<table>`.
 * @slot empty - Shown under the header when the body has no rows, for example a `bk-empty-state`.
 * @slot error - Shown in place of the rows while it has content (`role="alert"`), for example a `bk-alert` with a retry button.
 * @slot filter-{key} - The field of the filter of the column with `data-filter="{key}"`, shown in its popover.
 * @csspart scroller - The scroll container around the table.
 * @csspart state - The box of the empty and the error slot.
 * @csspart filter-bar - The `bk-filter-bar` with the active filters.
 * @csspart card-sort - In card mode: the box of the "Sort by" select and the direction button above the table.
 * @csspart filter-popover - The `bk-popover` of a filter.
 * @csspart column-menu - The menu of a column (column menu button, or a click on a resize handle).
 * @csspart busy - The veil over the rows while `busy` reloads them.
 * @cssprop --bk-table-font-size - Font size (default --bk-type-small).
 * @cssprop --bk-table-fg - Text colour (default --bk-text).
 * @cssprop --bk-table-cell-pad-block - Block padding of the cells (default --bk-row-pad).
 * @cssprop --bk-table-cell-pad-inline - Inline padding of the cells (default --bk-space-3).
 * @cssprop --bk-table-edge - Inline padding at the start of the first cell and at the end of the last cell (default: the container inset, else --bk-table-cell-pad-inline; 0 with `flush`).
 * @cssprop --bk-table-border - Row (and in `grid` column) hairlines (default --bk-line).
 * @cssprop --bk-table-border-strong - Line above the footer (default --bk-line-strong).
 * @cssprop --bk-table-head-fg - Header text colour (default --bk-text-muted).
 * @cssprop --bk-table-head-weight - Header font weight (default --bk-weight-medium).
 * @cssprop --bk-table-head-size - Header font size (default: --bk-group-label-size, else the table size).
 * @cssprop --bk-table-head-transform - Header text transform (default --bk-group-label-transform, else --bk-label-transform, else none).
 * @cssprop --bk-table-head-tracking - Header letter spacing (default --bk-group-label-tracking, else --bk-label-tracking, else normal; for uppercase use --bk-tracking-label).
 * @cssprop --bk-table-head-leading - Header line height (default --bk-line-height-heading).
 * @cssprop --bk-table-head-bg - Header background (default transparent; --bk-layer-sticky-bg with `sticky-header`).
 * @cssprop --bk-table-foot-bg - Footer background (default transparent; --bk-layer-sticky-bg with `sticky-footer`).
 * @cssprop --bk-table-ellipsis-width - Maximum width of a cell with `data-overflow="ellipsis"` (default --bk-width-lg).
 * @cssprop --bk-table-row-head-weight - Weight of `<th>` in body rows (default --bk-weight-medium).
 * @cssprop --bk-table-caption-fg - Caption colour (default --bk-text-muted).
 * @cssprop --bk-table-caption-gap - Space under the caption (default --bk-space-2).
 * @cssprop --bk-table-caption-size - Caption font size (default --bk-type-small).
 * @cssprop --bk-table-foot-weight - Font weight of the footer cells (default --bk-weight-medium).
 * @cssprop --bk-table-stripe - Background of every other row in `striped` (default --bk-hover).
 * @cssprop --bk-table-selected - Background of selected rows (default --bk-selected).
 * @cssprop --bk-table-row-hover - Overlay of the row under the pointer with `hover-rows` (default --bk-hover).
 * @cssprop --bk-table-row-link-fg - Colour of a row link, `a[data-row-link]` (default: the colour of the cell).
 * @cssprop --bk-table-row-link-weight - Weight of a row link (default: the weight of the cell).
 * @cssprop --bk-table-sort-gap - Space between a sort label and its icon (default --bk-space-1).
 * @cssprop --bk-table-sort-pad - Inline padding of a sort button, offset by a negative margin (default --bk-space-1).
 * @cssprop --bk-table-sort-radius - Corner radius of a sort button (default --bk-radius-xs).
 * @cssprop --bk-table-sort-hover - Sort button background on hover (default --bk-hover).
 * @cssprop --bk-table-sort-active-fg - Text colour of the sorted column and of a hovered sort button (default --bk-text).
 * @cssprop --bk-table-sort-icon-fg - Icon colour of unsorted columns (default --bk-text-faint; the sorted column: its text colour).
 * @cssprop --bk-table-sort-icon-size - Size of the sort icon (default --bk-icon-sm).
 * @cssprop --bk-table-tool-size - Size of the filter, column menu and row handle buttons (default --bk-space-6; the target is at least --bk-target-min).
 * @cssprop --bk-table-tool-gap - Space before a header button (default --bk-space-1).
 * @cssprop --bk-table-tool-radius - Corner radius of the header and handle buttons (default --bk-radius-xs).
 * @cssprop --bk-table-tool-fg - Icon colour of the header and handle buttons (default --bk-text-muted).
 * @cssprop --bk-table-tool-hover - Background of a header or handle button on hover (default --bk-hover).
 * @cssprop --bk-table-tool-icon-size - Icon size of the header and handle buttons (default --bk-icon-sm).
 * @cssprop --bk-table-filter-active-fg - Icon colour of the filter button of an active filter (default --bk-accent-text).
 * @cssprop --bk-table-filter-bar-gap - Space between the filter bar and the table (default --bk-space-2).
 * @cssprop --bk-table-filter-gap - Space between the field and the buttons in a filter popover (default --bk-space-3).
 * @cssprop --bk-table-disclosure-fg - Colour of the disclosure button of expandable rows (default --bk-text-muted).
 * @cssprop --bk-table-disclosure-radius - Corner radius of the disclosure button (default --bk-radius-xs).
 * @cssprop --bk-table-disclosure-hover - Disclosure button background on hover (default --bk-hover).
 * @cssprop --bk-table-disclosure-icon-size - Size of the disclosure icon (default --bk-icon-sm).
 * @cssprop --bk-table-detail-bg - Background of a detail row (default transparent).
 * @cssprop --bk-table-indent - Indent of the first cell for each level of a tree row (default --bk-space-4).
 * @cssprop --bk-table-group-bg - Background of a group row, `tr[data-group]`, and of the head row of a row group (default --bk-layer-sunken-bg).
 * @cssprop --bk-table-group-weight - Font weight of a group row and of the head row of a row group (default --bk-weight-medium).
 * @cssprop --bk-table-subtotal-weight - Font weight of a subtotal row, `tr[data-subtotal]` (default --bk-table-foot-weight).
 * @cssprop --bk-table-subtotal-bg - Background of a subtotal row (default transparent).
 * @cssprop --bk-table-card-group-gap - In card mode: the space above the heading of a row group after the cards of the group before it (default --bk-space-4).
 * @cssprop --bk-table-resize-fg - Colour of the resize handle line (default --bk-line-strong).
 * @cssprop --bk-table-resize-active-fg - Colour of the resize handle on hover, focus and drag (default --bk-accent-solid).
 * @cssprop --bk-table-resize-active-size - Width of the handle line on hover (default twice --bk-border-width).
 * @cssprop --bk-table-check-yes-fg - Colour of the check mark of a yes cell (default --bk-success-text; `var(--bk-accent-text)` for the accent tone).
 * @cssprop --bk-table-check-no-fg - Colour of the dash of a no cell (default --bk-text-faint).
 * @cssprop --bk-table-check-size - Size of the mark of a yes/no cell (default --bk-icon-sm).
 * @cssprop --bk-table-highlight-bg - Background of the highlighted column, `th[data-highlight]` (default --bk-accent-soft).
 * @cssprop --bk-table-highlight-border - Colour of the frame of the highlighted column (default --bk-accent-solid).
 * @cssprop --bk-table-highlight-border-width - Width of the frame of the highlighted column (default --bk-border-width).
 * @cssprop --bk-table-highlight-head-fg - Text colour of the header cell of the highlighted column (default --bk-accent-text).
 * @cssprop --bk-table-pin-bg - Background of pinned columns while the table scrolls sideways (default --bk-ground, the colour below the table, for example the card; a sticky header or footer --bk-layer-sticky-bg). A table that fits its width shows the background of the row.
 * @cssprop --bk-table-pin-border - Line at the inner edge of the pinned columns while the table scrolls sideways (default --bk-line-strong). A table that fits its width shows no line.
 * @cssprop --bk-table-lifted-bg - Background of a row that the user moves (default --bk-layer-raised-bg).
 * @cssprop --bk-table-drop-line - Colour of the line where a moved row is dropped (default --bk-accent-solid).
 * @cssprop --bk-table-edit-bg - Background of the field of a cell in edit mode (default --bk-layer-base-bg).
 * @cssprop --bk-table-edit-pad - Inline padding around the field of a cell in edit mode (default --bk-space-1).
 * @cssprop --bk-table-state-padding - Padding of the empty and the error slot (default --bk-space-4).
 * @cssprop --bk-table-busy-opacity - Opacity of the old rows under the veil of `busy` (default 1).
 * @cssprop --bk-table-skeleton-width - Width of a skeleton line in a cell (default 70%).
 * @cssprop --bk-table-row-height - Height of every row with `virtual` (default --bk-control-lg).
 * @cssprop --bk-table-cards-below - With `responsive="cards"`: the width below which the rows are cards (default 1.5 × --bk-width-panel).
 * @cssprop --bk-table-card-bg - Background of a card (default --bk-layer-raised-bg).
 * @cssprop --bk-table-surface-bg - With `surface`: background (default --bk-layer-raised-bg).
 * @cssprop --bk-table-surface-border - With `surface`: border colour (default --bk-layer-raised-border).
 * @cssprop --bk-table-surface-radius - With `surface`: corner radius (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-table-scroll-fade-size - Width of the fade on a side that hides columns (default --bk-space-8).
 * @cssprop --bk-table-surface-shadow - With `surface`: shadow (default --bk-layer-raised-shadow).
 * @cssprop --bk-table-card-border - Border of a card (default --bk-layer-raised-border).
 * @cssprop --bk-table-card-radius - Corner radius of a card (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-table-card-padding - Padding of a card (default --bk-space-3).
 * @cssprop --bk-table-card-gap - Space between the cards (default --bk-space-2).
 * @cssprop --bk-table-card-row-pad - Block padding of a label and value pair (default --bk-space-1).
 * @cssprop --bk-table-card-label-gap - Space between a label and its value (default --bk-space-3).
 * @cssprop --bk-table-card-block-gap - Space between a label and a value under it (default --bk-space-1).
 * @cssprop --bk-table-card-title-size - Font size of the title of a card (default --bk-type-body).
 * @cssprop --bk-table-card-title-weight - Font weight of the title of a card (default --bk-weight-semibold).
 * @cssprop --bk-table-card-meta-gap - Gap between the parts of the head of a card with `th[data-card="meta"]` (default --bk-space-2).
 * @cssprop --bk-table-card-meta-fg - Colour of a `th[data-card="meta"]` value in a card (default --bk-text-muted).
 * @cssprop --bk-busy-bg - Veil of a `busy` table (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-busy-fg - Spinner colour of the veil (default --bk-text-muted).
 * @fires navigate - Fires on a plain click on a row link (`detail.href`). Bubbles, composed, cancelable. `preventDefault()` stops the browser.
 * @fires {CustomEvent<TableSelectDetail>} select - Fires when the user changes the selection. `detail` is `{ keys }`. Bubbles, composed, cancelable. `preventDefault()` leaves `selectedKeys` unchanged.
 * @fires {CustomEvent<TableSortDetail>} sort - Fires when the user activates a sortable header. `detail` is `{ key, dir }`. Bubbles, composed, cancelable. `preventDefault()` leaves `sort-key` and `sort-dir` unchanged.
 * @fires {CustomEvent<TableFilterDetail>} filter - Fires when the user applies or removes a filter. `detail` is `{ filters }`. Bubbles, composed, cancelable. `preventDefault()` leaves `filters` unchanged.
 * @fires {CustomEvent<TableColumnsDetail>} columns - Fires when the user hides, shows, pins or unpins a column, or resizes one (a resize is final, so not cancelable). `detail` is `{ hidden, pinned, widths }`, `widths` in px by column key. Bubbles, composed.
 * @fires {CustomEvent<TableReorderDetail>} reorder - Fires when the user moves a row or a column. `detail` is `{ type, key, from, to, order }`. Bubbles, composed, cancelable.
 * @fires {CustomEvent<TableEditDetail>} edit - Fires when the user saves a cell. `detail` is `{ key, column, value, oldValue }`. Bubbles, composed, cancelable.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - With `virtual`: fires when the end of the rows comes into view. `detail` is `{ count }`. Bubbles, composed, cancelable.
 *
 * @tag bk-table
 * @keyboard Space - On a row checkbox: select the row (with Shift: a range from the last choice).
 * @keyboard Ctrl + C - Copy the selected rows (⌘ + C on a Mac).
 * @keyboard ←, → - On a column divider: change the width (with Shift: larger steps); the arrows follow the writing direction.
 * @keyboard Home - On a column divider: reset the width.
 * @keyboard Space, Enter - On a row handle: lift the row, then drop it. ↑, ↓, Home and End move a lifted row, Escape cancels.
 * @keyboard ↓, ↑, Home, End - On a tree row: move between the visible rows.
 * @keyboard →, ← - On a tree row: expand or collapse it; ← on a collapsed row goes to the parent. The arrows follow the writing direction.
 * @keyboard ←, →, ↑, ↓ - With `navigation="cell"`: move between the cells.
 * @keyboard Home, End - With `navigation="cell"`: the first or last cell of the row (with Ctrl: of the table).
 * @keyboard PageUp, PageDown - With `navigation="cell"`: move by the rows in view.
 * @keyboard Enter, F2 - With `navigation="cell"`: edit the cell, or move into its controls. Enter saves, Escape cancels.
 * @keyboard Enter, Shift + Enter - With `navigation="field"`: from a field to the field of the same column in the next or the previous row.
 * @a11y A native `<table>`: the element adds behaviour and keeps the roles of the table. A sortable header contains a native button and the sorted column has `aria-sort`. A table that scrolls is a focusable `region` with a name. `navigation="cell"` makes it a `grid` with one stop in the tab order.
 */
export class BkTable extends LitElement {
  static properties = {
    variant: { reflect: true, useDefault: true },
    stickyHeader: { type: Boolean, reflect: true, useDefault: true, attribute: "sticky-header" },
    stickyFooter: { type: Boolean, reflect: true, useDefault: true, attribute: "sticky-footer" },
    hoverRows: { type: Boolean, reflect: true, useDefault: true, attribute: "hover-rows" },
    surface: { type: Boolean, reflect: true, useDefault: true },
    flush: { type: Boolean, reflect: true, useDefault: true },
    sortable: { type: Boolean, reflect: true, useDefault: true },
    sortKey: { reflect: true, attribute: "sort-key" },
    sortDir: { reflect: true, useDefault: true, attribute: "sort-dir" },
    selection: { reflect: true },
    navigation: { reflect: true },
    columnMenu: { type: Boolean, reflect: true, useDefault: true, attribute: "column-menu" },
    reorderable: { type: Boolean, reflect: true, useDefault: true },
    responsive: { reflect: true },
    busy: { type: Boolean, reflect: true, useDefault: true },
    busyLabel: { attribute: "busy-label" },
    skeletonRows: { type: Number, attribute: "skeleton-rows" },
    virtual: { type: Boolean, reflect: true, useDefault: true },
    rows: { attribute: false },
    renderRow: { attribute: false },
    rowKey: { attribute: false },
    renderDetail: { attribute: false },
    filters: { attribute: false },
    hiddenColumns: { attribute: false },
    persistKey: { attribute: "persist-key" },
    label: {},
    scrolling: { state: true },
    resizable: { state: true },
    empty: { state: true },
    filterKey: { state: true },
  };

  /** `line` (default), `striped` or `grid`. */
  declare variant: "line" | "striped" | "grid";
  /** Keeps the header row in view while the table scrolls vertically (needs a height on the element). */
  declare stickyHeader: boolean;
  /** Keeps the footer row (a total) in view while the table scrolls vertically (needs a height on the element). */
  declare stickyFooter: boolean;
  /** Shows a hover background on body rows. */
  declare hoverRows: boolean;
  /** The table has a surface: background, border, radius and clipping. In card mode the surface falls away. */
  declare surface: boolean;
  /** Removes the edge padding of the first and last cell: their text lines up with the content edge of the container. Row tints still span the full row. */
  declare flush: boolean;
  /** Turns header cells with `data-sort` into sort buttons. */
  declare sortable: boolean;
  /** The `data-sort` key of the sorted column (none: unsorted). */
  declare sortKey: string | undefined;
  /** Direction of the sorted column: `asc` (default) or `desc`. */
  declare sortDir: TableSortDir;
  /** `single` or `multiple`: adds a checkbox column for the rows with `data-key`. Unset: no selection. */
  declare selection: "single" | "multiple" | undefined;
  /** `cell`: the arrow keys move between the cells (a WAI-ARIA grid) and `td[data-editable]` cells can be edited. `field`: Enter and Shift+Enter move between the fields of a column. Unset: a native table. */
  declare navigation: "cell" | "field" | undefined;
  /** Gives every header cell a menu button: sort, pin, move, hide and show columns. */
  declare columnMenu: boolean;
  /** Adds a handle to every body row to move it (keyboard, pointer, or the menu of the handle). */
  declare reorderable: boolean;
  /** `cards`: below `--bk-table-cards-below` every row shows as a card of label and value pairs. */
  declare responsive: "cards" | undefined;
  /** The table loads: `aria-busy`, skeleton rows on the first load, a veil over the old rows on a reload. */
  declare busy: boolean;
  /** Text announced while `busy` (default: i18n `loading`). */
  declare busyLabel: string | undefined;
  /** Number of skeleton rows while `busy` and the body has no rows (default 5). */
  declare skeletonRows: number;
  /** Renders only the rows in view from `rows` and `renderRow` (all rows have the height `--bk-table-row-height`). */
  declare virtual: boolean;
  /** With `virtual`: the data of all rows. */
  declare rows: unknown[] | undefined;
  /** With `virtual`: returns the `<tr>` template of one item. */
  declare renderRow: ((row: any, index: number) => TemplateResult) | undefined;
  /** With `virtual`: returns the key (`data-key`) of one item, so select-all and ranges work for rows out of the DOM. */
  declare rowKey: ((row: any, index: number) => string) | undefined;
  /** With `virtual` and `rowKey`: returns the content of the detail row of an open item (`nothing`: the item has no detail row). */
  declare renderDetail: ((row: any, index: number) => unknown) | undefined;
  /** The active filters by column key (`data-filter`). Set it from the app; the user changes it through the `filter` event. */
  declare filters: TableFilters;
  /** The keys of the hidden columns. Set it from the app; the user changes it through the column menu (`columns` event). */
  declare hiddenColumns: string[];
  /** Stores the column widths (`table:<persist-key>:widths`), the hidden and pinned columns and the column order (`table:<persist-key>:columns`), and the open rows and groups (`table:<persist-key>:expanded`) in the app state. */
  declare persistKey: string | undefined;
  /** Name of the scroll region while the table overflows (default: the caption, else i18n `table`). */
  declare label: string | undefined;
  private declare scrolling: boolean;
  /** A header cell has `data-resizable` or `column-menu` is on: the table renders the column menu. */
  private declare resizable: boolean;
  /** The body has no rows. */
  private declare empty: boolean;
  /** The key of the filter whose popover is open (or opens). */
  private declare filterKey: string | undefined;
  /** The header cell the column menu is open for, and what it shows. */
  private menuColumn: HTMLTableCellElement | null = null;
  private menuKind: "resize" | "column" = "resize";

  private i18n = new LocalizeController(this);
  /** Custom states (cards). */
  private internals = this.attachInternals();
  private busyState = new BusyController(this, this.i18n, this.internals);
  private slots = new SlotController(this);
  private keys = new Set<string>();
  private anchor: string | undefined;
  private shift = false;
  private shiftDown = false;
  private widths = new StateController<Record<string, number>>(this, () => this.persistKey && `table:${this.persistKey}:widths`);
  private columnState = new StateController<ColumnsState>(this, () => this.persistKey && `table:${this.persistKey}:columns`);
  private openRows = new StateController<string[]>(this, () => this.persistKey && `table:${this.persistKey}:expanded`);
  private sizes = resizeObserver(() => this.measure()());
  private layout = new LayoutController(this, () => this.measure());
  private pins = new LayoutController(this, () => this.readPins());
  private observedTable: Element | null = null;
  /** Re-applies the sort buttons, checkboxes and handles when the app renders the rows again. */
  private heads = mutationObserver(() => this.syncAll());
  /** Resolves the `href` of the row links when rows come or the app writes a new `href`. */
  private rowLinks = mutationObserver(() => this.resolveRowLinks());
  private vc = new VirtualController(this, {
    scroller: () => this.scroller,
    track: () => (this.virtual ? this.body : null),
    rowHeight: "var(--bk-table-row-height, var(--bk-control-lg))",
  });
  // Fires `loadmore` near the end of the rows (only with `virtual`: it watches the sentinel after the table).
  protected readonly loadMore = new LoadMoreController(this, {
    sentinel: () => (this.virtual ? this.renderRoot.querySelector(".sentinel") : null),
    root: () => this.scroller,
    loading: () => this.busy,
    count: () => this.rows?.length ?? 0,
  });
  /** The table is a treegrid: a body row has `data-level` or `data-group`. */
  private tree = false;
  /** The element with the Tab stop in cell navigation or in a treegrid. */
  private stop: HTMLElement | null = null;
  private lift: Lift | null = null;
  /** The row whose handle menu is open. */
  private handleRow: HTMLTableRowElement | null = null;
  private editing: { cell: HTMLTableCellElement; field: FieldLike; old: string } | null = null;
  private filterButton: HTMLButtonElement | null = null;
  /** A header cell has `data-filter`: the table renders the filter popover. */
  private filterable = false;
  private syncing = false;
  /** The open keys that the app set (`expandedKeys`), and the open rows of `virtual` with `renderDetail`. */
  private openKeys = new Set<string>();
  /** The app set `expandedKeys`: the next sync applies it to the rows and groups. */
  private openPending = false;
  /** With `virtual` and `renderDetail`: the measured height of each open detail row (px, by key). */
  private detailHeights = new Map<string, number>();
  private extrasDirty = false;
  /** Measures the detail rows of `virtual`: the window leaves space for them. */
  private detailSizes = resizeObserver((entries) => {
    let changed = false;
    for (const entry of entries) {
      const row = (entry.target as Element).parentElement;
      const key = row?.getAttribute("data-bk-detail");
      if (!row?.isConnected || key === null || key === undefined) continue;
      const px = Math.round(entry.borderBoxSize[0]?.blockSize ?? 0);
      if (this.detailHeights.get(key) !== px) { this.detailHeights.set(key, px); changed = true; }
    }
    if (changed) { this.extrasDirty = true; this.requestUpdate(); }
  });

  constructor() {
    super();
    // Connects the element to the resolver: it updates again when the resolver changes.
    new LinkController(this);
    this.variant = "line";
    this.stickyHeader = false;
    this.stickyFooter = false;
    this.hoverRows = false;
    this.surface = false;
    this.flush = false;
    this.sortable = false;
    this.sortDir = "asc";
    this.columnMenu = false;
    this.reorderable = false;
    this.busy = false;
    this.skeletonRows = 5;
    this.virtual = false;
    this.filters = {};
    this.hiddenColumns = [];
    this.scrolling = false;
    this.resizable = false;
    this.empty = false;
    this.addEventListener("click", this.onClick);
    this.addEventListener("click", this.onRowLink);
    this.addEventListener("auxclick", this.onRowLink);
    this.addEventListener("click", this.onRowLinkNavigate);
    this.addEventListener("click", this.onRowToggle);
    this.addEventListener("dblclick", this.onDoubleClick);
    // Shift+click, and Shift+Space on a checkbox (a key press gives its click no shiftKey), choose a range.
    this.addEventListener("click", (e) => { this.shift = e.shiftKey || this.shiftDown; setTimeout(() => (this.shift = false)); }, true);
    this.addEventListener("keydown", (e) => (this.shiftDown = e.shiftKey), true);
    this.addEventListener("keyup", (e) => (this.shiftDown = e.shiftKey), true);
    this.addEventListener("focusout", this.onFocusOut);
    this.addEventListener("focusin", this.onFocusIn);
    this.addEventListener("change", this.onChange);
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("pointerdown", this.onPointerDown);
  }

  /** The `data-key`s of the selected rows. Set it from the app; the user changes it through the `select` event. */
  get selectedKeys(): string[] {
    return [...this.keys];
  }
  set selectedKeys(value: string[] | undefined) {
    this.keys = new Set(value ?? []);
    this.requestUpdate("selectedKeys");
  }

  /**
   * The `data-key`s of the open rows and groups: expandable rows, parent rows of a tree and `tbody[data-expandable]` groups.
   * Set it from the app; the user changes it with the disclosure buttons (`toggle` event). A set fires no `toggle`.
   */
  get expandedKeys(): string[] {
    if (this.virtualDetails || this.openPending || !this.table) return [...this.openSet];
    return this.expandables.filter((el) => el.hasAttribute("data-expanded") && el.dataset.key !== undefined).map((el) => el.dataset.key!);
  }
  set expandedKeys(value: string[] | undefined) {
    this.setOpenKeys(new Set(value ?? []));
    this.openPending = true;
    this.requestUpdate("expandedKeys");
  }

  /** Opens every expandable row, every parent row of a tree and every expandable group. Fires `toggle` on each of them in the DOM that opens. */
  expandAll() {
    this.setAllOpen(true);
  }

  /** Closes every expandable row, every parent row of a tree and every expandable group. Fires `toggle` on each of them in the DOM that closes. */
  collapseAll() {
    this.setAllOpen(false);
  }

  /** The column keys in the order the user chose (`reorder`), else in the order of the header. Stored with `persist-key`. */
  get columnOrder(): string[] {
    const head = this.headRow;
    const now = head ? this.appCells(head).map((c) => this.columnKey(c)) : [];
    const stored = this.columnState.value?.order;
    return stored?.length ? [...stored, ...now.filter((k) => !stored.includes(k))] : now;
  }

  static styles = [base, busyStyles, handleMenuStyles, scrollEdgeStyles, css`
    :host {
      display: block; min-inline-size: 0;
      --_bk-table-pad: var(--bk-table-cell-pad-block, var(--bk-row-pad));
      --_bk-scroll-edges-size: var(--bk-table-scroll-fade-size, var(--bk-space-8));
    }
    /* A table with its own frame starts a new inset context. Layout wrappers otherwise pass the container's inset. */
    :host([surface]) { --_bk-table-container-edge: initial; }
    .frame { position: relative; max-block-size: inherit; block-size: inherit; display: flex; flex-direction: column; }
    :host([surface]:not(:state(cards))) .frame {
      background: var(--bk-table-surface-bg, var(--bk-layer-raised-bg));
      --bk-ground: var(--bk-table-surface-bg, var(--bk-layer-raised-bg));
      border: var(--bk-border-width) solid var(--bk-table-surface-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-table-surface-radius, var(--bk-radius-container, var(--bk-radius-md)));
      box-shadow: var(--bk-table-surface-shadow, var(--bk-layer-raised-shadow));
      overflow: hidden;
    }
    .scroller { overflow: auto; flex: 1 1 auto; min-block-size: 0; max-block-size: inherit; overscroll-behavior-inline: contain; }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .filter-bar { margin-block-end: var(--bk-table-filter-bar-gap, var(--bk-space-2)); }
    /* Card mode: the sort of the cards is one select and a button for the direction, above the table. */
    .card-sort { display: flex; align-items: end; gap: var(--bk-table-card-gap, var(--bk-space-2)); margin-block-end: var(--bk-table-card-gap, var(--bk-space-2)); }
    .card-sort bk-select { flex: 1 1 auto; min-inline-size: 0; --bk-field-label-width: max-content; }
    /* Until the select loads, its options do not show as text. The direction button keeps the height of the row. */
    .card-sort bk-select:not(:defined) > * { display: none; }
    .state { padding: var(--bk-table-state-padding, var(--bk-space-4)); }
    .sentinel { block-size: var(--bk-border-width); }
    .probe { position: absolute; visibility: hidden; pointer-events: none; inline-size: 0; block-size: 0; margin-inline-start: var(--bk-table-cards-below, calc(var(--bk-width-panel) * 1.5)); }
    .filter-anchor { position: absolute; left: 0; top: 0; inline-size: 0; block-size: 0; }
    .filter-anchor > bk-popover { position: absolute; left: 0; top: 0; }
    .filter-body { display: flex; flex-direction: column; gap: var(--bk-table-filter-gap, var(--bk-space-3)); }
    .filter-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--bk-space-cluster); }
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
    this.rowLinks.disconnect();
    this.detailSizes.disconnect();
    this.observedTable = null;
  }

  /**
   * The update waits for the elements of the features in use: the selection, the filters and the column menu
   * render with defined elements, and `updateComplete` includes their load. Skeletons and the editors of a cell
   * do not hold the update: the busy state starts at once, and an edit waits for its field itself.
   */
  protected scheduleUpdate(): void | Promise<unknown> {
    const wait = this.lateParts();
    return wait ? wait.then(() => super.scheduleUpdate()) : super.scheduleUpdate();
  }

  /** `updateComplete` includes the load of the select of the card sort while a sortable table shows cards. */
  protected async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    if (this.cards && this.sortable) await cardSortParts.start();
    return result;
  }

  private lateParts() {
    if (this.busy) void skeletonParts.start();
    if (this.navigation === "cell") void editParts.start();
    const head = filterParts.loaded && menuParts.loaded ? null : this.headRow;
    const filters = this.filterable || Object.keys(this.filters ?? {}).length > 0 || !!head?.querySelector(":scope > [data-filter]");
    const menu = this.columnMenu || this.resizable || this.reorderable || !!head?.querySelector(":scope > [data-resizable]");
    return lateLoads(this.selection && selectParts.start(), filters && filterParts.start(), menu && menuParts.start());
  }

  /** The `error` slot has content. */
  private get hasError() {
    return this.slots.has("error");
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // A state, not :has() in the light DOM styles: with :has(), a small change in a row restyles all cells of the table.
    if (this.hasError) this.internals.states.add("error");
    else this.internals.states.delete("error");
    if (["rows", "rowKey", "renderDetail", "virtual", "expandedKeys", "persistKey"].some((k) => changed.has(k))) this.extrasDirty = true;
    if (this.extrasDirty) {
      this.extrasDirty = false;
      this.vc.setExtras(this.virtualDetails ? this.detailExtras() : new Map());
    }
    if (this.virtual && this.renderRow) this.vc.setCount(this.rows?.length ?? 0);
    else if (this.vc.count) this.vc.setCount(0);
    // The state that the light DOM gives, before the render (read only): a set in updated() schedules a second update.
    if (lightDom(this)) {
      this.empty = this.isEmpty;
      const head = this.headRow;
      this.resizable = this.columnMenu || (!!head && this.appCells(head).some((th) => th.hasAttribute("data-resizable")));
    }
  }

  /** The table has no data rows. */
  private get isEmpty() {
    return this.virtual && this.renderRow ? !(this.rows?.length) : this.dataRows.length === 0;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.virtual && this.renderRow) this.renderWindow();
    else if (changed.has("virtual") && changed.get("virtual")) this.clearWindow();
    const first = this.isConnected && !this.observedTable && this.observe();
    this.resolveRowLinks();
    const all = ["sortable", "sortKey", "sortDir", "selection", "selectedKeys", "expandedKeys", "persistKey", "navigation", "columnMenu", "reorderable",
      "responsive", "busy", "skeletonRows", "virtual", "rows", "renderRow", "renderDetail", "filters", "hiddenColumns"];
    if (first) { /* observe() did it */ }
    else if (changed.size === 1 && changed.has("selectedKeys")) this.showSelection();
    else if (all.some((k) => changed.has(k))) this.syncAll();
    // An entry that changed elsewhere re-renders without a property change.
    else {
      if (this.persistKey) this.syncColumns();
      // The hidden texts and the names of the controls in the cells follow the language (texts that load late too).
      if (this.table) { this.syncMarks(); this.syncSelection(); this.syncGroups(); this.syncExpand(); this.heads.takeRecords(); }
    }
    if (changed.has("stickyHeader") || changed.has("stickyFooter") || changed.has("responsive")) this.layout.request();
  }

  /** Sets the resolved `href` on the row links (`a[data-row-link]`). */
  private resolveRowLinks() {
    if (!this.table) return;
    const own = [...this.table.querySelectorAll<HTMLAnchorElement>("a[data-row-link]")].filter((a) => a.closest("bk-table") === this);
    resolveAnchors(own);
    this.rowLinks.takeRecords();
  }

  private observe() {
    const scroller = this.scroller;
    const table = this.table;
    if (!scroller || table === this.observedTable) return false;
    this.sizes.disconnect();
    this.heads.disconnect();
    this.rowLinks.disconnect();
    this.sizes.observe(scroller);
    if (table) {
      this.sizes.observe(table);
      this.heads.observe(table, { childList: true, subtree: true });
      this.rowLinks.observe(table, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
    }
    this.observedTable = table;
    this.syncAll();
    return true;
  }

  private syncAll() {
    if (this.syncing || !this.table) return;
    this.syncing = true;
    try {
      this.applyOpen();
      this.syncHandles();
      this.syncSelection();
      this.syncTree();
      this.syncGroups();
      this.syncExpand();
      this.syncSort();
      this.syncTools();
      this.syncColumns();
      this.syncDetailSpans();
      this.syncCards();
      this.syncMarks();
      this.syncRoles();
      this.syncFocus();
      this.syncState();
    } finally {
      this.syncing = false;
      // Our own writes are not changes of the app.
      this.heads.takeRecords();
    }
  }

  /* ---- Structure --------------------------------------------------------------------------- */

  private get scroller() {
    return this.renderRoot?.querySelector<HTMLElement>(".scroller") ?? null;
  }

  private get table() {
    return lightDom(this)?.querySelector<HTMLTableElement>(":scope > table") ?? null;
  }

  /** The body the app renders into (the first `<tbody>`, not the one the element adds). */
  private get body() {
    return lightDom(this)?.querySelector<HTMLTableSectionElement>(":scope > table > tbody:not([data-bk-state])") ?? null;
  }

  private get headRow() {
    return lightDom(this)?.querySelector<HTMLTableRowElement>(":scope > table > thead > tr") ?? null;
  }

  private get headRows() {
    return [...(lightDom(this)?.querySelectorAll<HTMLTableRowElement>(":scope > table > thead > tr") ?? [])];
  }

  private get footRows() {
    return [...(lightDom(this)?.querySelectorAll<HTMLTableRowElement>(":scope > table > tfoot > tr") ?? [])];
  }

  /** Body rows of the app (with detail rows, without the spacer rows of `virtual`). */
  private get bodyRows() {
    return [...this.querySelectorAll<HTMLTableRowElement>(":scope > table > tbody:not([data-bk-state]) > tr:not([data-bk-spacer])")];
  }

  /** Body rows with data (no detail rows). */
  private get dataRows() {
    return this.bodyRows.filter((r) => !r.hasAttribute("data-detail"));
  }

  /** Body rows with a key (only the own table). */
  private get keyedRows() {
    return this.dataRows.filter((r) => r.dataset.key !== undefined);
  }

  /** Header, body and footer rows that have one cell per column (no detail rows). */
  private get columnRows() {
    return [...(lightDom(this)?.querySelectorAll<HTMLTableRowElement>(OWN_ROWS) ?? [])].filter((r) => !r.hasAttribute("data-detail"));
  }

  /** The cells of the app in a row (not the checkbox and handle cells). */
  private appCells(row: HTMLTableRowElement) {
    return [...row.cells].filter((c) => !c.matches(GENERATED));
  }

  private get number() {
    return new Intl.NumberFormat(this.i18n.locale);
  }

  /** The visible text of a cell or a header, without the parts the element adds. */
  private text(cell: Element) {
    const check = cell.querySelector(":scope > .bk-table-check");
    if (check) return squash(check.textContent);
    const sort = cell.querySelector(":scope > .bk-table-sort");
    if (sort) return squash(sort.textContent);
    const note = cell.querySelector(":scope > [data-bk-note]")?.textContent ?? "";
    const all = cell.textContent ?? "";
    return squash(note && all.endsWith(note) ? all.slice(0, -note.length) : all);
  }

  /**
   * The value of a cell to edit, copy and export: `data-value`, else the raw value of an element that formats it (the text
   * of `bk-time` and `bk-number` is in their shadow root), else the text.
   */
  private cellValue(cell: HTMLTableCellElement) {
    if (cell.dataset.value !== undefined) return cell.dataset.value;
    const text = this.text(cell);
    const formatted = cell.querySelector<HTMLElement & { datetime?: Date | string | number; value?: number }>(FORMATTED);
    // Other text in the cell ("Updated …"): the cell is a text, not one value.
    if (!formatted || text !== squash(formatted.textContent)) return text;
    const raw = formatted.datetime ?? formatted.value ?? formatted.getAttribute("datetime") ?? formatted.getAttribute("value");
    return raw instanceof Date ? toDate(raw)?.toISOString() ?? text : String(raw ?? "") || text;
  }

  /** The name of a row for its controls: the text of the row header, else of the first cell with text, else the key. */
  private rowName(row: HTMLTableRowElement) {
    const cells = this.appCells(row).filter((c) => c.textContent?.trim());
    const cell = cells.find((c) => c.matches('th[scope="row"]')) ?? cells[0];
    return cell ? this.text(cell) : row.dataset.key ?? "";
  }

  private columnKey(th: HTMLTableCellElement) {
    return th.dataset.key ?? th.dataset.sort ?? th.dataset.filter ?? String(this.appCells(th.parentElement as HTMLTableRowElement).indexOf(th));
  }

  /** The header cell above a cell. */
  private headOf(cell: HTMLTableCellElement) {
    return this.headRow?.cells[cell.cellIndex] ?? null;
  }

  /** Adds (once) the cell that the element controls at the start of a row: the handle first, then the checkbox. */
  private leadCell(row: HTMLTableRowElement, kind: "select" | "handle", tag: "th" | "td") {
    let cell = row.querySelector<HTMLTableCellElement>(`:scope > [data-bk-${kind}]`);
    if (cell) return cell;
    cell = document.createElement(tag);
    cell.setAttribute(`data-bk-${kind}`, "");
    if (tag === "th" && row.parentElement?.localName === "thead") cell.setAttribute("scope", "col");
    const handle = kind === "select" ? row.querySelector(":scope > [data-bk-handle]") : null;
    if (handle) handle.after(cell);
    else row.prepend(cell);
    return cell;
  }

  /** A hidden text that names an empty header cell. */
  private srText(cell: HTMLElement, text: string) {
    let sr = cell.querySelector(":scope > .bk-table-sr");
    if (!sr) {
      sr = document.createElement("span");
      sr.className = "bk-table-sr";
      cell.append(sr);
    }
    if (sr.textContent !== text) sr.textContent = text;
    return sr as HTMLElement;
  }

  /* ---- Sorting ------------------------------------------------------------------------------ */

  /** Header cells that sort (only in the own table's head, never in a nested table). */
  private get sortHeaders() {
    return [...(lightDom(this)?.querySelectorAll<HTMLTableCellElement>(":scope > table > thead > tr > th[data-sort]") ?? [])];
  }

  /** Puts a sort button with its icon into each sortable header cell and sets `aria-sort` (light DOM: after updates only). */
  private syncSort() {
    for (const th of this.sortHeaders) {
      let button = th.querySelector<HTMLButtonElement>(":scope > button:not(.bk-table-tool)");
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
        button.append(...[...th.childNodes].filter((n) => !(n instanceof Element && n.matches(".bk-table-tool, .bk-table-resize, .bk-table-sr"))));
        th.prepend(button);
      }
      button.classList.add("bk-table-sort");
      let icon = button.querySelector(":scope > .bk-table-sort-icon");
      if (!icon) {
        icon = document.createElement("bk-icon");
        icon.className = "bk-table-sort-icon";
        button.append(icon);
      }
      // Card mode: the select above the table sorts; the button keeps the name of the column but leaves the tab order.
      if (this.cards) { if (button.getAttribute("tabindex") !== "-1") button.setAttribute("tabindex", "-1"); }
      else if (button.getAttribute("tabindex") === "-1") button.removeAttribute("tabindex");
      const sorted = th.dataset.sort === this.sortKey;
      const name = sorted ? (this.sortDir === "desc" ? "arrow-down" : "arrow-up") : "unfold-more";
      if (icon.getAttribute("name") !== name) icon.setAttribute("name", name);
      // Only the sorted column has aria-sort (APG). The element writes it only when the markup has another value.
      const sort = sorted ? (this.sortDir === "desc" ? "descending" : "ascending") : null;
      if (sort === null) th.removeAttribute("aria-sort");
      else if (th.getAttribute("aria-sort") !== sort) th.setAttribute("aria-sort", sort);
    }
  }

  /** Card mode: the select chose a column. The column sorts in its first direction. */
  private onCardSort = (e: Event) => {
    e.stopPropagation();
    const key = (e.target as HTMLElement & { value: string }).value;
    const th = this.headRow && this.appCells(this.headRow).find((c) => c.dataset.sort === key);
    if (th && key !== this.sortKey) this.requestSort(th);
  };

  /** Card mode: the button changes the direction of the sorted column. */
  private onCardSortDir = () => {
    const th = this.headRow && this.appCells(this.headRow).find((c) => c.dataset.sort === this.sortKey);
    if (th) this.requestSort(th, this.sortDir === "desc" ? "asc" : "desc");
  };

  /** Asks for a sort of the column of `th`: the given direction, else the next one. */
  private requestSort(th: HTMLTableCellElement, want?: TableSortDir) {
    const key = th.dataset.sort!;
    const dir: TableSortDir = want ?? (key === this.sortKey
      ? (this.sortDir === "desc" ? "asc" : "desc")
      : (th.dataset.sortDir === "desc" ? "desc" : "asc"));
    if (!emitDetail<TableSortDetail>(this, "sort", { key, dir }, true)) return;
    this.sortKey = key;
    this.sortDir = dir;
    announce(this.i18n.t(dir === "desc" ? "tableSortedDescending" : "tableSortedAscending", { column: this.text(th) || key }));
  }

  /**
   * A click in a row with a row link that misses the hit area of the link (a pinned cell paints over it): the element
   * passes the click to the link, with the same button and modifier keys. A click on a control of the row stays there.
   */
  private onRowLink = (e: MouseEvent) => {
    if (e.defaultPrevented || (e.type === "auxclick" && e.button !== 1)) return;
    const path = e.composedPath();
    const row = path.find((n): n is HTMLTableRowElement => n instanceof HTMLTableRowElement);
    if (!row || row.parentElement?.localName !== "tbody" || row.closest("bk-table") !== this) return;
    const link = row.querySelector<HTMLAnchorElement>("a[data-row-link][href]");
    if (!link || link.closest("tr") !== row) return;
    for (const n of path) {
      if (n === row) break;
      if (n === link || (n instanceof Element && n.matches(ROW_ACTIONS))) return;
    }
    if (getSelection()?.toString()) return;
    link.dispatchEvent(new MouseEvent(e.type, {
      bubbles: true, cancelable: true, composed: true, view: window, detail: e.detail, button: e.button, buttons: e.buttons,
      clientX: e.clientX, clientY: e.clientY, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey,
    }));
  };

  /** A plain click on a row link (direct, or passed to it by `onRowLink`) fires `navigate` on the link. */
  private onRowLinkNavigate = (e: MouseEvent) => {
    const a = anchorOf(e);
    if (a?.hasAttribute("data-row-link") && a.closest("bk-table") === this) navigateAnchor(a, e);
  };

  /**
   * A plain click on the free area of an expandable row opens or closes it, as its disclosure button does. Controls and
   * editable cells keep their own click. A row with a row link follows the link.
   */
  private onRowToggle = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const path = e.composedPath();
    const row = path.find((n): n is HTMLTableRowElement => n instanceof HTMLTableRowElement);
    if (!row?.matches("tr[data-expandable]:not([data-row-action])") || row.closest("table") !== this.table) return;
    if (!row.querySelector(":scope > * > .bk-table-disclosure") || row.querySelector(":scope > * a[data-row-link][href]")) return;
    for (const n of path) {
      if (n === row) break;
      if (n instanceof Element && (n.matches(ROW_ACTIONS) || n.matches("[data-editable], [data-bk-select], [data-bk-handle]"))) return;
    }
    if (getSelection()?.toString()) return;
    this.toggleOpen(row);
  };

  private onClick = (e: MouseEvent) => {
    const target = e.target as Element | null;
    if (!target?.closest) return;
    const own = (el: Element | null) => !!el && el.closest("bk-table") === this;
    const disclosure = target.closest(".bk-table-disclosure");
    if (disclosure && own(disclosure)) return this.onDisclosure(disclosure);
    const tool = target.closest<HTMLButtonElement>("button.bk-table-tool");
    if (tool && own(tool)) {
      const th = tool.parentElement as HTMLTableCellElement;
      if (tool.classList.contains("bk-table-filter")) this.openFilter(th, tool);
      else this.openColumnMenu(th, "column", tool);
      return;
    }
    if (!this.sortable) return;
    const button = target.closest("button.bk-table-sort");
    const th = button?.parentElement as HTMLTableCellElement | null | undefined;
    if (!th || !this.sortHeaders.includes(th)) return;
    this.requestSort(th);
  };

  /* ---- Selection ---------------------------------------------------------------------------- */

  private box(cell: HTMLElement) {
    let box = cell.querySelector<BoxLike>(":scope > bk-checkbox");
    if (!box) {
      box = document.createElement("bk-checkbox") as BoxLike;
      box.setAttribute("data-bk-select", "");
      cell.append(box);
    }
    return box;
  }

  /** All keys, also of rows out of the DOM with `virtual` and `rowKey`. */
  private get allKeys() {
    if (this.virtual && this.rowKey && this.rows) return this.rows.map((r, i) => this.rowKey!(r, i));
    return this.keyedRows.map((r) => r.dataset.key!);
  }

  /** Light DOM: the checkbox cells, `data-selected` and the select-all box (after updates only). */
  private syncSelection() {
    const on = this.selection === "single" || this.selection === "multiple";
    const heads = this.headRows;
    const bodies = this.bodyRows;
    const foots = this.footRows;
    if (!on) {
      for (const row of [...heads, ...bodies, ...foots]) {
        row.querySelector(":scope > [data-bk-select]")?.remove();
        if (row.hasAttribute("data-bk-selectable")) { row.removeAttribute("data-selected"); row.removeAttribute("data-bk-selectable"); }
      }
      return;
    }
    const all = this.allKeys;
    const count = all.filter((k) => this.keys.has(k)).length;
    heads.forEach((row, i) => {
      const cell = this.leadCell(row, "select", "th");
      if (i > 0 || this.selection !== "multiple") {
        cell.querySelector("bk-checkbox")?.remove();
        // An empty header cell has no name: a hidden text names the column.
        if (i === 0) this.srText(cell, this.i18n.t("tableSelection"));
        return;
      }
      cell.querySelector(".bk-table-sr")?.remove();
      const box = this.box(cell);
      box.setAttribute("aria-label", this.i18n.t("tableSelectAll"));
      box.setAttribute("data-bk-all", "");
      box.checked = all.length > 0 && count === all.length;
      box.indeterminate = count > 0 && count < all.length;
    });
    for (const row of foots) this.leadCell(row, "select", "td");
    for (const row of bodies) {
      if (row.hasAttribute("data-detail")) continue;
      const cell = this.leadCell(row, "select", "td");
      const key = row.dataset.key;
      if (key === undefined) continue;
      const selected = this.keys.has(key);
      row.setAttribute("data-bk-selectable", "");
      row.toggleAttribute("data-selected", selected);
      const box = this.box(cell);
      const name = this.i18n.t("tableSelectRow", { row: this.rowName(row) });
      if (box.getAttribute("aria-label") !== name) box.setAttribute("aria-label", name);
      if (box.checked !== selected) box.checked = selected;
    }
    // Keys of rows that are gone (another page) stay: the app owns them.
  }

  /** Shows the chosen keys in the cells that `syncSelection()` made: a selection does not touch the other rows. */
  private showSelection() {
    if (!this.selection || !this.table) return this.syncSelection();
    const all = this.allKeys;
    const count = all.filter((k) => this.keys.has(k)).length;
    const head = this.headRow?.querySelector<BoxLike>(":scope > [data-bk-select] > bk-checkbox");
    if (head) {
      head.checked = all.length > 0 && count === all.length;
      head.indeterminate = count > 0 && count < all.length;
    }
    for (const row of this.keyedRows) {
      const box = row.querySelector<BoxLike>(":scope > [data-bk-select] > bk-checkbox");
      // A row that is new in this moment: the observer of the rows gives it its cell.
      if (!box) continue;
      const selected = this.keys.has(row.dataset.key!);
      if (box.checked !== selected) box.checked = selected;
      if (row.hasAttribute("data-selected") === selected) continue;
      row.toggleAttribute("data-selected", selected);
      const name = this.i18n.t("tableSelectRow", { row: this.rowName(row) });
      if (box.getAttribute("aria-label") !== name) box.setAttribute("aria-label", name);
    }
  }

  /** Asks for a new selection; applies it unless the app cancels. */
  private choose(next: Set<string>) {
    const keys = [...next];
    if (!emitDetail<TableSelectDetail>(this, "select", { keys }, true)) {
      this.showSelection();
      return;
    }
    this.keys = next;
    this.showSelection();
    announce(this.i18n.t("selectedCount", { count: this.number.format(this.keys.size) }));
  }

  private toggleRow(key: string, on: boolean, range: boolean) {
    const next = new Set(this.selection === "single" ? [] : this.keys);
    const order = this.allKeys;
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
      for (const key of this.allKeys) box.checked ? next.add(key) : next.delete(key);
      this.choose(next);
      return;
    }
    const row = box.closest("tr");
    if (row?.dataset.key !== undefined) this.toggleRow(row.dataset.key, box.checked, this.shift);
  };

  /* ---- Copy and export ---------------------------------------------------------------------- */

  /** The rows as text: one line per row, the fields quoted by RFC 4180. */
  private serialize(rows: HTMLTableRowElement[], delimiter: string, header: boolean) {
    const head = this.headRow;
    const hidden = new Set<number>();
    const heads = head ? this.appCells(head) : [];
    heads.forEach((c, i) => c.hasAttribute("data-bk-hidden") && hidden.add(i));
    const line = (cells: HTMLTableCellElement[]) => cells.filter((_, i) => !hidden.has(i)).map((c) => csvField(this.cellValue(c), delimiter)).join(delimiter);
    const lines = rows.map((r) => line(this.appCells(r)));
    if (header && heads.length) lines.unshift(line(heads));
    return lines.join("\r\n");
  }

  /** The data rows to export: all of them, or the selected ones. With `virtual` the table renders them for this. */
  private exportRows(selectedOnly: boolean): HTMLTableRowElement[] {
    if (this.virtual && this.renderRow && this.rows) {
      const tbody = document.createElement("tbody");
      const items = this.rows.map((r, i) => ({ r, i })).filter(({ r, i }) => !selectedOnly || (this.rowKey ? this.keys.has(this.rowKey(r, i)) : false));
      render(html`${items.map(({ r, i }) => this.renderRow!(r, i))}`, tbody);
      const rows = [...tbody.rows];
      return selectedOnly && !this.rowKey ? rows.filter((r) => r.dataset.key !== undefined && this.keys.has(r.dataset.key)) : rows;
    }
    const rows = this.dataRows;
    return selectedOnly ? rows.filter((r) => r.dataset.key !== undefined && this.keys.has(r.dataset.key)) : rows;
  }

  /** The table as CSV (RFC 4180): the header row and the rows, without the checkbox, handle and hidden columns. */
  toCSV(options: TableCSVOptions = {}) {
    return this.serialize(this.exportRows(!!options.selectedOnly), options.delimiter ?? ",", options.header ?? true);
  }

  /** Copies the selected rows (or the focused cell in cell navigation) to the clipboard and announces it. */
  private async copySelection() {
    const rows = this.selection ? this.exportRows(true) : [];
    let text = "";
    let message = "";
    if (rows.length) {
      text = this.serialize(rows, "\t", false);
      message = this.i18n.t("tableCopiedRows", { count: rows.length });
    } else {
      const cell = (deepActiveElement() as Element | null)?.closest?.("td, th") as HTMLTableCellElement | null;
      if (!cell || cell.closest("bk-table") !== this || this.navigation !== "cell") return false;
      text = this.cellValue(cell);
      message = this.i18n.t("copied");
    }
    const ok = await copyText(text);
    if (ok) announce(message);
    return ok;
  }

  /* ---- Expandable rows and tree rows ---------------------------------------------------------- */

  /** `virtual` with `renderDetail`: the element renders the detail rows of the open items. */
  private get virtualDetails() {
    return this.virtual && !!this.renderRow && !!this.renderDetail;
  }

  /** The open keys of the app state (with `persist-key`), else the keys that the app or the user set. */
  private get openSet() {
    const stored = this.persistKey ? this.openRows.value : undefined;
    return stored ? new Set(stored) : this.openKeys;
  }

  private setOpenKeys(keys: Set<string>) {
    this.openKeys = keys;
    if (this.persistKey) this.openRows.set([...keys]);
    this.extrasDirty = true;
  }

  /** The row groups: a `tbody` whose first row has a `th scope="rowgroup"`. */
  private get groupBodies() {
    return [...(lightDom(this)?.querySelectorAll<HTMLTableSectionElement>(":scope > table > tbody:not([data-bk-state])") ?? [])].filter((b) => this.groupHead(b));
  }

  /** The head row of a row group (null: the body is no group). */
  private groupHead(body: HTMLTableSectionElement) {
    const first = body.rows[0];
    return first?.querySelector(':scope > th[scope="rowgroup"]') ? first : null;
  }

  /** The head row of a group and its subtotal rows: they have no handle and do not move. */
  private isGroupRow(row: HTMLTableRowElement) {
    return row.hasAttribute("data-subtotal") || !!row.querySelector(':scope > th[scope="rowgroup"]');
  }

  /** The detail row after an expandable row (null: none). */
  private detailOf(row: HTMLTableRowElement) {
    const next = row.nextElementSibling;
    return next instanceof HTMLTableRowElement && next.hasAttribute("data-detail") ? next : null;
  }

  /** Everything that opens and closes: the expandable groups, the expandable rows and the parent rows of a tree. */
  private get expandables(): HTMLElement[] {
    const groups = this.groupBodies.filter((b) => b.hasAttribute("data-expandable"));
    const rows = this.dataRows.filter((r) => (r.hasAttribute("data-expandable") && (this.virtualDetails || !!this.detailOf(r))) || r.hasAttribute("data-bk-parent"));
    return [...groups, ...rows];
  }

  /** Applies the keys of `expandedKeys` to the rows and groups (once after each set). */
  private applyOpen() {
    if (!this.openPending || this.virtualDetails) {
      this.openPending = false;
      return;
    }
    this.openPending = false;
    const keys = this.openKeys;
    const all = [...this.groupBodies, ...this.dataRows];
    for (const el of all) {
      const key = el.dataset.key;
      if (key !== undefined && el.hasAttribute("data-expanded") !== keys.has(key)) el.toggleAttribute("data-expanded", keys.has(key));
    }
  }

  private setAllOpen(open: boolean) {
    if (!this.table) return;
    const changed = this.expandables.filter((el) => el.hasAttribute("data-expanded") !== open);
    for (const el of changed) el.toggleAttribute("data-expanded", open);
    if (this.virtualDetails) {
      this.setOpenKeys(new Set(open ? this.allKeys : []));
      if (!open) this.detailHeights.clear();
      this.requestUpdate();
    } else {
      const keys = this.expandables.filter((el) => el.hasAttribute("data-expanded") && el.dataset.key !== undefined).map((el) => el.dataset.key!);
      this.openKeys = new Set(keys);
      if (this.persistKey) this.openRows.set(keys);
    }
    this.syncAll();
    for (const el of changed) emitToggle(el, open);
  }

  /** Restores the open rows and groups from the app state (by `data-key`). */
  private restoreOpen(el: HTMLElement) {
    const stored = this.openRows.value;
    if (!stored || el.dataset.key === undefined) return;
    el.toggleAttribute("data-expanded", stored.includes(el.dataset.key));
  }

  private saveOpen(el: HTMLElement) {
    if (!this.persistKey || el.dataset.key === undefined) return;
    const open = new Set(this.openRows.value ?? []);
    el.hasAttribute("data-expanded") ? open.add(el.dataset.key) : open.delete(el.dataset.key);
    this.openRows.set([...open]);
  }

  /** A disclosure button at the start of a cell (the first cell of a row, the head cell of a group). */
  private disclosure(cell: HTMLTableCellElement) {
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
    return button;
  }

  private syncExpand() {
    let n = 0;
    const virtual = this.virtualDetails;
    for (const row of this.querySelectorAll<HTMLTableRowElement>(":scope > table > tbody > tr[data-expandable]")) {
      const detail = this.detailOf(row);
      const cell = this.appCells(row)[0];
      if (!cell || (!detail && !virtual)) continue;
      if (!virtual) this.restoreOpen(row);
      const button = this.disclosure(cell);
      const open = row.hasAttribute("data-expanded");
      if (detail) {
        if (!detail.id) detail.id = `bk-table-detail-${++n}-${Math.random().toString(36).slice(2, 7)}`;
        if (button.getAttribute("aria-controls") !== detail.id) button.setAttribute("aria-controls", detail.id);
        const hide = !open || row.hidden;
        if (detail.hidden !== hide) detail.hidden = hide;
      } else button.removeAttribute("aria-controls");
      if (button.getAttribute("aria-expanded") !== String(open)) button.setAttribute("aria-expanded", String(open));
      const label = this.i18n.t(open ? "tableCollapseRow" : "tableExpandRow", { row: this.rowName(row) });
      if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
    }
  }

  /**
   * Row groups (`tbody` with a `th scope="rowgroup"` in its first row). A `tbody[data-expandable]` gets a disclosure
   * button in that cell; while it is closed, only its head row and its subtotal rows (`tr[data-subtotal]`) show.
   */
  private syncGroups() {
    let n = 0;
    for (const body of this.groupBodies) {
      const head = this.groupHead(body)!;
      const th = head.querySelector<HTMLTableCellElement>(':scope > th[scope="rowgroup"]')!;
      const rows = [...body.rows].slice(1);
      if (!body.hasAttribute("data-expandable")) {
        const button = th.querySelector(":scope > button.bk-table-disclosure");
        if (!button) continue;
        button.remove();
        for (const row of rows) if (row.hidden && !row.hasAttribute("data-detail")) row.hidden = false;
        continue;
      }
      this.restoreOpen(body);
      const open = body.hasAttribute("data-expanded");
      const button = this.disclosure(th);
      if (!body.id) body.id = `bk-table-group-${++n}-${Math.random().toString(36).slice(2, 7)}`;
      if (button.getAttribute("aria-controls") !== body.id) button.setAttribute("aria-controls", body.id);
      if (button.getAttribute("aria-expanded") !== String(open)) button.setAttribute("aria-expanded", String(open));
      const label = this.i18n.t(open ? "tableCollapseGroup" : "tableExpandGroup", { group: this.text(th) });
      if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
      // A detail row follows its row (syncExpand).
      for (const row of rows) {
        if (row.hasAttribute("data-detail")) continue;
        const hide = !open && !row.hasAttribute("data-subtotal");
        if (row.hidden !== hide) row.hidden = hide;
      }
    }
  }

  /**
   * A detail row with one cell spans all columns, also the columns of the checkboxes and the handles. A column that the
   * CSS of the app hides (a container query) does not count: a larger `colspan` adds an empty column to the table.
   */
  private syncDetailSpans() {
    const details = this.bodyRows.filter((row) => row.hasAttribute("data-detail") && row.cells.length === 1);
    if (!details.length) return;
    const head = this.headRow;
    const cols = head ? this.visibleCells(head).filter((c) => getComputedStyle(c).display !== "none").length || 1 : 1;
    for (const row of details) {
      if (row.cells[0].colSpan !== cols) row.cells[0].colSpan = cols;
    }
  }

  /** With `virtual` and `renderDetail`: the space of the measured open detail rows, by row index. */
  private detailExtras() {
    const extras = new Map<number, number>();
    const key = this.rowKey;
    if (!key || !this.detailHeights.size) return extras;
    const open = this.openSet;
    (this.rows ?? []).forEach((r, i) => {
      const k = key(r, i);
      const px = open.has(k) ? this.detailHeights.get(k) : undefined;
      if (px) extras.set(i, px);
    });
    return extras;
  }

  private level(row: HTMLTableRowElement) {
    return Math.max(0, Number(row.dataset.level) || 0);
  }

  /** Tree rows: levels, parents, the hidden children of closed rows and the ARIA tree attributes. */
  private syncTree() {
    const rows = this.dataRows;
    const tree = rows.some((r) => r.hasAttribute("data-level") || r.hasAttribute("data-group"));
    if (!tree) {
      if (this.tree) for (const r of this.querySelectorAll<HTMLTableRowElement>(":scope > table > tbody > tr[data-bk-tree]")) {
        for (const a of ["data-bk-tree", "data-bk-parent", "aria-level", "aria-setsize", "aria-posinset", "aria-expanded"]) r.removeAttribute(a);
        r.hidden = false;
        r.querySelector(":scope > * > span.bk-table-disclosure")?.remove();
        r.querySelector(":scope > [data-bk-indent]")?.removeAttribute("data-bk-indent");
      }
      this.tree = false;
      return;
    }
    this.tree = true;
    const levels = rows.map((r) => this.level(r));
    // Sizes of the sibling sets: the position of a row among the rows with the same parent.
    const parents: number[] = [];
    const setOf = new Map<number, number[]>();
    const parentOf: number[] = [];
    rows.forEach((_, i) => {
      while (parents.length && levels[parents.at(-1)!] >= levels[i]) parents.pop();
      const p = parents.at(-1) ?? -1;
      parentOf[i] = p;
      if (!setOf.has(p)) setOf.set(p, []);
      setOf.get(p)!.push(i);
      parents.push(i);
    });
    let closedAt = Infinity;
    rows.forEach((row, i) => {
      const lvl = levels[i];
      const parent = i + 1 < rows.length && levels[i + 1] > lvl;
      if (lvl <= closedAt) closedAt = Infinity;
      row.hidden = lvl > closedAt;
      row.setAttribute("data-bk-tree", "");
      row.toggleAttribute("data-bk-parent", parent);
      row.setAttribute("aria-level", String(lvl + 1));
      const set = setOf.get(parentOf[i])!;
      row.setAttribute("aria-setsize", String(set.length));
      row.setAttribute("aria-posinset", String(set.indexOf(i) + 1));
      row.style.setProperty("--_bk-table-level", String(lvl));
      const cell = this.appCells(row)[0];
      if (cell && !cell.hasAttribute("data-bk-indent")) cell.setAttribute("data-bk-indent", "");
      let mark = cell?.querySelector<HTMLElement>(":scope > span.bk-table-disclosure") ?? null;
      if (parent) {
        this.restoreOpen(row);
        const open = row.hasAttribute("data-expanded");
        row.setAttribute("aria-expanded", String(open));
        if (!open && closedAt === Infinity) closedAt = lvl;
        if (!mark && cell) {
          // The row has the state and the keys; the pointer target is not a second control.
          mark = document.createElement("span");
          mark.className = "bk-table-disclosure";
          mark.setAttribute("aria-hidden", "true");
          const icon = document.createElement("bk-icon");
          icon.setAttribute("name", "chevron-right");
          mark.append(icon);
          cell.prepend(mark);
        }
      } else {
        row.removeAttribute("aria-expanded");
        mark?.remove();
      }
    });
  }

  /** Opens or closes an expandable row, a tree row or a row group. */
  private toggleOpen(el: HTMLElement, open = !el.hasAttribute("data-expanded")) {
    if (open === el.hasAttribute("data-expanded")) return;
    el.toggleAttribute("data-expanded", open);
    const key = el.dataset.key;
    if (this.virtualDetails && el.dataset.bkIndex !== undefined && key !== undefined) {
      const keys = new Set(this.openSet);
      open ? keys.add(key) : keys.delete(key);
      if (!open) this.detailHeights.delete(key);
      this.setOpenKeys(keys);
      this.requestUpdate();
    } else {
      if (key !== undefined) open ? this.openKeys.add(key) : this.openKeys.delete(key);
      this.saveOpen(el);
    }
    this.syncAll();
    emitToggle(el, open);
  }

  private onDisclosure(button: Element) {
    const th = button.parentElement;
    const group = th?.localName === "th" && th.getAttribute("scope") === "rowgroup" ? th.closest("tbody") : null;
    const target = group ?? button.closest("tr");
    if (target) this.toggleOpen(target as HTMLElement);
  }

  /* ---- Header tools: filters and the column menu ------------------------------------------------ */

  private tool(th: HTMLTableCellElement, kind: "filter" | "menu", on: boolean) {
    let button = th.querySelector<HTMLButtonElement>(`:scope > .bk-table-${kind}`);
    if (!on) {
      button?.remove();
      return null;
    }
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = `bk-table-tool bk-table-${kind}`;
      const icon = document.createElement("bk-icon");
      icon.setAttribute("name", kind === "filter" ? "filter" : "more-vert");
      button.append(icon);
      const before = th.querySelector(kind === "filter" ? ":scope > .bk-table-menu, :scope > .bk-table-resize" : ":scope > .bk-table-resize");
      before ? before.before(button) : th.append(button);
    }
    return button;
  }

  private syncTools() {
    const head = this.headRow;
    const filterable = !!head?.querySelector(":scope > th[data-filter]");
    if (filterable !== this.filterable) {
      this.filterable = filterable;
      this.requestUpdate();
    }
    if (!head) return;
    for (const th of this.appCells(head)) {
      const column = this.text(th);
      const filter = this.tool(th, "filter", th.hasAttribute("data-filter"));
      if (filter) {
        const active = !isEmptyValue(this.filters?.[th.dataset.filter!]);
        filter.toggleAttribute("data-active", active);
        const name = this.i18n.t(active ? "tableFilterColumnActive" : "tableFilterColumn", { column });
        if (filter.getAttribute("aria-label") !== name) filter.setAttribute("aria-label", name);
        setTriggerAria(filter, { haspopup: "dialog", expanded: this.filterKey === th.dataset.filter && filter === this.filterButton });
      }
      const menu = this.tool(th, "menu", this.columnMenu);
      if (menu) {
        const name = this.i18n.t("tableColumnMenu", { column });
        if (menu.getAttribute("aria-label") !== name) menu.setAttribute("aria-label", name);
        if (!menu.hasAttribute("aria-haspopup")) setTriggerAria(menu, { haspopup: "menu", expanded: false });
      }
    }
  }

  /** The field of a filter: the slotted element, or the first field inside it. */
  private filterField(key: string): FieldLike | null {
    const el = [...this.children].find((c) => c.getAttribute("slot") === `filter-${key}`) as HTMLElement | undefined;
    if (!el) return null;
    const isField = (n: Element) => "value" in n && ("checkValidity" in n || n instanceof HTMLInputElement || n instanceof HTMLSelectElement);
    return (isField(el) ? el : [...el.querySelectorAll("*")].find(isField) ?? null) as FieldLike | null;
  }

  private readField(field: FieldLike): unknown {
    const many = Array.isArray(field.values) && (field.multiple || field.hasAttribute("multiple") || field.getAttribute("selection") === "multiple");
    return many ? [...(field.values as unknown[])] : field.value;
  }

  private clearField(key: string) {
    const field = this.filterField(key);
    if (!field) return;
    if (Array.isArray(field.values)) field.values = [];
    field.value = "";
  }

  /** The text of a filter value: the labels of the chosen options of its field, else the value. */
  private filterText(key: string, value: unknown) {
    const field = this.filterField(key);
    const label = (v: unknown) => {
      const s = String(v);
      const option = field?.querySelector(`[value="${CSS.escape(s)}"]`);
      return squash(option?.textContent) || s;
    };
    return Array.isArray(value) ? value.map(label).join(", ") : label(value);
  }

  private get filterItems(): FilterBarItem[] {
    const head = this.headRow;
    if (!head) return [];
    return this.appCells(head).filter((th) => th.dataset.filter && !isEmptyValue(this.filters?.[th.dataset.filter])).map((th) => ({
      key: th.dataset.filter!,
      label: `${this.text(th)}: ${this.filterText(th.dataset.filter!, this.filters[th.dataset.filter!])}`,
    }));
  }

  /** Asks for new filters; applies them unless the app cancels. */
  private applyFilters(next: TableFilters) {
    for (const [k, v] of Object.entries(next)) if (isEmptyValue(v)) delete next[k];
    if (!emitDetail<TableFilterDetail>(this, "filter", { filters: next }, true)) return false;
    this.filters = next;
    announce(this.i18n.t("filtersActive", { count: Object.keys(next).length }));
    return true;
  }

  private get filterPopover() {
    return this.renderRoot.querySelector<BkPopover>(".filter-popover");
  }

  /** Opens the filter popover of a column below its header cell. */
  private async openFilter(th: HTMLTableCellElement, button: HTMLButtonElement) {
    const key = th.dataset.filter!;
    const pop = this.filterPopover;
    if (pop?.open && this.filterKey === key) {
      pop.hide();
      return;
    }
    this.filterKey = key;
    this.filterButton = button;
    await this.updateComplete;
    const anchor = this.renderRoot.querySelector<HTMLElement>(".filter-anchor");
    const popover = this.filterPopover;
    if (!anchor || !popover) return;
    // Place the zero-size anchor at the bottom edge of the header cell (read on open only). Offsets, not a
    // transform: anchor positioning ignores transforms.
    anchor.style.left = anchor.style.top = "0px";
    const a = anchor.getBoundingClientRect();
    const r = th.getBoundingClientRect();
    const rtl = this.matches(":dir(rtl)");
    anchor.style.left = `${(rtl ? r.right : r.left) - a.left}px`;
    anchor.style.top = `${r.bottom - a.top}px`;
    popover.show();
    setTriggerAria(button, { haspopup: "dialog", expanded: true });
  }

  private onFilterClose = () => {
    const button = this.filterButton;
    if (button) setTriggerAria(button, { haspopup: "dialog", expanded: false });
    const active = deepActiveElement();
    const field = [...this.children].find((c) => c.getAttribute("slot") === `filter-${this.filterKey}`);
    // Esc, Apply, Clear: the focus goes back to the button (not after a click elsewhere on the page).
    if (button?.isConnected && (!active || active === document.body || containsDeep(field, active) || containsDeep(this.renderRoot, active))) button.focus();
    this.filterKey = undefined;
  };

  private onFilterApply = (clear: boolean) => {
    const key = this.filterKey;
    if (!key) return;
    const field = this.filterField(key);
    if (clear) this.clearField(key);
    const value = clear || !field ? undefined : this.readField(field);
    if (this.applyFilters({ ...this.filters, [key]: value })) this.filterPopover?.hide();
  };

  private onFilterRemove = (e: CustomEvent<FilterBarRemoveDetail>) => {
    e.stopPropagation();
    const next = { ...this.filters };
    delete next[e.detail.key];
    if (this.applyFilters(next)) this.clearField(e.detail.key);
    else e.preventDefault();
  };

  private onFilterClear = (e: Event) => {
    e.stopPropagation();
    const keys = Object.keys(this.filters);
    if (!this.applyFilters({})) return;
    keys.forEach((k) => this.clearField(k));
    // The bar goes away with the focus: the first filter button takes it.
    this.updateComplete.then(() => lightDom(this)?.querySelector<HTMLElement>(":scope > table > thead > tr > th > .bk-table-filter")?.focus());
  };

  /* ---- Columns: widths, pins, visibility, order ------------------------------------------------ */

  /** The keys of the hidden columns (the stored ones with `persist-key`). */
  private get hiddenSet() {
    return new Set(this.columnState.value?.hidden ?? this.hiddenColumns ?? []);
  }

  private get pinned(): Record<string, "start" | "end"> {
    const head = this.headRow;
    const out: Record<string, "start" | "end"> = {};
    if (head) for (const th of this.appCells(head)) {
      const pin = th.getAttribute("data-pin");
      if (pin === "start" || pin === "end") out[this.columnKey(th)] = pin;
    }
    return out;
  }

  /** Asks for a new column state (hidden, pinned); applies and stores it unless the app cancels. */
  private changeColumns(hidden: string[], pins: Record<string, "start" | "end" | "none">, message: string) {
    const head = this.headRow;
    if (!head) return false;
    const pinned = this.pinned;
    for (const [k, v] of Object.entries(pins)) v === "none" ? delete pinned[k] : (pinned[k] = v);
    if (!emitDetail<TableColumnsDetail>(this, "columns", { hidden, pinned, widths: this.columnWidths() }, true)) return false;
    this.hiddenColumns = hidden;
    if (this.persistKey) {
      const old = this.columnState.value ?? {};
      this.columnState.set({ ...old, hidden, pinned: { ...old.pinned, ...pins } });
    }
    for (const th of this.appCells(head)) {
      const pin = pins[this.columnKey(th)];
      if (pin) this.setPin(th, pin);
    }
    this.syncColumns();
    announce(message);
    return true;
  }

  private setPin(th: HTMLTableCellElement, pin: "start" | "end" | "none") {
    if (!th.hasAttribute("data-bk-pin-default")) th.setAttribute("data-bk-pin-default", th.getAttribute("data-pin") ?? "none");
    if (pin === "none") th.removeAttribute("data-pin");
    else th.setAttribute("data-pin", pin);
  }

  private toggleColumn(th: HTMLTableCellElement, show: boolean) {
    const key = this.columnKey(th);
    const hidden = new Set(this.hiddenSet);
    show ? hidden.delete(key) : hidden.add(key);
    return this.changeColumns([...hidden], {}, this.i18n.t(show ? "tableColumnShown" : "tableColumnHidden", { column: this.text(th) }));
  }

  private resetColumns() {
    const head = this.headRow;
    if (!head) return;
    const pins: Record<string, "start" | "end" | "none"> = {};
    for (const th of this.appCells(head)) {
      const d = th.getAttribute("data-bk-pin-default");
      if (d) pins[this.columnKey(th)] = d as "start" | "end" | "none";
    }
    if (!this.changeColumns([], pins, this.i18n.t("tableColumnsReset"))) return;
    if (this.persistKey) this.columnState.set(undefined);
    for (const th of this.appCells(head)) th.removeAttribute("data-bk-pin-default");
  }

  /** Moves a column by `delta` places (the app renders the new order); never past a pinned column. */
  private moveColumn(th: HTMLTableCellElement, delta: number) {
    const head = this.headRow;
    if (!head) return;
    const cells = this.appCells(head);
    const from = cells.indexOf(th);
    const to = from + delta;
    if (!this.canMove(cells, from, to)) return;
    const order = cells.map((c) => this.columnKey(c));
    const [key] = order.splice(from, 1);
    order.splice(to, 0, key);
    if (!emitDetail<TableReorderDetail>(this, "reorder", { type: "column", key, from, to, order }, true)) return;
    if (this.persistKey) this.columnState.set({ ...this.columnState.value, order });
    announce(this.i18n.t("sortableMoved", { item: this.text(th), position: to + 1, total: cells.length }));
  }

  private canMove(cells: HTMLTableCellElement[], from: number, to: number) {
    if (to < 0 || to >= cells.length || to === from) return false;
    const pin = (c: HTMLTableCellElement) => c.getAttribute("data-pin") ?? "";
    return pin(cells[to]) === pin(cells[from]);
  }

  /** The maximum width of a column: the visible width of the table (read on a key, a click or a drag start). */
  private maxWidth() {
    return Math.max(MIN_COLUMN * 2, this.clientWidth);
  }

  private clampWidth(width: number, max = this.maxWidth()) {
    return Math.round(Math.min(max, Math.max(MIN_COLUMN, width)));
  }

  /** Sets the value of the separator: now, min, max and a spoken text in pixels. */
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

  /** The widths in px of the columns the user sized (or the app set), by column key. */
  private columnWidths() {
    const out: Record<string, number> = {};
    const head = this.headRow;
    if (head) for (const th of this.appCells(head)) {
      const px = th.style.inlineSize.endsWith("px") ? parseFloat(th.style.inlineSize) : NaN;
      if (Number.isFinite(px)) out[this.columnKey(th)] = Math.round(px);
    }
    return out;
  }

  /** Tells the app the column state after a resize (the new width is already in place, so it is not cancelable). */
  private emitColumns() {
    emitDetail<TableColumnsDetail>(this, "columns", { hidden: [...this.hiddenSet], pinned: this.pinned, widths: this.columnWidths() });
  }

  private saveWidth(th: HTMLTableCellElement, width: number) {
    this.emitColumns();
    if (this.persistKey) this.widths.set({ ...this.widths.value, [this.columnKey(th)]: Math.round(width) });
  }

  /** Sets a width the user chose (keys, menu) and stores it. */
  private resizeTo(th: HTMLTableCellElement, width: number) {
    const next = this.clampWidth(width);
    this.setWidth(th, next);
    this.saveWidth(th, next);
    this.syncPins(th.parentElement as HTMLTableRowElement);
  }

  /** Restores the natural width of the column and removes the stored width. */
  private resetWidth(th: HTMLTableCellElement) {
    th.style.removeProperty("inline-size");
    th.style.removeProperty("min-inline-size");
    if (this.persistKey && this.widths.value && this.columnKey(th) in this.widths.value) {
      const { [this.columnKey(th)]: _, ...rest } = this.widths.value;
      this.widths.set(rest);
    }
    this.setValue(th, th.offsetWidth);
    this.syncPins(th.parentElement as HTMLTableRowElement);
    this.emitColumns();
  }

  /** Resize handles, stored widths and pins, hidden columns and pinned columns. */
  private syncColumns() {
    const head = this.headRow;
    if (!head) return;
    const stored = this.widths.value;
    const pins = this.columnState.value?.pinned;
    const hidden = this.hiddenSet;
    let resizable = this.columnMenu;
    const hiddenAt = new Set<number>();
    for (const th of this.appCells(head)) {
      const key = this.columnKey(th);
      if (pins?.[key]) {
        if (!th.hasAttribute("data-bk-pin-default")) this.setPin(th, pins[key]);
        else if ((th.getAttribute("data-pin") ?? "none") !== pins[key]) this.setPin(th, pins[key]);
      }
      if (hidden.has(key)) hiddenAt.add(th.cellIndex);
      let handle = th.querySelector<HTMLElement>(":scope > .bk-table-resize");
      if (!th.hasAttribute("data-resizable")) {
        handle?.remove();
        continue;
      }
      resizable = true;
      const saved = stored?.[key];
      if (!handle) {
        handle = document.createElement("span");
        handle.className = "bk-table-resize";
        handle.setAttribute("role", "separator");
        handle.setAttribute("aria-orientation", "vertical");
        handle.tabIndex = 0;
        handle.innerHTML = `<span class="bk-grip" aria-hidden="true"></span>`;
        handle.addEventListener("pointerdown", (e) => this.onHandleDown(e, th, handle!));
        th.append(handle);
        if (!saved) this.unread.add(th);
      }
      if (saved && th.style.inlineSize !== `${saved}px`) {
        th.style.inlineSize = th.style.minInlineSize = `${saved}px`;
        this.unread.add(th);
      }
      if (!th.id) th.id = `bk-table-col-${Math.random().toString(36).slice(2, 9)}`;
      handle.setAttribute("aria-controls", th.id);
      const name = this.i18n.t("tableResizeColumn", { column: this.text(th) });
      if (handle.getAttribute("aria-label") !== name) handle.setAttribute("aria-label", name);
    }
    for (const row of this.columnRows) for (const c of row.cells) {
      const off = hiddenAt.has(c.cellIndex) && !c.matches(GENERATED);
      if (c.hasAttribute("data-bk-hidden") !== off) c.toggleAttribute("data-bk-hidden", off);
    }
    if (resizable !== this.resizable) this.resizable = resizable;
    this.syncPins(head);
  }

  /** Column heads with a new handle: `readPins()` writes the width as the value of the handle. */
  private unread = new Set<HTMLTableCellElement>();

  /** Marks the cells of the pinned columns. `readPins()` sets the offset of each from its edge. */
  private syncPins(head: HTMLTableRowElement) {
    const cells = [...head.cells];
    const visible = (c: HTMLTableCellElement) => !c.hasAttribute("data-bk-hidden");
    const starts = cells.filter((c) => c.getAttribute("data-pin") === "start" && visible(c));
    const ends = cells.filter((c) => c.getAttribute("data-pin") === "end" && visible(c)).reverse();
    const rows = this.columnRows;
    for (const row of rows) {
      if (row === head) continue;
      for (const c of row.cells) {
        const want = head.cells[c.cellIndex]?.getAttribute("data-pin");
        if (c.hasAttribute("data-pin") && want !== c.getAttribute("data-pin")) { c.removeAttribute("data-pin"); c.removeAttribute("data-pin-edge"); c.style.removeProperty("--_bk-table-pin"); }
      }
    }
    for (const th of cells) if (!th.hasAttribute("data-pin") && th.hasAttribute("data-pin-edge")) { th.removeAttribute("data-pin-edge"); th.style.removeProperty("--_bk-table-pin"); }
    for (const [list, side] of [[starts, "start"], [ends, "end"]] as const) {
      list.forEach((th, i) => {
        const at = th.cellIndex, edge = i === list.length - 1;
        for (const row of rows) {
          if (row.cells.length <= at) continue;
          const cell = row.cells[at];
          if (cell.getAttribute("data-pin") !== side) cell.setAttribute("data-pin", side);
          if (cell.hasAttribute("data-pin-edge") !== edge) cell.toggleAttribute("data-pin-edge", edge);
        }
      });
    }
    this.pins.request();
  }

  /** Reads the widths of the pinned columns together, and returns what sets the offsets and the scroll fades. */
  private readPins(): () => void {
    const head = this.headRow, frame = this.renderRoot?.querySelector<HTMLElement>(".frame");
    if (!head || !frame) return () => {};
    const values = [...this.unread].filter((th) => th.isConnected).map((th) => [th, th.offsetWidth] as const);
    this.unread.clear();
    const max = values.length ? this.maxWidth() : 0;
    const cells = [...head.cells];
    const pinned = (side: string) => cells.filter((c) => c.getAttribute("data-pin") === side).map((th) => ({ at: th.cellIndex, width: th.offsetWidth }));
    const sides = [pinned("start"), pinned("end").reverse()];
    return () => {
      for (const [th, width] of values) this.setValue(th, width, max);
      const rows = sides.some((list) => list.length) ? this.columnRows : [];
      sides.forEach((list, side) => {
        let offset = 0;
        for (const { at, width } of list) {
          const value = `${offset}px`;
          for (const row of rows) {
            const style = row.cells[at]?.style;
            if (style && style.getPropertyValue("--_bk-table-pin") !== value) style.setProperty("--_bk-table-pin", value);
          }
          offset += width;
        }
        // The scroll fades start beside the pinned columns: the cells scroll beneath those, not beneath the edge.
        const name = side ? "--_bk-scroll-edges-end" : "--_bk-scroll-edges-start", px = offset ? `${offset}px` : "";
        if (frame.style.getPropertyValue(name) !== px) frame.style.setProperty(name, px);
      });
    };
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
      else if (u.type === "pointerup") this.openColumnMenu(th, "resize", null, u.clientX, u.clientY);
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
    e.stopPropagation();
    const grow = (e.key === "ArrowRight") !== this.matches(":dir(rtl)");
    const step = e.shiftKey ? COLUMN_STEP_LARGE : COLUMN_STEP;
    this.resizeTo(th, th.offsetWidth + (grow ? step : -step));
  }

  private get columnMenuEl() {
    return this.renderRoot.querySelector<BkMenuContext>(".column-menu");
  }

  /** Opens the column menu for the column of `th`: at the pointer (resize handle), or below its menu button. */
  private async openColumnMenu(th: HTMLTableCellElement, kind: "resize" | "column", button: HTMLButtonElement | null, x?: number, y?: number) {
    this.menuColumn = th;
    this.menuKind = kind;
    this.requestUpdate();
    await this.updateComplete;
    if (button) {
      const r = button.getBoundingClientRect();
      x = this.matches(":dir(rtl)") ? r.right : r.left;
      y = r.bottom;
      setTriggerAria(button, { haspopup: "menu", expanded: true });
    }
    // After the pointerup: the menu must not take this release as an outside click.
    setTimeout(() => this.columnMenuEl?.showAt(x ?? 0, y ?? 0, button ?? th));
  }

  private onColumnMenuClose = () => {
    const button = this.menuColumn?.querySelector<HTMLButtonElement>(":scope > .bk-table-menu");
    if (button) setTriggerAria(button, { haspopup: "menu", expanded: false });
  };

  private onColumnMenu(e: CustomEvent<{ value: string }>) {
    e.stopPropagation();
    const th = this.menuColumn;
    if (!th?.isConnected) return;
    const value = e.detail.value;
    const head = this.headRow!;
    const rtl = this.matches(":dir(rtl)");
    if (value === "reset") return this.resetWidth(th);
    if (value === "wider" || value === "narrower") {
      // Wider and Narrower keep the menu open: the user clicks again for one more step.
      e.preventDefault();
      this.resizeTo(th, th.offsetWidth + (value === "wider" ? COLUMN_STEP : -COLUMN_STEP));
      return;
    }
    if (value === "sort-asc" || value === "sort-desc") return this.requestSort(th, value === "sort-asc" ? "asc" : "desc");
    if (value === "pin-start" || value === "pin-end" || value === "unpin") {
      const pin = value === "unpin" ? "none" : value === "pin-start" ? "start" : "end";
      this.changeColumns([...this.hiddenSet], { [this.columnKey(th)]: pin }, this.i18n.t(pin === "none" ? "tableColumnUnpinned" : "tableColumnPinned", { column: this.text(th) }));
      return;
    }
    if (value === "move-left" || value === "move-right") return this.moveColumn(th, (value === "move-right") !== rtl ? 1 : -1);
    if (value === "hide") return void this.toggleColumn(th, false);
    if (value === "reset-columns") return this.resetColumns();
    if (value.startsWith("col:")) {
      // Checkbox items keep the menu open, so the user can show and hide several columns.
      e.preventDefault();
      const col = this.appCells(head).find((c) => this.columnKey(c) === value.slice(4));
      if (col && !this.toggleColumn(col, col.hasAttribute("data-bk-hidden"))) this.requestUpdate();
      else this.requestUpdate();
    }
  }

  /** The items of the column menu for the column of `th`. */
  private columnItems(th: HTMLTableCellElement) {
    const t = this.i18n.t.bind(this.i18n);
    const head = this.headRow!;
    const cells = this.appCells(head);
    const at = cells.indexOf(th);
    const visible = cells.filter((c) => !c.hasAttribute("data-bk-hidden"));
    const hideable = cells.filter((c) => c.hasAttribute("data-hideable"));
    const pin = th.getAttribute("data-pin");
    const rtl = this.matches(":dir(rtl)");
    const groups: TemplateResult[][] = [];
    if (this.sortable && th.dataset.sort) groups.push([
      html`<bk-menu-item value="sort-asc" icon="arrow-up">${t("tableSortAscending")}</bk-menu-item>`,
      html`<bk-menu-item value="sort-desc" icon="arrow-down">${t("tableSortDescending")}</bk-menu-item>`,
    ]);
    groups.push([
      ...(pin !== "start" ? [html`<bk-menu-item value="pin-start">${t("tablePinStart")}</bk-menu-item>`] : []),
      ...(pin !== "end" ? [html`<bk-menu-item value="pin-end">${t("tablePinEnd")}</bk-menu-item>`] : []),
      ...(pin ? [html`<bk-menu-item value="unpin">${t("tableUnpin")}</bk-menu-item>`] : []),
    ]);
    if (th.hasAttribute("data-reorderable")) groups.push([
      html`<bk-menu-item value="move-left" icon="arrow-back" ?disabled=${!this.canMove(cells, at, at + (rtl ? 1 : -1))}>${t("tableMoveLeft")}</bk-menu-item>`,
      html`<bk-menu-item value="move-right" icon="arrow-forward" ?disabled=${!this.canMove(cells, at, at + (rtl ? -1 : 1))}>${t("tableMoveRight")}</bk-menu-item>`,
    ]);
    if (th.hasAttribute("data-hideable")) groups.push([html`<bk-menu-item value="hide" icon="visibility-off" ?disabled=${visible.length <= 1}>${t("tableHideColumn")}</bk-menu-item>`]);
    if (hideable.length) groups.push([
      html`<bk-menu-label>${t("tableColumns")}</bk-menu-label>`,
      ...hideable.map((c) => {
        const shown = !c.hasAttribute("data-bk-hidden");
        return html`<bk-menu-item type="checkbox" value=${`col:${this.columnKey(c)}`} ?checked=${shown} ?disabled=${shown && visible.length <= 1}>${this.text(c)}</bk-menu-item>`;
      }),
      html`<bk-menu-item value="reset-columns" icon="refresh">${t("tableResetColumns")}</bk-menu-item>`,
    ]);
    if (th.hasAttribute("data-resizable")) groups.push(this.resizeItems());
    return groups.filter((g) => g.length).map((g, i) => html`${i ? html`<bk-menu-divider></bk-menu-divider>` : nothing}${g}`);
  }

  private resizeItems() {
    return [
      html`<bk-menu-item value="wider" icon="add">${this.i18n.t("tableColumnWider")}</bk-menu-item>`,
      html`<bk-menu-item value="narrower" icon="remove">${this.i18n.t("tableColumnNarrower")}</bk-menu-item>`,
      html`<bk-menu-item value="reset" icon="refresh">${this.i18n.t("tableColumnReset")}</bk-menu-item>`,
    ];
  }

  /* ---- Reordering rows ---------------------------------------------------------------------- */

  private syncHandles() {
    const rows = [...this.headRows, ...this.bodyRows, ...this.footRows];
    if (!this.reorderable) {
      for (const row of rows) row.querySelector(":scope > [data-bk-handle]")?.remove();
      return;
    }
    this.headRows.forEach((row, i) => {
      const cell = this.leadCell(row, "handle", "th");
      if (i === 0) {
        const sr = this.srText(cell, this.i18n.t("tableOrder"));
        if (!sr.id) sr.id = `bk-table-order-${Math.random().toString(36).slice(2, 9)}`;
      }
    });
    for (const row of this.footRows) this.leadCell(row, "handle", "td");
    const help = this.instructions();
    for (const row of this.bodyRows) {
      if (row.hasAttribute("data-detail")) continue;
      const cell = this.leadCell(row, "handle", "td");
      // The head row and the subtotal of a group stay in their place.
      if (this.isGroupRow(row)) { cell.querySelector(":scope > .bk-table-handle")?.remove(); continue; }
      let button = cell.querySelector<HTMLButtonElement>(":scope > .bk-table-handle");
      if (!button) {
        button = document.createElement("button");
        button.type = "button";
        button.className = "bk-table-handle";
        const icon = document.createElement("bk-icon");
        icon.setAttribute("name", "drag-indicator");
        button.append(icon);
        cell.append(button);
      }
      const name = this.i18n.t("sortableHandle", { item: this.rowName(row) });
      if (button.getAttribute("aria-label") !== name) button.setAttribute("aria-label", name);
      if (help && button.getAttribute("aria-describedby") !== help.id) button.setAttribute("aria-describedby", help.id);
    }
  }

  /** The hidden instructions of the handles (in the handle header cell). */
  private instructions() {
    const cell = this.headRow?.querySelector<HTMLElement>(":scope > [data-bk-handle]");
    if (!cell) return null;
    let help = cell.querySelector<HTMLElement>(":scope > .bk-table-help");
    if (!help) {
      help = document.createElement("span");
      help.className = "bk-table-sr bk-table-help";
      help.hidden = true;
      help.id = `bk-table-help-${Math.random().toString(36).slice(2, 9)}`;
      cell.append(help);
    }
    const text = this.i18n.t("sortableInstructions");
    if (help.textContent !== text) help.textContent = text;
    return help;
  }

  /** Rows that move: the visible data rows (not the head rows and the subtotals of groups). */
  private get movableRows() {
    return this.dataRows.filter((r) => !r.hidden && !this.isGroupRow(r));
  }

  private startLift(row: HTMLTableRowElement, mode: Lift["mode"]) {
    const rows = this.movableRows;
    const from = rows.indexOf(row);
    if (from < 0) return null;
    this.lift = { row, rows, from, to: from, mode };
    row.setAttribute("data-bk-lifted", "");
    if (mode === "keyboard") announce(this.i18n.t("sortablePickedUp", { item: this.rowName(row), position: from + 1, total: rows.length }));
    return this.lift;
  }

  private moveLift(to: number) {
    const lift = this.lift;
    if (!lift) return;
    lift.to = Math.max(0, Math.min(lift.rows.length - 1, to));
    for (const r of lift.rows) r.removeAttribute("data-bk-drop");
    if (lift.to !== lift.from) lift.rows[lift.to].setAttribute("data-bk-drop", lift.to < lift.from ? "before" : "after");
    if (lift.mode === "keyboard") announce(this.i18n.t("sortableMoved", { item: this.rowName(lift.row), position: lift.to + 1, total: lift.rows.length }));
  }

  private endLift(drop: boolean) {
    const lift = this.lift;
    if (!lift) return;
    this.lift = null;
    lift.row.removeAttribute("data-bk-lifted");
    for (const r of lift.rows) r.removeAttribute("data-bk-drop");
    const item = this.rowName(lift.row);
    if (!drop || lift.to === lift.from) {
      if (lift.mode === "keyboard") announce(this.i18n.t("sortableCancelled", { item, position: lift.from + 1, total: lift.rows.length }));
      return;
    }
    this.requestMove(lift.row, lift.from, lift.to, lift.rows.length);
  }

  /** Fires `reorder` for a row; the app moves it. The focus follows the row by its key. */
  private requestMove(row: HTMLTableRowElement, from: number, to: number, total: number) {
    const key = row.dataset.key;
    if (!emitDetail<TableReorderDetail>(this, "reorder", { type: "row", key, from, to }, true)) return;
    announce(this.i18n.t("sortableDropped", { item: this.rowName(row), position: to + 1, total }));
    if (key === undefined) return;
    requestAnimationFrame(() => {
      const moved = this.keyedRows.find((r) => r.dataset.key === key);
      const handle = moved?.querySelector<HTMLElement>(":scope > [data-bk-handle] > .bk-table-handle");
      if (handle && !handle.matches(":focus")) handle.focus();
    });
  }

  private onLiftKey(e: KeyboardEvent, row: HTMLTableRowElement) {
    const lift = this.lift;
    if (!lift) {
      if (e.key !== " " && e.key !== "Enter") return false;
      e.preventDefault();
      this.startLift(row, "keyboard");
      return true;
    }
    const keys: Record<string, number> = { ArrowUp: lift.to - 1, ArrowDown: lift.to + 1, Home: 0, End: lift.rows.length - 1 };
    if (e.key in keys) {
      e.preventDefault();
      this.moveLift(keys[e.key]);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      this.endLift(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      this.endLift(false);
    } else if (e.key !== "Tab" && e.key !== "Shift") {
      e.preventDefault();
    }
    return true;
  }

  private onPointerDown = (e: PointerEvent) => {
    const handle = (e.target as Element | null)?.closest?.<HTMLElement>(".bk-table-handle");
    if (!handle || handle.closest("bk-table") !== this || e.button !== 0 || this.lift) return;
    const row = handle.closest("tr")!;
    e.preventDefault();
    handle.focus();
    handle.setPointerCapture(e.pointerId);
    const y0 = e.clientY;
    let lifted = false;
    // Read once at the start of the drag: the middle of every row.
    let mids: number[] = [];
    const move = (m: PointerEvent) => {
      if (!lifted) {
        if (Math.abs(m.clientY - y0) < DRAG_THRESHOLD) return;
        const lift = this.startLift(row, "pointer");
        if (!lift) return;
        lifted = true;
        mids = lift.rows.map((r) => { const b = r.getBoundingClientRect(); return b.top + b.height / 2; });
      }
      const lift = this.lift!;
      let to = mids.findIndex((mid) => m.clientY < mid);
      if (to < 0) to = mids.length - 1;
      else if (to > lift.from) to -= 1;
      this.moveLift(to);
    };
    const end = (u: PointerEvent) => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      if (lifted) this.endLift(u.type === "pointerup");
      // A click without a drag: the menu moves the row with one pointer (WCAG 2.5.7).
      else if (u.type === "pointerup") this.openRowMenu(row, handle);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  };

  private openRowMenu(row: HTMLTableRowElement, handle: HTMLElement) {
    this.handleRow = row;
    this.requestUpdate();
    openHandleMenu(this, handle);
  }

  private get rowActions(): HandleAction[] {
    const row = this.handleRow;
    if (!row?.isConnected) return [];
    const rows = this.movableRows;
    const at = rows.indexOf(row);
    const go = (to: number) => () => this.requestMove(row, at, to, rows.length);
    const t = this.i18n.t.bind(this.i18n);
    return [
      { key: "up", icon: "arrow-up", label: t("sortableMoveUp"), disabled: at <= 0, run: go(at - 1) },
      { key: "down", icon: "arrow-down", label: t("sortableMoveDown"), disabled: at >= rows.length - 1, run: go(at + 1) },
      { key: "top", icon: "vertical-align-top", label: t("sortableMoveTop"), disabled: at <= 0, divider: true, run: go(0) },
      { key: "bottom", icon: "vertical-align-bottom", label: t("sortableMoveBottom"), disabled: at >= rows.length - 1, run: go(rows.length - 1) },
    ];
  }

  /* ---- Roles, cell navigation and the treegrid --------------------------------------------- */

  /** The rows lay out as cards: the custom state `cards`, not an attribute, so the host keeps the attributes of the app. */
  private get cards() {
    return this.internals.states.has("cards");
  }

  /** Sets a role that the element controls (and removes it again). Roles of the app stay. */
  private setRole(el: Element, role: string | null) {
    const own = el.hasAttribute("data-bk-role");
    if (!role) {
      if (own) { el.removeAttribute("role"); el.removeAttribute("data-bk-role"); }
      return;
    }
    if (!own && el.hasAttribute("role")) return;
    if (el.getAttribute("role") !== role) el.setAttribute("role", role);
    if (!own) el.setAttribute("data-bk-role", "");
  }

  /** Roles: `grid` (cell navigation), `treegrid` (tree rows), or explicit table roles for the cards. */
  private syncRoles() {
    const table = this.table!;
    const grid = this.navigation === "cell";
    const cards = this.cards;
    this.setRole(table, this.tree ? "treegrid" : grid ? "grid" : cards ? "table" : null);
    for (const group of table.querySelectorAll(":scope > :is(thead, tbody, tfoot)")) this.setRole(group, cards ? "rowgroup" : null);
    for (const row of this.querySelectorAll<HTMLTableRowElement>(OWN_ROWS)) {
      this.setRole(row, cards ? "row" : null);
      const head = row.parentElement?.localName === "thead";
      for (const c of row.cells) {
        if (c.localName === "td") this.setRole(c, grid || this.tree ? "gridcell" : cards ? "cell" : null);
        else this.setRole(c, cards ? (head || c.getAttribute("scope") === "col" ? "columnheader" : "rowheader") : null);
      }
    }
    if (this.virtual && this.renderRow) {
      const h = this.headRows.length;
      table.setAttribute("aria-rowcount", String(h + (this.rows?.length ?? 0) + this.footRows.length));
      this.headRows.forEach((r, i) => r.setAttribute("aria-rowindex", String(i + 1)));
      this.footRows.forEach((r, i) => r.setAttribute("aria-rowindex", String(h + (this.rows?.length ?? 0) + i + 1)));
    } else if (table.hasAttribute("aria-rowcount")) table.removeAttribute("aria-rowcount");
  }

  /** Sets a tabindex that the element controls. The first call stores the own value of the app, to restore it. */
  private setTab(el: HTMLElement, value: number | null) {
    if (value === null) {
      if (!el.hasAttribute("data-bk-tabindex")) return;
      const was = el.getAttribute("data-bk-tabindex");
      was ? el.setAttribute("tabindex", was) : el.removeAttribute("tabindex");
      el.removeAttribute("data-bk-tabindex");
      return;
    }
    if (!el.hasAttribute("data-bk-tabindex")) el.setAttribute("data-bk-tabindex", el.getAttribute("tabindex") ?? "");
    if (el.getAttribute("tabindex") !== String(value)) el.setAttribute("tabindex", String(value));
  }

  /** The controls in a cell that can receive focus. */
  private widgets(cell: Element) {
    return [...cell.querySelectorAll<HTMLElement>(WIDGETS)].filter((w) => !w.closest(".bk-table-editor") && !w.closest(".bk-table-sr") && w.closest("td, th") === cell);
  }

  /** Where the focus goes in a cell: its only control, else the cell. */
  private target(cell: HTMLTableCellElement): HTMLElement {
    const w = this.widgets(cell);
    return w.length === 1 ? w[0] : cell;
  }

  /** The rows the keyboard moves through in cell navigation: header, visible body rows, footer. */
  private get gridRows() {
    return [...this.headRows, ...this.bodyRows.filter((r) => !r.hidden), ...this.footRows];
  }

  private visibleCells(row: HTMLTableRowElement) {
    return [...row.cells].filter((c) => !c.hasAttribute("data-bk-hidden"));
  }

  /** One Tab stop: in cell navigation a cell (or its control), in a treegrid a row. */
  private syncFocus() {
    const table = this.table!;
    const grid = this.navigation === "cell";
    const own = [...table.querySelectorAll<HTMLElement>("[data-bk-tabindex]")].filter((el) => el.closest("bk-table") === this);
    if (!grid && !this.tree) {
      for (const el of own) this.setTab(el, null);
      this.stop = null;
      return;
    }
    const rows = this.gridRows;
    const items: HTMLElement[] = [];
    if (this.tree) items.push(...this.dataRows);
    if (grid) for (const row of rows) for (const c of row.cells) items.push(c, ...this.widgets(c));
    const keep = new Set(items);
    for (const el of own) if (!keep.has(el)) this.setTab(el, null);
    const valid = (el: HTMLElement | null) => !!el && el.isConnected && keep.has(el) && !el.closest("[hidden], [data-bk-hidden]");
    if (!valid(this.stop)) {
      const first = this.tree ? this.dataRows.find((r) => !r.hidden) : rows[0] && this.visibleCells(rows[0])[0];
      this.stop = first ? (this.tree ? first : this.target(first as HTMLTableCellElement)) : null;
    }
    for (const el of items) this.setTab(el, el === this.stop ? 0 : -1);
  }

  /** Moves the Tab stop to `el` and focuses it. */
  private focusStop(el: HTMLElement | null | undefined) {
    if (!el) return;
    if (this.stop && this.stop !== el && this.stop.isConnected) this.setTab(this.stop, -1);
    this.stop = el;
    this.setTab(el, 0);
    el.focus();
  }

  private onFocusIn = (e: FocusEvent) => {
    const el = e.target as HTMLElement;
    if (el.closest?.("bk-table") !== this || el.closest(".bk-table-editor")) return;
    if (this.navigation !== "cell" && !this.tree) return;
    // A click on a cell or a row moves the Tab stop there.
    const cell = el.closest("td, th") as HTMLTableCellElement | null;
    const stop = this.navigation === "cell" && cell ? el : this.tree ? el.closest("tr") : null;
    if (!stop || stop === this.stop || !stop.hasAttribute("data-bk-tabindex")) return;
    if (this.stop?.isConnected) this.setTab(this.stop, -1);
    this.stop = stop as HTMLElement;
    this.setTab(this.stop, 0);
  };

  private onFocusOut = (e: FocusEvent) => {
    this.shiftDown = false;
    const el = e.target as HTMLElement;
    if (this.lift?.mode === "keyboard" && el.classList?.contains("bk-table-handle")) this.endLift(false);
    if (this.editing && el.closest?.(".bk-table-editor") && !this.editing.field.contains(e.relatedTarget as Node | null)) {
      // Leaving the field saves, like a spreadsheet.
      setTimeout(() => this.editing && !this.editing.field.matches(":focus-within") && this.commitEdit(false, false));
    }
  };

  /** Row `i` of the logical grid (header rows, all body rows, footer rows); with `virtual` it renders it first. */
  private async rowAt(i: number): Promise<HTMLTableRowElement | null> {
    const heads = this.headRows;
    if (i < heads.length) return heads[i] ?? null;
    if (this.virtual && this.renderRow) {
      const n = this.rows?.length ?? 0;
      if (i < heads.length + n) {
        const index = i - heads.length;
        this.vc.reveal(index);
        this.requestUpdate();
        await this.updateComplete;
        return lightDom(this)?.querySelector<HTMLTableRowElement>(`:scope > table > tbody > tr[data-bk-index="${index}"]`) ?? null;
      }
      return this.footRows[i - heads.length - n] ?? null;
    }
    return this.gridRows[i] ?? null;
  }

  /** The position of a row in the logical grid and the number of rows. */
  private rowIndex(row: HTMLTableRowElement): [number, number] {
    const heads = this.headRows;
    if (this.virtual && this.renderRow) {
      const n = this.rows?.length ?? 0;
      const total = heads.length + n + this.footRows.length;
      if (heads.includes(row)) return [heads.indexOf(row), total];
      // A detail row has the position of its row.
      const own = row.hasAttribute("data-detail") ? row.previousElementSibling as HTMLTableRowElement | null : row;
      if (own?.dataset.bkIndex !== undefined) return [heads.length + Number(own.dataset.bkIndex), total];
      return [heads.length + n + this.footRows.indexOf(row), total];
    }
    const rows = this.gridRows;
    return [rows.indexOf(row), rows.length];
  }

  private pageRows() {
    const s = this.scroller;
    const row = this.dataRows[0];
    if (!s || !row || s.scrollHeight <= s.clientHeight) return PAGE_ROWS;
    return Math.max(1, Math.floor(s.clientHeight / Math.max(1, row.offsetHeight)) - 1);
  }

  /** Arrow keys, Home, End, Page Up and Down in cell navigation. */
  private async onGridKey(e: KeyboardEvent, cell: HTMLTableCellElement) {
    const row = cell.parentElement as HTMLTableRowElement;
    const rtl = this.matches(":dir(rtl)");
    const ctrl = e.ctrlKey || e.metaKey;
    const cells = this.visibleCells(row);
    const col = cells.indexOf(cell);
    const [r, total] = this.rowIndex(row);
    let toRow = r;
    let toCol = col;
    switch (e.key) {
      case "ArrowRight": toCol = col + (rtl ? -1 : 1); break;
      case "ArrowLeft":
        if (this.tree && col === 0 && row.hasAttribute("data-bk-tree")) {
          e.preventDefault();
          this.focusStop(row);
          return;
        }
        toCol = col + (rtl ? 1 : -1);
        break;
      case "ArrowDown": toRow = r + 1; break;
      case "ArrowUp": toRow = r - 1; break;
      case "Home": toCol = 0; if (ctrl) toRow = 0; break;
      case "End": toCol = Infinity; if (ctrl) toRow = total - 1; break;
      case "PageDown": toRow = r + this.pageRows(); break;
      case "PageUp": toRow = r - this.pageRows(); break;
      default: return;
    }
    e.preventDefault();
    toRow = Math.max(0, Math.min(total - 1, toRow));
    const next = toRow === r ? row : await this.rowAt(toRow);
    if (!next) return;
    const list = this.visibleCells(next);
    const target = list[Math.max(0, Math.min(list.length - 1, toCol))];
    if (target) this.focusStop(this.target(target));
  }

  /** Keys on a focused tree row (the WAI-ARIA treegrid). */
  private onTreeKey(e: KeyboardEvent, row: HTMLTableRowElement) {
    const rows = this.dataRows.filter((r) => !r.hidden);
    const at = rows.indexOf(row);
    const parent = row.hasAttribute("data-bk-parent");
    const open = row.hasAttribute("data-expanded");
    const rtl = this.matches(":dir(rtl)");
    const key = rtl && e.key === "ArrowRight" ? "ArrowLeft" : rtl && e.key === "ArrowLeft" ? "ArrowRight" : e.key;
    switch (key) {
      case "ArrowDown": this.focusStop(rows[at + 1]); break;
      case "ArrowUp": this.focusStop(rows[at - 1]); break;
      case "Home": this.focusStop(rows[0]); break;
      case "End": this.focusStop(rows.at(-1)); break;
      case "ArrowRight":
        if (parent && !open) this.toggleOpen(row, true);
        else if (this.navigation === "cell") this.focusStop(this.target(this.visibleCells(row)[0]));
        break;
      case "ArrowLeft":
        if (parent && open) this.toggleOpen(row, false);
        else {
          const lvl = this.level(row);
          this.focusStop(rows.slice(0, at).reverse().find((r) => this.level(r) < lvl));
        }
        break;
      case "Enter":
        if (!parent) return;
        this.toggleOpen(row);
        break;
      case " ": {
        const box = row.querySelector<BoxLike>(":scope > [data-bk-select] > bk-checkbox");
        if (!box) return;
        box.click();
        break;
      }
      default: return;
    }
    e.preventDefault();
  }

  /* ---- Editing ------------------------------------------------------------------------------ */

  private async startEdit(cell: HTMLTableCellElement) {
    if (this.editing || !cell.hasAttribute("data-editable") || this.navigation !== "cell") return;
    const load = editParts.start();
    if (load) {
      await load;
      if (this.editing) return;
    }
    const head = this.headOf(cell);
    const old = this.cellValue(cell);
    const field = document.createElement(cell.dataset.field === "number" ? "bk-input-number" : "bk-input-text") as unknown as FieldLike;
    field.className = "bk-table-editor";
    field.setAttribute("size", "sm");
    field.setAttribute("aria-label", head ? this.text(head) : "");
    field.value = old;
    cell.setAttribute("data-bk-editing", "");
    cell.append(field);
    this.editing = { cell, field, old };
    await field.updateComplete;
    field.focus();
    const input = field.shadowRoot?.querySelector("input");
    input?.select?.();
  }

  /** Ends the edit: saves (unless `cancel`), then the focus returns to the cell. */
  private commitEdit(cancel: boolean, refocus = true) {
    const edit = this.editing;
    if (!edit) return;
    const { cell, field, old } = edit;
    const value = String(field.value ?? "");
    if (!cancel && field.checkValidity && !field.checkValidity()) {
      field.reportValidity?.();
      return;
    }
    this.editing = null;
    field.remove();
    cell.removeAttribute("data-bk-editing");
    if (refocus) this.focusStop(cell);
    if (cancel || value === old) return;
    const head = this.headOf(cell);
    const row = cell.parentElement as HTMLTableRowElement;
    if (!emitDetail<TableEditDetail>(this, "edit", { key: row.dataset.key, column: head ? this.columnKey(head) : String(cell.cellIndex), value, oldValue: old }, true)) return;
    announce(this.i18n.t("tableCellChanged", { column: head ? this.text(head) : "", value }));
  }

  private onDoubleClick = (e: MouseEvent) => {
    const cell = (e.target as Element | null)?.closest?.("td[data-editable]") as HTMLTableCellElement | null;
    if (cell && cell.closest("bk-table") === this) this.startEdit(cell);
  };

  /* ---- Fields in the cells (`navigation="field"`) ------------------------------------------- */

  /** The fields in a cell that the user can focus now, without a field that contains others (`bk-input-group`). */
  private cellFields(cell: Element) {
    return [...cell.querySelectorAll<HTMLElement>("*")].filter((el) => isCellField(el) && el.closest("td, th") === cell
      && !el.matches(":disabled") && !el.closest("[inert]") && el.checkVisibility() && ![...el.querySelectorAll("*")].some(isCellField));
  }

  /** The column where a cell starts: a cell before it can span more than one. */
  private columnAt(cell: HTMLTableCellElement) {
    return [...cell.parentElement!.children].slice(0, cell.cellIndex).reduce((n, c) => n + (c as HTMLTableCellElement).colSpan, 0);
  }

  /** The field in a column of a row. `nth`: its place in a cell with more than one field. */
  private fieldAt(row: HTMLTableRowElement, column: number, nth: number): HTMLElement | undefined {
    const cell = [...row.cells].find((c) => this.columnAt(c) === column);
    const fields = cell ? this.cellFields(cell) : [];
    return fields[Math.min(nth, fields.length - 1)];
  }

  /** Enter in a field of a cell: to the field above or below. True when the table took the key. */
  private onFieldEnter(e: KeyboardEvent): boolean {
    const field = e.target as HTMLElement & { multiline?: boolean };
    if (this.navigation !== "field" || e.key !== "Enter" || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return false;
    const cell = field.closest?.("td, th") as HTMLTableCellElement | null | undefined;
    const row = cell?.parentElement as HTMLTableRowElement | undefined;
    if (!cell || !row || cell.closest("bk-table") !== this || !isCellField(field) || !this.dataRows.includes(row)) return false;
    const inner = e.composedPath()[0] as HTMLElement;
    // A segment of a time field is editable content too, but the field cancels the key itself.
    if (field.multiline || inner.matches(OWN_ENTER) || (inner.isContentEditable && !e.defaultPrevented)) return false;
    if (!takeEnter(e)) return false;
    void this.moveField(field, inner, row, this.columnAt(cell), Math.max(0, this.cellFields(cell).indexOf(field)), e.shiftKey ? -1 : 1);
    return true;
  }

  private async moveField(field: HTMLElement, inner: HTMLElement, row: HTMLTableRowElement, column: number, nth: number, step: 1 | -1) {
    let next: HTMLElement | undefined;
    if (this.virtual && this.renderRow) {
      // The field fires its `change` before the window moves: its row can leave the DOM.
      inner.blur();
      const heads = this.headRows.length, from = Number(row.dataset.bkIndex), total = this.rows?.length ?? 0;
      const at = async (i: number) => { const r = await this.rowAt(heads + i); return r ? this.fieldAt(r, column, nth) : undefined; };
      for (let i = from + step; !next && i >= 0 && i < total; i += step) next = await at(i);
      next ??= await at(from);
      await (next as { updateComplete?: Promise<unknown> } | undefined)?.updateComplete;
    } else {
      const rows = this.dataRows;
      for (let i = rows.indexOf(row) + step; !next && rows[i]; i += step) next = this.fieldAt(rows[i], column, nth);
      // At the end the focus stays. It leaves the field for a moment, so the field fires its `change`.
      if (!next) {
        inner.blur();
        next = field;
      }
    }
    if (!next?.isConnected) return;
    next.focus();
    const input = deepActiveElement();
    if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) input.select();
  }

  /* ---- Keyboard ----------------------------------------------------------------------------- */

  private onKeydown = (e: KeyboardEvent) => {
    if (this.onFieldEnter(e)) return;
    const target = e.target as HTMLElement | null;
    if (e.defaultPrevented || !target?.closest || target.closest("bk-table") !== this) return;
    if (this.editing && target.closest(".bk-table-editor")) {
      if (e.key === "Enter") { e.preventDefault(); this.commitEdit(false); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); this.commitEdit(true); }
      return;
    }
    // Filter fields, the empty and the error slot are children of the element, not of the table.
    if (!this.table?.contains(target)) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "c") {
      if (target.closest("input, textarea, [contenteditable]") || !document.getSelection()?.isCollapsed) return;
      if ((this.selection && this.keys.size) || this.navigation === "cell") {
        e.preventDefault();
        this.copySelection();
      }
      return;
    }
    if (e.altKey) return;
    const handle = target.closest(".bk-table-resize");
    if (handle && !e.ctrlKey && !e.metaKey && ["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) return this.onHandleKey(e, handle as HTMLElement);
    const grip = target.closest(".bk-table-handle");
    if (grip && this.onLiftKey(e, grip.closest("tr")!)) return;
    const cell = target.closest("td, th") as HTMLTableCellElement | null;
    // A treegrid row has the focus itself.
    if (this.tree && target.localName === "tr" && target.hasAttribute("data-bk-tree")) return this.onTreeKey(e, target as HTMLTableRowElement);
    if (this.navigation === "cell" && cell) {
      if (target === cell && (e.key === "Enter" || e.key === "F2")) {
        if (cell.hasAttribute("data-editable")) { e.preventDefault(); this.startEdit(cell); return; }
        const inner = this.widgets(cell);
        if (inner.length > 1) { e.preventDefault(); inner[0].focus(); return; }
      }
      if (target !== cell && e.key === "Escape" && this.widgets(cell).length > 1) { e.preventDefault(); this.focusStop(cell); return; }
      if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End", "PageDown", "PageUp"].includes(e.key)) {
        if (target !== cell && target.closest("input, textarea, select, [contenteditable]")) return;
        this.onGridKey(e, cell);
      }
      return;
    }
    if (e.ctrlKey || e.metaKey) return;
    if (this.selection !== "single" && this.selection !== "multiple") return;
    const row = target.closest("tr[data-bk-selectable]") as HTMLTableRowElement | null;
    if (!row) return;
    const box = row.querySelector<BoxLike>(":scope > [data-bk-select] > bk-checkbox");
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && target === box) {
      e.preventDefault();
      this.moveSelectionFocus(row, e.key === "ArrowDown" ? 1 : -1);
    }
  };

  /** Arrow Up and Down between the checkboxes of the rows (with `virtual` also into rows out of the DOM). */
  private async moveSelectionFocus(row: HTMLTableRowElement, step: number) {
    let next: HTMLTableRowElement | null | undefined;
    if (this.virtual && this.renderRow && row.dataset.bkIndex !== undefined) {
      const i = Number(row.dataset.bkIndex) + step;
      if (i < 0 || i >= (this.rows?.length ?? 0)) return;
      next = await this.rowAt(this.headRows.length + i);
    } else {
      const rows = this.keyedRows.filter((r) => !r.hidden);
      next = rows[rows.indexOf(row) + step];
    }
    next?.querySelector<HTMLElement>(":scope > [data-bk-select] > bk-checkbox")?.focus();
  }

  /* ---- Cards ---------------------------------------------------------------------------------- */

  /**
   * While the rows lay out as cards: the labels of the values and the marks of the columns with `data-card`. The
   * element sets them only in card mode, so a table keeps the markup of the server. CSS selects a row header (the
   * title of a card) and a cell with its own `data-type="number"` without a mark.
   */
  private syncCards() {
    const head = this.headRow;
    const on = this.cards;
    for (const row of this.querySelectorAll<HTMLTableRowElement>(":scope > table > :is(tbody, tfoot) > tr")) {
      if (row.hasAttribute("data-bk-spacer") || row.hasAttribute("data-detail")) continue;
      // The head row of a group is a heading above its cards: its cells have no labels.
      const groupHead = !!row.querySelector(':scope > th[scope="rowgroup"]');
      for (const c of this.appCells(row)) {
        const th = on && head && !groupHead ? head.cells[c.cellIndex] : null;
        const card = th?.dataset.card;
        const title = card === "title" || (!card && c.localName === "th" && row.parentElement?.localName === "tbody");
        const label = th && !title && card !== "meta" ? this.text(th) : null;
        if (label) { if (c.getAttribute("data-bk-label") !== label) c.setAttribute("data-bk-label", label); }
        else c.removeAttribute("data-bk-label");
        if (card) { if (c.getAttribute("data-bk-card") !== card) c.setAttribute("data-bk-card", card); }
        else c.removeAttribute("data-bk-card");
        // A number stays beside its label: the column has data-type="number" (CSS reads the data-type of a cell).
        const number = on && c.dataset.type !== "number" && th?.dataset.type === "number";
        if (c.hasAttribute("data-bk-number") !== number) c.toggleAttribute("data-bk-number", number);
      }
    }
  }

  /* ---- Yes/no cells and the highlighted column ---------------------------------------------- */

  /** Marks of `data-type="check"` cells and of the column of `th[data-highlight]`, with their hidden texts. */
  private syncMarks() {
    const head = this.headRow;
    const rows = this.columnRows.filter((r) => !r.hasAttribute("data-bk-spacer"));
    const highlight = new Set<number>();
    const checks = new Set<number>();
    if (head) {
      for (const th of this.appCells(head)) {
        const on = th.hasAttribute("data-highlight");
        if (on) highlight.add(th.cellIndex);
        if (th.dataset.type === "check") checks.add(th.cellIndex);
        let note = th.querySelector<HTMLElement>(":scope > [data-bk-note]");
        if (!on) { note?.remove(); continue; }
        if (!note) {
          note = document.createElement("span");
          note.className = "bk-table-sr";
          note.setAttribute("data-bk-note", "");
          th.append(note);
        }
        const text = ` ${th.getAttribute("data-highlight")?.trim() || this.i18n.t("tableRecommended")}`;
        if (note.textContent !== text) note.textContent = text;
      }
    }
    rows.forEach((row, i) => {
      const inHead = row.parentElement?.localName === "thead";
      for (const c of this.appCells(row)) {
        const edge = i === 0 ? "first" : i === rows.length - 1 ? "last" : "";
        if (highlight.has(c.cellIndex)) { if (c.getAttribute("data-bk-highlight") !== edge) c.setAttribute("data-bk-highlight", edge); }
        else c.removeAttribute("data-bk-highlight");
        const check = !inHead && (c.dataset.type ?? (checks.has(c.cellIndex) ? "check" : "")) === "check";
        if (c.hasAttribute("data-bk-check-column") !== check) c.toggleAttribute("data-bk-check-column", check);
        this.syncCheck(c, check);
      }
    });
  }

  /**
   * Shows the value of a yes/no cell as a mark with a hidden text; puts the content of the app in a hidden wrapper.
   * A value that is not yes or no (a text such as "5 GB") stays as it is.
   */
  private syncCheck(cell: HTMLTableCellElement, want: boolean) {
    let mark = cell.querySelector<HTMLElement>(":scope > .bk-table-check");
    let wrap = cell.querySelector<HTMLElement>(":scope > [data-bk-check-value]");
    // A comment (the markers of a template library such as Lit) is not part of the value.
    const raw = want ? (cell.dataset.value ?? [...cell.childNodes].filter((n) => n !== mark && n.nodeType !== Node.COMMENT_NODE).map((n) => n.textContent).join("")) : "";
    const value = raw.trim().toLowerCase();
    const words = [this.i18n.t("tableYes"), this.i18n.t("tableNo")].map((w) => w.toLowerCase());
    const yes = YES.has(value) || value === words[0];
    const on = want && (yes || NO.has(value) || value === words[1]);
    if (!on) {
      if (!mark) return;
      mark.remove();
      wrap?.replaceWith(...wrap.childNodes);
      cell.removeAttribute("data-bk-check");
      return;
    }
    if (!wrap) {
      wrap = document.createElement("span");
      wrap.setAttribute("data-bk-check-value", "");
      wrap.hidden = true;
      cell.append(wrap);
    }
    // Content that the app added since the last pass goes into the wrapper too.
    const loose = [...cell.childNodes].filter((n) => n !== mark && n !== wrap);
    if (loose.length) wrap.append(...loose);
    const state = yes ? "yes" : "no";
    if (!mark) {
      mark = document.createElement("span");
      mark.className = "bk-table-check";
      mark.append(document.createElement("bk-icon"), Object.assign(document.createElement("span"), { className: "bk-table-sr" }));
      cell.prepend(mark);
    }
    const icon = mark.querySelector("bk-icon")!;
    const name = yes ? "check" : "remove";
    if (icon.getAttribute("name") !== name) icon.setAttribute("name", name);
    const text = this.i18n.t(yes ? "tableYes" : "tableNo");
    const sr = mark.querySelector(".bk-table-sr")!;
    if (sr.textContent !== text) sr.textContent = text;
    if (cell.getAttribute("data-bk-check") !== state) cell.setAttribute("data-bk-check", state);
  }

  /* ---- Loading, empty, error -------------------------------------------------------------- */

  private get columnCount() {
    const head = this.headRow;
    return head ? this.visibleCells(head).length : 1;
  }

  /** The skeleton rows of a first load, in a body the element owns. */
  private syncState() {
    const table = this.table!;
    const empty = this.isEmpty;
    if (empty !== this.empty) this.empty = empty;
    let state = table.querySelector<HTMLTableSectionElement>(":scope > tbody[data-bk-state]");
    const want = this.busy && empty ? Math.max(1, this.skeletonRows || 0) : 0;
    if (!want) {
      state?.remove();
      return;
    }
    if (!state) {
      state = document.createElement("tbody");
      state.setAttribute("data-bk-state", "");
      state.setAttribute("aria-hidden", "true");
      table.append(state);
    }
    const cols = this.columnCount;
    if (state.rows.length === want && state.rows[0]?.cells.length === cols) return;
    state.replaceChildren(...Array.from({ length: want }, () => {
      const tr = document.createElement("tr");
      tr.setAttribute("data-bk-skeleton", "");
      for (let i = 0; i < cols; i++) tr.append(Object.assign(document.createElement("td"), { innerHTML: "<bk-skeleton></bk-skeleton>" }));
      return tr;
    }));
  }

  /* ---- Virtual rows --------------------------------------------------------------------------- */

  /** Renders the rows of the window into the body, between two spacer rows of the height of the rows out of view. */
  private renderWindow() {
    const body = this.body;
    if (!body || !this.renderRow) return;
    const items = this.rows ?? [];
    const v = this.vc;
    const before = v.offset;
    const after = Math.max(0, v.total - v.top(v.end));
    const cols = this.columnCount;
    const spacer = (h: number) => html`<tr data-bk-spacer aria-hidden="true"><td colspan=${cols} style=${styleMap({ blockSize: `${h}px` })}></td></tr>`;
    // The detail row of an open item follows its row (with renderDetail and rowKey).
    const details = this.virtualDetails && this.rowKey ? this.openSet : null;
    const item = (r: unknown, i: number) => {
      const key = details ? this.rowKey!(r, i) : undefined;
      const content = key !== undefined && details!.has(key) ? this.renderDetail!(r, i) : nothing;
      const detail = content === nothing || content === null || content === undefined || content === ""
        ? nothing : html`<tr data-detail data-bk-detail=${key!}><td colspan=${cols}>${content}</td></tr>`;
      return itemTemplate(this.renderRow!(r, i), detail);
    };
    const shown = items.slice(v.start, v.end);
    const fields = this.navigation === "field";
    if (fields) this.leaveWindow(v.start, v.end);
    // A row with fields keeps its elements while the window moves, so the focus and the typed text stay in their row.
    const rows = fields ? repeat(shown, (_, j) => v.start + j, (r, j) => item(r, v.start + j)) : shown.map((r, j) => item(r, v.start + j));
    render(html`${before > 0 ? spacer(before) : nothing}${rows}${after > 0 ? spacer(after) : nothing}`, body);
    const h = this.headRows.length;
    let i = v.start;
    for (const row of body.rows) {
      if (row.hasAttribute("data-bk-spacer") || row.hasAttribute("data-detail")) continue;
      row.setAttribute("data-bk-index", String(i));
      row.setAttribute("aria-rowindex", String(h + i + 1));
      if (details && row.dataset.key !== undefined) row.toggleAttribute("data-expanded", details.has(row.dataset.key));
      i++;
    }
    this.detailSizes.disconnect();
    for (const row of body.querySelectorAll<HTMLTableRowElement>(":scope > tr[data-bk-detail]")) if (row.cells[0]) this.detailSizes.observe(row.cells[0]);
    this.syncAll();
  }

  /** A field that has the focus loses it before its row leaves the window: it fires its `change`. */
  private leaveWindow(start: number, end: number) {
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    const i = active && this.contains(active) ? active.closest<HTMLElement>("tr[data-bk-index]")?.dataset.bkIndex : undefined;
    if (i !== undefined && (Number(i) < start || Number(i) >= end)) (deepActiveElement() as HTMLElement | null)?.blur();
  }

  private clearWindow() {
    const body = this.body;
    if (body) render(nothing, body);
  }

  /* ---- Size --------------------------------------------------------------------------------- */

  private measure(): () => void {
    const s = this.scroller;
    const scrolling = !!s && (s.scrollWidth > s.clientWidth + 1 || s.scrollHeight > s.clientHeight + 1);
    const inline = !!s && s.scrollWidth > s.clientWidth + 1;
    // A sticky head and foot cover rows: the scroll padding keeps a focused cell clear of them (WCAG 2.4.11).
    const thead = lightDom(this)?.querySelector<HTMLElement>(":scope > table > thead");
    const tfoot = lightDom(this)?.querySelector<HTMLElement>(":scope > table > tfoot");
    const pad = this.stickyHeader && thead ? `${thead.offsetHeight}px` : "";
    const padEnd = this.stickyFooter && tfoot ? `${tfoot.offsetHeight}px` : "";
    // Cards: the width of the element against the token (a probe resolves it to px).
    const probe = this.renderRoot.querySelector<HTMLElement>(".probe");
    const cards = this.responsive === "cards" && !!probe && this.clientWidth > 0 && this.clientWidth < parseFloat(getComputedStyle(probe).marginInlineStart);
    const pins = this.readPins();
    return () => this.applyMeasure({ scrolling, inline, pad, padEnd, cards, pins });
  }

  private applyMeasure({ scrolling, inline, pad, padEnd, cards, pins }: { scrolling: boolean; inline: boolean; pad: string; padEnd: string; cards: boolean; pins: () => void }) {
    if (scrolling !== this.scrolling) this.scrolling = scrolling;
    // Sideways only: the line at the edge of a pinned column shows while columns pass beneath it.
    if (inline) this.internals.states.add("scrolls-inline");
    else this.internals.states.delete("scrolls-inline");
    const s = this.scroller;
    if (s && s.style.scrollPaddingBlockStart !== pad) s.style.scrollPaddingBlockStart = pad;
    if (s && s.style.scrollPaddingBlockEnd !== padEnd) s.style.scrollPaddingBlockEnd = padEnd;
    pins();
    if (cards !== this.cards) {
      if (cards) this.internals.states.add("cards");
      else this.internals.states.delete("cards");
      this.syncAll();
      this.requestUpdate();
      // The select of the card sort loads only when a sortable table shows cards.
      if (cards && this.sortable) void cardSortParts.start();
    }
    this.syncDetailSpans();
  }

  private get regionName() {
    const caption = lightDom(this)?.querySelector(":scope > table > caption")?.textContent?.replace(/\s+/g, " ").trim();
    return this.label || caption || this.i18n.t("table");
  }

  render() {
    const column = this.menuColumn ? this.text(this.menuColumn) : "";
    const filters = this.filterItems;
    const error = this.hasError;
    const empty = this.empty && !this.busy && !error && this.slots.has("empty");
    const filterHead = this.filterKey ? this.headRow && this.appCells(this.headRow).find((c) => c.dataset.filter === this.filterKey) : null;
    const filterName = this.i18n.t("tableFilterColumn", { column: filterHead ? this.text(filterHead) : "" });
    const sorts = this.sortable && this.cards && this.headRow
      ? this.appCells(this.headRow).filter((th) => th.dataset.sort).map((th) => ({ key: th.dataset.sort!, text: this.text(th) || th.dataset.sort! }))
      : [];
    const desc = this.sortDir === "desc";
    return html`${sorts.length ? html`<div class="card-sort" part="card-sort">
      <bk-select size="sm" label-position="start" label=${this.i18n.t("tableSortBy")} placeholder=${this.sortKey ? nothing : this.i18n.t("tableSortBy")}
        .value=${this.sortKey ?? ""} @input=${(e: Event) => e.stopPropagation()} @change=${this.onCardSort}>
        ${sorts.map((c) => html`<option value=${c.key}>${c.text}</option>`)}
      </bk-select>
      <bk-button size="sm" variant="outline" icon=${desc ? "arrow-down" : "arrow-up"} ?disabled=${!this.sortKey}
        label=${this.i18n.t(desc ? "tableSortAscending" : "tableSortDescending")} @click=${this.onCardSortDir}></bk-button>
    </div>` : nothing}
    ${filters.length ? html`<bk-filter-bar class="filter-bar" part="filter-bar" .items=${filters}
        @remove=${this.onFilterRemove} @clear=${this.onFilterClear}></bk-filter-bar>` : nothing}
    <div class="frame bk-edges">
      <div class="scroller bk-edges-viewport" part="scroller" tabindex=${this.scrolling ? "0" : nothing} ?inert=${this.busyState.inert && !this.empty}
        role=${this.scrolling ? "region" : nothing} aria-label=${this.scrolling ? this.regionName : nothing}>
        <slot @slotchange=${() => { this.observedTable = null; this.observe(); }}></slot>
        <div class="state" part="state" ?hidden=${!error && !empty}>
          <div role="alert" ?hidden=${!error}><slot name="error"></slot></div>
          <div ?hidden=${!empty}><slot name="empty"></slot></div>
        </div>
        ${this.virtual ? html`<div class="sentinel"></div>` : nothing}
      </div>
      ${this.cards ? nothing : scrollEdges("inline")}
      ${this.empty ? nothing : this.busyState.veil()}
    </div>
    ${this.responsive === "cards" ? html`<div class="probe" aria-hidden="true"></div>` : nothing}
    ${this.resizable ? html`<bk-menu-context class="column-menu" exportparts="menu: column-menu"
        label=${this.i18n.t(this.menuKind === "resize" ? "tableResizeColumn" : "tableColumnMenu", { column })}
        @select=${this.onColumnMenu} @close=${this.onColumnMenuClose}>
      ${this.menuColumn ? (this.menuKind === "resize" ? this.resizeItems() : this.columnItems(this.menuColumn)) : this.resizeItems()}
    </bk-menu-context>` : nothing}
    ${this.filterable ? html`<div class="filter-anchor"><bk-popover class="filter-popover" part="filter-popover" label=${filterName} @close=${this.onFilterClose}>
      <div class="filter-body">
        ${this.filterKey ? html`<slot name=${`filter-${this.filterKey}`}></slot>` : nothing}
        <div class="filter-actions">
          <bk-button variant="ghost" size="sm" @click=${() => this.onFilterApply(true)}>${this.i18n.t("tableFilterClear")}</bk-button>
          <bk-button variant="solid" size="sm" @click=${() => this.onFilterApply(false)}>${this.i18n.t("tableFilterApply")}</bk-button>
        </div>
      </div>
    </bk-popover></div>` : nothing}
    ${this.reorderable ? handleMenu(this.handleRow ? this.i18n.t("sortableHandle", { item: this.rowName(this.handleRow) }) : "", this.rowActions) : nothing}`;
  }
}

define("bk-table", BkTable);

declare global {
  interface HTMLElementTagNameMap { "bk-table": BkTable; }
}
