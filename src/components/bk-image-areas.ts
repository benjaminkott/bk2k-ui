import { css, html, nothing, svg, unsafeCSS } from "lit";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { cornerPoint, curveAt, imageAreaPath, round, roundPoint, splitAt, type ImagePoint } from "../internal/area-path.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { handleMenu, handleMenuStyles, openHandleMenu } from "../internal/handle-menu.js";
import { pictureTag, tagTops } from "../internal/picture-tags.js";
import { dataChanged } from "../internal/same-data.js";
import { followPointer } from "../internal/slider.js";
import { base, srOnly } from "../internal/styles.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/delete.js";
import "../icons/set/line-curve.js";
import "../icons/set/polyline.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-image-areas.js";
import "#bk/i18n/parts/de/components/bk-image-areas.js";
// end of texts

export { imageAreaOutline, imageAreaPath, type ImagePoint, type ImagePointHandle } from "../internal/area-path.js";

/** A closed area on a picture. */
export interface ImageArea {
  /** Names the area in `value` and in the events. */
  id: string;
  /** The text of its tag. Empty: no tag. */
  label: string;
  /** The points in the order of the line. The last one connects to the first. */
  points: ImagePoint[];
}

/** The arrow of the mouse with a sign beside it, black with a white edge as the arrow of the system. */
const pointerWith = (sign: string) => unsafeCSS(`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><path d="M3 2v17l4.5-4 3 7 3-1.3-3-6.7H16z" stroke="white" stroke-width="1.5" stroke-linejoin="round"/><g fill="none" stroke-linecap="round"><path d="${sign}" stroke="white" stroke-width="5"/><path d="${sign}" stroke="black" stroke-width="2"/></g></svg>`)}") 3 2`);
/** A pointer that moves less than this many pixels makes a click. */
const CLICK_SLOP = 4;
/** The step of an arrow key. */
const STEP = 0.005;
/** An area needs so many points. */
const MIN_POINTS = 3;

