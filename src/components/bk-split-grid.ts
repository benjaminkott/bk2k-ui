import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { styleMap } from "../internal/style-map.js";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { StateController } from "../internal/state.js";
import { base, grip } from "../internal/styles.js";
import { mutationObserver, resizeObserver, lightDom } from "../internal/server.js";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const MOVE_MS = 260;
const ENTER_MS = 220;
const LEAVE_MS = 150;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

export interface SplitGridResizeDetail {
  /** The column widths as fractions of the available space (adding up to 1), the same shape as `<bk-split>`. */
  sizes: number[];
  /** The row heights as fractions of the available space (adding up to 1); `[1]` for one row. */
  rowSizes: number[];
}

type Axis = "col" | "row";
/** One divider: the boundary `index` between two tracks of `axis`, drawn across the tracks `from` to `to` of the other axis. */
interface Segment { axis: Axis; index: number; from: number; to: number }

const parseSizes = (v: string | null) =>
  v ? v.split(/[\s,]+/).map((x) => parseFloat(x)).filter((x) => Number.isFinite(x)) : undefined;
const valid = (v: unknown, n: number): v is number[] =>
  Array.isArray(v) && v.length === n && v.every((x) => typeof x === "number" && x > 0);
const normalize = (v: number[]) => {
  const sum = v.reduce((a, b) => a + b, 0);
  return v.map((x) => x / sum);
};
const even = (n: number) => Array<number>(n).fill(1 / n);
const sum = (v: number[], end: number) => v.slice(0, end).reduce((a, b) => a + b, 0);
/*
 * Track positions in a box whose `count` tracks share 100% and are separated by the gap. `fr` holds
 * the share of each track; tracks beyond `count` (rows that scroll) continue with the same size.
 */
const at = (e: number, k: number, count: number) => `calc(${e * 100}% + var(--_bk-split-grid-gap) * ${k - e * (count - 1)})`;
/** Where track `k` starts. */
const trackStart = (fr: number[], k: number, count = fr.length) => at(sum(fr, k), k, count);
/** Where track `k` ends. */
const trackEnd = (fr: number[], k: number, count = fr.length) => at(sum(fr, k + 1), k, count);
/** The middle of the gap after track `k`. */
const gapMiddle = (fr: number[], k: number) => at(sum(fr, k + 1), k + 0.5, fr.length);

