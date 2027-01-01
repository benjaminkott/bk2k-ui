import { css, html, nothing, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emit } from "../internal/events.js";
import { setHostVars } from "../internal/host-vars.js";
import { followPointer } from "../internal/slider.js";
import { styleMap } from "../internal/style-map.js";
import { dataChanged } from "../internal/same-data.js";
import { base, srOnly } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-image-focus.js";
import "#bk/i18n/parts/de/components/bk-image-focus.js";
// end of texts

/** One focus field of a `<bk-image-focus>`: its centre and its size, in percent of the picture. */
export interface FocusField {
  x: number;
  y: number;
  width: number;
  height: number;
  /** `locked`: this field is sharp. `failed`: the camera finds nothing here. */
  status?: "idle" | "locked" | "failed";
}

/**
 * A frame on a picture that shows where a camera focuses: four corners round the area. Put it in a positioned box together
 * with the picture (`<bk-stage>`, or a box with `position: relative`): it covers the box and lets clicks
 * through, except on the frame.
 *
 * ```html
 * <bk-stage ratio="3/2"><img src="/live.jpg" alt="Live view">
 *   <bk-image-focus slot="overlay" x="66" y="62" status="locked" movable></bk-image-focus></bk-stage>
 * ```
 *
 * `x` and `y` are the centre, `width` and `height` the size, all in percent of the picture. So the frame stays in place at each
 * size of the picture.
 *
 * A camera with a zone or several focus fields: the frame is the zone, and `fields` are the small fields in it, each with its own
 * `status`. They show which part is sharp, so the frame keeps its colour while `locked`. The app gives new fields with each answer of the camera.
 *
 * With `movable` the user drags the frame or moves it with the arrow keys. Start the focus of the camera in `change` and set
 * `status`.
 *
 * i18n keys: `focusArea`, `focusAreaValue`, `focusSeeking`, `focusLocked`, `focusFailed`; `label` overrides the name.
 *
 * @csspart frame - The frame with its corners.
 * @csspart field - One focus field.
 * @cssprop --bk-image-focus-color - Colour of the corners (default --bk-on-media).
 * @cssprop --bk-image-focus-locked - Colour while `status="locked"` (default --bk-on-media-success).
 * @cssprop --bk-image-focus-failed - Colour while `status="failed"` (default --bk-on-media-danger).
 * @cssprop --bk-image-focus-line - Width of the corners (default --bk-indicator-width).
 * @cssprop --bk-image-focus-corner - Length of a corner (default 26% of the frame).
 * @cssprop --bk-image-focus-field-line - Width of the line of a field (default --bk-border-width).
 * @cssprop --bk-image-focus-shadow - Colour of the thin edge that keeps the corners visible on a bright picture (default --bk-media-backdrop).
 * @fires {Event} input - The user moves the frame. Read `x` and `y`.
 * @fires {Event} change - The user put the frame down, or pressed an arrow key.
 * @keyboard ←, →, ↑, ↓ - With `movable`: move the frame by 1 percent.
 * @keyboard Shift+← - With `movable`: move the frame by 10 percent, with each arrow key.
 * @keyboard Escape - During a drag: return to the place before the drag.
 * @a11y With `movable`, the frame is a `slider` that moves in two directions; `aria-valuetext` names the place. Without it, the frame is an image with a name. A live region announces the status, so the colour is not the only sign.
 * @tag bk-image-focus
 */
export class BkImageFocus extends BkElement {
  static properties = {
    x: { type: Number },
    y: { type: Number },
    width: { type: Number },
    height: { type: Number },
    status: { reflect: true, useDefault: true },
    movable: { type: Boolean, reflect: true },
    fields: { attribute: false, hasChanged: dataChanged },
    label: {},
  };

