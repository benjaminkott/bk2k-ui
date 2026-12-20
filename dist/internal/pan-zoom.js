import { nextClickZoom } from "./immersive.js";
function capture(e) {
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {
  }
}
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const ZOOM_STEP = 1.5;
const DOUBLE_CLICK_ZOOM = 2.5;
const PAN_STEP = 0.1;
const TAP_SLOP = 8;
const read = (v) => typeof v === "function" ? v() : v;
class PanZoom {
  /** Takes no gestures and no keys while false. */
  enabled = true;
  /** True while a pointer drags or pinches: draw without a transition. */
  instant = false;
  /** The plain wheel zooms also on a box at rest, and a click (mouse or pen) steps the zoom. */
  immersive = false;
  view = { zoom: 1, x: 0.5, y: 0.5 };
  pointers = /* @__PURE__ */ new Map();
  drag = { x: 0, y: 0, vx: 0.5, vy: 0.5, w: 1, h: 1 };
  pinch = { dist: 1, zoom: 1 };
  /** The press of the pointer: a click if it does not move. `fx` and `fy` are its position in the box. */
  press = { x: 0, y: 0, fx: 0.5, fy: 0.5, moved: true, type: "" };
  host;
  options;
  constructor(host, options = {}) {
    this.host = host;
    this.options = options;
    host.addController(this);
  }
  clampZoom(z) {
    const min = read(this.options.min ?? 1);
    return clamp(z, Math.min(min, 1), Math.max(read(this.options.max ?? 8), min));
  }
  hostDisconnected() {
    this.pointers.clear();
    this.instant = false;
  }
  /** The zoom factor: 1 shows the whole box. */
  get zoom() {
    return this.view.zoom;
  }
  /** A copy of the view. */
  get() {
    return { ...this.view };
  }
  /**
   * Sets the view. The controller keeps the zoom between the minimum and the maximum, and the
   * picture in view: a picture larger than the box covers it, a smaller one stays in the centre.
   * Call it without a change to apply new limits (a new size of the box or the picture).
   */
  set(next) {
    const zoom = this.clampZoom(next.zoom ?? this.view.zoom);
    const c = this.options.content?.() ?? { w: 1, h: 1 };
    const mx = Math.max(0, (c.w * zoom - 1) / 2) / zoom;
    const my = Math.max(0, (c.h * zoom - 1) / 2) / zoom;
    const view = { zoom, x: clamp(next.x ?? this.view.x, 0.5 - mx, 0.5 + mx), y: clamp(next.y ?? this.view.y, 0.5 - my, 0.5 + my) };
    if (view.zoom === this.view.zoom && view.x === this.view.x && view.y === this.view.y)
      return;
    this.view = view;
    if (this.options.onChange)
      this.options.onChange();
    else
      this.host.requestUpdate();
  }
  /** Zooms to `zoom` and keeps the point at (`fx`, `fy`), fractions of the box, in place. */
  zoomAt(zoom, fx = 0.5, fy = 0.5) {
    const z0 = this.view.zoom;
    const z = this.clampZoom(zoom);
    const ix = this.view.x + (fx - 0.5) / z0;
    const iy = this.view.y + (fy - 0.5) / z0;
    this.set({ zoom: z, x: ix - (fx - 0.5) / z, y: iy - (fy - 0.5) / z });
  }
  /** The CSS transform of a picture that fills the box, with the transform origin at its top left corner. */
  transform() {
    const { zoom: z, x, y } = this.view;
    return `translate(${(0.5 - x * z) * 100}%, ${(0.5 - y * z) * 100}%) scale(${z})`;
  }
  /** The position of an event in the box (`.closest(selector)` of its target), as fractions. */
  at(e, selector) {
    const box = e.target.closest?.(selector) ?? e.currentTarget;
    const r = box.getBoundingClientRect();
    return { fx: r.width ? (e.clientX - r.left) / r.width : 0.5, fy: r.height ? (e.clientY - r.top) / r.height : 0.5, w: r.width || 1, h: r.height || 1 };
  }
  /** Handles a wheel event over the box that matches `selector`. */
  wheel(e, selector) {
    if (!this.enabled || !this.immersive && !e.ctrlKey && !e.metaKey && this.view.zoom === 1)
      return;
    e.preventDefault();
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    const { fx, fy } = this.at(e, selector);
    this.zoomAt(this.view.zoom * Math.exp(-delta * (e.ctrlKey ? 0.01 : 2e-3)), fx, fy);
  }
  /** Handles a double click: zooms in at the pointer, or back to the whole box. With `immersive` only a double tap does. */
  doubleClick(e, selector) {
    if (!this.enabled || this.immersive && this.press.type !== "touch")
      return;
    if (this.view.zoom > 1)
      this.set({ zoom: 1 });
    else {
      const { fx, fy } = this.at(e, selector);
      this.zoomAt(DOUBLE_CLICK_ZOOM, fx, fy);
    }
  }
  pointerDown(e, selector) {
    if (!this.enabled || e.pointerType === "mouse" && e.button !== 0)
      return;
    capture(e);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 1) {
      const { fx, fy, w, h } = this.at(e, selector);
      this.drag = { x: e.clientX, y: e.clientY, vx: this.view.x, vy: this.view.y, w, h };
      const onBox = !!e.target.closest?.(selector);
      this.press = { x: e.clientX, y: e.clientY, fx, fy, moved: !onBox, type: e.pointerType };
    } else if (this.pointers.size === 2) {
      this.press.moved = true;
      const [a, b] = [...this.pointers.values()];
      this.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: this.view.zoom };
    }
  }
  pointerMove(e, selector) {
    const p = this.pointers.get(e.pointerId);
    if (!p)
      return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) >= TAP_SLOP)
      this.press.moved = true;
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      const box = this.at(e, selector);
      const r = { fx: box.fx + ((a.x + b.x) / 2 - e.clientX) / box.w, fy: box.fy + ((a.y + b.y) / 2 - e.clientY) / box.h };
      this.instant = true;
      this.zoomAt(this.pinch.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.dist), r.fx, r.fy);
      return;
    }
    if (this.pointers.size !== 1 || this.view.zoom === 1)
      return;
    const d = this.drag;
    this.instant = true;
    this.set({ x: d.vx - (e.clientX - d.x) / (d.w * this.view.zoom), y: d.vy - (e.clientY - d.y) / (d.h * this.view.zoom) });
  }
  pointerUp(e, selector) {
    if (!this.pointers.delete(e.pointerId))
      return;
    if (this.pointers.size === 1) {
      const [r] = [...this.pointers.values()];
      const { w, h } = this.at(e, selector);
      this.drag = { x: r.x, y: r.y, vx: this.view.x, vy: this.view.y, w, h };
      return;
    }
    if (!this.pointers.size && this.instant) {
      this.instant = false;
      this.host.requestUpdate();
    }
    const p = this.press;
    if (!this.pointers.size && this.immersive && e.type === "pointerup" && !p.moved && p.type !== "touch") {
      const zoom = nextClickZoom(this.view.zoom);
      if (zoom)
        this.zoomAt(zoom, p.fx, p.fy);
      else
        this.set({ zoom: 1 });
    }
  }
  /**
   * Handles the keys: Plus and Minus zoom, 0 shows the whole box, the arrow keys pan a zoomed box. Returns true for a
   * key that it used. A zoom key that changes nothing (0 on the whole box, Minus at the minimum, Plus at the maximum)
   * stays with the page: the controller does not use it.
   */
  key(e) {
    if (!this.enabled || e.altKey || e.ctrlKey || e.metaKey)
      return false;
    const z = this.view.zoom;
    const step = PAN_STEP / z;
    const zoomed = z > 1;
    const act = {
      "+": () => this.zoomAt(z * ZOOM_STEP),
      "=": () => this.zoomAt(z * ZOOM_STEP),
      "-": () => this.zoomAt(z / ZOOM_STEP),
      "0": () => this.set({ zoom: 1 }),
      ...zoomed ? {
        ArrowLeft: () => this.set({ x: this.view.x - step }),
        ArrowRight: () => this.set({ x: this.view.x + step }),
        ArrowUp: () => this.set({ y: this.view.y - step }),
        ArrowDown: () => this.set({ y: this.view.y + step })
      } : {}
    };
    const fn = act[e.key];
    if (!fn)
      return false;
    const was = this.view;
    fn();
    if (["+", "=", "-", "0"].includes(e.key) && this.view === was)
      return false;
    e.preventDefault();
    return true;
  }
}
export {
  PanZoom,
  capture
};
//# sourceMappingURL=pan-zoom.js.map