/**
 * Split grid: panes of the same rank, side by side in columns and rows that fill the element, as a
 * tiling window manager shows windows (several conversations, documents or logs at once). Each pane
 * scrolls inside. The user drags the dividers between the columns. It is the two-dimensional version of
 * `<bk-split>`.
 *
 * A layout: it draws no surface. Put a container in each pane (`<bk-surface layered padding="0">`).
 * For cards on a page that scrolls (a dashboard), use `<bk-grid>` (or `<bk-sortable orientation="grid">`).
 *
 * ```html
 * <bk-split-grid min="360" areas="a b, a c" default-sizes="3 2" stack-below="640" persist-key="review">
 *   <bk-surface layered padding="0">…</bk-surface>
 *   <bk-surface layered padding="0">…</bk-surface>
 *   <bk-surface layered padding="0">…</bk-surface>
 * </bk-split-grid>
 * ```
 *
 * - **Columns.** By default a row contains as many panes as fit at `min` px, the other panes move into
 *   the next row, and all rows share the height. `cols` sets the number of columns, `rows` the
 *   number of rows that share the height (more rows scroll). A short last row leaves the rest of the row empty.
 * - **Areas.** `areas` arranges the panes by a template, one row of letters per row, rows
 *   separated by commas (`"a b, a c"`: the first pane spans two rows on the left). The letters match
 *   the panes in the order of their first appearance. A template with more columns than fit, or with a different number
 *   of letters than panes, is not used: the layout of rows above applies instead. To offer layouts, the app
 *   sets `areas` (or `cols`) from a `bk-segmented`.
 * - **Sizes.** The gap between two panes is a divider, between columns and between rows. It runs only
 *   where two panes meet: in `"a a, b c"` the line between the columns stops at `a`. Drag it, or
 *   focus it and use the arrow keys (Shift: 10 %), Home and End. A double click resets the
 *   columns to `default-sizes` and the rows to `default-row-sizes` (equal sizes without them). `sizes`
 *   and `row-sizes` contain the current sizes as fractions. Set them to restore sizes (the grid ignores a list of
 *   another length). Every column is at least `min` px wide and every row at least `min-row` px high. When the
 *   sizes do not allow that, the panes scroll. Rows are resizable while they share the height
 *   (no `rows`, or `rows` equal to the number of rows). `persist-key` saves the sizes in the app
 *   state, one entry per layout (`split-grid:<persist-key>:<areas or column count>`, `…:rows:<rows>`).
 * - **Zoom.** A pane with `data-zoomed` fills the element. The other panes are hidden until the pane loses `data-zoomed`.
 * - **Motion.** Panes move to their new place when the layout or the panes change. A new pane
 *   grows in. `leave(panes)` fades panes out before the app removes them. With reduced motion there is no motion.
 * - Below `stack-below` px of width the panes stack in one column, each at least
 *   `--bk-split-grid-stack-min` high, and scroll.
 *
 * Give the element a height (`flex: 1` in a column, or a block size). In a `<bk-pane>` or a `<bk-panel>` it fills
 * the rest by itself. It scrolls when the panes
 * need more room than it has; while it does, its scroll area is focusable and named (a region,
 * `label`), so the keyboard can scroll it.
 *
 * i18n keys: `resizeColumn` and `resizeRow` (divider names, `{index}` = number of the column or the
 * row before it); override them per instance with `resize-label` and `resize-row-label`. `content` (name of the scroll area); override it with `label`.
 *
 * @slot - The panes: element children that are not `hidden`.
 * @csspart scroller - The scroll area around the panes.
 * @csspart cell - The box of one pane (moves and animates).
 * @csspart divider - Each divider between two columns or two rows (the focusable separator).
 * @cssprop --bk-split-grid-gap - Space between panes (default --bk-space-components). The dividers are in it.
 * @cssprop --bk-split-grid-inset - Space inside the edge, so the panes' shadows and rings are not cut off (default --bk-space-1).
 * @cssprop --bk-split-grid-stack-min - Smallest height of a pane while the panes stack (default 480px).
 * @cssprop --bk-split-grid-divider-color - Line of a hovered divider (default --bk-line-hover).
 * @cssprop --bk-split-grid-divider-active - Line of a divider while it is dragged or has keyboard focus (default --bk-accent-solid).
 * @cssprop --bk-split-grid-divider-width - Thickness of the line (default 3px).
 * @cssprop --bk-split-grid-divider-inset - Distance of the line from the ends of its divider (default --bk-space-5).
 * @fires {CustomEvent<SplitGridResizeDetail>} resize - When the user moves a divider (once per frame) and when the number of columns that fit changes; `detail` `{ sizes, rowSizes }` (fractions of the available space).
 * @fires {CustomEvent<SplitGridResizeDetail>} change - When the user finishes resizing or resets the columns or the rows; `detail` `{ sizes, rowSizes }` (fractions of the available space).
 *
 * @keyboard ←, → - On a divider between columns: move it by 1 % (with Shift: 10 %), in the writing direction.
 * @keyboard ↑, ↓ - On a divider between rows: move it by 1 % (with Shift: 10 %).
 * @keyboard Home, End - On a divider: make the column or the row before it as small or as large as `min` or `min-row` allows.
 * @a11y Each divider is a focusable `separator` (`aria-orientation` `vertical` between columns, `horizontal` between rows) with a name (`resizeColumn`, `resizeRow`) and its value in percent. While the panes scroll, the scroll area is a focusable, named `region`.
 *
 * @tag bk-split-grid
 */
