import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { StateController } from "../internal/state.js";
import { base } from "../internal/styles.js";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const MOVE_MS = 260;
const ENTER_MS = 220;
const LEAVE_MS = 150;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

export interface SplitGridResizeDetail {
  /** The column widths as fractions of the available space (adding up to 1), the same shape as `<bk-split>`. */
  sizes: number[];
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
 * Split grid: panes of the same rank side by side in columns and rows that fill the element, as a
 * tiling window manager shows windows (several conversations, documents or logs at once). Each pane
 * scrolls inside; the user drags the dividers between the columns. The two-dimensional sibling of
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
 * - **Columns.** By default a row holds as many panes as fit at `min` px, the others move down into
 *   the next row, and all rows share the height. `cols` fixes the number of columns, `rows` the
 *   number of rows that share the height (more rows scroll). A short last row leaves its rest empty.
 * - **Areas.** `areas` arranges the panes by a template, one row of letters per row, rows
 *   separated by commas (`"a b, a c"`: the first pane spans two rows on the left). The panes take
 *   the letters in the order they first appear. A template with more columns than fit, or with
 *   another number of letters than panes, falls back to the rows above. To offer layouts, the app
 *   sets `areas` (or `cols`) from a `bk-segmented`.
 * - **Sizes.** The gap between two columns is a divider: drag it, or focus it and use the arrow
 *   keys (Shift: 10 %), Home and End. A double click resets the columns to `default-sizes`
 *   (equal widths without). `sizes` holds the current column widths as fractions; set it to
 *   restore them (a list of another length is ignored). Every column keeps `min` px: when the
 *   widths do not allow that, the panes scroll sideways. `persist-key` keeps the widths in the app
 *   state, one entry per layout (`split-grid:<persist-key>:<areas or column count>`).
 * - **Zoom.** A pane with `data-zoomed` fills the element; the others hide until it loses it.
 * - **Motion.** Panes glide to their new place when the layout or the panes change, a new pane
 *   grows in. `leave(panes)` fades panes out before the app removes them. No motion with reduced motion.
 * - Below `stack-below` px of width the panes stack in one column, each at least
 *   `--bk-split-grid-stack-min` high, and scroll.
 *
 * Give the element a height (`flex: 1` in a column, or a block size). It scrolls when the panes
 * need more room than it has; while it does, its scroll area is focusable and named (a region,
 * `label`), so the keyboard can scroll it.
 *
 * i18n keys: `resizeColumn` (divider name, `{index}` = number of the column before it); override it
 * per instance with `resize-label`. `content` (name of the scroll area); override it with `label`.
 *
 * @slot - The panes: element children that are not `hidden`.
 * @csspart scroller - The scroll area around the panes.
 * @csspart cell - The box of one pane (moves and animates).
 * @csspart divider - Each divider between two columns (the focusable separator).
 * @cssprop --bk-split-grid-gap - Space between panes (default --bk-space-components). The dividers lie in it.
 * @cssprop --bk-split-grid-inset - Space inside the edge, so the panes' shadows and rings are not cut off (default --bk-space-1).
 * @cssprop --bk-split-grid-stack-min - Smallest height of a pane while the panes stack (default 480px).
 * @cssprop --bk-split-grid-divider-color - Line of a hovered divider (default --bk-line-hover).
 * @cssprop --bk-split-grid-divider-active - Line of a divider while it is dragged or has keyboard focus (default --bk-accent-solid).
 * @cssprop --bk-split-grid-divider-width - Thickness of the line (default 3px).
 * @cssprop --bk-split-grid-divider-inset - Distance of the line from the top and the bottom (default --bk-space-5).
 * @fires resize - When the user moves a divider (once per frame) and when the number of columns that fit changes; `detail` `{ sizes }` (fractions of the available space).
 * @fires change - When the user finished resizing or reset the columns; `detail` `{ sizes }` (fractions of the available space).
 *
 * @keyboard ArrowLeft, ArrowRight - On a divider: move it by 1 % (with Shift: 10 %), in the writing direction.
 * @keyboard Home, End - On a divider: make the column before it as narrow or as wide as `min` allows.
 * @a11y Each divider is a focusable `separator` with `aria-orientation="vertical"`, a name (`resizeColumn`) and its value in percent. While the panes scroll, the scroll area is a focusable, named `region`.
 *
 * @tag bk-split-grid
 */
export class BkSplitGrid extends LitElement {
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
  /** Below this width in px the panes stack in one column. Default 0 (never). */
  declare stackBelow: number;
  /** Keeps the widths in the app state (entry `split-grid:<persist-key>:<layout>`). */
  declare persistKey: string | undefined;
  /** Name of the dividers, `{index}` = the column before it (default the i18n `resizeColumn`). */
  declare resizeLabel: string | undefined;
  /** Accessible name of the scroll area while it scrolls (default: i18n `content`). */
  declare label: string | undefined;
  private declare scrolling: boolean;
  /** How many columns of `min` px fit the width; 0 until measured. */
  declare fit: number;
  private declare fr: number[];

  private i18n = new LocalizeController(this);
  private stored = new StateController<number[]>(this, () => this.persistKey && `split-grid:${this.persistKey}:${this.layoutKey}`);
  /** Width of the element, measured by the resize observer. */
  private width = 0;
  /** The gap between columns in px, measured with the width. */
  private gapPx = 0;
  /** Where each pane's cell was before the panes changed; animations start there. */
  private lastBoxes: Map<Element, DOMRect> | null = null;
  /** A divider drag, while it lasts. */
  private resizing = -1;

  constructor() {
    super();
    this.min = 320;
    this.cols = 0;
    this.rows = 0;
    this.stackBelow = 0;
    this.fit = 0;
    this.fr = [];
    this.scrolling = false;
  }