/**
 * Points on a picture with lines between them: the four corners of a colour card, the outline of a table, a part that keeps its
 * colours. Each area is closed and has a name. The chosen area shows its points. Put the element in a positioned box that has the size of the
 * picture (the slot `overlay` of a `<bk-stage>`).
 *
 * ```html
 * <bk-stage ratio="3/2"><img src="photo.jpg" alt="Colour card on a table">
 *   <bk-image-areas slot="overlay" fixed value="card"
 *     areas='[{"id":"card","label":"Colour card","points":[{"x":0.2,"y":0.3},{"x":0.5,"y":0.3},{"x":0.5,"y":0.6},{"x":0.2,"y":0.6}]}]'></bk-image-areas>
 * </bk-stage>
 * ```
 *
 * - **Draw**: a button of the app calls `draw({ id, label })`. Each click on the picture sets a point. Press and drag pulls a curve out of the point.
 *   A click on the first point, a double click or Enter closes the area. Backspace takes the last point back, Escape stops. For buttons of the app, call
 *   `finishDrawing()`, `undoPoint()` and `stopDrawing()`. `drawnPoints` is the number of points, and `draw` fires when it changes.
 * - **Curves**: the point that the user touched last shows its two handles. Drag a handle to bend the line. The other handle turns with it; with Alt
 *   it stays, and the point gets a corner. The menu of a point changes between a curve and a corner.
 * - **Move**: drag a point, or focus it and use the arrow keys. Drag in the chosen area to move the whole area.
 * - **Add**: hold Ctrl (Command on a Mac) and press anywhere on the line. The pointer shows a plus. Keep the button down to move the new point. On a
 *   point, Enter adds the next one.
 * - **Remove**: hold Alt and press a point. The pointer shows a minus. A double click and the Delete key do the same. An area keeps at least three points.
 * - **Menu**: a right click on a point or in the chosen area, or a tap of a finger on it, opens a menu with the same actions. For a button of the app, call
 *   `removePoint()`: it removes the point that the user touched last.
 *
 * `fixed` keeps the number of points: the user only moves them. Use it for the corners of a known thing.
 *
 * A curve is data of its two points: `in` and `out` are the handles, counted from the point. `imageAreaPath(points, width, height)` gives the outline as an SVG
 * path (also for `new Path2D()`), and `imageAreaOutline(points)` a list of points without curves.
 *
 * The points are parts of the picture from 0 to 1, so they stay right at each size of the picture. The element changes `areas` and `value`
 * itself. Listen to `change` to store them. To add an area, set `areas` with one more entry and choose it with `value`.
 *
 * i18n keys: `areasLabel`, `areasHelp`, `areasHelpFixed`, `areaPoint`, `areaPointAdded`, `areaPointRemoved`, `areaPointRemove`, `areaPointAdd`, `areaPointCurve`, `areaPointCorner`, `areaCurves`, `areaCorners`, `areaHandleIn`, `areaHandleOut`, `areaDraw`, `areaDrawHelp`, `focusAreaValue`; `label` overrides the name.
 *
 * @csspart line - The line of an area.
 * @csspart point - A point of the chosen area.
 * @csspart handle - A handle of the curve at the chosen point.
 * @csspart canvas - The layer over the picture while the user draws.
 * @csspart tag - The button with the name of an area.
 * @cssprop --bk-image-areas-line - Colour of the lines (default --bk-on-media).
 * @cssprop --bk-image-areas-line-width - Width of the line of the chosen area (default --bk-indicator-width).
 * @cssprop --bk-image-areas-fill - Colour in the chosen area (default --bk-on-media at 12%).
 * @cssprop --bk-image-areas-shadow - Thin edge that keeps the lines visible on a bright picture (default --bk-media-backdrop).
 * @cssprop --bk-image-areas-point-size - Size of a point (default --bk-icon-sm). The area that receives the pointer is --bk-target-min.
 * @cssprop --bk-image-areas-point-bg - Colour of a point (default --bk-on-media).
 * @cssprop --bk-image-areas-point-active-bg - Colour of the point that the user touched last (default --bk-accent-solid).
 * @cssprop --bk-image-areas-handle-size - Size of a handle (default 5/8 of a point).
 * @cssprop --bk-image-areas-handle-bg - Colour of a handle and its line (default --bk-accent-solid).
 * @cssprop --bk-image-areas-tag-bg - Background of a tag (default --bk-media-backdrop).
 * @cssprop --bk-image-areas-tag-fg - Text colour of a tag (default --bk-on-media).
 * @cssprop --bk-image-areas-tag-chosen-bg - Background of the tag of the chosen area (default --bk-accent-solid).
 * @cssprop --bk-image-areas-tag-chosen-fg - Text colour of the tag of the chosen area (default --bk-on-accent).
 * @fires {CustomEvent<ImageArea>} select - The user chooses an area. `detail` is the area. Cancel it to keep the area of before.
 * @fires {CustomEvent<ImageArea>} input - While the user drags a point or the area. `detail` is the area.
 * @fires {CustomEvent<ImageArea>} change - The user drew an area, moved, added or removed a point, changed a curve or moved the area. `detail` is the area.
 * @fires {CustomEvent<ImageArea>} draw - While the user draws: the drawing started, or it has one point more or less. `detail` is the area so far.
 * @fires {Event} cancel - The user stopped drawing. Does not bubble.
 * @keyboard Ctrl - With a press on the line: add a point there (Command on a Mac).
 * @keyboard Alt - With a press on a point: remove it.
 * @keyboard Enter, Space - On a tag: choose the area.
 * @keyboard ←, →, ↑, ↓ - On a point: move it by `step` (0.5 percent of the picture).
 * @keyboard Shift + ←, Shift + →, Shift + ↑, Shift + ↓ - On a point: move it by ten steps.
 * @keyboard Enter - On a point, without `fixed`: add a point on the line after it.
 * @keyboard Delete, Backspace - On a point, without `fixed`: remove it.
 * @keyboard ←, →, ↑, ↓ - On a handle: bend the curve.
 * @keyboard Enter - While drawing: close the area. Without a point: set an area in the middle, which the keys then shape.
 * @keyboard Backspace - While drawing: take the last point back.
 * @keyboard Escape - While drawing: stop.
 * @keyboard Shift + F10, ContextMenu - On a point, without `fixed`: open its menu.
 * @keyboard Escape - During a drag: return to the place before the drag.
 * @a11y Each point is a `slider` that moves in two directions; `aria-valuetext` names its place. The tags are buttons with `aria-pressed`. A live region announces a new and a removed point.
 * @tag bk-image-areas
 */
export class BkImageAreas extends BkElement {
  static properties = {
    areas: { type: Array, hasChanged: dataChanged },
    value: {},
    fixed: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    step: { type: Number },
    label: {},
    active: { state: true },
    menu: { state: true },
    sketch: { state: true },
  };

  /** The areas. In HTML, pass the array as JSON. */
  declare areas: ImageArea[];
  /** The `id` of the chosen area. Empty: all areas show and none has points. */
  declare value: string;
  /** The user moves the points but cannot add or remove one. */
  declare fixed: boolean;
  /** The user can choose an area but not change it. */
  declare readonly: boolean;
  /** How far an arrow key moves a point or a handle, as a part of the picture (default 0.005). Shift makes ten steps. */
  declare step: number;
  /** Accessible name (default: i18n `areasLabel`). */
  declare label: string | undefined;
  /** The point that the user touched last. */
  private declare active: number;
  /** What the menu is for: a point, or a place on the line after a point. It renders with the first use. */
  private declare menu: { point: number; t?: number } | undefined;
  /** The area that the user draws now. */
  private declare sketch: ImageArea | undefined;

  private i18n = new LocalizeController(this);
  private refocus = false;

