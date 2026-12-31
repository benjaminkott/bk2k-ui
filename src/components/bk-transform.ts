import { css, html, nothing, type PropertyValues } from "lit";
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
import { growBox, guidesOf, inBox, moveBox, outerBox, pinchBox, resizeBox, tidyAngle, turnBox, type Guides, type Reached, type TransformBox } from "../internal/transform-box.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-transform.js";
import "#bk/i18n/parts/de/components/bk-transform.js";
import "#bk/i18n/parts/load/components/bk-transform.js";
// end of texts

/** One thing in the picture. All lengths are in pixels of the picture. */
export interface TransformItem {
  /** Identity in the data of the app. */
  value: string;
  /** Name for assistive technology. */
  label: string;
  /** The centre. */
  x: number;
  y: number;
  /** The size without the rotation. */
  width: number;
  height: number;
  /** Degrees, clockwise. */
  rotation?: number;
  /** What the four corners do: `free` (default) changes width and height, `ratio` keeps the ratio, `none`: no grips there. */
  corners?: "free" | "ratio" | "none";
  /** The sides with a grip: `all` (default), `x` (left and right) or `none`. */
  sides?: "all" | "x" | "none";
  /** `false`: the user cannot turn it. */
  turn?: boolean;
  /** The user can choose it, but not change it. */
  locked?: boolean;
  /** Something is wrong with the item, for example it is too small to print. It has a frame in the danger colour, chosen or not, and its description says it. */
  invalid?: boolean;
}

/** The grip that the user drags. The sides are those of the item without its rotation. */
export type TransformHandle = "top-left" | "top" | "top-right" | "right" | "bottom-right" | "bottom" | "bottom-left" | "left" | "turn";

/** The detail of `input` and `change`: the item with its new place. */
export interface TransformChange extends TransformBox {
  value: string;
  /** `pinch`: two fingers change the place, the size and the rotation together. The box says where the item is: no side of it stays. */
  type: "move" | "resize" | "turn" | "pinch";
  /** The grip. Undefined for a move and for a pinch. */
  handle: TransformHandle | undefined;
}

/** The detail of `select` and `edit`: the `value` of the item. In `select`, an empty text means none. */
export interface TransformSelectDetail {
  value: string;
}

interface Point { x: number; y: number }
interface Grip { type: TransformChange["type"]; hx: number; hy: number }
interface Gesture extends Grip {
  value: string;
  start: TransformBox;
  box: TransformBox;
  reached: Reached;
  guides: Guides;
  /** The app got an `input`. */
  told: boolean;
  /** The item in the data of the app when the change started. */
  origin: TransformBox;
  /** The app sets the item during the change: then its data show, not the proposed box. */
  answered: boolean;
}

/** Two fingers on an item, or the one that stays after them. It starts again when a finger comes or goes. */
interface Pinch {
  /** The box and the fingers at the start, in pixels of the picture. */
  base: TransformBox;
  from: Point[];
  /** The last angle of the line between the fingers, and its way since the start, in degrees. */
  angle: number;
  turned: number;
  /** The part of the way that did not turn the item. Undefined until the item turns. */
  slack?: number;
  /** One finger moved so far that the item can snap without a jump. */
  far?: boolean;
}

