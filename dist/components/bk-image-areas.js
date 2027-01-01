import { css, html, nothing, svg, unsafeCSS } from "lit";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { cornerPoint, curveAt, imageAreaPath, round, roundPoint, splitAt } from "../internal/area-path.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { handleMenu, handleMenuStyles, openHandleMenu } from "../internal/handle-menu.js";
import { pictureTag, tagTops } from "../internal/picture-tags.js";
import { dataChanged } from "../internal/same-data.js";
import { followPointer } from "../internal/slider.js";
import { base, srOnly } from "../internal/styles.js";
import "../icons/set/add.js";
import "../icons/set/delete.js";
import "../icons/set/line-curve.js";
import "../icons/set/polyline.js";
import "#bk/i18n/parts/en/components/bk-image-areas.js";
import "#bk/i18n/parts/de/components/bk-image-areas.js";
import { imageAreaOutline, imageAreaPath as imageAreaPath2 } from "../internal/area-path.js";
const pointerWith = (sign) => unsafeCSS(`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><path d="M3 2v17l4.5-4 3 7 3-1.3-3-6.7H16z" stroke="white" stroke-width="1.5" stroke-linejoin="round"/><g fill="none" stroke-linecap="round"><path d="${sign}" stroke="white" stroke-width="5"/><path d="${sign}" stroke="black" stroke-width="2"/></g></svg>`)}") 3 2`);
const CLICK_SLOP = 4;
const STEP = 5e-3;
const MIN_POINTS = 3;
class BkImageAreas extends BkElement {
  static properties = {
    areas: { type: Array, hasChanged: dataChanged },
    value: {},
    fixed: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    step: { type: Number },
    label: {},
    active: { state: true },
    menu: { state: true },
    sketch: { state: true }
  };
  i18n = new LocalizeController(this);
  refocus = false;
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
  get chosen() {
    return (this.areas ?? []).find((a) => a.id === this.value);
  }
  willUpdate() {
    if (this.active >= (this.chosen?.points.length ?? 0))
      this.active = -1;
  }
  updated() {
    if (!this.refocus)
      return;
    this.refocus = false;
    this.pointAt(this.active)?.focus({ preventScroll: true });
  }
  pointAt(i) {
    return this.renderRoot.querySelectorAll(".point")[i];
  }
  choose(a) {
    if (a.id === this.value || !emitDetail(this, "select", { ...a }, true))
      return;
    this.value = a.id;
    this.active = -1;
  }
  /** Sets the points of the chosen area; fires `input`. */
  setPoints(points) {
    const a = this.chosen;
    const next = { ...a, points };
    this.areas = this.areas.map((o) => o === a ? next : o);
    emitDetail(this, "input", { ...next });
  }
  commit() {
    emitDetail(this, "change", { ...this.chosen });
  }
  movePoint(i, x, y) {
    const old = this.chosen.points[i], nx = part(x), ny = part(y);
    if (nx === old.x && ny === old.y)
      return false;
    this.setPoints(this.chosen.points.map((p, j) => j === i ? { ...p, x: nx, y: ny } : p));
    return true;
  }
  /** Adds a point on the line after the point `index` (default: the point that the user touched last), at `t` of its length (0 to 1), and focuses it. A curve keeps its shape. Returns false when it cannot. */
  addPoint(index = this.active, t = 0.5) {
    if (!this.insert(index, t))
      return false;
    this.refocus = true;
    this.commit();
    announce(this.i18n.t("areaPointAdded", { count: this.chosen.points.length }));
    return true;
  }
  /** Makes the point `index` (default: the point that the user touched last) a curve or a corner. */
  curvePoint(curved, index = this.active) {
    const points = this.chosen?.points ?? [];
    if (this.fixed || this.readonly || !points[index])
      return false;
    this.active = index;
    this.setPoints(points.map((p, i) => i !== index ? p : curved ? roundPoint(points, i) : cornerPoint(p)));
    this.commit();
    return true;
  }
  curveAll(curved) {
    const { points } = this.chosen;
    this.setPoints(points.map((p, i) => curved ? roundPoint(points, i) : cornerPoint(p)));
    this.commit();
  }
  /** The user draws a new area on the picture. It is in `areas` and chosen when it is complete (`change`). Escape stops (`cancel`). */
  draw(area) {
    if (this.readonly || this.fixed)
      return;
    this.setSketch({ ...area, points: [] });
    void this.updateComplete.then(() => this.renderRoot.querySelector(".canvas")?.focus({ preventScroll: true, focusVisible: false }));
  }
  /** True while the user draws an area. */
  get drawing() {
    return this.sketch !== void 0;
  }
  /** How many points the area has that the user draws now. 0 when the user does not draw. */
  get drawnPoints() {
    return this.sketch?.points.length ?? 0;
  }
  /** The point that the user touched last in the chosen area, counted from 0. -1: none. */
  get activePoint() {
    return this.active;
  }
  /** Puts the focus on the point `index` of the chosen area, also directly after the app set `areas` or `value`. Its handles show. */
  async focusPoint(index) {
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
    if (!a?.points.length)
      return false;
    this.setSketch({ ...a, points: a.points.slice(0, -1) });
    this.rubber("");
    return true;
  }
  setSketch(a) {
    const more = a.points.length !== this.sketch?.points.length;
    this.sketch = a;
    if (more)
      emitDetail(this, "draw", { ...a });
  }
  /** Stops drawing without an area (`cancel`). */
  stopDrawing() {
    if (!this.sketch)
      return;
    this.sketch = void 0;
    emitLifecycle(this, "cancel");
  }
  closeSketch() {
    const a = this.sketch;
    if (!a || a.points.length < MIN_POINTS)
      return false;
    this.sketch = void 0;
    this.areas = [...this.areas ?? [], a];
    this.value = a.id;
    this.active = 0;
    this.refocus = true;
    this.commit();
    return true;
  }
  /** Removes the point `index` (default: the point that the user touched last). Returns false when the area has only three points, or no such point. */
  removePoint(index = this.active) {
    const points = this.chosen?.points ?? [];
    if (this.fixed || this.readonly || !points[index] || points.length <= MIN_POINTS)
      return false;
    this.refocus = this.renderRoot.querySelector(".point:focus") !== null;
    this.active = Math.min(index, points.length - 2);
    this.setPoints(points.filter((_, j) => j !== index));
    this.commit();
    announce(this.i18n.t("areaPointRemoved", { count: points.length - 1 }));
    return true;
  }
  insert(i, t = 0.5) {
    const points = this.chosen?.points ?? [];
    if (this.fixed || this.readonly || !points[i])
      return false;
    this.active = i + 1;
    this.setPoints(splitAt(points, i, t));
    return true;
  }
  /** Moves the end of a handle to a place. The other handle of a smooth point turns with it and keeps its length. */
  moveHandle(i, side, x, y, alone) {
    const box = this.getBoundingClientRect(), w = box.width || 1, h = box.height || 1;
    this.setPoints(this.chosen.points.map((p, j) => {
      if (j !== i)
        return p;
      const to = { x: round(part(x) - p.x), y: round(part(y) - p.y) }, other = side === "in" ? "out" : "in";
      if (alone || !p.smooth)
        return { ...p, [side]: to, smooth: false };
      const old = p[other] ?? { x: 0, y: 0 }, length = Math.hypot(to.x * w, to.y * h), k = length ? Math.hypot(old.x * w, old.y * h) / length : 0;
      return { ...p, [side]: to, [other]: { x: round(-to.x * k), y: round(-to.y * k) } };
    }));
  }
  onHandleDown(e, i, side) {
    if (e.button !== 0)
      return;
    e.preventDefault();
    const handle = e.currentTarget, { points } = this.chosen, p = points[i], way = p[side], alone = e.altKey;
    handle.focus({ preventScroll: true });
    this.drag(e, handle, points, (dx, dy) => this.moveHandle(i, side, p.x + way.x + dx, p.y + way.y + dy, alone));
  }
  onHandleKeydown(e, i, side) {
    const d = arrow(e);
    if (!d || e.ctrlKey || e.metaKey)
      return;
    e.preventDefault();
    const [dx, dy] = this.keyStep(e, d), p = this.chosen.points[i], way = p[side];
    this.moveHandle(i, side, p.x + way.x + dx, p.y + way.y + dy, e.altKey);
    this.commit();
  }
  // Drawing ----------------------------------------------------------------------------------------------------------
  onCanvasDown(e) {
    const a = this.sketch;
    if (e.button !== 0)
      return;
    e.preventDefault();
    const canvas = e.currentTarget, box = canvas.getBoundingClientRect();
    canvas.focus({ preventScroll: true, focusVisible: false });
    if (e.composedPath()[0].closest(".first")) {
      this.closeSketch();
      return;
    }
    const x = part((e.clientX - box.left) / (box.width || 1)), y = part((e.clientY - box.top) / (box.height || 1)), last = a.points.at(-1);
    if (last && Math.hypot((last.x - x) * box.width, (last.y - y) * box.height) < CLICK_SLOP) {
      this.closeSketch();
      return;
    }
    const set = (p) => this.setSketch({ ...a, points: [...a.points, p] });
    set({ x, y });
    this.rubber("");
    followPointer(e, canvas, (px, py) => {
      if (!this.sketch)
        return;
      const dx = px - e.clientX, dy = py - e.clientY;
      if (Math.hypot(dx, dy) < CLICK_SLOP) {
        set({ x, y });
        return;
      }
      const way = { x: round(dx / (box.width || 1)), y: round(dy / (box.height || 1)) };
      set({ x, y, in: { x: -way.x, y: -way.y }, out: way, smooth: true });
    }, (cancelled) => {
      if (cancelled && this.sketch)
        this.setSketch(a);
    });
  }
  /** The line from the last point to the pointer. It changes with each move, so it does not render the element. */
  rubber(d) {
    this.renderRoot.querySelector(".rubber")?.setAttribute("d", d);
  }
  onCanvasMove(e) {
    const last = this.sketch?.points.at(-1);
    if (!last || e.buttons || e.pointerType === "touch")
      return;
    const box = e.currentTarget.getBoundingClientRect();
    this.rubber(imageAreaPath([last, { x: (e.clientX - box.left) / (box.width || 1), y: (e.clientY - box.top) / (box.height || 1) }], 100, 100, false));
  }
  onCanvasKeydown(e) {
    const a = this.sketch;
    if (e.key === "Escape")
      this.stopDrawing();
    else if (e.key === "Backspace" || e.key === "Delete")
      this.undoPoint();
    else if (e.key === "Enter") {
      if (!a.points.length)
        this.sketch = { ...a, points: [{ x: 0.35, y: 0.35 }, { x: 0.65, y: 0.35 }, { x: 0.65, y: 0.65 }, { x: 0.35, y: 0.65 }] };
      this.closeSketch();
    } else
      return;
    e.preventDefault();
    e.stopPropagation();
  }
  renderCanvas(at) {
    const a = this.sketch;
    if (!a)
      return nothing;
    const ready = a.points.length >= MIN_POINTS;
    return html`<div class="canvas" part="canvas" role="group" tabindex="0" aria-label=${this.i18n.t("areaDraw")} aria-describedby="usage"
      @pointerdown=${this.onCanvasDown} @pointermove=${this.onCanvasMove} @pointerleave=${() => this.rubber("")} @keydown=${this.onCanvasKeydown}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g class="area chosen"><path class="edge" d=${imageAreaPath(a.points, 100, 100, false)}></path><path class="line open" d=${imageAreaPath(a.points, 100, 100, false)}></path></g>
        <path class="arms" d=${arms(a.points.at(-1))}></path><path class="rubber"></path></svg>
      ${a.points.map((p, i) => html`<span class=${i ? "point set" : `first ${ready ? "ready" : ""}`} style=${styleMap(at(p))}><span class="dot"></span></span>`)}
      <span class="sr-only" id="usage">${this.i18n.t("areaDrawHelp")}</span></div>`;
  }
  onKeydown(e, i) {
    if (e.ctrlKey || e.altKey || e.metaKey)
      return;
    if (!this.fixed && (e.key === "Delete" || e.key === "Backspace")) {
      e.preventDefault();
      this.removePoint(i);
      return;
    }
    if (!this.fixed && e.key === "Enter") {
      e.preventDefault();
      this.addPoint(i);
      return;
    }
    const d = arrow(e);
    if (!d)
      return;
    e.preventDefault();
    const [dx, dy] = this.keyStep(e, d), p = this.chosen.points[i];
    if (this.movePoint(i, p.x + dx, p.y + dy))
      this.commit();
  }
  /** The way of an arrow key in parts of the picture. */
  keyStep(e, [x, y]) {
    const by = (this.step > 0 ? this.step : STEP) * (e.shiftKey ? 10 : 1);
    return [x * by, y * by];
  }
  /** Follows the pointer: `move` gets the way from the press, in parts of the picture. Escape restores the points of before. */
  drag(e, by, before, move, still) {
    const box = this.getBoundingClientRect();
    followPointer(e, by, (x, y) => move((x - e.clientX) / (box.width || 1), (y - e.clientY) / (box.height || 1)), (cancelled) => {
      if (this.chosen?.points === before) {
        if (!cancelled)
          still?.();
        return;
      }
      if (!cancelled)
        this.commit();
      else if (this.chosen)
        this.setPoints(before);
    });
  }
  onPointDown(e, i) {
    if (e.button !== 0)
      return;
    e.preventDefault();
    const point = e.currentTarget, { points } = this.chosen, { x, y } = points[i];
    this.active = i;
    point.focus({ preventScroll: true });
    if (e.altKey && !this.fixed) {
      this.removePoint(i);
      return;
    }
    this.drag(e, point, points, (dx, dy) => this.movePoint(i, x + dx, y + dy), () => {
      if (e.pointerType === "touch" && !this.fixed)
        this.openMenu({ point: i }, point);
    });
  }
  /** A right click on a point, or Shift + F10. A finger that stays on the point sends the event too: its menu opens when the finger lifts. */
  onPointMenu(e, i) {
    if (this.fixed)
      return;
    e.preventDefault();
    if (e.ctrlKey && e.button === 0)
      return;
    const { pointerType } = e;
    if (pointerType !== "touch")
      this.openMenu({ point: i }, e.currentTarget, pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : void 0);
  }
  /** A right click in the chosen area adds a point on the nearest line. */
  onAreaMenu(e, a) {
    if (this.fixed || this.readonly || a.id !== this.value)
      return;
    e.preventDefault();
    if (e.pointerType === "touch")
      return;
    if (e.ctrlKey && e.button === 0)
      return;
    const { point, t } = this.nearest(a, e.clientX, e.clientY);
    this.openMenu({ point, t }, e.currentTarget, { x: e.clientX, y: e.clientY });
  }
  /** The place on the lines of an area that is the nearest to a point of the screen. */
  nearest(a, clientX, clientY) {
    const box = this.getBoundingClientRect(), x = clientX - box.left, y = clientY - box.top;
    let best = { point: 0, t: 0.5, far: Infinity };
    a.points.forEach((p, point) => {
      const q = a.points[(point + 1) % a.points.length];
      for (let t = 0.02; t < 0.99; t += 0.02) {
        const c = curveAt(p, q, t), far = Math.hypot(c.x * box.width - x, c.y * box.height - y);
        if (far < best.far)
          best = { point, t, far };
      }
    });
    return best;
  }
  /** The stage shows the key that the user holds over the picture. The listeners are there only while the pointer is over the element. */
  onKey = (e) => {
    if ("key" in e && e.key === "Alt")
      e.preventDefault();
    const stage = this.renderRoot.querySelector(".stage");
    if (stage)
      stage.dataset.key = e.altKey ? "minus" : e.ctrlKey || e.metaKey ? "plus" : "";
  };
  watchKeys(on) {
    const set = on ? window.addEventListener : window.removeEventListener;
    set("keydown", this.onKey);
    set("keyup", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.watchKeys(false);
  }
  openMenu(menu, anchor, at) {
    this.menu = menu;
    void openHandleMenu(this, anchor, at);
  }
  renderMenu() {
    const m = this.menu, a = this.chosen;
    if (!m || !a || this.fixed || this.readonly)
      return nothing;
    const t = (key) => this.i18n.t(key), { points } = a, p = points[m.point];
    const add = { key: "plus", label: t("areaPointAdd"), icon: "add", run: () => {
      this.addPoint(m.point, m.t);
    } };
    if (m.t !== void 0)
      return handleMenu(a.label || t("areasLabel"), [
        add,
        { key: "curves", label: t("areaCurves"), icon: "line-curve", divider: true, run: () => this.curveAll(true) },
        { key: "corners", label: t("areaCorners"), icon: "polyline", run: () => this.curveAll(false) }
      ]);
    const curved = !!(p?.in || p?.out);
    return handleMenu(this.i18n.t("areaPoint", { number: m.point + 1, count: points.length }), [
      curved ? { key: "corner", label: t("areaPointCorner"), icon: "polyline", run: () => {
        this.curvePoint(false, m.point);
      } } : { key: "curve", label: t("areaPointCurve"), icon: "line-curve", run: () => {
        this.curvePoint(true, m.point);
      } },
      add,
      { key: "minus", label: t("areaPointRemove"), icon: "delete", divider: true, disabled: points.length <= MIN_POINTS, run: () => {
        this.removePoint(m.point);
      } }
    ]);
  }
  /** Ctrl and a press on the line: a new point, which follows the pointer until the user releases it. */
  onLineDown(e, a) {
    if (e.button !== 0 || !(e.ctrlKey || e.metaKey)) {
      this.onAreaDown(e, a);
      return;
    }
    e.preventDefault();
    const { point, t } = this.nearest(a, e.clientX, e.clientY), before = a.points;
    if (!this.insert(point, t))
      return;
    this.refocus = true;
    const { x, y } = this.chosen.points[point + 1];
    this.drag(e, this.renderRoot.querySelector(".stage"), before, (dx, dy) => this.movePoint(point + 1, x + dx, y + dy));
  }
  onAreaDown(e, a) {
    if (e.button !== 0 || this.readonly || a.id !== this.value)
      return;
    e.preventDefault();
    const { points } = a, xs = points.map((p) => p.x), ys = points.map((p) => p.y);
    const inside = (d, all) => Math.min(1 - Math.max(...all), Math.max(-Math.min(...all), d));
    this.drag(e, e.currentTarget, points, (dx, dy) => {
      const mx = inside(dx, xs), my = inside(dy, ys);
      if (mx || my || this.chosen.points !== points)
        this.setPoints(points.map((p) => ({ ...p, x: part(p.x + mx), y: part(p.y + my) })));
    }, () => {
      if (e.pointerType !== "touch" || this.fixed)
        return;
      const { point, t } = this.nearest(a, e.clientX, e.clientY);
      this.openMenu({ point, t }, e.target, { x: e.clientX, y: e.clientY });
    });
  }
  render() {
    const areas = this.areas ?? [], chosen = this.chosen, points = chosen && !this.readonly && !this.sketch ? chosen.points : [], active = this.fixed ? void 0 : points[this.active];
    const f = new Intl.NumberFormat(this.i18n.locale, { style: "percent", maximumFractionDigits: this.step < 1e-3 ? 2 : 1 }), pct = (v) => f.format(v);
    const at = (p) => ({ "--_bk-image-areas-x": String(p.x * 100), "--_bk-image-areas-y": String(p.y * 100) });
    const shape = (a) => {
      const line = imageAreaPath(a.points, 100, 100);
      return svg`<g class="area ${a === chosen && !this.sketch ? "chosen" : ""}"><path class="edge" d=${line}></path><path class="line" part="line" d=${line}
        @click=${() => this.choose(a)} @pointerdown=${(e) => this.onAreaDown(e, a)} @contextmenu=${(e) => this.onAreaMenu(e, a)}></path>${a === chosen && points.length && !this.fixed ? svg`<path class="hit" d=${line}
        @pointerdown=${(e) => this.onLineDown(e, a)} @contextmenu=${(e) => this.onAreaMenu(e, a)}></path>` : nothing}</g>`;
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
        aria-label=${`${chosen.label ? `${chosen.label}: ` : ""}${p.label || this.i18n.t("areaPoint", { number: i + 1, count: points.length })}`} aria-describedby="usage"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(p.x * 100)} aria-valuetext=${this.i18n.t("focusAreaValue", { x: pct(p.x), y: pct(p.y) })}
        @focus=${() => {
      this.active = i;
    }} @keydown=${(e) => this.onKeydown(e, i)} @pointerdown=${(e) => this.onPointDown(e, i)}
        @dblclick=${() => this.removePoint(i)} @contextmenu=${(e) => this.onPointMenu(e, i)}><span class="dot"></span></span>`)}
      ${["in", "out"].map((side) => active?.[side] ? html`<span class="handle" part="handle" role="slider" tabindex="0" style=${styleMap(at({ x: active.x + active[side].x, y: active.y + active[side].y }))}
        aria-label=${this.i18n.t(side === "in" ? "areaHandleIn" : "areaHandleOut")} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round((active.x + active[side].x) * 100)}
        aria-valuetext=${this.i18n.t("focusAreaValue", { x: pct(active.x + active[side].x), y: pct(active.y + active[side].y) })}
        @keydown=${(e) => this.onHandleKeydown(e, this.active, side)} @pointerdown=${(e) => this.onHandleDown(e, this.active, side)}><span class="dot"></span></span>` : nothing)}
      ${this.renderCanvas(at)}
      ${points.length ? html`<span class="sr-only" id="usage">${this.i18n.t(this.fixed ? "areasHelpFixed" : "areasHelp")}</span>` : nothing}
      ${this.renderMenu()}
    </div>`;
  }
}
const arrow = (e) => ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] })[e.key];
const arms = (p) => !p ? "" : [p.in, p.out].map((h) => h ? `M${p.x * 100} ${p.y * 100}L${(p.x + h.x) * 100} ${(p.y + h.y) * 100}` : "").join("");
const part = (v) => round(Math.min(1, Math.max(0, v)));
define("bk-image-areas", BkImageAreas);
export {
  BkImageAreas,
  imageAreaOutline,
  imageAreaPath2 as imageAreaPath
};
//# sourceMappingURL=bk-image-areas.js.map
