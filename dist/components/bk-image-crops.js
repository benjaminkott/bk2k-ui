import { css, html, nothing } from "lit";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { CropFrame, cropFrameStyles } from "../internal/crop-frame.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emitDetail } from "../internal/events.js";
import { pictureTag, tagRows } from "../internal/picture-tags.js";
import { dataChanged } from "../internal/same-data.js";
import { resizeObserver } from "../internal/server.js";
import { base, srOnly } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-image-crops.js";
import "#bk/i18n/parts/de/components/bk-image-crops.js";
class BkImageCrops extends BkElement {
  static properties = {
    crops: { type: Array, hasChanged: dataChanged },
    value: {},
    readonly: { type: Boolean, reflect: true },
    label: {},
    box: { state: true }
  };
  i18n = new LocalizeController(this);
  frame = new CropFrame(this, { maxZoom: 1, still: true, changed: (type) => this.commit(type) });
  /** Only a crop without a place needs the ratio of the picture before the user touches it. */
  sizes = resizeObserver(([entry]) => {
    if (entry.contentRect.width > 0 && this.incomplete)
      this.box = { w: entry.contentRect.width, h: entry.contentRect.height };
  });
  announceTimer = 0;
  startValue;
  constructor() {
    super();
    this.crops = [];
    this.value = "";
    this.readonly = false;
    this.box = { w: 0, h: 0 };
  }
  static styles = [base, srOnly, cropFrameStyles, pictureTag, css`
    :host {
      position: absolute; inset: 0; border-radius: inherit; pointer-events: none !important; /* also in the overlay of bk-stage */
      --_bk-crop-frame-mask: var(--bk-image-crops-mask, var(--bk-scrim));
      --_bk-crop-frame-border: var(--bk-focus-width) solid var(--bk-image-crops-line, var(--bk-on-media)); --_bk-crop-frame-grip-bg: var(--bk-image-crops-grip-bg);
      --_bk-crop-frame-grip-hover: var(--bk-image-crops-grip-hover); --_bk-crop-frame-grip-pressed: var(--bk-image-crops-grip-pressed);
      --_bk-picture-tag-bg: var(--bk-image-crops-tag-bg, var(--bk-media-backdrop)); --_bk-picture-tag-fg: var(--bk-image-crops-tag-fg, var(--bk-on-media));
      --_bk-picture-tag-chosen-bg: var(--bk-image-crops-tag-chosen-bg, var(--bk-accent-solid)); --_bk-picture-tag-chosen-fg: var(--bk-image-crops-tag-chosen-fg, var(--bk-on-accent));
    }
    .stage { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; user-select: none; }
    .other {
      position: absolute; box-sizing: border-box; pointer-events: auto; cursor: pointer;
      border: var(--bk-border-width) solid var(--bk-image-crops-line, var(--bk-on-media)); box-shadow: 0 0 0 1px var(--bk-media-control-bg), inset 0 0 0 1px var(--bk-media-control-bg);
    }
    @media (hover: hover) { .other:hover { background: linear-gradient(var(--bk-hover), var(--bk-hover)); } }
    /* A box over the whole picture has the focus; the frame in it shows it. */
    .chosen { position: absolute; inset: 0; outline: none; touch-action: none; }
    .chosen:focus-visible > .crop-frame { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .crop-frame, .crop-grip { touch-action: none; }
    :host([readonly]) .crop-frame { pointer-events: none; }
    /* A crop often ends at the edge of the picture: the grips draw inside the frame, so nothing cuts them. */
    .crop-grip[data-hx="-1"]::after { translate: var(--bk-indicator-width) 0; }
    .crop-grip[data-hx="1"]::after { translate: calc(-1 * var(--bk-indicator-width)) 0; }
    .crop-grip[data-hy="-1"]::after { translate: 0 var(--bk-indicator-width); }
    .crop-grip[data-hy="1"]::after { translate: 0 calc(-1 * var(--bk-indicator-width)); }
    .crop-grip[data-hx="-1"][data-hy="-1"]::after { translate: var(--bk-indicator-width) var(--bk-indicator-width); }
    .crop-grip[data-hx="1"][data-hy="-1"]::after { translate: calc(-1 * var(--bk-indicator-width)) var(--bk-indicator-width); }
    .crop-grip[data-hx="-1"][data-hy="1"]::after { translate: var(--bk-indicator-width) calc(-1 * var(--bk-indicator-width)); }
    .crop-grip[data-hx="1"][data-hy="1"]::after { translate: calc(-1 * var(--bk-indicator-width)) calc(-1 * var(--bk-indicator-width)); }
    /* A place in a picture: it does not follow the writing direction. */
    .tag {
      left: calc(var(--_bk-image-crops-x) * 1% + var(--bk-space-3));
      top: calc(var(--_bk-image-crops-y) * 1% + var(--bk-space-3) + var(--_bk-image-crops-row) * (max(var(--bk-target-min), var(--bk-line-height-tight) + 2 * var(--bk-space-1)) + var(--bk-space-1)));
    }
  `];
  get incomplete() {
    return (this.crops ?? []).some((c) => !placed(c));
  }
  get chosen() {
    return (this.crops ?? []).find((c) => c.id === this.value);
  }
  connectedCallback() {
    super.connectedCallback();
    this.sizes.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    clearTimeout(this.announceTimer);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (this.box.w > 0 && this.incomplete)
      this.crops = this.crops.map((c) => placed(c) ? c : { ...c, ...this.parts(this.largest(c)) });
    if (!this.frame.dragging)
      this.sync();
  }
  /** Gives the frame the chosen crop, in the pixels of the box (without a measured box: a square of 1000). */
  sync() {
    const c = this.chosen, n = this.box.w > 0 ? this.box : { w: 1e3, h: 1e3 };
    this.frame.natural = n;
    this.frame.box = n;
    this.frame.lock = c && this.box.w > 0 ? ratioOf(c) : void 0;
    this.frame.sel = c && placed(c) ? { x: c.x * n.w, y: c.y * n.h, w: c.width * n.w, h: c.height * n.h } : void 0;
  }
  /** Reads the size of the picture once, at the start of a gesture or at a key. */
  measure() {
    const r = this.getBoundingClientRect();
    if (!(r.width > 0) || this.frame.dragging)
      return;
    if (r.width !== this.box.w || r.height !== this.box.h)
      this.box = { w: r.width, h: r.height };
    this.sync();
  }
  largest(c) {
    const { w, h } = this.box, k = ratioOf(c) ?? w / h;
    const cw = Math.min(w, h * k), ch = cw / k;
    return { x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch };
  }
  parts(r) {
    const round = (v) => Math.round(v * 1e4) / 1e4;
    return { x: round(r.x / this.box.w), y: round(r.y / this.box.h), width: round(r.w / this.box.w), height: round(r.h / this.box.h) };
  }
  choose(c) {
    if (c.id !== this.value && emitDetail(this, "select", { ...c }, true))
      this.value = c.id;
  }
  commit(type) {
    const c = this.chosen, r = this.frame.sel;
    if (!c || !r)
      return;
    const next = { ...c, ...this.parts(r) };
    if (type === "change" && JSON.stringify(next) === this.startValue)
      return;
    this.crops = this.crops.map((o) => o === c ? next : o);
    emitDetail(this, type, { ...next });
    if (type === "change")
      this.queueAnnounce(next);
  }
  queueAnnounce(c) {
    clearTimeout(this.announceTimer);
    this.announceTimer = window.setTimeout(() => {
      const pct = this.percent();
      announce(this.i18n.t("cropsStatus", { name: c.label, width: pct(c.width), height: pct(c.height), x: pct(c.x), y: pct(c.y) }));
    }, 400);
  }
  percent() {
    const f = new Intl.NumberFormat(this.i18n.locale, { style: "percent" });
    return (v) => f.format(v);
  }
  onKeydown(e) {
    if (this.readonly || !this.chosen)
      return;
    if (this.frame.dragging) {
      if (e.key !== "Escape")
        return;
      e.preventDefault();
      e.stopPropagation();
      this.frame.cancel();
      this.commit("input");
      return;
    }
    this.measure();
    this.startValue = JSON.stringify(this.chosen);
    this.frame.key(e);
  }
  onPointerdown(e) {
    if (this.readonly)
      return;
    this.measure();
    this.startValue = JSON.stringify(this.chosen);
    this.frame.pointerDown(e, e.currentTarget);
  }
  render() {
    const crops = (this.crops ?? []).filter(placed), chosen = this.chosen;
    const rows = tagRows(crops.map((c) => ({ x: c.x, y: c.y })));
    return html`<div class="stage" part="stage" role="group" aria-label=${this.label || this.i18n.t("cropsLabel")}>
      ${crops.map((c) => c === chosen ? nothing : html`<div class="other" part="other" style=${styleMap({ left: `${c.x * 100}%`, top: `${c.y * 100}%`, width: `${c.width * 100}%`, height: `${c.height * 100}%` })} @click=${() => this.choose(c)}></div>`)}
      ${chosen && placed(chosen) ? html`<div class="chosen" role="group" tabindex=${this.readonly ? nothing : "0"} aria-label=${chosen.label} aria-describedby=${this.readonly ? nothing : "help"}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown}
        @pointermove=${(e) => this.frame.pointerMove(e, e.currentTarget)} @pointerup=${(e) => this.frame.pointerUp(e)} @pointercancel=${(e) => this.frame.pointerUp(e)}>
        ${this.frame.template(!this.readonly)}<span class="sr-only" id="help">${this.i18n.t("cropsHelp")}</span></div>` : nothing}
      ${crops.map((c, i) => html`<button class="tag" part="tag" type="button" aria-pressed=${c === chosen ? "true" : "false"}
        style=${styleMap({ "--_bk-image-crops-x": String(c.x * 100), "--_bk-image-crops-y": String(c.y * 100), "--_bk-image-crops-row": String(rows[i]) })} @click=${() => this.choose(c)}>${c.label}</button>`)}
    </div>`;
  }
}
const placed = (c) => [c.x, c.y, c.width, c.height].every((v) => Number.isFinite(v));
function ratioOf(c) {
  const [a, b] = String(c.ratio || "").split("/").map(Number), r = b ? a / b : a;
  return Number.isFinite(r) && r > 0 ? r : void 0;
}
define("bk-image-crops", BkImageCrops);
export {
  BkImageCrops
};
//# sourceMappingURL=bk-image-crops.js.map
