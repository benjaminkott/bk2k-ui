import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { containsDeep, deepActiveElement } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { handleMenu, handleMenuStyles, openHandleMenu, type HandleAction } from "../internal/handle-menu.js";
import { LocalizeController } from "../i18n.js";
import { StateController } from "../internal/state.js";
import { base, srOnly } from "../internal/styles.js";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const MOVE_MS = 260;
const ENTER_MS = 220;
const LEAVE_MS = 150;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";
/** The drag type of a tile moved inside the tiles; other drags pass through to the page. */
const DRAG_TYPE = "application/x-bk-tile";
/** Fields where a press selects text instead of moving the tile. */
const EDITABLE = "input, textarea, select, [contenteditable=''], [contenteditable='true']";
/** Controls whose click is their own: inside a handle (a pane's header with its buttons) they don't open the handle menu. */
const CONTROL = "button, a[href], summary, [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab]";

export interface TilesResizeDetail {
  /** The column widths as fractions of the available space (adding up to 1), the same shape as `<bk-split>`. */
  sizes: number[];
  /** `change` after a tile changed its span: the column span of every tile, in tile order. */
  spans?: number[];
}
export interface TilesReorderDetail {
  /** The tile that moves. */
  item: HTMLElement;
  /** Its index before the move. */
  from: number;
  /** Its index after the move: it takes the place of the tile it was dropped on. */
  to: number;
}

const parseSizes = (v: string | null) =>
  v ? v.split(/[\s,]+/).map((x) => parseFloat(x)).filter((x) => Number.isFinite(x)) : undefined;
const valid = (v: unknown, n: number): v is number[] =>
  Array.isArray(v) && v.length === n && v.every((x) => typeof x === "number" && x > 0);
const normalize = (v: number[]) => {
  const sum = v.reduce((a, b) => a + b, 0);
  return v.map((x) => x / sum);
};
const even = (n: number) => Array<number>(n).fill(1 / n);

/**
 * Tiles: its children side by side in columns and rows, each a tile of the same rank, as a tiling
 * window manager shows windows (documents side by side, dashboards of equal panels).
 *
 * A layout: it draws no surface. Put a container in each tile (`<bk-surface layered padding="0">`).
 *
 * ```html
 * <bk-tiles min="360" stack-below="600" @reorder=${(e) => move(ids, e.detail.from, e.detail.to)}>
 *   <bk-surface layered padding="0" data-tiles-label="Build">…<header data-tiles-handle>Build</header>…</bk-surface>
 *   <bk-surface layered padding="0" data-tiles-label="Review">…</bk-surface>
 * </bk-tiles>
 * ```
 *
 * - **Columns.** By default a row holds as many tiles as fit at `min` px, the others move down into
 *   the next row, and all rows share the height. `cols` fixes the number of columns, `rows` the
 *   number of rows that share the height (more rows scroll). A short last row leaves its rest empty.
 * - **Areas.** `areas` arranges the tiles by a template, one row of letters per row, rows
 *   separated by commas (`"a b, a c"`: the first tile spans two rows on the left). The tiles take
 *   the letters in the order they first appear. A template with more columns than fit, or with
 *   another number of letters than tiles, falls back to the rows above.
 * - **Sizes.** The gap between two columns is a divider: drag it, or focus it and use the arrow
 *   keys (Shift: 10 %), Home and End. A double click resets the columns to `default-sizes`
 *   (equal widths without). `sizes` holds the current column widths as fractions; set it to
 *   restore them (a list of another length is ignored). Every column keeps `min` px: when the
 *   widths do not allow that, the tiles scroll sideways. `persist-key` keeps the widths in the app
 *   state, one entry per layout (`tiles:<persist-key>:<areas or column count>`).
 * - **Spans (a dashboard the user arranges).** A tile with `data-tiles-span="2"` spans two columns (at most all of
 *   them; the tiles stack as before below `stack-below`). Focus the handle of a tile and press Shift+→ to widen it by
 *   one column and Shift+← to narrow it; the menu has the same steps (Span one more column, Span one column less).
 *   The tiles write the new `data-tiles-span` onto the tile, announce it, and fire `change` with `detail.spans`.
 *   With `persist-key` and an `id` (or `data-tiles-id`) on each tile, the spans are kept in the app state (entry
 *   `tiles:<persist-key>:spans`) and applied again on load. `reset()` goes back to the spans and the column widths of
 *   the markup and removes the stored entries. The order is the app's: it handles `reorder`, so it keeps the order itself.
 * - **Zoom.** A tile with `data-zoomed` fills the tiles; the others hide until it loses it.
 * - **Moving tiles.** An element with `data-tiles-handle` in a tile moves it (a header; also in
 *   the shadow DOM of the tile's content). Drag the handle onto another tile, or focus the handle
 *   and press Space or Enter, the arrow keys to choose the place, Space or Enter to drop, Escape to
 *   cancel. The tile takes the place of the tile it lands on. A field in the handle keeps its
 *   text selection. The element does not move the node: the cancelable `reorder` event tells the
 *   app, which changes its order and renders again. A live region announces each step; a tile's
 *   name there is its `data-tiles-label`, else its `aria-label`. A drag that does not come from a
 *   handle (a file, an item from another list) passes through to the page.
 * - **Menu (no dragging needed).** A click or tap on a handle (no movement), or the ContextMenu key or
 *   Shift+F10 on it, opens a menu: Move up, Move down, Move earlier, Move later, and Wider and Narrower
 *   (the column of the tile grows or shrinks by 10 %, at the cost of its neighbour). Steps that do not
 *   apply are disabled. The moves fire the same `reorder` event and announcement as the keyboard.
 * - **Motion.** Tiles glide to their new place when the tiles change, a new tile grows in.
 *   `leave(tiles)` fades tiles out before the app removes them. No motion with reduced motion.
 * - Below `stack-below` px of width the tiles stack in one column, each at least
 *   `--bk-tiles-stack-min` high, and scroll.
 *
 * Give the element a height (`flex: 1` in a column, or a block size). It scrolls when the tiles
 * need more room than it has; while it does, its scroll area is focusable and named (a region,
 * `label`), so the keyboard can scroll it.
 *
 * i18n keys: `resizeColumn` (divider name, `{index}` = number of the column before it), and the
 * `sortable*` keys for moving tiles; override the divider name per instance with `resize-label`.
 *
 * @slot - The tiles: element children that are not `hidden`.
 * @csspart scroller - The scroll area around the tiles.
 * @csspart cell - The box of one tile (moves, animates and shows the drop target).
 * @csspart divider - Each divider between two columns (the focusable separator).
 * @cssprop --bk-tiles-gap - Space between tiles (default --bk-space-components). The dividers lie in it.
 * @cssprop --bk-tiles-inset - Space inside the edge, so the tiles' shadows and rings are not cut off (default --bk-space-1).
 * @cssprop --bk-tiles-stack-min - Smallest height of a tile while the tiles stack (default 480px).
 * @cssprop --bk-tiles-divider-color - Line of a hovered divider (default --bk-line-hover).
 * @cssprop --bk-tiles-divider-active - Line of a divider while it is dragged or has keyboard focus (default --bk-accent-solid).
 * @cssprop --bk-tiles-divider-width - Thickness of the line (default 3px).
 * @cssprop --bk-tiles-divider-inset - Distance of the line from the top and the bottom (default --bk-space-5).
 * @cssprop --bk-tiles-drop-color - Outline of the tile a dragged tile would land on (default --bk-accent-solid).
 * @cssprop --bk-tiles-drop-width - Thickness of that outline (default 2px).
 * @cssprop --bk-tiles-dragging-opacity - Opacity of the tile while it is moved (default 0.45).
 * @fires resize - When the user moves a divider (once per frame) and when the number of columns that fit changes; `detail` `{ sizes }` (fractions of the available space).
 * @fires change - When the user finished resizing or reset the columns; `detail` `{ sizes }` (fractions of the available space).
 * @fires reorder - Cancelable, bubbles. When a tile is dropped on the place of another; `detail` `{ item, from, to }`.
 *
 * @tag bk-tiles
 */