  constructor() {
    super();
    this.areas = [];
    this.value = "";
    this.fixed = false;
    this.readonly = false;
    this.step = STEP;
    this.active = -1;
  }

  static styles = [base, srOnly, pictureTag, handleMenuStyles, css`
    .handle-menu { pointer-events: auto; }
    :host {
      position: absolute; inset: 0; pointer-events: none !important; /* also in the overlay of bk-stage */
      --_bk-image-areas-line: var(--bk-image-areas-line, var(--bk-on-media)); --_bk-image-areas-point: var(--bk-image-areas-point-size, var(--bk-icon-sm));
      --_bk-picture-tag-bg: var(--bk-image-areas-tag-bg, var(--bk-media-backdrop)); --_bk-picture-tag-fg: var(--bk-image-areas-tag-fg, var(--bk-on-media));
      --_bk-picture-tag-chosen-bg: var(--bk-image-areas-tag-chosen-bg, var(--bk-accent-solid)); --_bk-picture-tag-chosen-fg: var(--bk-image-areas-tag-chosen-fg, var(--bk-on-accent));
    }
    .stage { position: absolute; inset: 0; user-select: none; }
    svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; }
    path { fill: transparent; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    .edge { stroke: var(--bk-image-areas-shadow, var(--bk-media-backdrop)); stroke-width: calc(var(--_bk-image-areas-w) + 2 * var(--bk-border-width)); pointer-events: none; }
    .line { stroke: var(--_bk-image-areas-line); stroke-width: var(--_bk-image-areas-w); pointer-events: all; cursor: pointer; }
    /* A curve has its handles on thin lines. */
    .arms { stroke: var(--bk-image-areas-handle-bg, var(--bk-accent-solid)); stroke-width: var(--bk-border-width); pointer-events: none; }
    .rubber { stroke: var(--_bk-image-areas-line); stroke-width: var(--bk-border-width); stroke-dasharray: 4 4; pointer-events: none; }
    .area { --_bk-image-areas-w: var(--bk-border-width); }
    .area.chosen { --_bk-image-areas-w: var(--bk-image-areas-line-width, var(--bk-indicator-width)); }
    .chosen .line { fill: var(--bk-image-areas-fill, color-mix(in oklch, var(--bk-on-media) 12%, transparent)); cursor: move; touch-action: none; }
    :host([readonly]) .chosen .line { cursor: default; touch-action: auto; }
    @media (hover: hover) { .area:not(.chosen) .line:hover { fill: color-mix(in oklch, var(--bk-on-media) 12%, transparent); } }
    /* A point is as large as a target; it draws a smaller dot in its middle. A place in a picture does not follow the writing direction. */
    .point, .handle, .first {
      position: absolute; left: calc(var(--_bk-image-areas-x) * 1%); top: calc(var(--_bk-image-areas-y) * 1%); inline-size: var(--bk-target-min); block-size: var(--bk-target-min);
      margin: calc(var(--bk-target-min) / -2) 0 0 calc(var(--bk-target-min) / -2); display: grid; place-items: center; pointer-events: auto; touch-action: none; cursor: move;
    }
    .dot {
      box-sizing: border-box; inline-size: var(--_bk-image-areas-point); block-size: var(--_bk-image-areas-point); border-radius: var(--bk-radius-full);
      background: var(--bk-image-areas-point-bg, var(--bk-on-media)); border: var(--bk-indicator-width) solid var(--bk-image-areas-shadow, var(--bk-media-backdrop)); transition: scale var(--bk-duration-fast) var(--bk-ease);
    }
    .handle .dot { inline-size: var(--bk-image-areas-handle-size, calc(var(--_bk-image-areas-point) * 5 / 8)); block-size: var(--bk-image-areas-handle-size, calc(var(--_bk-image-areas-point) * 5 / 8)); border-width: var(--bk-border-width); background: var(--bk-image-areas-handle-bg, var(--bk-accent-solid)); border-color: var(--bk-image-areas-point-bg, var(--bk-on-media)); }
    /* A wide invisible line takes the press that adds a point. */
    .hit { fill: none; stroke: transparent; stroke-width: var(--bk-target-min); pointer-events: stroke; cursor: move; touch-action: none; }
    /* The key that the user holds shows at the pointer: an arrow with a plus or a minus. */
    .stage[data-key="plus"] .hit { cursor: ${pointerWith("M20 15v8M16 19h8")}, copy; }
    .stage[data-key="minus"] .point { cursor: ${pointerWith("M16 19h8")}, pointer; }
    .stage[data-key="minus"] .point.last { cursor: not-allowed; }
    @media (hover: hover) { .stage[data-key="minus"] .point:not(.last):hover .dot { background: var(--bk-danger-solid); } }
    /* While the user draws, one layer takes the pointer; the first point closes the area. */
    .canvas { position: absolute; inset: 0; z-index: 2; pointer-events: auto; cursor: crosshair; touch-action: none; outline: none; }
    .canvas:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .first { cursor: pointer; }
    .first:not(.ready), .set { pointer-events: none; }
    .first.ready .dot { background: var(--bk-image-areas-point-active-bg, var(--bk-accent-solid)); border-color: var(--bk-image-areas-point-bg, var(--bk-on-media)); }
    .point.active .dot { background: var(--bk-image-areas-point-active-bg, var(--bk-accent-solid)); border-color: var(--bk-image-areas-point-bg, var(--bk-on-media)); }
    @media (hover: hover) { :is(.point, .handle, .first):hover .dot { scale: 1.2; } }
    :is(.point, .handle):active .dot { scale: 1.3; }
    :is(.point, .handle):focus { outline: none; }
    :is(.point, .handle):focus-visible .dot { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .tag {
      left: calc(var(--_bk-image-areas-x) * 1%); translate: calc(var(--_bk-image-areas-x) * -1%) 0; /* the whole tag stays in the picture */
      top: calc(var(--_bk-image-areas-top) + var(--bk-space-4));
    }
    @media (prefers-reduced-motion: reduce) { .dot { transition: none; } }
    @media (forced-colors: active) { svg, .dot { forced-color-adjust: none; } }
  `];