  /** Centre from the left, in percent of the picture (default 50). */
  declare x: number;
  /** Centre from the top, in percent of the picture (default 50). */
  declare y: number;
  /** Width in percent of the picture (default 8). */
  declare width: number;
  /** Height in percent of the picture (default 12). */
  declare height: number;
  /** What the camera does: `idle` (default), `seeking`, `locked`, `failed`. */
  declare status: "idle" | "seeking" | "locked" | "failed";
  /** The user can move the frame. */
  declare movable: boolean;
  /** The focus fields that the camera uses: `{ x, y, width, height, status? }`. */
  declare fields: FocusField[];
  /** Accessible name (default: i18n `focusArea`). */
  declare label: string | undefined;

  private internals = this.attachInternals();
  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.x = 50;
    this.y = 50;
    this.width = 8;
    this.height = 12;
    this.status = "idle";
    this.movable = false;
    this.fields = [];
  }

  static styles = [base, srOnly, css`
    :host { position: absolute; inset: 0; pointer-events: none !important; /* also in the overlay of bk-stage */ --_bk-image-focus-c: var(--bk-image-focus-color, var(--bk-on-media)); }
    :host([status="locked"]) { --_bk-image-focus-c: var(--bk-image-focus-locked, var(--bk-on-media-success)); }
    :host(:state(fields)) { --_bk-image-focus-c: var(--bk-image-focus-color, var(--bk-on-media)); }
    :host([status="failed"]) { --_bk-image-focus-c: var(--bk-image-focus-failed, var(--bk-on-media-danger)); }
    .frame {
      --_bk-image-focus-l: var(--bk-image-focus-line, var(--bk-indicator-width)); --_bk-image-focus-k: var(--bk-image-focus-corner, 26%);
      --_bk-image-focus-w: calc(var(--_bk-image-focus-width) * 1%); --_bk-image-focus-h: calc(var(--_bk-image-focus-height) * 1%);
      position: absolute; box-sizing: border-box; inline-size: var(--_bk-image-focus-w); block-size: var(--_bk-image-focus-h);
      /* A place in a picture: it does not follow the writing direction. */
      left: calc(var(--_bk-image-focus-x) * 1% - var(--_bk-image-focus-w) / 2); top: calc(var(--_bk-image-focus-y) * 1% - var(--_bk-image-focus-h) / 2);
      color: var(--_bk-image-focus-c); filter: drop-shadow(0 0 1px var(--bk-image-focus-shadow, var(--bk-media-backdrop)));
      background:
        linear-gradient(currentColor, currentColor) 0 0 / var(--_bk-image-focus-k) var(--_bk-image-focus-l), linear-gradient(currentColor, currentColor) 0 0 / var(--_bk-image-focus-l) var(--_bk-image-focus-k),
        linear-gradient(currentColor, currentColor) 100% 0 / var(--_bk-image-focus-k) var(--_bk-image-focus-l), linear-gradient(currentColor, currentColor) 100% 0 / var(--_bk-image-focus-l) var(--_bk-image-focus-k),
        linear-gradient(currentColor, currentColor) 0 100% / var(--_bk-image-focus-k) var(--_bk-image-focus-l), linear-gradient(currentColor, currentColor) 0 100% / var(--_bk-image-focus-l) var(--_bk-image-focus-k),
        linear-gradient(currentColor, currentColor) 100% 100% / var(--_bk-image-focus-k) var(--_bk-image-focus-l), linear-gradient(currentColor, currentColor) 100% 100% / var(--_bk-image-focus-l) var(--_bk-image-focus-k);
      background-repeat: no-repeat; transition: color var(--bk-duration-fast), scale var(--bk-duration) var(--bk-ease);
    }
    :host([status="seeking"]) .frame { scale: 1.18; }
    :host([movable]) .frame { pointer-events: auto; cursor: move; touch-action: none; }
    /* A small frame keeps a target that a finger hits. */
    :host([movable]) .frame::after { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .field {
      position: absolute; box-sizing: border-box; left: calc((var(--_bk-image-focus-field-x) - var(--_bk-image-focus-field-w) / 2) * 1%); top: calc((var(--_bk-image-focus-field-y) - var(--_bk-image-focus-field-h) / 2) * 1%);
      inline-size: calc(var(--_bk-image-focus-field-w) * 1%); block-size: calc(var(--_bk-image-focus-field-h) * 1%); border: var(--bk-image-focus-field-line, var(--bk-border-width)) solid var(--bk-image-focus-color, var(--bk-on-media));
      filter: drop-shadow(0 0 1px var(--bk-image-focus-shadow, var(--bk-media-backdrop)));
    }
    .field.locked { border-color: var(--bk-image-focus-locked, var(--bk-on-media-success)); border-width: calc(2 * var(--bk-image-focus-field-line, var(--bk-border-width))); }
    .field.failed { border-color: var(--bk-image-focus-failed, var(--bk-on-media-danger)); }
    .frame:focus { outline: none; }
    .frame:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .frame, .field { forced-color-adjust: none; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (this.fields?.length) this.internals.states.add("fields");
    else this.internals.states.delete("fields");
    setHostVars(this, {
      "--_bk-image-focus-x": String(this.x), "--_bk-image-focus-y": String(this.y),
      "--_bk-image-focus-width": String(this.width), "--_bk-image-focus-height": String(this.height),
    });
  }

  private moveTo(x: number, y: number) {
    const inside = (v: number, size: number) => Math.round(Math.min(100 - size / 2, Math.max(size / 2, v)) * 10) / 10;
    const nx = inside(x, this.width), ny = inside(y, this.height);
    if (nx === this.x && ny === this.y) return false;
    this.x = nx;
    this.y = ny;
    emit(this, "input");
    return true;
  }

  private onKeydown(e: KeyboardEvent) {
    if (!this.movable || e.ctrlKey || e.altKey || e.metaKey) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const by = e.shiftKey ? 10 : 1;
    if (this.moveTo(this.x + d[0] * by, this.y + d[1] * by)) emit(this, "change");
  }

  private onPointerdown(e: PointerEvent) {
    if (!this.movable || e.button !== 0) return;
    e.preventDefault();
    const frame = e.currentTarget as HTMLElement, box = this.getBoundingClientRect();
    const { x, y } = this;
    frame.focus({ preventScroll: true });
    followPointer(e, frame, (px, py) => {
      this.moveTo(x + ((px - e.clientX) / (box.width || 1)) * 100, y + ((py - e.clientY) / (box.height || 1)) * 100);
    }, (cancelled) => {
      if (this.x === x && this.y === y) return;
      if (cancelled) this.moveTo(x, y);
      else emit(this, "change");
    });
  }

  render() {
    const pct = (v: number) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(v) / 100);
    const name = this.label || this.i18n.t("focusArea");
    const text = { idle: "", seeking: this.i18n.t("focusSeeking"), locked: this.i18n.t("focusLocked"), failed: this.i18n.t("focusFailed") }[this.status] ?? "";
    return html`${this.fields?.map((f) => html`<span class="field ${f.status ?? ""}" part="field" aria-hidden="true" style=${styleMap({
      "--_bk-image-focus-field-x": String(f.x), "--_bk-image-focus-field-y": String(f.y), "--_bk-image-focus-field-w": String(f.width), "--_bk-image-focus-field-h": String(f.height) })}></span>`)}<div class="frame" part="frame" role=${this.movable ? "slider" : "img"} tabindex=${this.movable ? "0" : nothing} aria-label=${name}
      aria-valuemin=${this.movable ? "0" : nothing} aria-valuemax=${this.movable ? "100" : nothing} aria-valuenow=${this.movable ? Math.round(this.x) : nothing}
      aria-valuetext=${this.movable ? this.i18n.t("focusAreaValue", { x: pct(this.x), y: pct(this.y) }) : nothing}
      @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown}></div><span class="sr-only" role="status">${text}</span>`;
  }
}

define("bk-image-focus", BkImageFocus);

declare global {
  interface HTMLElementTagNameMap { "bk-image-focus": BkImageFocus; }
}