export class BkTiles extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };

  static properties = {
    min: { type: Number, reflect: true },
    cols: { type: Number, reflect: true },
    rows: { type: Number, reflect: true },
    areas: { reflect: true },
    sizes: { converter: { fromAttribute: parseSizes, toAttribute: (v: number[] | undefined) => v?.join(" ") } },
    defaultSizes: { attribute: "default-sizes", converter: { fromAttribute: parseSizes } },
    stackBelow: { type: Number, attribute: "stack-below", reflect: true },
    persistKey: { attribute: "persist-key" },
    resizeLabel: { attribute: "resize-label" },
    label: {},
    scrolling: { state: true },
    fit: { state: true },
    fr: { state: true },
    message: { state: true },
    moves: { state: true },
  };

  /** Narrowest a column gets, in px. Default 320. */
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
  /** Below this width in px the tiles stack in one column. Default 0 (never). */
  declare stackBelow: number;
  /** Keeps the widths in the app state (entry `tiles:<persist-key>:<layout>`). */
  declare persistKey: string | undefined;
  /** Name of the dividers, `{index}` = the column before it (default the i18n `resizeColumn`). */
  declare resizeLabel: string | undefined;
  /** Accessible name of the scroll area while it scrolls (default: i18n `content`). */
  declare label: string | undefined;
  private declare scrolling: boolean;
  /** How many columns of `min` px fit the width; 0 until measured. */
  declare fit: number;
  private declare fr: number[];
  private declare message: string;
  /** The entries of the handle menu, set when it opens. */
  private declare moves: HandleAction[];
  private menuName = "";
  /** The span each tile had in the markup (by its key), to go back to. */
  private authoredSpans = new Map<string, number>();
  private spansRestored: string | undefined;
  private storedSpans = new StateController<Record<string, number>>(this, () => this.persistKey && `tiles:${this.persistKey}:spans`);

  private i18n = new LocalizeController(this);
  private stored = new StateController<number[]>(this, () => this.persistKey && `tiles:${this.persistKey}:${this.layoutKey}`);
  /** Width of the element, measured by the resize observer. */
  private width = 0;
  /** The gap between columns in px, measured with the width. */
  private gapPx = 0;
  /** Where each tile's cell was before the tiles changed; animations start there. */
  private lastBoxes: Map<Element, DOMRect> | null = null;
  /** A divider drag, while it lasts. */
  private resizing = -1;
  /** The tile being moved, with the pointer (`drag`) or the keyboard (`lifted`). */
  private drag: { tile: HTMLElement; from: number; to: number; keyboard: boolean } | null = null;

  constructor() {
    super();
    this.min = 320;
    this.cols = 0;
    this.rows = 0;
    this.stackBelow = 0;
    this.fit = 0;
    this.fr = [];
    this.message = "";
    this.moves = [];
    this.scrolling = false;
  }

  /** The tiles: element children that are not hidden. */
  get tiles(): HTMLElement[] {
    return [...this.children].filter((el): el is HTMLElement =>
      el instanceof HTMLElement && !el.hidden && !["TEMPLATE", "SCRIPT", "STYLE"].includes(el.tagName));
  }

  private get zoomedTile() {
    return this.tiles.find((t) => t.hasAttribute("data-zoomed")) ?? null;
  }

  private get stacked() {
    return this.stackBelow > 0 && this.width > 0 && this.width < this.stackBelow;
  }

  /** The template's rows, when it applies to the tiles and the width. */
  private get template(): string[] | null {
    const rows = (this.areas ?? "").split(",").map((r) => r.trim().replace(/\s+/g, " ")).filter(Boolean);
    if (!rows.length || this.zoomedTile || this.stacked) return null;
    const width = rows[0].split(" ").length;
    if (rows.some((r) => r.split(" ").length !== width)) return null;
    if (this.letters(rows).length !== this.tiles.length) return null;
    if (this.fit && width > this.fit) return null;
    return rows;
  }

  private letters(rows: string[]) {
    return [...new Set(rows.join(" ").split(" "))];
  }

  /** The number of columns in use. */
  get columnCount(): number {
    const n = this.tiles.length;
    if (!n || this.zoomedTile || this.stacked) return 1;
    const t = this.template;
    if (t) return t[0].split(" ").length;
    if (this.cols > 0) return Math.min(this.cols, n);
    if (this.rows > 0) return Math.ceil(n / Math.min(this.rows, n));
    return Math.max(1, this.fit ? Math.min(n, this.fit) : n);
  }

  private get layoutKey() {
    return this.template?.join(",") ?? String(this.columnCount);
  }

  private get defaults() {
    const n = this.columnCount;
    return valid(this.defaultSizes, n) ? normalize(this.defaultSizes) : even(n);
  }

  private mutations = new MutationObserver(() => this.requestUpdate());

  private sizer = new ResizeObserver(([entry]) => {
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

  /** The grid changes size with its tiles: that may start or end the scrolling. */
  private gridSizer = new ResizeObserver(() => this.measure());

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
    this.observeTiles();
    this.sizer.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.mutations.disconnect();
    this.tileObserver.disconnect();
    this.sizer.disconnect();
    this.gridSizer.disconnect();
  }

  /** Watches `data-zoomed` and `hidden` on the tiles themselves. */
  private tileObserver = new MutationObserver(() => this.requestUpdate());
  private observeTiles() {
    this.tileObserver.disconnect();
    for (const el of this.children) this.tileObserver.observe(el, { attributes: true, attributeFilter: ["data-zoomed", "hidden", "data-tiles-span"] });
  }

  /** The order and the set of tiles last rendered, to tell when they changed. */
  private shown: Element[] = [];
  private shownZoom: Element | null = null;
  private shownCols = 0;

  protected willUpdate(changed: PropertyValues<this>) {
    const tiles = this.tiles;
    const zoom = this.zoomedTile;
    const moved = tiles.length !== this.shown.length || tiles.some((t, i) => t !== this.shown[i]) || zoom !== this.shownZoom;
    if (moved) this.observeTiles();
    const n = this.columnCount;
    if (this.resizing < 0) {
      const want = this.stored.value ?? this.sizes;
      this.fr = valid(want, n) ? normalize(want) : this.defaults;
    }
    if (this.hasUpdated && (moved || n !== this.shownCols || changed.has("areas") || changed.has("rows"))) this.lastBoxes = this.boxes();
    this.shown = tiles;
    this.shownZoom = zoom;
    this.shownCols = n;
  }

  /** The key of a tile in the stored spans: `data-tiles-id`, else its `id`. */
  private tileKey(tile: HTMLElement) {
    return tile.dataset.tilesId || tile.id || "";
  }

  /** The column span of a tile: `data-tiles-span`, at most the columns in use. */
  private spanOf(tile: HTMLElement) {
    const n = Number.parseInt(tile.dataset.tilesSpan ?? "", 10);
    return Number.isFinite(n) && n > 1 ? Math.min(n, this.columnCount) : 1;
  }

  /** Remembers the markup's spans, then applies the stored ones (once for each `persist-key`). */
  private restoreSpans() {
    for (const tile of this.tiles) {
      const key = this.tileKey(tile);
      if (key && !this.authoredSpans.has(key)) this.authoredSpans.set(key, Number.parseInt(tile.dataset.tilesSpan ?? "1", 10) || 1);
    }
    if (!this.persistKey || this.spansRestored === this.persistKey) return;
    const stored = this.storedSpans.value;
    if (!stored || typeof stored !== "object") return;
    this.spansRestored = this.persistKey;
    for (const tile of this.tiles) {
      const span = stored[this.tileKey(tile)];
      if (typeof span === "number" && span >= 1) tile.dataset.tilesSpan = String(Math.round(span));
    }
    this.requestUpdate();
  }

  /** Goes back to the spans and the column widths of the markup, and removes what was stored. */
  reset() {
    for (const tile of this.tiles) {
      const span = this.authoredSpans.get(this.tileKey(tile));
      if (span !== undefined) {
        if (span > 1) tile.dataset.tilesSpan = String(span);
        else delete tile.dataset.tilesSpan;
      }
    }
    this.storedSpans.set(undefined);
    this.fr = this.defaults;
    this.sizes = undefined;
    this.stored.set(undefined);
    this.requestUpdate();
    this.updateComplete.then(() => this.emitSizes("change", true));
  }

  protected updated() {
    this.restoreSpans();
    const cells = this.cells();
    cells.forEach(([tile, cell]) => {
      const slot = cell.querySelector("slot")!;
      if (slot.assignedElements()[0] !== tile) slot.assign(tile);
    });
    const before = this.lastBoxes;
    this.lastBoxes = null;
    this.measure();
    if (!before || calm()) return;
    for (const [tile, cell] of cells) {
      if (cell.hidden) continue;
      const now = cell.getBoundingClientRect();
      const was = before.get(tile);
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
    // A moving tile's transform changes the overflow: measure again once the motion is over.
    const motion = (this.renderRoot as ShadowRoot).getAnimations();
    if (motion.length) Promise.all(motion.map((m) => m.finished.catch(() => undefined))).then(() => this.measure());
  }

  /** The rendered cells with their tiles. */
  private cells(): [HTMLElement, HTMLElement][] {
    const tiles = this.shown as HTMLElement[];
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".cell")].map((cell, i) => [tiles[i], cell]);
  }

  private boxes() {
    return new Map(this.cells().filter(([, c]) => !c.hidden).map(([t, c]) => [t as Element, c.getBoundingClientRect()]));
  }

  /**
   * Fades the given tiles out. Await it before you remove them, so they leave with motion; resolves
   * at once with reduced motion. Should a tile stay after all, it shows again after a moment.
   */
  async leave(tiles: Element[]): Promise<void> {
    if (calm()) return;
    const going = this.cells().filter(([t]) => tiles.includes(t));
    const anims = going.map(([, cell]) => cell.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }],
      { duration: LEAVE_MS, easing: "ease-in", fill: "forwards" }));
    await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
    setTimeout(() => anims.forEach((a) => a.cancel()), 500);
  }

  private emitSizes(type: "resize" | "change", withSpans = false) {
    emitDetail<TilesResizeDetail>(this, type, withSpans ? { sizes: [...this.fr], spans: this.shown.map((t) => this.spanOf(t as HTMLElement)) } : { sizes: [...this.fr] });
  }

  /** Changes the column span of a tile by `dir` columns: writes it, keeps it, announces it, fires `change`. */
  private spanTile(tile: HTMLElement, dir: 1 | -1) {
    const columns = this.columnCount;
    const now = this.spanOf(tile);
    const next = Math.min(columns, Math.max(1, now + dir));
    if (columns < 2 || next === now || this.zoomedTile) return false;
    if (next > 1) tile.dataset.tilesSpan = String(next);
    else delete tile.dataset.tilesSpan;
    const key = this.tileKey(tile);
    if (this.persistKey && key) this.storedSpans.set({ ...(this.storedSpans.value ?? {}), [key]: next });
    this.message = this.i18n.t("tilesSpanned", { item: this.nameOf(tile), span: next, columns });
    this.requestUpdate();
    this.emitSizes("change", true);
    return true;
  }

  /** Ends a change of the widths by the user: keep them, reflect them into `sizes`, fire `change`. */
  private commit() {
    this.sizes = [...this.fr];
    if (this.persistKey) this.stored.set([...this.fr]);
    this.emitSizes("change");
  }

  /* ---------------------------------------------------------------- dividers */

  /** The room the columns share, in px. */
  private get room() {
    const grid = this.renderRoot.querySelector<HTMLElement>(".grid");
    const width = grid?.getBoundingClientRect().width ?? this.width;
    return Math.max(1, width - this.gapPx * (this.fr.length - 1));
  }

  /** Bounds of the column before divider i, as fractions: each of the pair keeps `min` (or half the pair). */
  private bounds(i: number, room: number) {
    const pair = this.fr[i] + this.fr[i + 1];
    const min = Math.min(this.min / room, pair / 2);
    return { pair, lo: min, hi: pair - min };
  }

  private setBorder(i: number, size: number, room: number) {
    const { pair, lo, hi } = this.bounds(i, room);
    const left = Math.min(Math.max(size, lo), hi);
    const next = [...this.fr];
    next[i] = left;
    next[i + 1] = pair - left;
    this.fr = next;
  }

  private onDividerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget as HTMLElement;
    const i = Number(handle.dataset.index);
    const grid = this.renderRoot.querySelector<HTMLElement>(".grid")!;
    const box = grid.getBoundingClientRect();
    const rtl = this.matches(":dir(rtl)");
    const room = this.room;
    const start = this.fr.slice(0, i).reduce((a, b) => a + b, 0);
    let captured = true;
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      captured = false; // synthetic pointer (tests): follow it on the window instead
    }
    const target: EventTarget = captured ? handle : window;
    this.resizing = i;
    this.toggleAttribute("resizing", true);
    handle.classList.add("active");
    let frame = 0;
    let pending: number | null = null;
    const flush = () => {
      frame = 0;
      if (pending === null) return;
      this.setBorder(i, pending, room);
      pending = null;
      this.emitSizes("resize");
    };
    const move = (ev: Event) => {
      const pe = ev as PointerEvent;
      if (pe.pointerId !== e.pointerId) return;
      const x = rtl ? box.right - pe.clientX : pe.clientX - box.left;
      pending = (x - this.gapPx * (i + 0.5)) / room - start;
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
      this.resizing = -1;
      this.toggleAttribute("resizing", false);
      handle.classList.remove("active");
      this.commit();
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
    if (captured) handle.addEventListener("lostpointercapture", end, { once: true });
  }

  private onDividerKey(e: KeyboardEvent) {
    const i = Number((e.currentTarget as HTMLElement).dataset.index);
    const rtl = this.matches(":dir(rtl)");
    const room = this.room;
    const { lo, hi } = this.bounds(i, room);
    const step = e.shiftKey ? 0.1 : 0.01;
    const size = this.fr[i];
    const before = this.fr.join();
    switch (e.key) {
      case rtl ? "ArrowRight" : "ArrowLeft": this.setBorder(i, size - step, room); break;
      case rtl ? "ArrowLeft" : "ArrowRight": this.setBorder(i, size + step, room); break;
      case "Home": this.setBorder(i, lo, room); break;
      case "End": this.setBorder(i, hi, room); break;
      default: return;
    }
    e.preventDefault();
    if (this.fr.join() === before) return;
    this.emitSizes("resize");
    this.commit();
  }

  private onDividerReset() {
    const next = this.defaults;
    if (next.join() === this.fr.join()) return;
    this.fr = next;
    this.commit();
  }

  private dividerLabel(index: number) {
    return this.resizeLabel ? this.resizeLabel.replace("{index}", String(index)) : this.i18n.t("resizeColumn", { index });
  }

  /* ---------------------------------------------------------------- moving tiles */

  /** The tile an event happened in (the slotted child on its path). */
  private tileOf(e: Event) {
    return e.composedPath().find((n): n is HTMLElement => n instanceof HTMLElement && n.parentElement === this && this.shown.includes(n)) ?? null;
  }

  /** The handle on the event's path inside its tile, unless a field lies between (it keeps its text selection). */
  private handleOf(e: Event, tile: HTMLElement) {
    for (const n of e.composedPath()) {
      if (n === tile) return null;
      if (!(n instanceof HTMLElement)) continue;
      if (n.matches(EDITABLE)) return null;
      if (n.hasAttribute("data-tiles-handle")) return n;
    }
    return null;
  }

  private nameOf(tile: HTMLElement) {
    return tile.dataset.tilesLabel || tile.getAttribute("aria-label") || tile.textContent?.trim().slice(0, 60) || "";
  }

  private announce(key: "sortablePickedUp" | "sortableMoved" | "sortableDropped" | "sortableCancelled", tile: HTMLElement, index: number) {
    this.message = this.i18n.t(key, { item: this.nameOf(tile), position: index + 1, total: this.shown.length });
  }

  /** A press on a handle makes it draggable (a press on a field in it does not). */
  private onPointerDown(e: PointerEvent) {
    const tile = this.tileOf(e);
    if (!tile) return;
    const handle = this.handleOf(e, tile);
    for (const n of e.composedPath()) {
      if (n === tile) break;
      if (n instanceof HTMLElement && n.hasAttribute("data-tiles-handle")) n.draggable = n === handle;
    }
  }

  private onDragStart(e: DragEvent) {
    const tile = this.tileOf(e);
    if (!tile || !e.dataTransfer || this.zoomedTile || this.shown.length < 2) return;
    if (!this.handleOf(e, tile)) return;
    e.dataTransfer.setData(DRAG_TYPE, "");
    e.dataTransfer.effectAllowed = "move";
    const from = this.shown.indexOf(tile);
    this.drag = { tile, from, to: from, keyboard: false };
    this.requestUpdate();
  }

  private onDragOver(e: DragEvent) {
    if (!this.drag || this.drag.keyboard || !e.dataTransfer?.types.includes(DRAG_TYPE)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const at = this.tileOf(e);
    const to = at ? this.shown.indexOf(at) : this.drag.from;
    if (to !== this.drag.to) {
      this.drag.to = to;
      this.requestUpdate();
    }
  }

  private onDrop(e: DragEvent) {
    if (!this.drag || this.drag.keyboard || !e.dataTransfer?.types.includes(DRAG_TYPE)) return;
    e.preventDefault();
    const at = this.tileOf(e);
    if (at) this.drag.to = this.shown.indexOf(at);
    this.finish(true);
  }

  private onDragEnd() {
    if (this.drag && !this.drag.keyboard) this.finish(false);
  }

  /** Ends a move; with `commit` a changed place fires `reorder`. */
  private finish(commit: boolean) {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    this.requestUpdate();
    if (d.keyboard) this.announce(commit ? "sortableDropped" : "sortableCancelled", d.tile, commit ? d.to : d.from);
    if (commit && d.to !== d.from) emitDetail<TilesReorderDetail>(this, "reorder", { item: d.tile, from: d.from, to: d.to }, true);
  }

  /* ---------------------------------------------------------------- handle menu */

  /** The column index of tile `at` in the layout. */
  private columnOf(at: number) {
    const template = this.template;
    if (template) {
      const letter = this.letters(template)[at];
      const row = template.map((r) => r.split(" ")).find((r) => r.includes(letter));
      return row ? row.indexOf(letter) : 0;
    }
    return at % this.columnCount;
  }

  /** Grows (`dir` 1) or shrinks (-1) the column of a tile by 10 % at the cost of its neighbour. */
  private resizeColumn(column: number, dir: 1 | -1) {
    const n = this.fr.length;
    const room = this.room;
    const last = column === n - 1;
    const i = last ? column - 1 : column; // the divider that moves
    const before = this.fr.join();
    // Wider: the column takes from its neighbour. For the last column the divider before it moves back.
    this.setBorder(i, this.fr[i] + (last ? -dir : dir) * 0.1, room);
    if (this.fr.join() === before) return false;
    this.emitSizes("resize");
    this.commit();
    return true;
  }

  /** The steps that apply to the tile at index `at`. */
  private movesOf(tile: HTMLElement): HandleAction[] {
    const at = this.shown.indexOf(tile);
    const last = this.shown.length - 1;
    const move = (to: number) => () => this.moveTile(tile, to);
    const up = this.vertical(at, -1);
    const down = this.vertical(at, 1);
    const actions: HandleAction[] = [
      { key: "up", label: this.i18n.t("sortableMoveUp"), disabled: up === at, run: move(up) },
      { key: "down", label: this.i18n.t("sortableMoveDown"), disabled: down === at, run: move(down) },
      { key: "earlier", label: this.i18n.t("tilesMoveEarlier"), disabled: at === 0, run: move(at - 1) },
      { key: "later", label: this.i18n.t("tilesMoveLater"), disabled: at === last, run: move(at + 1) },
    ];
    if (this.columnCount > 1 && !this.zoomedTile && !this.stacked && !this.template) {
      const span = this.spanOf(tile);
      actions.push(
        { key: "span-more", label: this.i18n.t("tilesSpanMore"), divider: true, disabled: span >= this.columnCount, run: () => this.spanTile(tile, 1) },
        { key: "span-less", label: this.i18n.t("tilesSpanLess"), disabled: span <= 1, run: () => this.spanTile(tile, -1) },
      );
    }
    if (this.fr.length > 1 && !this.zoomedTile && !this.stacked) {
      const column = this.columnOf(at);
      const room = this.room;
      const can = (dir: 1 | -1) => {
        const n = this.fr.length;
        const i = column === n - 1 ? column - 1 : column;
        const { lo, hi } = this.bounds(i, room);
        const want = this.fr[i] + (column === n - 1 ? -dir : dir) * 0.1;
        return Math.abs(Math.min(Math.max(want, lo), hi) - this.fr[i]) > 1e-6;
      };
      actions.push(
        { key: "wider", label: this.i18n.t("sizeWider"), divider: !actions.some((a) => a.key === "span-more"), disabled: !can(1), run: () => this.resizeColumn(column, 1) },
        { key: "narrower", label: this.i18n.t("sizeNarrower"), disabled: !can(-1), run: () => this.resizeColumn(column, -1) },
      );
    }
    return actions;
  }

  /** Moves a tile to index `to` like a keyboard drop: `reorder`, announcement, and the focus stays with the tile's handle. */
  private moveTile(tile: HTMLElement, to: number) {
    const from = this.shown.indexOf(tile);
    if (from < 0 || to === from || this.drag) return;
    const handle = this.menuHandle;
    this.drag = { tile, from, to, keyboard: true };
    this.finish(true);
    // The app renders its new order; a node it moves loses the focus.
    this.updateComplete.then(() => requestAnimationFrame(() => {
      if (handle?.isConnected && !containsDeep(tile, deepActiveElement())) handle.focus({ preventScroll: true });
    }));
  }

  private menuHandle: HTMLElement | null = null;

  private openMenu(tile: HTMLElement, handle: HTMLElement, point?: { x: number; y: number }) {
    if (this.drag || this.zoomedTile || this.shown.length < 2) return;
    this.menuHandle = handle;
    this.menuName = this.i18n.t("sortableHandle", { item: this.nameOf(tile) });
    this.moves = this.movesOf(tile);
    void openHandleMenu(this, handle, point);
  }

  /** A click on a handle (a drag ends without one; keyboard clicks have `detail` 0) opens the menu. */
  private onClick(e: MouseEvent) {
    if (e.detail === 0 || e.button !== 0) return;
    const tile = this.tileOf(e);
    const handle = tile && this.handleOf(e, tile);
    if (!tile || !handle) return;
    // A control between the click and the handle (a pane header's menu button) takes the click; the handle's own
    // inside (a bk-button that is the handle) doesn't count.
    for (const n of e.composedPath()) {
      if (n === handle) break;
      if (n instanceof HTMLElement && n.matches(CONTROL) && !handle.shadowRoot?.contains(n)) return;
    }
    this.openMenu(tile, handle, { x: e.clientX, y: handle.getBoundingClientRect().bottom });
  }

  /** The handle a key event comes from: the handle itself, or the focused control inside its own shadow root. */
  private keyHandle(e: KeyboardEvent, tile: HTMLElement) {
    const handle = this.handleOf(e, tile);
    if (!handle) return null;
    const origin = e.composedPath()[0] as Node;
    return origin === handle || origin.getRootNode() === handle.shadowRoot ? handle : null;
  }

  private onKeydown(e: KeyboardEvent) {
    const tile = this.tileOf(e);
    if (!tile) return;
    const d = this.drag;
    if (!d) {
      if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
        const handle = this.keyHandle(e, tile);
        if (!handle) return;
        e.preventDefault();
        this.openMenu(tile, handle);
        return;
      }
      if (e.shiftKey && (e.key === "ArrowLeft" || e.key === "ArrowRight") && !this.template && this.keyHandle(e, tile)) {
        const rtl = this.matches(":dir(rtl)");
        e.preventDefault();
        e.stopPropagation();
        this.spanTile(tile, (e.key === "ArrowRight") !== rtl ? 1 : -1);
        return;
      }
      if ((e.key !== " " && e.key !== "Enter") || !this.keyHandle(e, tile) || this.zoomedTile || this.shown.length < 2) return;
      e.preventDefault();
      e.stopPropagation();
      const from = this.shown.indexOf(tile);
      this.drag = { tile, from, to: from, keyboard: true };
      this.announce("sortablePickedUp", tile, from);
      this.requestUpdate();
      return;
    }
    if (!d.keyboard || tile !== d.tile) return;
    const last = this.shown.length - 1;
    const rtl = this.matches(":dir(rtl)");
    let to = d.to;
    switch (e.key) {
      case " ":
      case "Enter":
        e.preventDefault();
        e.stopPropagation();
        this.finish(true);
        return;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        this.finish(false);
        return;
      case "Tab":
        this.finish(false);
        return;
      case rtl ? "ArrowRight" : "ArrowLeft": to = Math.max(0, to - 1); break;
      case rtl ? "ArrowLeft" : "ArrowRight": to = Math.min(last, to + 1); break;
      case "ArrowUp": to = this.vertical(to, -1); break;
      case "ArrowDown": to = this.vertical(to, 1); break;
      case "Home": to = 0; break;
      case "End": to = last; break;
      default: return;
    }
    e.preventDefault();
    if (to === d.to) return;
    d.to = to;
    this.announce("sortableMoved", d.tile, to);
    this.requestUpdate();
  }

  /** The tile above (-1) or below (1) the one at index `at`: the nearest by the middle of its column. */
  private vertical(at: number, dir: -1 | 1) {
    const boxes = this.cells().map(([, c]) => c.getBoundingClientRect());
    const from = boxes[at];
    if (!from) return at;
    const mid = from.left + from.width / 2;
    let best = at;
    let score = Infinity;
    boxes.forEach((b, i) => {
      if (i === at || b.width === 0) return;
      const ahead = dir < 0 ? b.bottom <= from.top + 1 : b.top >= from.bottom - 1;
      if (!ahead) return;
      const dist = Math.abs(dir < 0 ? from.top - b.bottom : b.top - from.bottom) * 4 + Math.abs(b.left + b.width / 2 - mid);
      if (dist < score) {
        score = dist;
        best = i;
      }
    });
    return best;
  }

  private onFocusIn(e: FocusEvent) {
    const tile = this.tileOf(e);
    const handle = tile && this.handleOf(e, tile);
    if (handle && !handle.hasAttribute("aria-description")) handle.setAttribute("aria-description", this.i18n.t("sortableInstructions"));
  }

  private onFocusOut(e: FocusEvent) {
    if (!this.drag?.keyboard) return;
    const to = e.relatedTarget as Node | null;
    if (!to || !this.drag.tile.contains(to)) this.finish(false);
  }

  static styles = [base, srOnly, handleMenuStyles, css`
    :host {
      --_gap: var(--bk-tiles-gap, var(--bk-space-components));
      display: flex; min-width: 0; min-height: 0;
    }
    .scroller {
      flex: 1; display: flex; min-width: 0; min-height: 0; overflow: auto; outline: none;
      padding: var(--bk-tiles-inset, var(--bk-space-1));
    }
    .scroller:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([resizing]) { cursor: col-resize; user-select: none; -webkit-user-select: none; }
    :host([resizing]) .cell { pointer-events: none; }
    .grid { position: relative; flex: 1; min-width: 0; min-height: 0; display: grid; gap: var(--_gap); grid-auto-rows: minmax(0, 1fr); }
    .grid.stacked { grid-auto-rows: minmax(var(--bk-tiles-stack-min, 480px), 1fr); }
    .cell { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; border-radius: var(--bk-radius-container, var(--bk-radius-lg)); }
    .cell[hidden] { display: none; }
    ::slotted(*) { flex: 1; min-width: 0; min-height: 0; }
    .cell.dragging { opacity: var(--bk-tiles-dragging-opacity, 0.45); }
    .cell.target {
      outline: var(--bk-tiles-drop-width, 2px) dashed var(--bk-tiles-drop-color, var(--bk-accent-solid));
      outline-offset: var(--bk-focus-offset);
    }

    /* The gap between two columns is the grip; its line shows while hovered, focused or dragged. */
    .divider { position: absolute; inset-block: 0; z-index: 4; inline-size: var(--_gap); translate: -50% 0; cursor: col-resize; touch-action: none; outline: none; }
    :host(:dir(rtl)) .divider { translate: 50% 0; }
    .divider::after {
      content: ""; position: absolute; inset-block: var(--bk-tiles-divider-inset, var(--bk-space-5)); left: 50%;
      inline-size: var(--bk-tiles-divider-width, 3px); translate: -50% 0; border-radius: var(--bk-radius-full);
      background: transparent; transition: background-color var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { .divider:hover::after { background: var(--bk-tiles-divider-color, var(--bk-line-hover)); } }
    .divider.active::after, .divider:focus-visible::after { background: var(--bk-tiles-divider-active, var(--bk-accent-solid)); }
    .divider:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    @media (prefers-reduced-motion: reduce) { .divider::after { transition: none; } }
    @media (forced-colors: active) {
      .divider.active::after, .divider:focus-visible::after { background: Highlight; }
      .cell.target { outline-color: Highlight; }
    }
  `];

  render() {
    const tiles = this.shown as HTMLElement[];
    const zoom = this.shownZoom;
    const stacked = this.stacked;
    const n = this.columnCount;
    const areas = this.template;
    const letters = areas ? this.letters(areas) : [];
    const fr = this.fr.length === n ? this.fr : even(n);
    const single = !!zoom || stacked;
    const columns = single ? "minmax(0, 1fr)" : fr.map((w) => `minmax(0, ${w}fr)`).join(" ");
    const rows = !single && this.rows > 0
      ? `grid-auto-rows: calc((100% - var(--_gap) * ${Math.min(this.rows, tiles.length) - 1}) / ${Math.min(this.rows, tiles.length)});` : "";
    // Wide enough that the narrowest column keeps its minimum.
    const minWidth = single || n < 2 ? "0" : `calc(${this.min / Math.min(...fr)}px + var(--_gap) * ${n - 1})`;
    const template = areas ? `grid-template-areas: ${areas.map((r) => `"${r}"`).join(" ")};` : "";
    let edge = 0;
    const dividers = single || n < 2 ? [] : fr.slice(0, -1).map((w, i) => {
      edge += w;
      return `calc(${edge * 100}% + var(--_gap) * ${i + 0.5 - edge * (n - 1)})`;
    });
    const d = this.drag;
    const pct = (x: number) => String(Math.round(x * 100));
    return html`<div class="scroller" part="scroller" role=${this.scrolling ? "region" : nothing} tabindex=${this.scrolling ? "0" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}><div class="grid ${stacked ? "stacked" : ""}" style="grid-template-columns: ${columns}; min-width: ${minWidth}; ${rows} ${template}"
        @pointerdown=${this.onPointerDown} @dragstart=${this.onDragStart} @dragover=${this.onDragOver} @drop=${this.onDrop}
        @dragend=${this.onDragEnd} @keydown=${this.onKeydown} @click=${this.onClick} @focusin=${this.onFocusIn} @focusout=${this.onFocusOut}>
        ${repeat(tiles, (t) => t, (t, i) => html`<div class="cell ${d?.tile === t ? "dragging" : ""} ${d && d.to === i && d.from !== i ? "target" : ""}"
          part="cell" style=${areas ? `grid-area: ${letters[i]}` : !single && n > 1 && this.spanOf(t) > 1 ? `grid-column: span ${this.spanOf(t)}` : ""} ?hidden=${!!zoom && zoom !== t}><slot></slot></div>`)}
        ${dividers.map((left, i) => {
          const { lo, hi } = this.bounds(i, Math.max(1, this.width - this.gapPx * (n - 1)));
          return html`<div class="divider" part="divider" role="separator" tabindex="0" aria-orientation="vertical"
            aria-label=${this.dividerLabel(i + 1)} aria-valuenow=${pct(fr[i])} aria-valuemin=${pct(lo)} aria-valuemax=${pct(hi)}
            data-index=${i} style="inset-inline-start: ${left}"
            @pointerdown=${this.onDividerDown} @keydown=${this.onDividerKey} @dblclick=${this.onDividerReset}></div>`;
        })}
      </div></div>
      <span class="sr-only" aria-live="polite" aria-atomic="true">${this.message}</span>
      ${this.moves.length ? handleMenu(this.menuName, this.moves) : nothing}`;
  }
}

define("bk-tiles", BkTiles);

declare global {
  interface HTMLElementTagNameMap { "bk-tiles": BkTiles; }
}