  private get chosen() { return (this.areas ?? []).find((a) => a.id === this.value); }

  protected willUpdate() {
    if (this.active >= (this.chosen?.points.length ?? 0)) this.active = -1;
  }

  protected updated() {
    if (!this.refocus) return;
    this.refocus = false;
    this.pointAt(this.active)?.focus({ preventScroll: true });
  }

  private pointAt(i: number) {
    return this.renderRoot.querySelectorAll<HTMLElement>(".point")[i];
  }

  private choose(a: ImageArea) {
    if (a.id === this.value || !emitDetail(this, "select", { ...a }, true)) return;
    this.value = a.id;
    this.active = -1;
  }

  /** Sets the points of the chosen area; fires `input`. */
  private setPoints(points: ImagePoint[]) {
    const a = this.chosen!;
    const next = { ...a, points };
    this.areas = this.areas.map((o) => o === a ? next : o);
    emitDetail(this, "input", { ...next });
  }

  private commit() {
    emitDetail(this, "change", { ...this.chosen! });
  }

  private movePoint(i: number, x: number, y: number) {
    const old = this.chosen!.points[i], nx = part(x), ny = part(y);
    if (nx === old.x && ny === old.y) return false;
    this.setPoints(this.chosen!.points.map((p, j) => j === i ? { ...p, x: nx, y: ny } : p));
    return true;
  }

  /** Adds a point on the line after the point `index` (default: the point that the user touched last), at `t` of its length (0 to 1), and focuses it. A curve keeps its shape. Returns false when it cannot. */
  addPoint(index = this.active, t = 0.5) {
    if (!this.insert(index, t)) return false;
    this.refocus = true;
    this.commit();
    announce(this.i18n.t("areaPointAdded", { count: this.chosen!.points.length }));
    return true;
  }

  /** Makes the point `index` (default: the point that the user touched last) a curve or a corner. */
  curvePoint(curved: boolean, index = this.active) {
    const points = this.chosen?.points ?? [];
    if (this.fixed || this.readonly || !points[index]) return false;
    this.active = index;
    this.setPoints(points.map((p, i) => i !== index ? p : curved ? roundPoint(points, i) : cornerPoint(p)));
    this.commit();
    return true;
  }

  private curveAll(curved: boolean) {
    const { points } = this.chosen!;
    this.setPoints(points.map((p, i) => curved ? roundPoint(points, i) : cornerPoint(p)));
    this.commit();
  }

