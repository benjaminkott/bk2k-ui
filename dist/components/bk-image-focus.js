import { css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emit } from "../internal/events.js";
import { setHostVars } from "../internal/host-vars.js";
import { followPointer } from "../internal/slider.js";
import { styleMap } from "../internal/style-map.js";
import { dataChanged } from "../internal/same-data.js";
import { base, srOnly } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-image-focus.js";
import "#bk/i18n/parts/de/components/bk-image-focus.js";
class BkImageFocus extends BkElement {
  static properties = {
    x: { type: Number },
    y: { type: Number },
    width: { type: Number },
    height: { type: Number },
    status: { reflect: true, useDefault: true },
    movable: { type: Boolean, reflect: true },
    fields: { attribute: false, hasChanged: dataChanged },
    label: {}
  };
  internals = this.attachInternals();
  i18n = new LocalizeController(this);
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
  willUpdate(changed) {
    super.willUpdate(changed);
    if (this.fields?.length)
      this.internals.states.add("fields");
    else
      this.internals.states.delete("fields");
    setHostVars(this, {
      "--_bk-image-focus-x": String(this.x),
      "--_bk-image-focus-y": String(this.y),
      "--_bk-image-focus-width": String(this.width),
      "--_bk-image-focus-height": String(this.height)
    });
  }
  moveTo(x, y) {
    const inside = (v, size) => Math.round(Math.min(100 - size / 2, Math.max(size / 2, v)) * 10) / 10;
    const nx = inside(x, this.width), ny = inside(y, this.height);
    if (nx === this.x && ny === this.y)
      return false;
    this.x = nx;
    this.y = ny;
    emit(this, "input");
    return true;
  }
  onKeydown(e) {
    if (!this.movable || e.ctrlKey || e.altKey || e.metaKey)
      return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d)
      return;
    e.preventDefault();
    const by = e.shiftKey ? 10 : 1;
    if (this.moveTo(this.x + d[0] * by, this.y + d[1] * by))
      emit(this, "change");
  }
  onPointerdown(e) {
    if (!this.movable || e.button !== 0)
      return;
    e.preventDefault();
    const frame = e.currentTarget, box = this.getBoundingClientRect();
    const { x, y } = this;
    frame.focus({ preventScroll: true });
    followPointer(e, frame, (px, py) => {
      this.moveTo(x + (px - e.clientX) / (box.width || 1) * 100, y + (py - e.clientY) / (box.height || 1) * 100);
    }, (cancelled) => {
      if (this.x === x && this.y === y)
        return;
      if (cancelled)
        this.moveTo(x, y);
      else
        emit(this, "change");
    });
  }
  render() {
    const pct = (v) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(v) / 100);
    const name = this.label || this.i18n.t("focusArea");
    const text = { idle: "", seeking: this.i18n.t("focusSeeking"), locked: this.i18n.t("focusLocked"), failed: this.i18n.t("focusFailed") }[this.status] ?? "";
    return html`${this.fields?.map((f) => html`<span class="field ${f.status ?? ""}" part="field" aria-hidden="true" style=${styleMap({
      "--_bk-image-focus-field-x": String(f.x),
      "--_bk-image-focus-field-y": String(f.y),
      "--_bk-image-focus-field-w": String(f.width),
      "--_bk-image-focus-field-h": String(f.height)
    })}></span>`)}<div class="frame" part="frame" role=${this.movable ? "slider" : "img"} tabindex=${this.movable ? "0" : nothing} aria-label=${name}
      aria-valuemin=${this.movable ? "0" : nothing} aria-valuemax=${this.movable ? "100" : nothing} aria-valuenow=${this.movable ? Math.round(this.x) : nothing}
      aria-valuetext=${this.movable ? this.i18n.t("focusAreaValue", { x: pct(this.x), y: pct(this.y) }) : nothing}
      @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown}></div><span class="sr-only" role="status">${text}</span>`;
  }
}
define("bk-image-focus", BkImageFocus);
export {
  BkImageFocus
};
//# sourceMappingURL=bk-image-focus.js.map