const GRIPS = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]] as const;
const CURSORS = ["ew-resize", "nwse-resize", "ns-resize", "nesw-resize"];
/** Degrees near an eighth of a turn where the angle snaps. */
const ANGLE_REACH = 3;
/** Degrees that two fingers turn before the item turns: a pinch is never quite straight. */
const PINCH_SLACK = 5;
/** The time in which a second click makes a double click: only after it, a click takes the item below. */
const DOUBLE_CLICK = 300;
const KEY_EVENTS = ["keydown", "keyup", "pointermove"];
const boxOf = ({ x, y, width, height, rotation = 0 }: TransformItem): TransformBox => ({ x, y, width, height, rotation });
const handleOf = ({ type, hx, hy }: Grip) => (type === "move" || type === "pinch" ? undefined : type === "turn" ? "turn" : [["top", "", "bottom"][hy + 1], ["left", "", "right"][hx + 1]].filter(Boolean).join("-")) as TransformHandle | undefined;
const angleOf = ([a, b]: Point[]) => (b ? (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI : 0);
const distanceOf = ([a, b]: Point[]) => Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
const middleOf = ([a, b]: Point[]): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
/** The `bk-stage` around an element, also around the shadow roots that it is in. */
function stageOf(el: Element): Element | undefined {
  const stage = el.closest("bk-stage"), root = el.getRootNode();
  return stage ?? (root instanceof ShadowRoot ? stageOf(root.host) : undefined);
}
const sameBox = (a: TransformBox, b: TransformBox) => (["x", "y", "width", "height", "rotation"] as const).every((k) => a[k] === b[k]);

/**
 * A frame with grips over the things in a picture: the user chooses one, moves it, changes its size and turns it. For an editor of films, slides or posters.
 * It draws only the frame. The app draws the picture.
 *
 * ```html
 * <bk-stage ratio="16/9">
 *   <canvas width="1920" height="1080"></canvas>
 *   <bk-transform slot="overlay" width="1920" height="1080" value="title" label="Picture"></bk-transform>
 * </bk-stage>
 * ```
 * ```js
 * transform.items = [{ value: "title", label: "Title", x: 960, y: 210, width: 1114, height: 190 }];
 * transform.addEventListener("input", (e) => draw(e.detail));
 * transform.addEventListener("change", (e) => save(e.detail));
 * ```
 *
 * - **Pixels**: all numbers are in pixels of the picture (`width`, `height`), at any size on the screen. `x` and `y` are the centre of an item: it stays there when
 *   the item turns.
 * - **Items**: `items` has all things that the user can choose. The last one is on top. A click chooses the top one under the pointer, a further click the one below it, and
 *   a click beside all clears the choice. `select` is cancelable. An item can be outside the picture: a dashed line shows where it is.
 * - **Edit**: a double click on the top item, or Enter on the chosen one, fires `edit`, for example to change the words of a text. A double click passes over `locked` items.
 * - **Change**: a drag of the item moves it, a grip changes its size, and the round grip beside it turns it. `input` tells each step and `change` the end, once: one drag is one step to
 *   undo. Escape during a drag puts the item back, with a last `input` and no `change`.
 * - **Own values**: the values belong to the app, which sets `items` again. It can set other values than the event has, also during a drag: the frame follows them.
 *   For example, a side of a text changes its width, and the app sets the height that the words need.
 * - **Grips**: `corners` and `sides` of an item say which grips it has. A picture has `corners: "ratio", sides: "none"`, a text `corners: "ratio", sides: "x"`. `handle` in
 *   the event names the grip. Shift switches between a free corner and one that keeps the ratio. A `locked` item has no grips: the user can only choose it.
 * - **Invalid**: `invalid` marks an item with a problem, for example a text that does not fit. Its frame has the danger colour, also when it is not chosen. The description says
 *   "Title is not valid.", and the live region says it after a change with the keyboard. The app says the reason, for example with a `<bk-alert>` or the `error` of a field.
 * - **Snapping**: the middle and the edges snap to those of the picture and of the other items, and a line shows it. An angle snaps to each eighth of a turn. Alt switches
 *   it off while the user holds the key, and `snap="off"` always. With Shift, a move stays on one axis, and a turn goes in steps of 15 degrees.
 * - **Touch**: a tap chooses an item. Then one finger moves it, and two fingers move, resize and turn it together. One of the two can be beside the item, anywhere on the `bk-stage`.
 *   The item keeps its ratio. With `corners: "none"` the fingers do not change its size, with `turn: false` they do not turn it. The event has the `type` `pinch` and no `handle`:
 *   use its box as it is, because no side stays. All until the last finger leaves is one change. Beside the item, the fingers scroll and zoom the page.
 *
 * Put it into the slot `overlay` of a `<bk-stage>`, or over any picture in a positioned box: it fills it.
 *
 * i18n keys: `transform` (the name without `label`), `transformHint`, `transformHintLocked`, `transformInvalid`, `transformPlace`.
 *
 * @csspart item - The area of an item.
 * @csspart frame - The frame of the chosen item.
 * @csspart grip - A grip that changes the size.
 * @csspart turn - The grip that turns the item.
 * @csspart guide - The line where the item snaps.
 * @cssprop --bk-transform-color - Colour of the frame and of the edge of the grips (default --bk-accent-solid).
 * @cssprop --bk-transform-invalid-color - Colour of the frame, the grips and the dashed line of an `invalid` item (default --bk-danger-solid).
 * @cssprop --bk-transform-line - Thickness of the frame (default --bk-focus-width).
 * @cssprop --bk-transform-contrast - Colour of the hairline around the frame, for a picture in the colour of the frame (default --bk-media-control-bg).
 * @cssprop --bk-transform-grip-size - Diameter of a grip (default --bk-space-3). The area that takes the pointer is --bk-target-min.
 * @cssprop --bk-transform-grip-bg - Colour of a grip (default --bk-on-media).
 * @cssprop --bk-transform-turn-distance - Distance of the grip that turns the item (default --bk-space-6).
 * @cssprop --bk-transform-guide - Colour of the guides (default --bk-transform-color).
 * @cssprop --bk-transform-snap - Distance on the screen where an item snaps (default --bk-space-2).
 * @fires {CustomEvent<TransformSelectDetail>} select - The user chooses an item, or none. `detail` is `{ value }`. Bubbles and is cancelable.
 * @fires {CustomEvent<TransformSelectDetail>} edit - A double click on an item, or Enter on the chosen one. `detail` is `{ value }`. Bubbles.
 * @fires {CustomEvent<TransformChange>} input - During a change, at most once per frame. `detail` is `{ value, type, handle, x, y, width, height, rotation }`, with the `type` `move`, `resize`, `turn` or `pinch`. Bubbles.
 * @fires {CustomEvent<TransformChange>} change - At the end of a change: the user releases the pointer or the key. Bubbles.
 * @keyboard Tab - The next item. The choice follows the focus.
 * @keyboard ←, →, ↑, ↓ - Move the item by one pixel, with Shift by ten.
 * @keyboard Alt + ←, Alt + →, Alt + ↑, Alt + ↓ - Move the right or the lower side by one pixel, with Shift by ten. An item without this grip changes at its corner.
 * @keyboard PageUp, PageDown - Turn the item by one degree, with Shift by 15.
 * @keyboard Enter - Edit the chosen item.
 * @keyboard Escape - During a drag: put the item back.
 * @a11y A `group` with the name `label`. Each item is a toggle button with its name, and its place in the description. The description of an `invalid` item starts with that. A live region tells the new place after a change with the keyboard.
 * @tag bk-transform
 */
export class BkTransform extends BkElement {
  static properties = {
    width: { type: Number },
    height: { type: Number },
    items: { attribute: false, hasChanged: dataChanged },
    value: {},
    snap: {},
    label: {},
  };

  /** Width of the picture, in its own pixels. */
  declare width: number;
  /** Height of the picture. */
  declare height: number;
  /** The things that the user can choose, from the lowest to the top one. */
  declare items: readonly TransformItem[];
  /** The `value` of the chosen item. Empty: none. */
  declare value: string;
  /** `off`: nothing snaps. Default: `on`. */
  declare snap: "on" | "off";
  /** Name for assistive technology. */
  declare label: string;

  private i18n = new LocalizeController(this);
  private gesture: Gesture | undefined;
  /** The box that shows until the app has set its new data. */
  private kept: { value: string; box: TransformBox } | undefined;
  /** Px of the screen for one pixel of the picture. */
  private scale = 0;
  private ro = resizeObserver(() => { this.sized = true; this.measure(); });
  /** The observer reported the first size: before that, a measurement in an update is too early. */
  private sized = false;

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
    if (this.pinch) this.endPinch(false);
    else if (this.drag.busy) this.drag.cancel();
    else if (this.gesture) this.finish(false);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasUpdated) return;
    this.observe();
    this.requestUpdate(); // the fingers
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancel();
    this.forgetFingers();
    this.watchFingers(undefined);
    clearTimeout(this.below);
    this.ro.disconnect();
  }

  protected firstUpdated() {
    // The observer measures before the first paint.
    this.observe();
  }

  private observe() { this.ro.observe(this.renderRoot.querySelector(".layer")!); }

  private measure() {
    const layer = this.renderRoot.querySelector<HTMLElement>(".layer")!, scale = this.width > 0 ? layer.clientWidth / this.width : 0;
    if (scale === this.scale) return;
    this.scale = scale;
    this.requestUpdate();
  }

  protected willUpdate(changed: PropertyValues) {
    // New data of the app replace the box of the last change.
    if (changed.has("items")) {
      this.kept = undefined;
      const g = this.gesture, item = g && this.item(g.value);
      // The same place as before is no answer, for example new data for another reason.
      if (g?.told && item && !sameBox(boxOf(item), g.origin)) g.answered = true;
    }
    if (this.gesture && !this.items.some((i) => i.value === this.gesture!.value)) queueMicrotask(() => this.cancel());
  }

  protected updated(changed: PropertyValues) {
    // structure-ok: the app gives the box another unit.
    if (changed.has("width") && this.sized) this.measure();
    const item = this.item();
    this.watchFingers(this.isConnected && item && !item.locked ? stageOf(this) ?? this : undefined);
  }

  private item(value = this.value) { return this.items.find((i) => i.value === value); }

  /** The box of an item now: during a change the proposed one. */
  private shown(item: TransformItem): TransformBox {
    if (this.gesture?.value === item.value && !this.gesture.answered) return this.gesture.box;
    return this.kept?.value === item.value ? this.kept.box : boxOf(item);
  }

  /** A place of the screen in pixels of the picture. */
  private pointAt(clientX: number, clientY: number) {
    const box = this.renderRoot.querySelector(".layer")!.getBoundingClientRect();
    return { x: ((clientX - box.left) / (box.width || 1)) * this.width, y: ((clientY - box.top) / (box.height || 1)) * this.height };
  }

  private topAt(clientX: number, clientY: number) {
    const { x, y } = this.pointAt(clientX, clientY);
    return this.items.findLast((item) => inBox(this.shown(item), x, y));
  }

  private choose(value: string) {
    if (value === this.value) return true;
    if (!emitDetail<TransformSelectDetail>(this, "select", { value }, true)) return false;
    this.value = value;
    return true;
  }

  private focusItem(value: string) {
    [...this.renderRoot.querySelectorAll<HTMLElement>(".item")].find((el) => el.dataset.value === value)?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  }

  private begin(value: string, grip: Grip) {
    const item = this.item(value)!, start = this.shown(item);
    this.gesture = { ...grip, value, start, box: start, reached: {}, told: false, answered: false, origin: boxOf(item), guides: guidesOf(this.width, this.height, this.items.filter((i) => i !== item).map(boxOf)) };
  }

  /** Shows a new box and tells the app. */
  private propose(box: TransformBox, reached: Reached = {}) {
    const g = this.gesture!, moved = !sameBox(box, g.box);
    if (!moved && reached.x === g.reached.x && reached.y === g.reached.y) return;
    Object.assign(g, { box, reached });
    this.requestUpdate();
    if (!moved) return;
    g.told = true;
    emitDetail<TransformChange>(this, "input", { value: g.value, type: g.type, handle: handleOf(g), ...box });
  }

  private finish(commit: boolean) {
    const g = this.gesture, item = g && this.item(g.value), last = item && this.shown(item);
    this.gesture = undefined;
    this.requestUpdate();
    if (!g?.told) return;
    if (!commit) { emitDetail<TransformChange>(this, "input", { value: g.value, type: g.type, handle: handleOf(g), ...g.start }); return; }
    if (sameBox(g.box, g.start)) return;
    // The app can set its data a moment later: the box does not jump back until then.
    this.kept = { value: g.value, box: last ?? g.box };
    const kept = this.kept;
    emitDetail<TransformChange>(this, "change", { value: g.value, type: g.type, handle: handleOf(g), ...g.box });
    requestAnimationFrame(() => { if (this.kept === kept) { this.kept = undefined; this.requestUpdate(); } });
  }

  private pressed: { value: string; grip: Grip; x: number; y: number; angle: number } | undefined;
  private shift = false;
  private alt = false;
  private readonly drag = new EventDrag({ dragStart: () => this.startDrag(), dragMove: (x, y) => this.moveDrag(x, y), dragEnd: (commit) => this.endDrag(commit) }, () => []);

  private onKeyState = (e: Event) => {
    const { shiftKey, altKey, key } = e as KeyboardEvent;
    this.shift = shiftKey;
    this.alt = altKey;
    // Alone, Alt opens the menu of the browser on some systems.
    if (key === "Alt") e.preventDefault();
  };

  private onPointerdown(e: PointerEvent) {
    if (e.button !== 0 || this.drag.busy || this.taken) return;
    if (e.isPrimary) this.cancelled = false;
    this.finish(true); // a key that is still down
    const el = (e.target as Element).closest<HTMLElement>("[data-type]"), own = this.item();
    const at = this.pointAt(e.clientX, e.clientY);
    // The chosen item keeps the press, also below another one. A click then chooses the top one.
    const target = el ? own : own && inBox(this.shown(own), at.x, at.y) ? own : this.topAt(e.clientX, e.clientY);
    if (!target) return;
    e.preventDefault(); // the focus and the selection of text
    const chosen = target === own;
    // A finger scrolls the page over an item that is not chosen. A tap chooses it.
    if (e.pointerType === "touch" && !chosen) return;
    if (chosen) this.focusItem(target.value);
    if (target.locked) return;
    const grip: Grip = el ? { type: el.dataset.type as Grip["type"], hx: Number(el.dataset.hx ?? 0), hy: Number(el.dataset.hy ?? 0) } : { type: "move", hx: 0, hy: 0 };
    const box = this.shown(target);
    this.pressed = { value: target.value, grip, ...at, angle: this.angleAt(box, at) };
    Object.assign(this, { shift: e.shiftKey, alt: e.altKey });
    this.drag.press(e, true);
  }

  /** The angle of a point from the centre of a box, in degrees. */
  private angleAt(box: TransformBox, { x, y }: { x: number; y: number }) { return (Math.atan2(y - box.y, x - box.x) * 180) / Math.PI; }

  private startDrag() {
    const { value, grip } = this.pressed!;
    if (!this.item(value) || !this.choose(value)) return;
    this.focusItem(value);
    this.begin(value, grip);
    for (const type of KEY_EVENTS) window.addEventListener(type, this.onKeyState, true);
  }

  /** The distance where an item snaps, in pixels of the picture. */
  private reach() { return this.scale > 0 ? keptLength(this, "var(--bk-transform-snap, var(--bk-space-2))", 8) / this.scale : 0; }

  private moveDrag(clientX: number, clientY: number) {
    const g = this.gesture, from = this.pressed!;
    if (!g) return;
    const at = this.pointAt(clientX, clientY);
    let dx = at.x - from.x, dy = at.y - from.y;
    const reach = this.reach();
    const guides = this.snap === "off" || this.alt ? undefined : g.guides;
    if (g.type === "turn") {
      this.propose(turnBox(g.start, g.start.rotation + this.angleAt(g.start, at) - from.angle, this.shift ? 15 : 1, guides ? ANGLE_REACH : 0));
      return;
    }
    if (g.type === "move") {
      const along = this.shift ? (Math.abs(dx) >= Math.abs(dy) ? "x" : "y") : undefined;
      if (along === "x") dy = 0;
      if (along === "y") dx = 0;
      const { box, reached } = moveBox(g.start, dx, dy, guides && { x: along === "y" ? [] : guides.x, y: along === "x" ? [] : guides.y }, reach);
      this.propose(box, reached);
      return;
    }
    const keep = !!g.hx && !!g.hy && (this.item(g.value)?.corners === "ratio") !== this.shift;
    const { box, reached } = resizeBox(g.start, g.hx, g.hy, dx, dy, keep, guides, reach);
    this.propose(box, reached);
  }

  /** Escape ended the drag, and the pointer is still down. */
  private cancelled = false;

  private endDrag(commit: boolean) {
    for (const type of KEY_EVENTS) window.removeEventListener(type, this.onKeyState, true);
    if (this.handover) return;
    this.cancelled = !commit;
    this.finish(commit);
  }

  /** The fingers on the stage, at most two, with their places on the screen. */
  private fingers = new Map<number, Point & { on: boolean }>();
  private pinch: Pinch | undefined;
  /** The fingers belong to the item until the last one leaves, also after Escape. */
  private taken = false;
  /** Two fingers take the drag of one finger over: it does not end. */
  private handover = false;
  private pinchFrame = 0;
  private area: Element | undefined;

  /** Listens to the fingers on an area. Only `touchstart` and `touchmove` can stop the zoom of the page when a finger is beside the item. */
  private watchFingers(area: Element | undefined) {
    if (area === this.area) return;
    this.area?.removeEventListener("pointerdown", this.onFinger as EventListener);
    for (const type of ["touchstart", "touchmove"]) {
      this.area?.removeEventListener(type, this.keepPage);
      area?.addEventListener(type, this.keepPage, { passive: false });
    }
    area?.addEventListener("pointerdown", this.onFinger as EventListener);
    this.area = area;
  }

  private keepPage = (e: Event) => { if (this.taken && e.cancelable) e.preventDefault(); };

  private onFinger = (e: PointerEvent) => {
    if (e.pointerType !== "touch") return;
    // The first finger on the screen: no other one is left.
    if (e.isPrimary) {
      if (this.pinch) this.endPinch(false);
      this.forgetFingers();
      if (!this.drag.busy) this.cancelled = false;
    }
    const own = this.item(), path = e.composedPath(), at = this.pointAt(e.clientX, e.clientY);
    if (!own || own.locked || this.fingers.size > 1 || (this.taken && !this.pinch)) return;
    const on = path.includes(this) && (inBox(this.shown(own), at.x, at.y) || !!(path[0] as Element).closest?.("[data-type]"));
    if (!this.fingers.size) {
      window.addEventListener("pointermove", this.onFingerMove, true);
      window.addEventListener("pointerup", this.onFingerUp, true);
      window.addEventListener("pointercancel", this.onFingerCancel, true);
    }
    const before = [...this.fingers.values()];
    if (this.pinch) this.stepPinch();
    this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, on });
    if (this.pinch) this.restPinch();
    else if (before.length && !this.cancelled && (on || before[0].on)) this.startPinch(own, before[0]);
  };

  private forgetFingers() {
    this.fingers.clear();
    this.taken = false;
    window.removeEventListener("pointermove", this.onFingerMove, true);
    window.removeEventListener("pointerup", this.onFingerUp, true);
    window.removeEventListener("pointercancel", this.onFingerCancel, true);
  }

  private startPinch(item: TransformItem, first: Point) {
    if (this.drag.busy) {
      if (this.drag.active) this.moveDrag(first.x, first.y);
      this.handover = true;
      this.drag.cancel();
      this.handover = false;
    } else this.finish(true); // a key that is still down
    if (!this.gesture) this.begin(item.value, { type: "pinch", hx: 0, hy: 0 });
    Object.assign(this.gesture!, { type: "pinch", hx: 0, hy: 0 });
    this.taken = this.cancelled = true; // the release is no click
    this.restPinch();
    this.focusItem(item.value);
    window.addEventListener("keydown", this.onPinchKey, true);
    window.addEventListener("contextmenu", this.onPinchMenu, true);
  }

  /** The item stays where it is, and the fingers go on from here. */
  private restPinch() {
    const item = this.item(this.gesture!.value);
    if (!item) return;
    const from = [...this.fingers.values()].map(({ x, y }) => this.pointAt(x, y));
    this.pinch = { base: this.shown(item), from, angle: angleOf(from), turned: 0 };
    this.gesture!.reached = {};
    this.requestUpdate();
  }

  private stepPinch() {
    cancelAnimationFrame(this.pinchFrame);
    this.pinchFrame = 0;
    const p = this.pinch, g = this.gesture, item = g && this.item(g.value);
    if (!p || !item) return;
    const to = [...this.fingers.values()].map(({ x, y }) => this.pointAt(x, y)), snap = this.snap !== "off";
    if (to.length < 2) {
      const dx = to[0].x - p.from[0].x, dy = to[0].y - p.from[0].y, reach = this.reach();
      if (Math.hypot(dx, dy) > reach) p.far = true;
      const { box, reached } = moveBox(p.base, dx, dy, snap && p.far ? g.guides : undefined, reach);
      this.propose(box, reached);
      return;
    }
    const angle = angleOf(to), scale = item.corners === "none" ? 1 : distanceOf(to) / distanceOf(p.from);
    p.turned += tidyAngle(angle - p.angle);
    p.angle = angle;
    if (item.turn !== false && Math.abs(p.turned) > PINCH_SLACK) p.slack ??= Math.sign(p.turned) * PINCH_SLACK;
    const rotation = p.slack === undefined ? p.base.rotation : turnBox(p.base, p.base.rotation + p.turned - p.slack, 1, snap ? ANGLE_REACH : 0).rotation;
    this.propose(pinchBox(p.base, middleOf(p.from), middleOf(to), scale, rotation));
  }

  private endPinch(commit: boolean) {
    cancelAnimationFrame(this.pinchFrame);
    this.pinchFrame = 0;
    this.pinch = undefined;
    window.removeEventListener("keydown", this.onPinchKey, true);
    window.removeEventListener("contextmenu", this.onPinchMenu, true);
    this.finish(commit);
  }

  private onFingerMove = (e: PointerEvent) => {
    const finger = this.fingers.get(e.pointerId);
    if (!finger) return;
    Object.assign(finger, { x: e.clientX, y: e.clientY });
    if (this.pinch) this.pinchFrame ||= requestAnimationFrame(() => this.stepPinch());
  };

  private onFingerUp = (e: PointerEvent) => {
    if (!this.fingers.has(e.pointerId)) return;
    this.onFingerMove(e);
    if (this.pinch) this.stepPinch();
    this.fingers.delete(e.pointerId);
    if (this.fingers.size) { if (this.pinch) this.restPinch(); return; }
    if (this.pinch) this.endPinch(true);
    this.forgetFingers();
  };

  private onFingerCancel = (e: PointerEvent) => {
    if (!this.fingers.delete(e.pointerId)) return;
    if (this.pinch) this.endPinch(false);
    if (!this.fingers.size) this.forgetFingers();
  };

  private onPinchKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    this.endPinch(false);
  };

  private onPinchMenu = (e: Event) => e.preventDefault();

  private below = 0;

  private onClick(e: MouseEvent) {
    const el = e.target as Element, own = el.closest<HTMLElement>(".item")?.dataset.value;
    if (el.closest("[data-type]")) return;
    clearTimeout(this.below);
    // The release after Escape is no click.
    if (this.cancelled) return;
    // A click of assistive technology has no place: it is for the item itself.
    if (e.detail === 0 && own !== undefined) { if (this.choose(own)) this.focusItem(own); return; }
    if (e.detail > 1) return; // see onDblclick
    const { x, y } = this.pointAt(e.clientX, e.clientY), hits = this.items.filter((item) => inBox(this.shown(item), x, y)).reverse();
    const at = hits.findIndex((item) => item.value === this.value), next = hits[(at + 1) % hits.length]?.value ?? "";
    const take = () => { if (this.choose(next) && next) this.focusItem(next); };
    if (at < 0) take();
    else if (hits.length > 1) this.below = window.setTimeout(take, DOUBLE_CLICK);
  }

  private onDblclick(e: MouseEvent) {
    if ((e.target as Element).closest("[data-type]")) return;
    const { x, y } = this.pointAt(e.clientX, e.clientY), item = this.items.findLast((i) => !i.locked && inBox(this.shown(i), x, y));
    if (!item || this.cancelled || !this.choose(item.value)) return;
    this.focusItem(item.value);
    this.edit(item);
  }

  private edit(item: TransformItem) { if (!item.locked) emitDetail<TransformSelectDetail>(this, "edit", { value: item.value }); }

  private onFocusin(e: FocusEvent) {
    const el = e.target as HTMLElement;
    // The choice follows the focus of the keyboard.
    if (el.dataset.value !== undefined && el.matches(":focus-visible") && !this.gesture) this.choose(el.dataset.value);
  }

  private onKeydown(e: KeyboardEvent) {
    const item = this.item((e.target as HTMLElement).dataset.value), arrow = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (!item || e.ctrlKey || e.metaKey || this.drag.active || this.pinch) return;
    if (e.key === "Escape" && this.gesture) { e.preventDefault(); this.finish(false); return; }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (e.repeat) return;
      this.finish(true);
      if (e.key === "Enter" && item.value === this.value) this.edit(item); else this.choose(item.value);
      return;
    }
    const turn = e.key === "PageUp" ? 1 : e.key === "PageDown" ? -1 : 0;
    if ((!arrow && !turn) || (turn && e.altKey)) return;
    const { corners = "free", sides = "all" } = item, type = turn ? "turn" : e.altKey ? "resize" : "move";
    // The side that the arrow moves has a grip, or else the corner.
    const side = type === "resize" && (sides === "all" || (sides === "x" && !!arrow![0]));
    e.preventDefault();
    if (item.locked || (turn && item.turn === false) || (type === "resize" && !side && corners === "none") || !this.choose(item.value)) return;
    const grip: Grip = { type, hx: type === "resize" && (!side || arrow![0]) ? 1 : 0, hy: type === "resize" && (!side || arrow![1]) ? 1 : 0 };
    // Another kind of change is another step to undo.
    const g = this.gesture;
    if (g && (g.type !== type || g.hx !== grip.hx || g.hy !== grip.hy || g.value !== item.value)) this.finish(true);
    if (!this.gesture) this.begin(item.value, grip);
    const { box } = this.gesture!, by = e.shiftKey ? 10 : 1;
    if (turn) { this.propose(turnBox(box, box.rotation + turn * (e.shiftKey ? 15 : 1))); return; }
    const [dx, dy] = [arrow![0] * by, arrow![1] * by];
    if (type === "move") { this.propose(moveBox(box, dx, dy).box); return; }
    this.propose(growBox(box, grip.hx, grip.hy, dx, dy, !side && corners === "ratio"));
  }

  /** The key goes up: the change is complete. */
  private endKeys() {
    const g = this.gesture;
    if (!g || this.drag.active || this.pinch) return;
    this.finish(true);
    const item = this.item(g.value);
    if (item && g.told) announce(this.invalidText(item) + this.placeText(item, g.box), { source: this });
  }

  private placeText(item: TransformItem, box = this.shown(item)) {
    const number = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 1 });
    const [x, y, width, height, angle] = [box.x, box.y, box.width, box.height, box.rotation].map((n) => number.format(n));
    return this.i18n.t("transformPlace", { item: item.label, x, y, width, height, angle });
  }

  /** The sentence that tells a problem first, with a space after it. Empty for a valid item. */
  private invalidText(item: TransformItem) { return item.invalid ? `${this.i18n.t("transformInvalid", { item: item.label })} ` : ""; }

  private isOutside(item: TransformItem) {
    const { left, right, top, bottom } = outerBox(this.shown(item));
    return right <= 0 || bottom <= 0 || left >= this.width || top >= this.height;
  }

  private place({ x, y, width, height, rotation }: TransformBox) {
    const share = (n: number, of: number) => `${of > 0 ? Number(((n / of) * 100).toFixed(4)) : 0}%`;
    return { "--_bk-transform-x": share(x, this.width), "--_bk-transform-y": share(y, this.height), "--_bk-transform-w": share(width, this.width), "--_bk-transform-h": share(height, this.height), "--_bk-transform-r": `${rotation}deg` };
  }

  private turnSide = "below";

  private frame(item: TransformItem) {
    const box = this.shown(item), { corners = "free", sides = "all", locked } = item, target = this.scale > 0 ? keptLength(this, "--bk-target-min", 24) : 24;
    const [w, h] = [box.width * this.scale, box.height * this.scale], small = Math.min(w, h) < 2.5 * target;
    // A side leaves the corners their room. A free corner does the same as a side. Else the side goes further out.
    const fits = (length: number) => corners === "none" || length + (small ? target - 8 : 0) >= 2 * target;
    const grips = locked ? [] : GRIPS.filter(([x, y]) => (x && y ? corners !== "none" : (sides === "all" || (sides === "x" && !!x)) && (corners === "ratio" || fits(x ? h : w))));
    // The grip that turns stays in the picture.
    const outer = outerBox(box), away = 2 * target / (this.scale || 1), flipped = Math.abs(box.rotation) > 90;
    const room = { below: outer.bottom + away <= this.height, above: outer.top - away >= 0 };
    // During a turn, the grip stays under the pointer.
    if (this.gesture?.type !== "turn") this.turnSide = (flipped ? room.above : room.below) ? "below" : (flipped ? room.below : room.above) ? "above" : small ? "below" : "inside";
    return html`<div class="frame ${small ? "small" : ""} ${item.invalid ? "invalid" : ""}" part="frame" aria-hidden="true" style=${styleMap(this.place(box))}>
      ${grips.map(([hx, hy]) => {
        const direction = Math.round((Math.atan2(hy, hx) * 180 / Math.PI + box.rotation) / 45);
        return html`<span class="grip ${hx && hy || fits(hx ? h : w) ? "" : "apart"}" part="grip" data-type="resize" data-hx=${hx} data-hy=${hy} style=${styleMap({ "--_bk-transform-hx": String(hx), "--_bk-transform-hy": String(hy), "--_bk-transform-cursor": CURSORS[((direction % 4) + 4) % 4] })}></span>`;
      })}
      ${locked || item.turn === false ? nothing : html`<span class="grip turn ${this.turnSide}" part="turn" data-type="turn"></span>`}
    </div>`;
  }

  render() {
    const chosen = this.item(), reached = this.gesture?.reached ?? {}, t = (key: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(key);
    const guide = (axis: "x" | "y", size: number) => (reached[axis] === undefined ? nothing : html`<span class="guide ${axis}" part="guide" style=${styleMap({ "--_bk-transform-at": `${(reached[axis]! / size) * 100}%` })}></span>`);
    return html`<div class="layer" role="group" aria-label=${this.label || t("transform")} @pointerdown=${this.onPointerdown} @click=${this.onClick} @dblclick=${this.onDblclick} @focusin=${this.onFocusin} @focusout=${this.endKeys} @keydown=${this.onKeydown} @keyup=${this.endKeys}>
      ${this.items.map((item) => html`<div class="item ${item === chosen ? "chosen" : ""} ${item.locked ? "locked" : ""} ${item.invalid ? "invalid" : ""} ${this.isOutside(item) ? "outside" : ""}" part="item" role="button" tabindex="0" data-value=${item.value} aria-label=${item.label || nothing} aria-pressed=${item === chosen ? "true" : "false"}
        aria-description=${`${this.invalidText(item)}${this.placeText(item, boxOf(item))} ${t(item.locked ? "transformHintLocked" : "transformHint")}`} style=${styleMap(this.place(this.shown(item)))}></div>`)}
      ${chosen ? this.frame(chosen) : nothing}${guide("x", this.width)}${guide("y", this.height)}
    </div>`;
  }
}

define("bk-transform", BkTransform);

declare global {
  interface HTMLElementTagNameMap { "bk-transform": BkTransform; }
}