export class BkSplitGrid extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };

  static properties = {
    min: { type: Number, reflect: true, useDefault: true },
    cols: { type: Number, reflect: true, useDefault: true },
    rows: { type: Number, reflect: true, useDefault: true },
    areas: { reflect: true },
    sizes: { converter: { fromAttribute: parseSizes, toAttribute: (v: number[] | undefined) => v?.join(" ") } },
    defaultSizes: { attribute: "default-sizes", converter: { fromAttribute: parseSizes } },
    rowSizes: { attribute: "row-sizes", converter: { fromAttribute: parseSizes, toAttribute: (v: number[] | undefined) => v?.join(" ") } },
    defaultRowSizes: { attribute: "default-row-sizes", converter: { fromAttribute: parseSizes } },
    minRow: { type: Number, attribute: "min-row", reflect: true, useDefault: true },
    stackBelow: { type: Number, attribute: "stack-below", reflect: true, useDefault: true },
    persistKey: { attribute: "persist-key" },
    resizeLabel: { attribute: "resize-label" },
    resizeRowLabel: { attribute: "resize-row-label" },
    label: {},
    scrolling: { state: true },
    fit: { state: true },
    fr: { state: true },
    rfr: { state: true },
  };

  /** Smallest width of a column, in px. Default 320. */
  declare min: number;
  /** Number of columns; 0 (default) fits as many as `min` allows. */
  declare cols: number;
  /** Number of rows that share the height; 0 (default) lets all rows share it. */
  declare rows: number;
  /** A layout template: one row of letters per row, rows separated by commas ("a b, a c"). */
  declare areas: string | undefined;
  /** The column widths as fractions; after the user resizes, the current ones. */
  declare sizes: number[] | undefined;
  /** The widths a double click on a divider goes back to (default equal widths). */
  declare defaultSizes: number[] | undefined;
  /** The row heights as fractions; after the user resizes, the current ones. */
  declare rowSizes: number[] | undefined;
  /** The heights a double click on a divider between rows goes back to (default equal heights). */
  declare defaultRowSizes: number[] | undefined;
  /** Smallest height of a row while the rows share the height, in px. Default 160. */
  declare minRow: number;
  /** Below this width in px the panes stack in one column. Default 0 (never). */
  declare stackBelow: number;
  /** Keeps the widths in the app state (entry `split-grid:<persist-key>:<layout>`). */
  declare persistKey: string | undefined;
  /** Name of the dividers, `{index}` = the column before it (default the i18n `resizeColumn`). */
  declare resizeLabel: string | undefined;
  /** Name of the dividers between rows, `{index}` = the row before it (default the i18n `resizeRow`). */
  declare resizeRowLabel: string | undefined;
  /** Accessible name of the scroll area while it scrolls (default: i18n `content`). */
  declare label: string | undefined;
  private declare scrolling: boolean;
  /** How many columns of `min` px fit the width; 0 until measured. */
  declare fit: number;
  private declare fr: number[];
  private declare rfr: number[];

  private i18n = new LocalizeController(this);
  private stored = new StateController<number[]>(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}`);
  private storedRows = new StateController<number[]>(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}:rows:${this.rowCount}`);
  /** Width of the element, measured by the resize observer. */
  private width = 0;
  /** The gap between columns in px, measured with the width. */
  private gapPx = 0;
  /** Where each pane's cell was before the panes changed; animations start there. */
  private lastBoxes: Map<Element, DOMRect> | null = null;
  /** A divider drag, while it lasts. */
  private resizing = false;

  constructor() {
    super();
    this.min = 320;
    this.minRow = 160;
    this.cols = 0;
    this.rows = 0;
    this.stackBelow = 0;
    this.fit = 0;
    this.fr = [];
    this.rfr = [];
    this.scrolling = false;
  }

  /** The panes: element children that are not hidden. */
  get panes(): HTMLElement[] {
    return [...(lightDom(this)?.children ?? [])].filter((el): el is HTMLElement =>
      el instanceof HTMLElement && !el.hidden && !["TEMPLATE", "SCRIPT", "STYLE"].includes(el.tagName));
  }

  private get zoomedPane() {
    return this.panes.find((t) => t.hasAttribute("data-zoomed")) ?? null;
  }

  private get stacked() {
    return this.stackBelow > 0 && this.width > 0 && this.width < this.stackBelow;
  }

  /** The template's rows, when it applies to the panes and the width. */
  private get template(): string[] | null {
    const rows = (this.areas ?? "").split(",").map((r) => r.trim().replace(/\s+/g, " ")).filter(Boolean);
    if (!rows.length || this.zoomedPane || this.stacked) return null;
    const width = rows[0].split(" ").length;
    if (rows.some((r) => r.split(" ").length !== width)) return null;
    if (this.letters(rows).length !== this.panes.length) return null;
    if (this.fit && width > this.fit) return null;
    return rows;
  }

  private letters(rows: string[]) {
    return [...new Set(rows.join(" ").split(" "))];
  }

  /** The number of columns in use. */
  get columnCount(): number {
    const n = this.panes.length;
    if (!n || this.zoomedPane || this.stacked) return 1;
    const t = this.template;
    if (t) return t[0].split(" ").length;
    if (this.cols > 0) return Math.min(this.cols, n);
    if (this.rows > 0) return Math.ceil(n / Math.min(this.rows, n));
    return Math.max(1, this.fit ? Math.min(n, this.fit) : n);
  }

  /** The number of rows in use. */
  get rowCount(): number {
    const n = this.panes.length;
    if (!n || this.zoomedPane || this.stacked) return 1;
    return this.template?.length ?? Math.ceil(n / this.columnCount);
  }

  /** The rows share the height (and so can be resized): no `rows`, or `rows` equal to the rows in use. */
  private get rowsShare() {
    const r = this.rowCount;
    return r > 1 && (this.rows <= 0 || this.rows === r);
  }

  /** The pane index in each cell of the layout (-1: empty), or null while one pane fills it. */
  private get matrix(): number[][] | null {
    if (this.zoomedPane || this.stacked || !this.panes.length) return null;
    const t = this.template;
    if (t) {
      const letters = this.letters(t);
      return t.map((r) => r.split(" ").map((l) => letters.indexOf(l)));
    }
    const c = this.columnCount, n = this.panes.length;
    return Array.from({ length: this.rowCount }, (_, r) => Array.from({ length: c }, (_, k) => (r * c + k < n ? r * c + k : -1)));
  }

  /** The dividers: each boundary between two tracks, in runs where two different panes meet. */
  private segments(): Segment[] {
    const m = this.matrix;
    if (!m) return [];
    const rows = m.length, cols = m[0].length;
    const out: Segment[] = [];
    const runs = (axis: Axis, index: number, length: number, meets: (k: number) => boolean) => {
      let from = -1;
      for (let k = 0; k <= length; k++) {
        if (k < length && meets(k)) {
          if (from < 0) from = k;
        } else if (from >= 0) {
          out.push({ axis, index, from, to: k - 1 });
          from = -1;
        }
      }
    };
    const differ = (a: number, b: number) => a !== b && (a >= 0 || b >= 0);
    for (let i = 0; i < cols - 1; i++) runs("col", i, rows, (r) => differ(m[r][i], m[r][i + 1]));
    if (this.rowsShare) for (let j = 0; j < rows - 1; j++) runs("row", j, cols, (c) => differ(m[j][c], m[j + 1][c]));
    return out;
  }

  private get layoutKey() {
    return this.template?.join(",") ?? String(this.columnCount);
  }

  private defaults(axis: Axis) {
    const n = axis === "col" ? this.columnCount : this.rowCount;
    const want = axis === "col" ? this.defaultSizes : this.defaultRowSizes;
    return valid(want, n) ? normalize(want) : even(n);
  }

  private mutations = mutationObserver(() => this.requestUpdate());

  private sizer = resizeObserver(([entry]) => {
    this.width = entry.contentRect.width;
    const grid = this.renderRoot.querySelector<HTMLElement>(".grid");
    this.gapPx = (grid && parseFloat(getComputedStyle(grid).columnGap)) || 0;
    const fit = Math.max(1, Math.floor((this.width + this.gapPx) / (this.min + this.gapPx)));
    if (fit !== this.fit) {
      this.fit = fit;
      this.updateComplete.then(() => this.emitSizes("resize"));
    } else this.requestUpdate();
    this.measure();
  });

  /** Height of the grid, measured by its resize observer (the room of the rows). */
  private gridHeight = 0;

  /** The grid changes size with its panes: that can start or end the scrolling. */
  private gridSizer = resizeObserver(([entry]) => {
    const height = entry.contentRect.height;
    if (Math.abs(height - this.gridHeight) > 0.5) {
      this.gridHeight = height;
      this.requestUpdate();
    }
    this.measure();
  });

  private measure() {
    const el = this.renderRoot.querySelector<HTMLElement>(".scroller");
    if (!el) return;
    const scrolling = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    if (scrolling !== this.scrolling) this.scrolling = scrolling;
  }

  protected firstUpdated() {
    this.gridSizer.observe(this.renderRoot.querySelector(".grid")!);
  }

  connectedCallback() {
    super.connectedCallback();
    this.mutations.observe(this, { childList: true, attributes: true, subtree: false, attributeFilter: ["hidden"] });
    this.observePanes();
    this.sizer.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.mutations.disconnect();
    this.paneObserver.disconnect();
    this.sizer.disconnect();
    this.gridSizer.disconnect();
  }

  /** Watches `data-zoomed` and `hidden` on the panes themselves. */
  private paneObserver = mutationObserver(() => this.requestUpdate());
  private observePanes() {
    this.paneObserver.disconnect();
    for (const el of this.children) this.paneObserver.observe(el, { attributes: true, attributeFilter: ["data-zoomed", "hidden"] });
  }

  /** The order and the set of panes last rendered, to tell when they changed. */
  private shown: HTMLElement[] = [];
  private shownZoom: Element | null = null;
  private shownCols = 0;
  private shownRows = 0;

  protected willUpdate(changed: PropertyValues<this>) {
    const panes = this.panes;
    const zoom = this.zoomedPane;
    const moved = panes.length !== this.shown.length || panes.some((t, i) => t !== this.shown[i]) || zoom !== this.shownZoom;
    if (moved) this.observePanes();
    const n = this.columnCount;
    const r = this.rowCount;
    if (!this.resizing) {
      const want = this.stored.value ?? this.sizes;
      this.fr = valid(want, n) ? normalize(want) : this.defaults("col");
      const wantRows = this.storedRows.value ?? this.rowSizes;
      this.rfr = valid(wantRows, r) ? normalize(wantRows) : this.defaults("row");
    }
    if (this.hasUpdated && (moved || n !== this.shownCols || r !== this.shownRows || changed.has("areas") || changed.has("rows") || changed.has("cols"))) this.lastBoxes = this.boxes();
    this.shown = panes;
    this.shownZoom = zoom;
    this.shownCols = n;
    this.shownRows = r;
  }

  protected updated() {
    const cells = this.cells();
    cells.forEach(([pane, cell]) => {
      const slot = cell.querySelector("slot")!;
      if (slot.assignedElements()[0] !== pane) slot.assign(pane);
    });
    const before = this.lastBoxes;
    this.lastBoxes = null;
    this.measure();
    if (!before || calm()) return;
    for (const [pane, cell] of cells) {
      if (cell.hidden) continue;
      const now = cell.getBoundingClientRect();
      const was = before.get(pane);
      if (!was) {
        cell.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: ENTER_MS, easing: EASE });
        continue;
      }
      const dx = was.left - now.left;
      const dy = was.top - now.top;
      const sx = now.width ? was.width / now.width : 1;
      const sy = now.height ? was.height / now.height : 1;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) continue;
      cell.animate([{ transformOrigin: "top left", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
        { transformOrigin: "top left", transform: "none" }], { duration: MOVE_MS, easing: EASE });
    }
    // A moving pane's transform changes the overflow: measure again once the motion is over.
    const motion = (this.renderRoot as ShadowRoot).getAnimations();
    if (motion.length) Promise.all(motion.map((m) => m.finished.catch(() => undefined))).then(() => this.measure());
  }

  /** The rendered cells with their panes. */
  private cells(): [HTMLElement, HTMLElement][] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".cell")].map((cell, i) => [this.shown[i], cell]);
  }

  private boxes() {
    return new Map(this.cells().filter(([, c]) => !c.hidden).map(([t, c]) => [t as Element, c.getBoundingClientRect()]));
  }

  /**
   * Fades the given panes out. Await it before you remove the panes, so they leave with motion. It resolves
   * at once with reduced motion. If a pane stays, it shows again after a moment.
   */
  async leave(panes: Element[]): Promise<void> {
    if (calm()) return;
    const going = this.cells().filter(([t]) => panes.includes(t));
    const anims = going.map(([, cell]) => cell.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }],
      { duration: LEAVE_MS, easing: "ease-in", fill: "forwards" }));
    await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
    setTimeout(() => anims.forEach((a) => a.cancel()), 500);
  }

  private emitSizes(type: "resize" | "change") {
    emitDetail<SplitGridResizeDetail>(this, type, { sizes: [...this.fr], rowSizes: [...this.rfr] });
  }

  /** Ends a change of the sizes by the user: keep them, reflect them into `sizes` or `row-sizes`, fire `change`. */
  private commit(axis: Axis) {
    if (axis === "col") {
      this.sizes = [...this.fr];
      if (this.persistKey) this.stored.set([...this.fr]);
    } else {
      this.rowSizes = [...this.rfr];
      if (this.persistKey) this.storedRows.set([...this.rfr]);
    }
    this.emitSizes("change");
  }

  /* ---------------------------------------------------------------- dividers */

  private tracks(axis: Axis) {
    return axis === "col" ? this.fr : this.rfr;
  }

  /** The room the tracks of `axis` share, in px. */
  private room(axis: Axis) {
    const grid = this.renderRoot.querySelector<HTMLElement>(".grid");
    const box = grid?.getBoundingClientRect();
    const size = axis === "col" ? box?.width ?? this.width : box?.height ?? 0;
    return Math.max(1, size - this.gapPx * (this.tracks(axis).length - 1));
  }

  /** Bounds of the track before divider i, as fractions: each of the pair keeps its minimum (or half the pair). */
  private bounds(axis: Axis, i: number, room: number) {
    const fr = this.tracks(axis);
    const pair = fr[i] + fr[i + 1];
    const min = Math.min((axis === "col" ? this.min : this.minRow) / room, pair / 2);
    return { pair, lo: min, hi: pair - min };
  }

  private setBorder(axis: Axis, i: number, size: number, room: number) {
    const { pair, lo, hi } = this.bounds(axis, i, room);
    const first = Math.min(Math.max(size, lo), hi);
    const next = [...this.tracks(axis)];
    next[i] = first;
    next[i + 1] = pair - first;
    if (axis === "col") this.fr = next;
    else this.rfr = next;
  }

  private dividerOf(e: Event) {
    const el = e.currentTarget as HTMLElement;
    return { el, axis: el.dataset.axis as Axis, i: Number(el.dataset.index) };
  }

  private onDividerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    const { el: handle, axis, i } = this.dividerOf(e);
    const grid = this.renderRoot.querySelector<HTMLElement>(".grid")!;
    const box = grid.getBoundingClientRect();
    const rtl = this.matches(":dir(rtl)");
    const room = this.room(axis);
    const start = sum(this.tracks(axis), i);
    let captured = true;
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      captured = false; // synthetic pointer (tests): follow it on the window instead
    }
    const target: EventTarget = captured ? handle : window;
    this.resizing = true;
    this.setAttribute("resizing", axis);
    handle.classList.add("active");
    let frame = 0;
    let pending: number | null = null;
    const flush = () => {
      frame = 0;
      if (pending === null) return;
      this.setBorder(axis, i, pending, room);
      pending = null;
      this.emitSizes("resize");
    };
    const move = (ev: Event) => {
      const pe = ev as PointerEvent;
      if (pe.pointerId !== e.pointerId) return;
      const at = axis === "row" ? pe.clientY - box.top : rtl ? box.right - pe.clientX : pe.clientX - box.left;
      pending = (at - this.gapPx * (i + 0.5)) / room - start;
      frame ||= requestAnimationFrame(flush);
    };
    const end = (ev: Event) => {
      if ((ev as PointerEvent).pointerId !== undefined && (ev as PointerEvent).pointerId !== e.pointerId) return;
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
      if (frame) cancelAnimationFrame(frame);
      flush();
      this.resizing = false;
      this.removeAttribute("resizing");
      handle.classList.remove("active");
      this.commit(axis);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
    if (captured) handle.addEventListener("lostpointercapture", end, { once: true });
  }

  private onDividerKey(e: KeyboardEvent) {
    const { axis, i } = this.dividerOf(e);
    const rtl = this.matches(":dir(rtl)");
    const room = this.room(axis);
    const { lo, hi } = this.bounds(axis, i, room);
    const step = e.shiftKey ? 0.1 : 0.01;
    const fr = this.tracks(axis);
    const size = fr[i];
    const before = fr.join();
    const less = axis === "row" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const more = axis === "row" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    switch (e.key) {
      case less: this.setBorder(axis, i, size - step, room); break;
      case more: this.setBorder(axis, i, size + step, room); break;
      case "Home": this.setBorder(axis, i, lo, room); break;
      case "End": this.setBorder(axis, i, hi, room); break;
      default: return;
    }
    e.preventDefault();
    if (this.tracks(axis).join() === before) return;
    this.emitSizes("resize");
    this.commit(axis);
  }

  private onDividerReset(e: Event) {
    const { axis } = this.dividerOf(e);
    const next = this.defaults(axis);
    if (next.join() === this.tracks(axis).join()) return;
    if (axis === "col") this.fr = next;
    else this.rfr = next;
    this.commit(axis);
  }

  private dividerLabel(axis: Axis, index: number) {
    const own = axis === "col" ? this.resizeLabel : this.resizeRowLabel;
    return own ? own.replace("{index}", String(index)) : this.i18n.t(axis === "col" ? "resizeColumn" : "resizeRow", { index });
  }

  static styles = [base, grip, css`
    :host {
      --_bk-split-grid-gap: var(--bk-split-grid-gap, var(--bk-space-components));
      display: flex; min-width: 0; min-height: 0;
    }
    .scroller {
      flex: 1; display: flex; min-width: 0; min-height: 0; overflow: auto; outline: none;
      padding: var(--bk-split-grid-inset, var(--bk-space-1));
    }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing="row"]) { cursor: row-resize; }
    :host([resizing]) .cell { pointer-events: none; }
    .grid { position: relative; flex: 1; min-width: 0; min-height: 0; display: grid; gap: var(--_bk-split-grid-gap); grid-auto-rows: minmax(0, 1fr); }
    .grid.stacked { grid-auto-rows: minmax(var(--bk-split-grid-stack-min, 480px), 1fr); }
    .cell { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    .cell[hidden] { display: none; }
    ::slotted(*) { flex: 1; min-width: 0; min-height: 0; }

    /* The gap between two panes is the grip; its line shows while hovered, focused or dragged. */
    .divider { position: absolute; z-index: 4; touch-action: none; outline: none; --_bk-grip-color: var(--bk-split-grid-divider-active, var(--bk-accent-solid)); }
    .divider.col { inline-size: var(--_bk-split-grid-gap); translate: -50% 0; cursor: col-resize; }
    :host(:dir(rtl)) .divider.col { translate: 50% 0; }
    .divider.row { block-size: var(--_bk-split-grid-gap); translate: 0 -50%; cursor: row-resize; }
    .divider::after {
      content: ""; position: absolute; border-radius: var(--bk-radius-full);
      background: transparent; transition: background-color var(--bk-duration-fast) var(--bk-ease);
    }
    .divider.col::after {
      inset-block: var(--bk-split-grid-divider-inset, var(--bk-space-5)); left: 50%;
      inline-size: var(--bk-split-grid-divider-width, 3px); translate: -50% 0;
    }
    .divider.row::after {
      inset-inline: var(--bk-split-grid-divider-inset, var(--bk-space-5)); top: 50%;
      block-size: var(--bk-split-grid-divider-width, 3px); translate: 0 -50%;
    }
    @media (hover: hover) { .divider:hover::after { background: var(--bk-split-grid-divider-color, var(--bk-line-hover)); } }
    .divider.active::after, .divider:focus-visible::after { background: var(--bk-split-grid-divider-active, var(--bk-accent-solid)); }
    @media (prefers-reduced-motion: reduce) { .divider::after { transition: none; } }
    @media (forced-colors: active) {
      .divider.active::after, .divider:focus-visible::after { background: Highlight; }
    }
  `];

  render() {
    const panes = this.shown;
    const zoom = this.shownZoom;
    const stacked = this.stacked;
    const n = this.columnCount;
    const r = this.rowCount;
    const areas = this.template;
    const letters = areas ? this.letters(areas) : [];
    const fr = this.fr.length === n ? this.fr : even(n);
    const share = this.rowsShare;
    // While the rows do not share the height, each row takes 1/rows of it (more rows scroll on).
    const shares = share || this.rows <= 0 ? r : Math.max(1, Math.min(this.rows, panes.length));
    const rfr = share && this.rfr.length === r ? this.rfr : Array<number>(r).fill(1 / shares);
    const single = !!zoom || stacked;
    const columns = single ? "minmax(0, 1fr)" : fr.map((w) => `minmax(0, ${w}fr)`).join(" ");
    const gap = "var(--_bk-split-grid-gap)";
    const rows = single ? {}
      : share ? { gridTemplateRows: rfr.map((h) => `minmax(0, ${h}fr)`).join(" ") }
      : this.rows > 0 ? { gridAutoRows: `calc((100% - ${gap} * ${Math.min(this.rows, panes.length) - 1}) / ${Math.min(this.rows, panes.length)})` } : {};
    // Large enough that the smallest track keeps its minimum.
    const minWidth = single || n < 2 ? "0" : `calc(${this.min / Math.min(...fr)}px + ${gap} * ${n - 1})`;
    const minHeight = share ? `calc(${this.minRow / Math.min(...rfr)}px + ${gap} * ${r - 1})` : "0";
    const template = areas ? { gridTemplateAreas: areas.map((row) => `"${row}"`).join(" ") } : {};
    const pct = (x: number) => String(Math.round(x * 100));
    const roomOf = (axis: Axis) => Math.max(1, (axis === "col" ? this.width : this.gridHeight) - this.gapPx * ((axis === "col" ? n : r) - 1));
    // A divider that runs the whole length keeps to the edges of the grid; the grid measures rows that scroll on.
    const startOf = (across: number[], k: number, count: number) => (k === 0 ? "0" : trackStart(across, k, count));
    const endOf = (across: number[], k: number, count: number) =>
      (k === across.length - 1 && count === across.length ? "0" : `calc(100% - ${trackEnd(across, k, count)})`);
    return html`<div class="scroller" part="scroller" role=${this.scrolling ? "region" : nothing} tabindex=${this.scrolling ? "0" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}><div class="grid ${stacked ? "stacked" : ""}" style=${styleMap({ gridTemplateColumns: columns, minWidth, minHeight, ...rows, ...template })}>
        ${repeat(panes, (t) => t, (t, i) => html`<div class="cell" part="cell" style=${styleMap({ gridArea: areas ? letters[i] : undefined })} ?hidden=${!!zoom && zoom !== t}><slot></slot></div>`)}
        ${this.segments().map(({ axis, index: i, from, to }) => {
          const along = axis === "col" ? fr : rfr;
          const across = axis === "col" ? rfr : fr;
          const { lo, hi } = this.bounds(axis, i, roomOf(axis));
          const style = axis === "col"
            ? { insetInlineStart: gapMiddle(along, i), insetBlockStart: startOf(across, from, shares), insetBlockEnd: endOf(across, to, shares) }
            : { insetBlockStart: gapMiddle(along, i), insetInlineStart: startOf(across, from, n), insetInlineEnd: endOf(across, to, n) };
          return html`<div class="divider ${axis}" part="divider" role="separator" tabindex="0" aria-orientation=${axis === "col" ? "vertical" : "horizontal"}
            aria-label=${this.dividerLabel(axis, i + 1)} aria-valuenow=${pct(along[i])} aria-valuemin=${pct(lo)} aria-valuemax=${pct(hi)}
            data-axis=${axis} data-index=${i} style=${styleMap(style)}
            @pointerdown=${this.onDividerDown} @keydown=${this.onDividerKey} @dblclick=${this.onDividerReset}><span class="bk-grip" aria-hidden="true"></span></div>`;
        })}
      </div></div>`;
  }
}

define("bk-split-grid", BkSplitGrid);

declare global {
  interface HTMLElementTagNameMap { "bk-split-grid": BkSplitGrid; }
}
