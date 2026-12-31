import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { EventDrag } from "../internal/event-move.js";
import { emitDetail } from "../internal/events.js";
import { keptLength } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import { growBox, guidesOf, inBox, moveBox, outerBox, pinchBox, resizeBox, tidyAngle, turnBox } from "../internal/transform-box.js";
import "#bk/i18n/parts/en/components/bk-transform.js";
import "#bk/i18n/parts/de/components/bk-transform.js";
const GRIPS = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const CURSORS = ["ew-resize", "nwse-resize", "ns-resize", "nesw-resize"];
const ANGLE_REACH = 3;
const PINCH_SLACK = 5;
const DOUBLE_CLICK = 300;
const KEY_EVENTS = ["keydown", "keyup", "pointermove"];
const boxOf = ({ x, y, width, height, rotation = 0 }) => ({ x, y, width, height, rotation });
const handleOf = ({ type, hx, hy }) => type === "move" || type === "pinch" ? void 0 : type === "turn" ? "turn" : [["top", "", "bottom"][hy + 1], ["left", "", "right"][hx + 1]].filter(Boolean).join("-");
const angleOf = ([a, b]) => b ? Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI : 0;
const distanceOf = ([a, b]) => Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
const middleOf = ([a, b]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
function stageOf(el) {
  const stage = el.closest("bk-stage"), root = el.getRootNode();
  return stage ?? (root instanceof ShadowRoot ? stageOf(root.host) : void 0);
}
const sameBox = (a, b) => ["x", "y", "width", "height", "rotation"].every((k) => a[k] === b[k]);
class BkTransform extends BkElement {
  static properties = {
    width: { type: Number },
    height: { type: Number },
    items: { attribute: false, hasChanged: dataChanged },
    value: {},
    snap: {},
    label: {}
  };
  i18n = new LocalizeController(this);
  gesture;
  /** The box that shows until the app has set its new data. */
  kept;
  /** Px of the screen for one pixel of the picture. */
  scale = 0;
  ro = resizeObserver(() => {
    this.sized = true;
    this.measure();
  });
  /** The observer reported the first size: before that, a measurement in an update is too early. */
  sized = false;
  constructor() {
    super();
    this.width = 1920;
    this.height = 1080;
    this.items = [];
    this.value = "";
    this.snap = "on";
    this.label = "";
  }
  static styles = [base, css`
    /* A picture has no writing direction: the places count from the left. */
    :host { display: block; position: relative; inline-size: 100%; block-size: 100%; --_bk-transform-color: var(--bk-transform-color, var(--bk-accent-solid)); }
    .layer { position: absolute; inset: 0; direction: ltr; user-select: none; -webkit-tap-highlight-color: transparent; }
    .item, .frame { position: absolute; left: var(--_bk-transform-x); top: var(--_bk-transform-y); width: var(--_bk-transform-w); height: var(--_bk-transform-h); translate: -50% -50%; rotate: var(--_bk-transform-r, 0deg); }
    .item { outline: none; cursor: pointer; }
    .item.chosen { cursor: move; }
    .item.chosen, .frame, .grip { touch-action: none; }
    /* The chosen item takes the pointer also below another one. */
    .item.chosen { z-index: 1; }
    .frame, .guide { z-index: 2; }
    .locked, .locked.chosen { cursor: default; }
    .invalid { --_bk-transform-color: var(--bk-transform-invalid-color, var(--bk-danger-solid)); }
    .outside:not(.chosen) { border: var(--bk-border-width) dashed var(--_bk-transform-color); }
    .invalid.outside:not(.chosen) { border-width: var(--_bk-transform-line); }
    @media (hover: hover) { .item:not(.chosen):hover { box-shadow: 0 0 0 var(--bk-border-width) var(--_bk-transform-color), 0 0 0 calc(2 * var(--bk-border-width)) var(--bk-transform-contrast, var(--bk-media-control-bg)); } }
    .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: calc(var(--bk-focus-offset) + var(--bk-space-0)); }
    .frame { pointer-events: none; }
    /* An invalid item has the frame also when it is not chosen. It is thicker under the pointer. */
    :host { --_bk-transform-line: var(--bk-transform-line, var(--bk-focus-width)); }
    @media (hover: hover) { .item.invalid:not(.chosen):hover { --_bk-transform-line: calc(var(--bk-transform-line, var(--bk-focus-width)) + var(--bk-border-width)); } }
    .frame, .item.invalid:not(.chosen, .outside) { box-shadow: 0 0 0 var(--_bk-transform-line) var(--_bk-transform-color), 0 0 0 calc(var(--_bk-transform-line) + var(--bk-border-width)) var(--bk-transform-contrast, var(--bk-media-control-bg)); }
    /* The hit area has the size of a target, the dot in it is the visible grip. */
    .grip {
      --_bk-transform-hit: max(var(--bk-target-min), var(--bk-transform-grip-size, var(--bk-space-3)));
      position: absolute; left: calc(50% + 50% * var(--_bk-transform-hx, 0)); top: calc(50% + 50% * var(--_bk-transform-hy, 0)); width: var(--_bk-transform-hit); height: var(--_bk-transform-hit);
      margin: calc(var(--_bk-transform-hit) / -2) 0 0 calc(var(--_bk-transform-hit) / -2); display: grid; place-items: center; pointer-events: auto; cursor: var(--_bk-transform-cursor, grab);
    }
    .grip::after {
      content: ""; box-sizing: border-box; width: var(--bk-transform-grip-size, var(--bk-space-3)); height: var(--bk-transform-grip-size, var(--bk-space-3)); border-radius: var(--bk-radius-full);
      background: var(--bk-transform-grip-bg, var(--bk-on-media)); border: var(--bk-space-0) solid var(--_bk-transform-color); box-shadow: 0 0 0 var(--bk-border-width) var(--bk-transform-contrast, var(--bk-media-control-bg));
    }
    @media (hover: hover) { .grip:hover::after { background: var(--_bk-transform-color); } }
    /* A small item: the hit areas are outside of it, so the finger can still move it. */
    .small .grip:not(.turn) { translate: calc(var(--_bk-transform-hx) * var(--_bk-transform-hit) / 2 - var(--_bk-transform-hx) * var(--bk-space-1)) calc(var(--_bk-transform-hy) * var(--_bk-transform-hit) / 2 - var(--_bk-transform-hy) * var(--bk-space-1)); }
    .small .grip:not(.turn)::after { translate: calc(var(--_bk-transform-hx) * var(--_bk-transform-hit) / -2 + var(--_bk-transform-hx) * var(--bk-space-1)) calc(var(--_bk-transform-hy) * var(--_bk-transform-hit) / -2 + var(--_bk-transform-hy) * var(--bk-space-1)); }
    .small .grip.apart { translate: calc(var(--_bk-transform-hx) * 1.5 * var(--_bk-transform-hit)) calc(var(--_bk-transform-hy) * 1.5 * var(--_bk-transform-hit)); }
    .small .grip.apart::after { translate: none; }
    .turn { --_bk-transform-away: var(--bk-transform-turn-distance, var(--bk-space-6)); top: calc(100% + var(--_bk-transform-away)); }
    .turn.above { top: calc(-1 * var(--_bk-transform-away)); }
    .turn.inside { top: calc(100% - var(--_bk-transform-away)); }
    .small .turn { --_bk-transform-away: calc(var(--bk-transform-turn-distance, var(--bk-space-6)) + var(--bk-target-min) / 2); }
    .guide { position: absolute; background: var(--bk-transform-guide, var(--_bk-transform-color)); pointer-events: none; }
    .guide.x { inset-block: 0; left: var(--_bk-transform-at); width: var(--bk-border-width); translate: -50%; }
    .guide.y { inset-inline: 0; top: var(--_bk-transform-at); height: var(--bk-border-width); translate: 0 -50%; }
    @media (forced-colors: active) { .frame { outline: var(--bk-focus-width) solid Highlight; }
      /* The colours of the user do not tell the danger colour: a double line does. */
      .frame.invalid, .item.invalid:not(.chosen, .outside, :focus-visible) { outline: calc(3 * var(--bk-border-width) + var(--bk-focus-width)) double CanvasText; }
      .grip::after { background: Canvas; border-color: Highlight; } .guide { background: Highlight; } }
  `];
  /** Ends a drag and puts the item back. */
  cancel() {
    if (this.pinch)
      this.endPinch(false);
    else if (this.drag.busy)
      this.drag.cancel();
    else if (this.gesture)
      this.finish(false);
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.hasUpdated)
      return;
    this.observe();
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancel();
    this.forgetFingers();
    this.watchFingers(void 0);
    clearTimeout(this.below);
    this.ro.disconnect();
  }
  firstUpdated() {
    this.observe();
  }
  observe() {
    this.ro.observe(this.renderRoot.querySelector(".layer"));
  }
  measure() {
    const layer = this.renderRoot.querySelector(".layer"), scale = this.width > 0 ? layer.clientWidth / this.width : 0;
    if (scale === this.scale)
      return;
    this.scale = scale;
    this.requestUpdate();
  }
  willUpdate(changed) {
    if (changed.has("items")) {
      this.kept = void 0;
      const g = this.gesture, item = g && this.item(g.value);
      if (g?.told && item && !sameBox(boxOf(item), g.origin))
        g.answered = true;
    }
    if (this.gesture && !this.items.some((i) => i.value === this.gesture.value))
      queueMicrotask(() => this.cancel());
  }
  updated(changed) {
    if (changed.has("width") && this.sized)
      this.measure();
    const item = this.item();
    this.watchFingers(this.isConnected && item && !item.locked ? stageOf(this) ?? this : void 0);
  }
  item(value = this.value) {
    return this.items.find((i) => i.value === value);
  }
  /** The box of an item now: during a change the proposed one. */
  shown(item) {
    if (this.gesture?.value === item.value && !this.gesture.answered)
      return this.gesture.box;
    return this.kept?.value === item.value ? this.kept.box : boxOf(item);
  }
  /** A place of the screen in pixels of the picture. */
  pointAt(clientX, clientY) {
    const box = this.renderRoot.querySelector(".layer").getBoundingClientRect();
    return { x: (clientX - box.left) / (box.width || 1) * this.width, y: (clientY - box.top) / (box.height || 1) * this.height };
  }
  topAt(clientX, clientY) {
    const { x, y } = this.pointAt(clientX, clientY);
    return this.items.findLast((item) => inBox(this.shown(item), x, y));
  }
  choose(value) {
    if (value === this.value)
      return true;
    if (!emitDetail(this, "select", { value }, true))
      return false;
    this.value = value;
    return true;
  }
  focusItem(value) {
    [...this.renderRoot.querySelectorAll(".item")].find((el) => el.dataset.value === value)?.focus({ preventScroll: true, focusVisible: false });
  }
  begin(value, grip) {
    const item = this.item(value), start = this.shown(item);
    this.gesture = { ...grip, value, start, box: start, reached: {}, told: false, answered: false, origin: boxOf(item), guides: guidesOf(this.width, this.height, this.items.filter((i) => i !== item).map(boxOf)) };
  }
  /** Shows a new box and tells the app. */
  propose(box, reached = {}) {
    const g = this.gesture, moved = !sameBox(box, g.box);
    if (!moved && reached.x === g.reached.x && reached.y === g.reached.y)
      return;
    Object.assign(g, { box, reached });
    this.requestUpdate();
    if (!moved)
      return;
    g.told = true;
    emitDetail(this, "input", { value: g.value, type: g.type, handle: handleOf(g), ...box });
  }
  finish(commit) {
    const g = this.gesture, item = g && this.item(g.value), last = item && this.shown(item);
    this.gesture = void 0;
    this.requestUpdate();
    if (!g?.told)
      return;
    if (!commit) {
      emitDetail(this, "input", { value: g.value, type: g.type, handle: handleOf(g), ...g.start });
      return;
    }
    if (sameBox(g.box, g.start))
      return;
    this.kept = { value: g.value, box: last ?? g.box };
    const kept = this.kept;
    emitDetail(this, "change", { value: g.value, type: g.type, handle: handleOf(g), ...g.box });
    requestAnimationFrame(() => {
      if (this.kept === kept) {
        this.kept = void 0;
        this.requestUpdate();
      }
    });
  }
  pressed;
  shift = false;
  alt = false;
  drag = new EventDrag({ dragStart: () => this.startDrag(), dragMove: (x, y) => this.moveDrag(x, y), dragEnd: (commit) => this.endDrag(commit) }, () => []);
  onKeyState = (e) => {
    const { shiftKey, altKey, key } = e;
    this.shift = shiftKey;
    this.alt = altKey;
    if (key === "Alt")
      e.preventDefault();
  };
  onPointerdown(e) {
    if (e.button !== 0 || this.drag.busy || this.taken)
      return;
    if (e.isPrimary)
      this.cancelled = false;
    this.finish(true);
    const el = e.target.closest("[data-type]"), own = this.item();
    const at = this.pointAt(e.clientX, e.clientY);
    const target = el ? own : own && inBox(this.shown(own), at.x, at.y) ? own : this.topAt(e.clientX, e.clientY);
    if (!target)
      return;
    e.preventDefault();
    const chosen = target === own;
    if (e.pointerType === "touch" && !chosen)
      return;
    if (chosen)
      this.focusItem(target.value);
    if (target.locked)
      return;
    const grip = el ? { type: el.dataset.type, hx: Number(el.dataset.hx ?? 0), hy: Number(el.dataset.hy ?? 0) } : { type: "move", hx: 0, hy: 0 };
    const box = this.shown(target);
    this.pressed = { value: target.value, grip, ...at, angle: this.angleAt(box, at) };
    Object.assign(this, { shift: e.shiftKey, alt: e.altKey });
    this.drag.press(e, true);
  }
  /** The angle of a point from the centre of a box, in degrees. */
  angleAt(box, { x, y }) {
    return Math.atan2(y - box.y, x - box.x) * 180 / Math.PI;
  }
  startDrag() {
    const { value, grip } = this.pressed;
    if (!this.item(value) || !this.choose(value))
      return;
    this.focusItem(value);
    this.begin(value, grip);
    for (const type of KEY_EVENTS)
      window.addEventListener(type, this.onKeyState, true);
  }
  /** The distance where an item snaps, in pixels of the picture. */
  reach() {
    return this.scale > 0 ? keptLength(this, "var(--bk-transform-snap, var(--bk-space-2))", 8) / this.scale : 0;
  }
  moveDrag(clientX, clientY) {
    const g = this.gesture, from = this.pressed;
    if (!g)
      return;
    const at = this.pointAt(clientX, clientY);
    let dx = at.x - from.x, dy = at.y - from.y;
    const reach = this.reach();
    const guides = this.snap === "off" || this.alt ? void 0 : g.guides;
    if (g.type === "turn") {
      this.propose(turnBox(g.start, g.start.rotation + this.angleAt(g.start, at) - from.angle, this.shift ? 15 : 1, guides ? ANGLE_REACH : 0));
      return;
    }
    if (g.type === "move") {
      const along = this.shift ? Math.abs(dx) >= Math.abs(dy) ? "x" : "y" : void 0;
      if (along === "x")
        dy = 0;
      if (along === "y")
        dx = 0;
      const { box: box2, reached: reached2 } = moveBox(g.start, dx, dy, guides && { x: along === "y" ? [] : guides.x, y: along === "x" ? [] : guides.y }, reach);
      this.propose(box2, reached2);
      return;
    }
    const keep = !!g.hx && !!g.hy && this.item(g.value)?.corners === "ratio" !== this.shift;
    const { box, reached } = resizeBox(g.start, g.hx, g.hy, dx, dy, keep, guides, reach);
    this.propose(box, reached);
  }
  /** Escape ended the drag, and the pointer is still down. */
  cancelled = false;
  endDrag(commit) {
    for (const type of KEY_EVENTS)
      window.removeEventListener(type, this.onKeyState, true);
    if (this.handover)
      return;
    this.cancelled = !commit;
    this.finish(commit);
  }
  /** The fingers on the stage, at most two, with their places on the screen. */
  fingers = /* @__PURE__ */ new Map();
  pinch;
  /** The fingers belong to the item until the last one leaves, also after Escape. */
  taken = false;
  /** Two fingers take the drag of one finger over: it does not end. */
  handover = false;
  pinchFrame = 0;
  area;
  /** Listens to the fingers on an area. Only `touchstart` and `touchmove` can stop the zoom of the page when a finger is beside the item. */
  watchFingers(area) {
    if (area === this.area)
      return;
    this.area?.removeEventListener("pointerdown", this.onFinger);
    for (const type of ["touchstart", "touchmove"]) {
      this.area?.removeEventListener(type, this.keepPage);
      area?.addEventListener(type, this.keepPage, { passive: false });
    }
    area?.addEventListener("pointerdown", this.onFinger);
    this.area = area;
  }
  keepPage = (e) => {
    if (this.taken && e.cancelable)
      e.preventDefault();
  };
  onFinger = (e) => {
    if (e.pointerType !== "touch")
      return;
    if (e.isPrimary) {
      if (this.pinch)
        this.endPinch(false);
      this.forgetFingers();
      if (!this.drag.busy)
        this.cancelled = false;
    }
    const own = this.item(), path = e.composedPath(), at = this.pointAt(e.clientX, e.clientY);
    if (!own || own.locked || this.fingers.size > 1 || this.taken && !this.pinch)
      return;
    const on = path.includes(this) && (inBox(this.shown(own), at.x, at.y) || !!path[0].closest?.("[data-type]"));
    if (!this.fingers.size) {
      window.addEventListener("pointermove", this.onFingerMove, true);
      window.addEventListener("pointerup", this.onFingerUp, true);
      window.addEventListener("pointercancel", this.onFingerCancel, true);
    }
    const before = [...this.fingers.values()];
    if (this.pinch)
      this.stepPinch();
    this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, on });
    if (this.pinch)
      this.restPinch();
    else if (before.length && !this.cancelled && (on || before[0].on))
      this.startPinch(own, before[0]);
  };
  forgetFingers() {
    this.fingers.clear();
    this.taken = false;
    window.removeEventListener("pointermove", this.onFingerMove, true);
    window.removeEventListener("pointerup", this.onFingerUp, true);
    window.removeEventListener("pointercancel", this.onFingerCancel, true);
  }
  startPinch(item, first) {
    if (this.drag.busy) {
      if (this.drag.active)
        this.moveDrag(first.x, first.y);
      this.handover = true;
      this.drag.cancel();
      this.handover = false;
    } else
      this.finish(true);
    if (!this.gesture)
      this.begin(item.value, { type: "pinch", hx: 0, hy: 0 });
    Object.assign(this.gesture, { type: "pinch", hx: 0, hy: 0 });
    this.taken = this.cancelled = true;
    this.restPinch();
    this.focusItem(item.value);
    window.addEventListener("keydown", this.onPinchKey, true);
    window.addEventListener("contextmenu", this.onPinchMenu, true);
  }
  /** The item stays where it is, and the fingers go on from here. */
  restPinch() {
    const item = this.item(this.gesture.value);
    if (!item)
      return;
    const from = [...this.fingers.values()].map(({ x, y }) => this.pointAt(x, y));
    this.pinch = { base: this.shown(item), from, angle: angleOf(from), turned: 0 };
    this.gesture.reached = {};
    this.requestUpdate();
  }
  stepPinch() {
    cancelAnimationFrame(this.pinchFrame);
    this.pinchFrame = 0;
    const p = this.pinch, g = this.gesture, item = g && this.item(g.value);
    if (!p || !item)
      return;
    const to = [...this.fingers.values()].map(({ x, y }) => this.pointAt(x, y)), snap = this.snap !== "off";
    if (to.length < 2) {
      const dx = to[0].x - p.from[0].x, dy = to[0].y - p.from[0].y, reach = this.reach();
      if (Math.hypot(dx, dy) > reach)
        p.far = true;
      const { box, reached } = moveBox(p.base, dx, dy, snap && p.far ? g.guides : void 0, reach);
      this.propose(box, reached);
      return;
    }
    const angle = angleOf(to), scale = item.corners === "none" ? 1 : distanceOf(to) / distanceOf(p.from);
    p.turned += tidyAngle(angle - p.angle);
    p.angle = angle;
    if (item.turn !== false && Math.abs(p.turned) > PINCH_SLACK)
      p.slack ??= Math.sign(p.turned) * PINCH_SLACK;
    const rotation = p.slack === void 0 ? p.base.rotation : turnBox(p.base, p.base.rotation + p.turned - p.slack, 1, snap ? ANGLE_REACH : 0).rotation;
    this.propose(pinchBox(p.base, middleOf(p.from), middleOf(to), scale, rotation));
  }
  endPinch(commit) {
    cancelAnimationFrame(this.pinchFrame);
    this.pinchFrame = 0;
    this.pinch = void 0;
    window.removeEventListener("keydown", this.onPinchKey, true);
    window.removeEventListener("contextmenu", this.onPinchMenu, true);
    this.finish(commit);
  }
  onFingerMove = (e) => {
    const finger = this.fingers.get(e.pointerId);
    if (!finger)
      return;
    Object.assign(finger, { x: e.clientX, y: e.clientY });
    if (this.pinch)
      this.pinchFrame ||= requestAnimationFrame(() => this.stepPinch());
  };
  onFingerUp = (e) => {
    if (!this.fingers.has(e.pointerId))
      return;
    this.onFingerMove(e);
    if (this.pinch)
      this.stepPinch();
    this.fingers.delete(e.pointerId);
    if (this.fingers.size) {
      if (this.pinch)
        this.restPinch();
      return;
    }
    if (this.pinch)
      this.endPinch(true);
    this.forgetFingers();
  };
  onFingerCancel = (e) => {
    if (!this.fingers.delete(e.pointerId))
      return;
    if (this.pinch)
      this.endPinch(false);
    if (!this.fingers.size)
      this.forgetFingers();
  };
  onPinchKey = (e) => {
    if (e.key !== "Escape")
      return;
    e.preventDefault();
    e.stopPropagation();
    this.endPinch(false);
  };
  onPinchMenu = (e) => e.preventDefault();
  below = 0;
  onClick(e) {
    const el = e.target, own = el.closest(".item")?.dataset.value;
    if (el.closest("[data-type]"))
      return;
    clearTimeout(this.below);
    if (this.cancelled)
      return;
    if (e.detail === 0 && own !== void 0) {
      if (this.choose(own))
        this.focusItem(own);
      return;
    }
    if (e.detail > 1)
      return;
    const { x, y } = this.pointAt(e.clientX, e.clientY), hits = this.items.filter((item) => inBox(this.shown(item), x, y)).reverse();
    const at = hits.findIndex((item) => item.value === this.value), next = hits[(at + 1) % hits.length]?.value ?? "";
    const take = () => {
      if (this.choose(next) && next)
        this.focusItem(next);
    };
    if (at < 0)
      take();
    else if (hits.length > 1)
      this.below = window.setTimeout(take, DOUBLE_CLICK);
  }
  onDblclick(e) {
    if (e.target.closest("[data-type]"))
      return;
    const { x, y } = this.pointAt(e.clientX, e.clientY), item = this.items.findLast((i) => !i.locked && inBox(this.shown(i), x, y));
    if (!item || this.cancelled || !this.choose(item.value))
      return;
    this.focusItem(item.value);
    this.edit(item);
  }
  edit(item) {
    if (!item.locked)
      emitDetail(this, "edit", { value: item.value });
  }
  onFocusin(e) {
    const el = e.target;
    if (el.dataset.value !== void 0 && el.matches(":focus-visible") && !this.gesture)
      this.choose(el.dataset.value);
  }
  onKeydown(e) {
    const item = this.item(e.target.dataset.value), arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!item || e.ctrlKey || e.metaKey || this.drag.active || this.pinch)
      return;
    if (e.key === "Escape" && this.gesture) {
      e.preventDefault();
      this.finish(false);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (e.repeat)
        return;
      this.finish(true);
      if (e.key === "Enter" && item.value === this.value)
        this.edit(item);
      else
        this.choose(item.value);
      return;
    }
    const turn = e.key === "PageUp" ? 1 : e.key === "PageDown" ? -1 : 0;
    if (!arrow && !turn || turn && e.altKey)
      return;
    const { corners = "free", sides = "all" } = item, type = turn ? "turn" : e.altKey ? "resize" : "move";
    const side = type === "resize" && (sides === "all" || sides === "x" && !!arrow[0]);
    e.preventDefault();
    if (item.locked || turn && item.turn === false || type === "resize" && !side && corners === "none" || !this.choose(item.value))
      return;
    const grip = { type, hx: type === "resize" && (!side || arrow[0]) ? 1 : 0, hy: type === "resize" && (!side || arrow[1]) ? 1 : 0 };
    const g = this.gesture;
    if (g && (g.type !== type || g.hx !== grip.hx || g.hy !== grip.hy || g.value !== item.value))
      this.finish(true);
    if (!this.gesture)
      this.begin(item.value, grip);
    const { box } = this.gesture, by = e.shiftKey ? 10 : 1;
    if (turn) {
      this.propose(turnBox(box, box.rotation + turn * (e.shiftKey ? 15 : 1)));
      return;
    }
    const [dx, dy] = [arrow[0] * by, arrow[1] * by];
    if (type === "move") {
      this.propose(moveBox(box, dx, dy).box);
      return;
    }
    this.propose(growBox(box, grip.hx, grip.hy, dx, dy, !side && corners === "ratio"));
  }
  /** The key goes up: the change is complete. */
  endKeys() {
    const g = this.gesture;
    if (!g || this.drag.active || this.pinch)
      return;
    this.finish(true);
    const item = this.item(g.value);
    if (item && g.told)
      announce(this.invalidText(item) + this.placeText(item, g.box), { source: this });
  }
  placeText(item, box = this.shown(item)) {
    const number = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 1 });
    const [x, y, width, height, angle] = [box.x, box.y, box.width, box.height, box.rotation].map((n) => number.format(n));
    return this.i18n.t("transformPlace", { item: item.label, x, y, width, height, angle });
  }
  /** The sentence that tells a problem first, with a space after it. Empty for a valid item. */
  invalidText(item) {
    return item.invalid ? `${this.i18n.t("transformInvalid", { item: item.label })} ` : "";
  }
  isOutside(item) {
    const { left, right, top, bottom } = outerBox(this.shown(item));
    return right <= 0 || bottom <= 0 || left >= this.width || top >= this.height;
  }
  place({ x, y, width, height, rotation }) {
    const share = (n, of) => `${of > 0 ? Number((n / of * 100).toFixed(4)) : 0}%`;
    return { "--_bk-transform-x": share(x, this.width), "--_bk-transform-y": share(y, this.height), "--_bk-transform-w": share(width, this.width), "--_bk-transform-h": share(height, this.height), "--_bk-transform-r": `${rotation}deg` };
  }
  turnSide = "below";
  frame(item) {
    const box = this.shown(item), { corners = "free", sides = "all", locked } = item, target = this.scale > 0 ? keptLength(this, "--bk-target-min", 24) : 24;
    const [w, h] = [box.width * this.scale, box.height * this.scale], small = Math.min(w, h) < 2.5 * target;
    const fits = (length) => corners === "none" || length + (small ? target - 8 : 0) >= 2 * target;
    const grips = locked ? [] : GRIPS.filter(([x, y]) => x && y ? corners !== "none" : (sides === "all" || sides === "x" && !!x) && (corners === "ratio" || fits(x ? h : w)));
    const outer = outerBox(box), away = 2 * target / (this.scale || 1), flipped = Math.abs(box.rotation) > 90;
    const room = { below: outer.bottom + away <= this.height, above: outer.top - away >= 0 };
    if (this.gesture?.type !== "turn")
      this.turnSide = (flipped ? room.above : room.below) ? "below" : (flipped ? room.below : room.above) ? "above" : small ? "below" : "inside";
    return html`<div class="frame ${small ? "small" : ""} ${item.invalid ? "invalid" : ""}" part="frame" aria-hidden="true" style=${styleMap(this.place(box))}>
      ${grips.map(([hx, hy]) => {
      const direction = Math.round((Math.atan2(hy, hx) * 180 / Math.PI + box.rotation) / 45);
      return html`<span class="grip ${hx && hy || fits(hx ? h : w) ? "" : "apart"}" part="grip" data-type="resize" data-hx=${hx} data-hy=${hy} style=${styleMap({ "--_bk-transform-hx": String(hx), "--_bk-transform-hy": String(hy), "--_bk-transform-cursor": CURSORS[(direction % 4 + 4) % 4] })}></span>`;
    })}
      ${locked || item.turn === false ? nothing : html`<span class="grip turn ${this.turnSide}" part="turn" data-type="turn"></span>`}
    </div>`;
  }
  render() {
    const chosen = this.item(), reached = this.gesture?.reached ?? {}, t = (key) => this.i18n.t(key);
    const guide = (axis, size) => reached[axis] === void 0 ? nothing : html`<span class="guide ${axis}" part="guide" style=${styleMap({ "--_bk-transform-at": `${reached[axis] / size * 100}%` })}></span>`;
    return html`<div class="layer" role="group" aria-label=${this.label || t("transform")} @pointerdown=${this.onPointerdown} @click=${this.onClick} @dblclick=${this.onDblclick} @focusin=${this.onFocusin} @focusout=${this.endKeys} @keydown=${this.onKeydown} @keyup=${this.endKeys}>
      ${this.items.map((item) => html`<div class="item ${item === chosen ? "chosen" : ""} ${item.locked ? "locked" : ""} ${item.invalid ? "invalid" : ""} ${this.isOutside(item) ? "outside" : ""}" part="item" role="button" tabindex="0" data-value=${item.value} aria-label=${item.label || nothing} aria-pressed=${item === chosen ? "true" : "false"}
        aria-description=${`${this.invalidText(item)}${this.placeText(item, boxOf(item))} ${t(item.locked ? "transformHintLocked" : "transformHint")}`} style=${styleMap(this.place(this.shown(item)))}></div>`)}
      ${chosen ? this.frame(chosen) : nothing}${guide("x", this.width)}${guide("y", this.height)}
    </div>`;
  }
}
define("bk-transform", BkTransform);
export {
  BkTransform
};
//# sourceMappingURL=bk-transform.js.map