  /** The panes: element children that are not hidden. */
  get panes(): HTMLElement[] {
    return [...this.children].filter((el): el is HTMLElement =>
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

  /** The grid changes size with its panes: that may start or end the scrolling. */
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
  private paneObserver = new MutationObserver(() => this.requestUpdate());
  private observePanes() {
    this.paneObserver.disconnect();
    for (const el of this.children) this.paneObserver.observe(el, { attributes: true, attributeFilter: ["data-zoomed", "hidden"] });
  }

  /** The order and the set of panes last rendered, to tell when they changed. */
  private shown: HTMLElement[] = [];
  private shownZoom: Element | null = null;
  private shownCols = 0;

  protected willUpdate(changed: PropertyValues<this>) {
    const panes = this.panes;
    const zoom = this.zoomedPane;
    const moved = panes.length !== this.shown.length || panes.some((t, i) => t !== this.shown[i]) || zoom !== this.shownZoom;
    if (moved) this.observePanes();
    const n = this.columnCount;
    if (this.resizing < 0) {
      const want = this.stored.value ?? this.sizes;
      this.fr = valid(want, n) ? normalize(want) : this.defaults;
    }
    if (this.hasUpdated && (moved || n !== this.shownCols || changed.has("areas") || changed.has("rows") || changed.has("cols"))) this.lastBoxes = this.boxes();
    this.shown = panes;
    this.shownZoom = zoom;
    this.shownCols = n;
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
   * Fades the given panes out. Await it before you remove them, so they leave with motion; resolves
   * at once with reduced motion. Should a pane stay after all, it shows again after a moment.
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
    emitDetail<SplitGridResizeDetail>(this, type, { sizes: [...this.fr] });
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

  static styles = [base, css`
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
    :host([resizing]) .cell { pointer-events: none; }
    .grid { position: relative; flex: 1; min-width: 0; min-height: 0; display: grid; gap: var(--_bk-split-grid-gap); grid-auto-rows: minmax(0, 1fr); }
    .grid.stacked { grid-auto-rows: minmax(var(--bk-split-grid-stack-min, 480px), 1fr); }
    .cell { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    .cell[hidden] { display: none; }
    ::slotted(*) { flex: 1; min-width: 0; min-height: 0; }

    /* The gap between two columns is the grip; its line shows while hovered, focused or dragged. */
    .divider { position: absolute; inset-block: 0; z-index: 4; inline-size: var(--_bk-split-grid-gap); translate: -50% 0; cursor: col-resize; touch-action: none; outline: none; }
    :host(:dir(rtl)) .divider { translate: 50% 0; }
    .divider::after {
      content: ""; position: absolute; inset-block: var(--bk-split-grid-divider-inset, var(--bk-space-5)); left: 50%;
      inline-size: var(--bk-split-grid-divider-width, 3px); translate: -50% 0; border-radius: var(--bk-radius-full);
      background: transparent; transition: background-color var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { .divider:hover::after { background: var(--bk-split-grid-divider-color, var(--bk-line-hover)); } }
    .divider.active::after, .divider:focus-visible::after { background: var(--bk-split-grid-divider-active, var(--bk-accent-solid)); }
    .divider:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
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
    const areas = this.template;
    const letters = areas ? this.letters(areas) : [];
    const fr = this.fr.length === n ? this.fr : even(n);
    const single = !!zoom || stacked;
    const columns = single ? "minmax(0, 1fr)" : fr.map((w) => `minmax(0, ${w}fr)`).join(" ");
    const rows = !single && this.rows > 0
      ? `grid-auto-rows: calc((100% - var(--_bk-split-grid-gap) * ${Math.min(this.rows, panes.length) - 1}) / ${Math.min(this.rows, panes.length)});` : "";
    // Wide enough that the narrowest column keeps its minimum.
    const minWidth = single || n < 2 ? "0" : `calc(${this.min / Math.min(...fr)}px + var(--_bk-split-grid-gap) * ${n - 1})`;
    const template = areas ? `grid-template-areas: ${areas.map((r) => `"${r}"`).join(" ")};` : "";
    let edge = 0;
    const dividers = single || n < 2 ? [] : fr.slice(0, -1).map((w, i) => {
      edge += w;
      return `calc(${edge * 100}% + var(--_bk-split-grid-gap) * ${i + 0.5 - edge * (n - 1)})`;
    });
    const pct = (x: number) => String(Math.round(x * 100));
    return html`<div class="scroller" part="scroller" role=${this.scrolling ? "region" : nothing} tabindex=${this.scrolling ? "0" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}><div class="grid ${stacked ? "stacked" : ""}" style="grid-template-columns: ${columns}; min-width: ${minWidth}; ${rows} ${template}">
        ${repeat(panes, (t) => t, (t, i) => html`<div class="cell" part="cell" style=${areas ? `grid-area: ${letters[i]}` : ""} ?hidden=${!!zoom && zoom !== t}><slot></slot></div>`)}
        ${dividers.map((left, i) => {
          const { lo, hi } = this.bounds(i, Math.max(1, this.width - this.gapPx * (n - 1)));
          return html`<div class="divider" part="divider" role="separator" tabindex="0" aria-orientation="vertical"
            aria-label=${this.dividerLabel(i + 1)} aria-valuenow=${pct(fr[i])} aria-valuemin=${pct(lo)} aria-valuemax=${pct(hi)}
            data-index=${i} style="inset-inline-start: ${left}"
            @pointerdown=${this.onDividerDown} @keydown=${this.onDividerKey} @dblclick=${this.onDividerReset}></div>`;
        })}
      </div></div>`;
  }
}

define("bk-split-grid", BkSplitGrid);

declare global {
  interface HTMLElementTagNameMap { "bk-split-grid": BkSplitGrid; }
}