  /** The user draws a new area on the picture. It is in `areas` and chosen when it is complete (`change`). Escape stops (`cancel`). */
  draw(area: { id: string; label: string }) {
    if (this.readonly || this.fixed) return;
    this.setSketch({ ...area, points: [] });
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(".canvas")?.focus({ preventScroll: true, focusVisible: false } as FocusOptions));
  }

  /** True while the user draws an area. */
  get drawing() { return this.sketch !== undefined; }

  /** How many points the area has that the user draws now. 0 when the user does not draw. */
  get drawnPoints() { return this.sketch?.points.length ?? 0; }

  /** The point that the user touched last in the chosen area, counted from 0. -1: none. */
  get activePoint() { return this.active; }

  /** Puts the focus on the point `index` of the chosen area, also directly after the app set `areas` or `value`. Its handles show. */
  async focusPoint(index: number) {
    await this.updateComplete;
    this.pointAt(index)?.focus({ preventScroll: true });
  }

  /** Closes the area that the user draws, as Enter does. Returns false when it has fewer than three points. */
  finishDrawing() {
    return this.closeSketch();
  }

  /** Takes back the last point of the area that the user draws, as Backspace does. Returns false when there is none. */
  undoPoint() {
    const a = this.sketch;
    if (!a?.points.length) return false;
    this.setSketch({ ...a, points: a.points.slice(0, -1) });
    this.rubber("");
    return true;
  }

  private setSketch(a: ImageArea) {
    const more = a.points.length !== this.sketch?.points.length;
    this.sketch = a;
    if (more) emitDetail(this, "draw", { ...a });
  }

  /** Stops drawing without an area (`cancel`). */
  stopDrawing() {
    if (!this.sketch) return;
    this.sketch = undefined;
    emitLifecycle(this, "cancel");
  }

  private closeSketch() {
    const a = this.sketch;
    if (!a || a.points.length < MIN_POINTS) return false;
    this.sketch = undefined;
    this.areas = [...(this.areas ?? []), a];
    this.value = a.id;
    this.active = 0;
    this.refocus = true;
    this.commit();
    return true;
  }

  /** Removes the point `index` (default: the point that the user touched last). Returns false when the area has only three points, or no such point. */
  removePoint(index = this.active) {
    const points = this.chosen?.points ?? [];
    if (this.fixed || this.readonly || !points[index] || points.length <= MIN_POINTS) return false;
    this.refocus = this.renderRoot.querySelector(".point:focus") !== null;
    this.active = Math.min(index, points.length - 2);
    this.setPoints(points.filter((_, j) => j !== index));
    this.commit();
    announce(this.i18n.t("areaPointRemoved", { count: points.length - 1 }));
    return true;
  }

  private insert(i: number, t = 0.5) {
    const points = this.chosen?.points ?? [];
    if (this.fixed || this.readonly || !points[i]) return false;
    this.active = i + 1;
    this.setPoints(splitAt(points, i, t));
    return true;
  }

  /** Moves the end of a handle to a place. The other handle of a smooth point turns with it and keeps its length. */
  private moveHandle(i: number, side: "in" | "out", x: number, y: number, alone: boolean) {
    const box = this.getBoundingClientRect(), w = box.width || 1, h = box.height || 1;
    this.setPoints(this.chosen!.points.map((p, j) => {
      if (j !== i) return p;
      const to = { x: round(part(x) - p.x), y: round(part(y) - p.y) }, other = side === "in" ? "out" : "in";
      if (alone || !p.smooth) return { ...p, [side]: to, smooth: false };
      const old = p[other] ?? { x: 0, y: 0 }, length = Math.hypot(to.x * w, to.y * h), k = length ? Math.hypot(old.x * w, old.y * h) / length : 0;
      return { ...p, [side]: to, [other]: { x: round(-to.x * k), y: round(-to.y * k) } };
    }));
  }

  private onHandleDown(e: PointerEvent, i: number, side: "in" | "out") {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget as HTMLElement, { points } = this.chosen!, p = points[i], way = p[side]!, alone = e.altKey;
    handle.focus({ preventScroll: true });
    this.drag(e, handle, points, (dx, dy) => this.moveHandle(i, side, p.x + way.x + dx, p.y + way.y + dy, alone));
  }

  private onHandleKeydown(e: KeyboardEvent, i: number, side: "in" | "out") {
    const d = arrow(e);
    if (!d || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const [dx, dy] = this.keyStep(e, d), p = this.chosen!.points[i], way = p[side]!;
    this.moveHandle(i, side, p.x + way.x + dx, p.y + way.y + dy, e.altKey);
    this.commit();
  }

  // Drawing ----------------------------------------------------------------------------------------------------------

  private onCanvasDown(e: PointerEvent) {
    const a = this.sketch!;
    if (e.button !== 0) return;
    e.preventDefault();
    const canvas = e.currentTarget as HTMLElement, box = canvas.getBoundingClientRect();
    canvas.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    if ((e.composedPath()[0] as Element).closest(".first")) { this.closeSketch(); return; }
    const x = part((e.clientX - box.left) / (box.width || 1)), y = part((e.clientY - box.top) / (box.height || 1)), last = a.points.at(-1);
    // The second press of a double click closes the area.
    if (last && Math.hypot((last.x - x) * box.width, (last.y - y) * box.height) < CLICK_SLOP) { this.closeSketch(); return; }
    const set = (p: ImagePoint) => this.setSketch({ ...a, points: [...a.points, p] });
    set({ x, y });
    this.rubber("");
    followPointer(e, canvas, (px, py) => {
      if (!this.sketch) return;
      const dx = px - e.clientX, dy = py - e.clientY;
      if (Math.hypot(dx, dy) < CLICK_SLOP) { set({ x, y }); return; }
      const way = { x: round(dx / (box.width || 1)), y: round(dy / (box.height || 1)) };
      set({ x, y, in: { x: -way.x, y: -way.y }, out: way, smooth: true });
    }, (cancelled) => { if (cancelled && this.sketch) this.setSketch(a); });
  }

  /** The line from the last point to the pointer. It changes with each move, so it does not render the element. */
  private rubber(d: string) {
    this.renderRoot.querySelector(".rubber")?.setAttribute("d", d);
  }

  private onCanvasMove(e: PointerEvent) {
    const last = this.sketch?.points.at(-1);
    if (!last || e.buttons || e.pointerType === "touch") return;
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.rubber(imageAreaPath([last, { x: (e.clientX - box.left) / (box.width || 1), y: (e.clientY - box.top) / (box.height || 1) }], 100, 100, false));
  }

  private onCanvasKeydown(e: KeyboardEvent) {
    const a = this.sketch!;
    if (e.key === "Escape") this.stopDrawing();
    else if (e.key === "Backspace" || e.key === "Delete") this.undoPoint();
    else if (e.key === "Enter") {
      if (!a.points.length) this.sketch = { ...a, points: [{ x: 0.35, y: 0.35 }, { x: 0.65, y: 0.35 }, { x: 0.65, y: 0.65 }, { x: 0.35, y: 0.65 }] };
      this.closeSketch();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  }

  private renderCanvas(at: (p: ImagePoint) => Record<string, string>) {
    const a = this.sketch;
    if (!a) return nothing;
    const ready = a.points.length >= MIN_POINTS;
    return html`<div class="canvas" part="canvas" role="group" tabindex="0" aria-label=${this.i18n.t("areaDraw")} aria-describedby="usage"
      @pointerdown=${this.onCanvasDown} @pointermove=${this.onCanvasMove} @pointerleave=${() => this.rubber("")} @keydown=${this.onCanvasKeydown}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g class="area chosen"><path class="edge" d=${imageAreaPath(a.points, 100, 100, false)}></path><path class="line open" d=${imageAreaPath(a.points, 100, 100, false)}></path></g>
        <path class="arms" d=${arms(a.points.at(-1))}></path><path class="rubber"></path></svg>
      ${a.points.map((p, i) => html`<span class=${i ? "point set" : `first ${ready ? "ready" : ""}`} style=${styleMap(at(p))}><span class="dot"></span></span>`)}
      <span class="sr-only" id="usage">${this.i18n.t("areaDrawHelp")}</span></div>`;
  }

  private onKeydown(e: KeyboardEvent, i: number) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (!this.fixed && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); this.removePoint(i); return; }
    if (!this.fixed && e.key === "Enter") { e.preventDefault(); this.addPoint(i); return; }
    const d = arrow(e);
    if (!d) return;
    e.preventDefault();
    const [dx, dy] = this.keyStep(e, d), p = this.chosen!.points[i];
    if (this.movePoint(i, p.x + dx, p.y + dy)) this.commit();
  }

  /** The way of an arrow key in parts of the picture. */
  private keyStep(e: KeyboardEvent, [x, y]: number[]) {
    const by = (this.step > 0 ? this.step : STEP) * (e.shiftKey ? 10 : 1);
    return [x * by, y * by];
  }

  /** Follows the pointer: `move` gets the way from the press, in parts of the picture. Escape restores the points of before. */
  private drag(e: PointerEvent, by: HTMLElement | SVGElement, before: ImagePoint[], move: (dx: number, dy: number) => void, still?: () => void) {
    const box = this.getBoundingClientRect();
    followPointer(e, by as HTMLElement, (x, y) => move((x - e.clientX) / (box.width || 1), (y - e.clientY) / (box.height || 1)), (cancelled) => {
      if (this.chosen?.points === before) { if (!cancelled) still?.(); return; }
      if (!cancelled) this.commit();
      else if (this.chosen) this.setPoints(before);
    });
  }

  private onPointDown(e: PointerEvent, i: number) {
    if (e.button !== 0) return;
    e.preventDefault();
    const point = e.currentTarget as HTMLElement, { points } = this.chosen!, { x, y } = points[i];
    this.active = i;
    point.focus({ preventScroll: true });
    if (e.altKey && !this.fixed) { this.removePoint(i); return; }
    this.drag(e, point, points, (dx, dy) => this.movePoint(i, x + dx, y + dy), () => {
      // A tap of a finger: it has no right click.
      if (e.pointerType === "touch" && !this.fixed) this.openMenu({ point: i }, point);
    });
  }

  /** A right click on a point, or Shift + F10. A finger that stays on the point sends the event too: its menu opens when the finger lifts. */
  private onPointMenu(e: MouseEvent, i: number) {
    if (this.fixed) return;
    e.preventDefault();
    if (e.ctrlKey && e.button === 0) return;
    const { pointerType } = e as PointerEvent;
    if (pointerType !== "touch") this.openMenu({ point: i }, e.currentTarget as Element, pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : undefined);
  }

  /** A right click in the chosen area adds a point on the nearest line. */
  private onAreaMenu(e: MouseEvent, a: ImageArea) {
    if (this.fixed || this.readonly || a.id !== this.value) return;
    e.preventDefault();
    if ((e as PointerEvent).pointerType === "touch") return;
    if (e.ctrlKey && e.button === 0) return; // Ctrl and a click on a Mac: it added a point
    const { point, t } = this.nearest(a, e.clientX, e.clientY);
    this.openMenu({ point, t }, e.currentTarget as Element, { x: e.clientX, y: e.clientY });
  }

  /** The place on the lines of an area that is the nearest to a point of the screen. */
  private nearest(a: ImageArea, clientX: number, clientY: number) {
    const box = this.getBoundingClientRect(), x = clientX - box.left, y = clientY - box.top;
    let best = { point: 0, t: 0.5, far: Infinity };
    a.points.forEach((p, point) => {
      const q = a.points[(point + 1) % a.points.length];
      for (let t = 0.02; t < 0.99; t += 0.02) {
        const c = curveAt(p, q, t), far = Math.hypot(c.x * box.width - x, c.y * box.height - y);
        if (far < best.far) best = { point, t, far };
      }
    });
    return best;
  }

  /** The stage shows the key that the user holds over the picture. The listeners are there only while the pointer is over the element. */
  private onKey = (e: KeyboardEvent | PointerEvent) => {
    if ("key" in e && e.key === "Alt") e.preventDefault(); // some browsers open their menu bar with it
    const stage = this.renderRoot.querySelector<HTMLElement>(".stage");
    if (stage) stage.dataset.key = e.altKey ? "minus" : e.ctrlKey || e.metaKey ? "plus" : "";
  };

  private watchKeys(on: boolean) {
    const set = on ? window.addEventListener : window.removeEventListener;
    set("keydown", this.onKey as EventListener);
    set("keyup", this.onKey as EventListener);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.watchKeys(false);
  }

  private openMenu(menu: NonNullable<BkImageAreas["menu"]>, anchor: Element, at?: { x: number; y: number }) {
    this.menu = menu;
    void openHandleMenu(this, anchor, at);
  }

  private renderMenu() {
    const m = this.menu, a = this.chosen;
    if (!m || !a || this.fixed || this.readonly) return nothing;
    const t = (key: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(key), { points } = a, p = points[m.point];
    const add = { key: "plus", label: t("areaPointAdd"), icon: "add", run: () => { this.addPoint(m.point, m.t); } };
    if (m.t !== undefined) return handleMenu(a.label || t("areasLabel"), [
      add,
      { key: "curves", label: t("areaCurves"), icon: "line-curve", divider: true, run: () => this.curveAll(true) },
      { key: "corners", label: t("areaCorners"), icon: "polyline", run: () => this.curveAll(false) },
    ]);
    const curved = !!(p?.in || p?.out);
    return handleMenu(this.i18n.t("areaPoint", { number: m.point + 1, count: points.length }), [
      curved ? { key: "corner", label: t("areaPointCorner"), icon: "polyline", run: () => { this.curvePoint(false, m.point); } }
        : { key: "curve", label: t("areaPointCurve"), icon: "line-curve", run: () => { this.curvePoint(true, m.point); } },
      add,
      { key: "minus", label: t("areaPointRemove"), icon: "delete", divider: true, disabled: points.length <= MIN_POINTS, run: () => { this.removePoint(m.point); } },
    ]);
  }

  /** Ctrl and a press on the line: a new point, which follows the pointer until the user releases it. */
  private onLineDown(e: PointerEvent, a: ImageArea) {
    if (e.button !== 0 || !(e.ctrlKey || e.metaKey)) { this.onAreaDown(e, a); return; }
    e.preventDefault();
    const { point, t } = this.nearest(a, e.clientX, e.clientY), before = a.points;
    if (!this.insert(point, t)) return;
    this.refocus = true;
    const { x, y } = this.chosen!.points[point + 1];
    this.drag(e, this.renderRoot.querySelector<HTMLElement>(".stage")!, before, (dx, dy) => this.movePoint(point + 1, x + dx, y + dy));
  }

  private onAreaDown(e: PointerEvent, a: ImageArea) {
    if (e.button !== 0 || this.readonly || a.id !== this.value) return;
    e.preventDefault();
    const { points } = a, xs = points.map((p) => p.x), ys = points.map((p) => p.y);
    const inside = (d: number, all: number[]) => Math.min(1 - Math.max(...all), Math.max(-Math.min(...all), d));
    this.drag(e, e.currentTarget as SVGElement, points, (dx, dy) => {
      const mx = inside(dx, xs), my = inside(dy, ys);
      if (mx || my || this.chosen!.points !== points) this.setPoints(points.map((p) => ({ ...p, x: part(p.x + mx), y: part(p.y + my) })));
    }, () => {
      // A tap of a finger: it has no right click.
      if (e.pointerType !== "touch" || this.fixed) return;
      const { point, t } = this.nearest(a, e.clientX, e.clientY);
      this.openMenu({ point, t }, e.target as Element, { x: e.clientX, y: e.clientY });
    });
  }

  render() {
    const areas = this.areas ?? [], chosen = this.chosen, points = chosen && !this.readonly && !this.sketch ? chosen.points : [], active = this.fixed ? undefined : points[this.active];
    const f = new Intl.NumberFormat(this.i18n.locale, { style: "percent", maximumFractionDigits: this.step < 0.001 ? 2 : 1 }), pct = (v: number) => f.format(v);
    const at = (p: ImagePoint) => ({ "--_bk-image-areas-x": String(p.x * 100), "--_bk-image-areas-y": String(p.y * 100) });
    const shape = (a: ImageArea) => {
      const line = imageAreaPath(a.points, 100, 100);
      return svg`<g class="area ${a === chosen && !this.sketch ? "chosen" : ""}"><path class="edge" d=${line}></path><path class="line" part="line" d=${line}
        @click=${() => this.choose(a)} @pointerdown=${(e: PointerEvent) => this.onAreaDown(e, a)} @contextmenu=${(e: MouseEvent) => this.onAreaMenu(e, a)}></path>${a === chosen && points.length && !this.fixed ? svg`<path class="hit" d=${line}
        @pointerdown=${(e: PointerEvent) => this.onLineDown(e, a)} @contextmenu=${(e: MouseEvent) => this.onAreaMenu(e, a)}></path>` : nothing}</g>`;
    };
    const named = areas.filter((a) => a.label && a.points.length), places = named.map((a) => {
      const xs = a.points.map((p) => p.x);
      return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: Math.min(...a.points.map((p) => p.y)), label: a.label };
    });
    const tops = tagTops(places);
    return html`<div class="stage" role="group" aria-label=${this.label || this.i18n.t("areasLabel")}
      @pointerenter=${() => this.watchKeys(!this.fixed && !this.readonly)} @pointerleave=${() => this.watchKeys(false)} @pointermove=${this.onKey}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${areas.filter((a) => a !== chosen).map(shape)}${chosen ? shape(chosen) : nothing}${active?.in || active?.out ? svg`<path class="arms" d=${arms(active)}></path>` : nothing}</svg>
      ${named.map((a, i) => html`<button class="tag" part="tag" type="button" aria-pressed=${a === chosen ? "true" : "false"}
        style=${styleMap({ "--_bk-image-areas-x": String(places[i].x * 100), "--_bk-image-areas-top": tops[i] })} @click=${() => this.choose(a)}>${a.label}</button>`)}
      ${points.map((p, i) => html`<span class="point ${i === this.active ? "active" : ""} ${points.length <= MIN_POINTS ? "last" : ""}" part="point" role="slider" tabindex="0" style=${styleMap(at(p))}
        aria-label=${`${chosen!.label ? `${chosen!.label}: ` : ""}${p.label || this.i18n.t("areaPoint", { number: i + 1, count: points.length })}`} aria-describedby="usage"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(p.x * 100)} aria-valuetext=${this.i18n.t("focusAreaValue", { x: pct(p.x), y: pct(p.y) })}
        @focus=${() => { this.active = i; }} @keydown=${(e: KeyboardEvent) => this.onKeydown(e, i)} @pointerdown=${(e: PointerEvent) => this.onPointDown(e, i)}
        @dblclick=${() => this.removePoint(i)} @contextmenu=${(e: MouseEvent) => this.onPointMenu(e, i)}><span class="dot"></span></span>`)}
      ${(["in", "out"] as const).map((side) => active?.[side] ? html`<span class="handle" part="handle" role="slider" tabindex="0" style=${styleMap(at({ x: active.x + active[side].x, y: active.y + active[side].y }))}
        aria-label=${this.i18n.t(side === "in" ? "areaHandleIn" : "areaHandleOut")} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round((active.x + active[side].x) * 100)}
        aria-valuetext=${this.i18n.t("focusAreaValue", { x: pct(active.x + active[side].x), y: pct(active.y + active[side].y) })}
        @keydown=${(e: KeyboardEvent) => this.onHandleKeydown(e, this.active, side)} @pointerdown=${(e: PointerEvent) => this.onHandleDown(e, this.active, side)}><span class="dot"></span></span>` : nothing)}
      ${this.renderCanvas(at)}
      ${points.length ? html`<span class="sr-only" id="usage">${this.i18n.t(this.fixed ? "areasHelpFixed" : "areasHelp")}</span>` : nothing}
      ${this.renderMenu()}
    </div>`;
  }
}

const arrow = (e: KeyboardEvent) => ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] })[e.key];
/** The lines from a point to its handles. */
const arms = (p?: ImagePoint) => !p ? "" : [p.in, p.out].map((h) => h ? `M${p.x * 100} ${p.y * 100}L${(p.x + h.x) * 100} ${(p.y + h.y) * 100}` : "").join("");
/** A part of the picture: from 0 to 1, */
const part = (v: number) => round(Math.min(1, Math.max(0, v)));

define("bk-image-areas", BkImageAreas);

declare global {
  interface HTMLElementTagNameMap { "bk-image-areas": BkImageAreas; }
}
