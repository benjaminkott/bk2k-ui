import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emit, emitDetail } from "../internal/events.js";
import { PanZoom, capture } from "../internal/pan-zoom.js";
import { DialogKeys, usesKeys } from "../internal/immersive.js";
import { base, srOnly } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { setHostVars } from "../internal/host-vars.js";
import "./bk-icon.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-button.js";
import "./bk-zoom.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/compare.js";
import "../icons/set/fit-screen.js";
import "../icons/set/group.js";
import "#bk/i18n/parts/en/components/bk-image-compare.js";
import "#bk/i18n/parts/de/components/bk-image-compare.js";
const STEP = 2;
const PAGE = 10;
const MAX_ZOOM = 8;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
class BkImageCompare extends BkElement {
  static properties = {
    beforeSrc: { attribute: "before-src" },
    afterSrc: { attribute: "after-src" },
    beforeLabel: { attribute: "before-label" },
    afterLabel: { attribute: "after-label" },
    label: {},
    variant: { reflect: true, useDefault: true },
    position: { type: Number },
    show: { reflect: true, useDefault: true },
    zoomable: { type: Boolean, reflect: true },
    immersive: { type: Boolean, reflect: true },
    shaped: { type: Boolean, reflect: true },
    ratio: { state: true },
    naturalSize: { state: true },
    sliding: { state: true }
  };
  i18n = new LocalizeController(this);
  pz = new PanZoom(this, { max: MAX_ZOOM, onChange: () => this.onViewChange() });
  /** While true, a change of the view is not a change of the user: no `viewchange`. */
  quiet = false;
  viewChanged = false;
  internals = this.attachInternals();
  slots = new SlotController(this);
  /** The keys of the surrounding dialog (`immersive`). */
  dialogKeys = new DialogKeys(this, () => this.immersive && this.zoomable, (e) => this.pz.key(e));
  constructor() {
    super();
    this.beforeSrc = "";
    this.afterSrc = "";
    this.beforeLabel = "";
    this.afterLabel = "";
    this.label = "";
    this.variant = "slider";
    this.position = 50;
    this.show = "after";
    this.zoomable = false;
    this.immersive = false;
    this.shaped = false;
    this.ratio = 0;
    this.naturalSize = 0;
    this.sliding = false;
    this.internals.role = "group";
  }
  static styles = [base, srOnly, css`
    :host {
      display: block; min-width: 0;
      --_bk-image-compare-gap: var(--bk-image-compare-gap, var(--bk-space-2));
      --_bk-image-compare-pad: var(--bk-image-compare-padding, var(--bk-space-2));
      --_bk-image-compare-control-bg: var(--bk-image-compare-control-bg, var(--bk-media-control-bg));
      --_bk-image-compare-control-fg: var(--bk-image-compare-control-fg, var(--bk-on-media));
      --_bk-image-compare-radius: var(--bk-image-compare-radius, var(--bk-radius-md));
    }
    /* shaped: the width follows the ratio under the cap, never wider than the container or the natural pictures. With
       side, the width is two boxes and the gap. */
    :host([shaped]:not(:state(content))) {
      --_bk-image-compare-cap: var(--bk-image-compare-max-height, calc(infinity * 1px));
      --_bk-image-compare-shape: var(--bk-image-compare-ratio, var(--_bk-image-compare-ratio, 4 / 3));
      inline-size: min(100%,
        calc(var(--_bk-image-compare-cols, 1) * var(--_bk-image-compare-natural, calc(infinity * 1px)) + (var(--_bk-image-compare-cols, 1) - 1) * var(--_bk-image-compare-gap)),
        calc(var(--_bk-image-compare-cols, 1) * var(--_bk-image-compare-cap) * var(--_bk-image-compare-shape) + (var(--_bk-image-compare-cols, 1) - 1) * var(--_bk-image-compare-gap)));
    }
    .compare { display: grid; gap: var(--_bk-image-compare-gap); min-width: 0; }
    .view { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--_bk-image-compare-gap); border-radius: var(--_bk-image-compare-radius); }
    .view.side { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
    .view:focus { outline: none; }
    .view:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .view.zoomable { touch-action: pan-x pan-y; }
    .view.steps .stage { cursor: zoom-in; }
    .view.zoomed, .view.zoomed .stage { touch-action: none; cursor: grab; }
    .view.zoomed:active, .view.zoomed:active .stage { cursor: grabbing; }
    /* One rounded box cuts all its pictures: the edge is drawn once, with one smooth curve. */
    .stage {
      position: relative; grid-row: 1; grid-column: 1; overflow: hidden; isolation: isolate;
      aspect-ratio: var(--bk-image-compare-ratio, var(--_bk-image-compare-ratio, 4 / 3));
      /* Under the cap the box keeps the full width: stretch, not the width from the ratio of a grid item. */
      max-block-size: var(--bk-image-compare-max-height, none); justify-self: stretch;
      border-radius: var(--_bk-image-compare-radius); user-select: none; -webkit-user-select: none;
    }
    /* The backdrop stays a hairline inside the edge: the smoothed edge of a picture never mixes with it. */
    .stage::before {
      content: ""; position: absolute; z-index: -1; inset: var(--bk-border-width);
      border-radius: max(0px, calc(var(--_bk-image-compare-radius) - var(--bk-border-width)));
      background: var(--bk-image-compare-bg, var(--bk-media-backdrop));
    }
    /* Content: the sides lie in one grid cell, and the larger side gives the size of the box. */
    .stage.content { display: grid; aspect-ratio: auto; max-block-size: none; user-select: text; -webkit-user-select: text; }
    .stage.content::before { display: none; }
    .stage.content > .layer { position: relative; inset: auto; grid-area: 1 / 1; min-inline-size: 0; }
    .layer.slotted {
      display: grid; grid-template-columns: minmax(0, 1fr);
      background: var(--bk-image-compare-content-bg, var(--bk-layer-base-bg));
    }
    .side .stage.after { grid-column: 2; }
    .stacked .stage.after { grid-row: 2; }
    .stacked .over { grid-row: 1 / span 2; }
    /* The box of one side has the corners of the pictures: a ring on the part follows them. */
    .layer { position: absolute; inset: 0; border-radius: inherit; }
    .layer.hidden { visibility: hidden; }
    .frame { position: absolute; inset: 0; transform-origin: 0 0; transition: transform var(--bk-duration-fast) var(--bk-ease); }
    .frame.instant { transition: none; }
    .frame img { display: block; inline-size: 100%; block-size: 100%; object-fit: contain; -webkit-user-drag: none; }
    /* The before picture lies over the after picture; the divider cuts it at the position. */
    .slider .layer.before { z-index: 1; clip-path: inset(0 calc(100% - var(--_bk-image-compare-pos)) 0 0); }
    :host(:dir(rtl)) .slider .layer.before { clip-path: inset(0 0 0 calc(100% - var(--_bk-image-compare-pos))); }

    .over { grid-row: 1; grid-column: 1 / -1; position: relative; z-index: 2; pointer-events: none; }
    /* The labels and the zoom control are media controls: dark in both themes, as in the image viewer. The grip is a control of the page. */
    .tags, .zoom { color-scheme: var(--bk-image-compare-color-scheme, dark); }
    .tags { position: absolute; inset: 0; }
    .tags.before { clip-path: inset(0 calc(100% - var(--_bk-image-compare-pos)) 0 0); }
    .tags.after { clip-path: inset(0 0 0 var(--_bk-image-compare-pos)); }
    :host(:dir(rtl)) .tags.before { clip-path: inset(0 0 0 calc(100% - var(--_bk-image-compare-pos))); }
    :host(:dir(rtl)) .tags.after { clip-path: inset(0 var(--_bk-image-compare-pos) 0 0); }
    .tag {
      position: absolute; inset-block-start: var(--_bk-image-compare-pad); max-inline-size: 40%;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      /* Letter spacing also follows the last letter: the end padding gives it back, so the text stays centred. */
      padding-block: var(--bk-space-1); padding-inline: var(--bk-space-2) calc(var(--bk-space-2) - var(--bk-image-compare-label-tracking, 0em));
      border-radius: var(--bk-radius-full);
      background: var(--_bk-image-compare-control-bg); color: var(--_bk-image-compare-control-fg); backdrop-filter: var(--bk-glass);
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight);
      text-transform: var(--bk-image-compare-label-transform, none); letter-spacing: var(--bk-image-compare-label-tracking, 0em);
    }
    .tags.before .tag { inset-inline-start: var(--_bk-image-compare-pad); }
    .stacked .tag { inset-inline-start: var(--_bk-image-compare-pad); }
    .tags.after .tag { inset-inline-end: var(--_bk-image-compare-pad); }
    /* The line lies in a box with the corners of the pictures: at the ends it does not cross the rounded edge. */
    .rail { position: absolute; z-index: 0; inset: 0; overflow: hidden; border-radius: var(--_bk-image-compare-radius); }
    .line.ends { visibility: hidden; }
    /* Content lies on a surface of the page, not on the dark backdrop: the line needs the accent. */
    .view.has-content .line { background: var(--bk-image-compare-divider-color, var(--bk-accent-solid)); }
    .line {
      position: absolute; inset-block: 0; inset-inline-start: var(--_bk-image-compare-pos);
      --_bk-image-compare-line: var(--bk-image-compare-divider-width, calc(2 * var(--bk-border-width)));
      inline-size: var(--_bk-image-compare-line); margin-inline-start: calc(var(--_bk-image-compare-line) / -2);
      background: var(--bk-image-compare-divider-color, var(--bk-on-media));
      transition: inline-size var(--bk-duration-fast) var(--bk-ease), margin var(--bk-duration-fast) var(--bk-ease);
    }
    /* The line grows while the user points at it, drags it or moves it with the keys. */
    @media (hover: hover) {
      .divider:hover ~ .rail .line, .handle:hover ~ .rail .line {
        --_bk-image-compare-line: var(--bk-image-compare-divider-active-width, calc(4 * var(--bk-border-width)));
      }
    }
    .handle.sliding ~ .rail .line, .divider:focus-visible ~ .rail .line {
      --_bk-image-compare-line: var(--bk-image-compare-divider-active-width, calc(4 * var(--bk-border-width)));
    }
    .divider {
      position: absolute; z-index: 1; inset-block: 0; inset-inline-start: var(--_bk-image-compare-pos);
      inline-size: var(--bk-target-min); margin-inline-start: calc(var(--bk-target-min) / -2);
      pointer-events: auto; touch-action: none; cursor: ew-resize; outline: none;
    }
    /* The grip stands in the middle of the line, also at the ends, where it reaches past the edge. */
    .handle {
      --_bk-image-compare-handle: var(--bk-image-compare-handle-size, var(--bk-control-md));
      position: absolute; z-index: 2; inset-block-start: 50%;
      inset-inline-start: var(--_bk-image-compare-pos);
      margin-block-start: calc(var(--_bk-image-compare-handle) / -2); margin-inline-start: calc(var(--_bk-image-compare-handle) / -2);
      pointer-events: auto; touch-action: none; cursor: ew-resize;
      display: inline-flex; align-items: center; justify-content: center;
      inline-size: var(--_bk-image-compare-handle); block-size: var(--_bk-image-compare-handle);
      /* The look of the thumb of a slider: its surface, border, shadow and halo, and corners that follow the radius scale of the theme. */
      border-radius: var(--bk-image-compare-handle-radius, calc(var(--_bk-image-compare-handle) / 2 * min(1, var(--bk-radius-scale))));
      background: var(--bk-image-compare-handle-bg, var(--bk-thumb)); color: var(--bk-image-compare-handle-fg, var(--bk-accent-solid));
      border: var(--bk-border-width) solid var(--bk-image-compare-handle-border, var(--bk-line));
      box-shadow: 0 0 0 var(--bk-image-compare-handle-halo, var(--bk-space-1-5)) var(--_bk-image-compare-ring, transparent), var(--bk-image-compare-handle-shadow, var(--bk-shadow-control));
      transition: box-shadow var(--bk-duration-fast) var(--bk-ease);
      --bk-icon-size: var(--bk-icon-sm);
    }
    @media (hover: hover) { .divider:hover + .handle, .handle:hover { --_bk-image-compare-ring: var(--bk-image-compare-handle-hover, var(--bk-accent-soft)); } }
    /* The grip is one target: an app with a gesture of its own around the element sees the grip, not an arrow in it. */
    .handle bk-icon { pointer-events: none; }
    .handle.sliding { --_bk-image-compare-ring: var(--bk-image-compare-handle-pressed, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 25%)); }
    .divider:focus-visible + .handle { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .zoom {
      position: absolute; inset-block-end: var(--_bk-image-compare-pad); inset-inline-end: var(--_bk-image-compare-pad);
      padding: var(--bk-space-1); border-radius: var(--bk-radius-full); pointer-events: auto;
      background: var(--_bk-image-compare-control-bg); backdrop-filter: var(--bk-glass); color: var(--_bk-image-compare-control-fg);
      --bk-zoom-value-color: var(--_bk-image-compare-control-fg);
    }
    .captions { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--_bk-image-compare-gap); }
    .caption {
      min-width: 0; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font-size: var(--bk-type-small); color: var(--bk-image-compare-caption-color, var(--bk-text-muted));
      text-transform: var(--bk-image-compare-label-transform, none); letter-spacing: var(--bk-image-compare-label-tracking, 0em);
      padding-inline-start: var(--bk-image-compare-label-tracking, 0em);
    }
    .switch { justify-self: center; }
    @media (prefers-reduced-motion: reduce) { .frame, .line, .handle { transition: none; } }
    @media (forced-colors: active) {
      .line { background: CanvasText; }
      .handle, .tag, .zoom { border: var(--bk-border-width) solid CanvasText; }
    }
  `];
  /** The zoom and the part that shows: `zoom` from 1 to 8, `x` and `y` are the point in the centre as fractions of the picture. */
  get view() {
    return this.pz.get();
  }
  /** Setting the view fires no `viewchange`. */
  set view(v) {
    this.silently(() => this.pz.set(v));
  }
  /** Shows the whole picture again. It fires no `viewchange`. */
  resetZoom() {
    this.silently(() => this.pz.set({ zoom: 1 }));
  }
  silently(fn) {
    const was = this.quiet;
    this.quiet = true;
    try {
      fn();
    } finally {
      this.quiet = was;
    }
  }
  onViewChange() {
    this.requestUpdate();
    if (!this.quiet)
      this.viewChanged = true;
  }
  updated(changed) {
    if (changed.has("immersive") || changed.has("zoomable"))
      this.dialogKeys.bind();
    if (!this.viewChanged)
      return;
    this.viewChanged = false;
    emitDetail(this, "viewchange", this.view);
  }
  willUpdate(changed) {
    if (changed.has("position"))
      this.position = clamp(Number(this.position) || 0, 0, 100);
    const zoom = this.zoomable && !this.content;
    this.pz.immersive = zoom && this.immersive;
    if (this.pz.enabled !== zoom) {
      this.pz.enabled = zoom;
      if (!zoom)
        this.silently(() => this.pz.set({ zoom: 1 }));
    }
    this.internals.ariaLabel = this.label || this.i18n.t("imageCompare");
    if (this.content)
      this.internals.states?.add("content");
    else
      this.internals.states?.delete("content");
    setHostVars(this, {
      "--_bk-image-compare-ratio": this.ratio ? String(this.ratio) : "",
      "--_bk-image-compare-natural": this.naturalSize && this.ratio ? `${this.naturalSize}px` : "",
      "--_bk-image-compare-cols": this.mode === "side" ? "2" : ""
    });
  }
  get content() {
    return this.slots.has("before") || this.slots.has("after");
  }
  get single() {
    return !this.beforeSrc && !this.slots.has("before");
  }
  get mode() {
    return this.single ? "single" : this.variant;
  }
  labelOf(side) {
    return side === "before" ? this.beforeLabel || this.i18n.t("compareBefore") : this.afterLabel || this.i18n.t("compareAfter");
  }
  onLoad(side, e) {
    const img = e.target;
    if ((side === "after" || !this.afterSrc) && img.naturalWidth && img.naturalHeight) {
      this.ratio = img.naturalWidth / img.naturalHeight;
      this.naturalSize = img.naturalWidth;
    }
    emitDetail(this, "load", { side, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight });
  }
  // ---- the divider ----
  setPosition(p, commit) {
    const next = Math.round(clamp(p, 0, 100) * 10) / 10;
    if (next !== this.position) {
      this.position = next;
      emit(this, "input");
    }
    if (commit)
      emit(this, "change");
  }
  slideTo(e) {
    const r = e.currentTarget.parentElement.getBoundingClientRect();
    if (!r.width)
      return;
    const rtl = getComputedStyle(this).direction === "rtl";
    this.setPosition((rtl ? r.right - e.clientX : e.clientX - r.left) / r.width * 100, false);
  }
  onDividerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0)
      return;
    e.stopPropagation();
    capture(e);
    this.sliding = true;
    this.slideTo(e);
  }
  onDividerMove(e) {
    if (this.sliding)
      this.slideTo(e);
  }
  onDividerUp() {
    if (!this.sliding)
      return;
    this.sliding = false;
    emit(this, "change");
  }
  onDividerKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey)
      return;
    const rtl = getComputedStyle(this).direction === "rtl";
    const step = e.shiftKey ? PAGE : STEP;
    const p = this.position;
    const next = {
      ArrowLeft: rtl ? p + step : p - step,
      ArrowRight: rtl ? p - step : p + step,
      ArrowDown: p - step,
      ArrowUp: p + step,
      PageDown: p - PAGE,
      PageUp: p + PAGE,
      Home: 0,
      End: 100
    };
    if (!(e.key in next))
      return;
    e.preventDefault();
    e.stopPropagation();
    this.setPosition(next[e.key], true);
  }
  // ---- zoom ----
  onViewKey(e) {
    if (e.target !== e.currentTarget && (!this.immersive || e.defaultPrevented || usesKeys(e.composedPath(), e.currentTarget)))
      return;
    this.pz.key(e);
  }
  onZoomInput(e) {
    e.stopPropagation();
    this.pz.zoomAt(e.target.value);
  }
  onShow(e) {
    e.stopPropagation();
    if (e.type !== "change")
      return;
    const value = e.target.value;
    if (value !== "before" && value !== "after")
      return;
    this.show = value;
    emit(this, "change");
  }
  render() {
    const mode = this.mode;
    const shown = mode === "single" ? "after" : this.show === "before" ? "before" : "after";
    const content = this.content;
    const zoomable = this.zoomable && !content;
    const zoomed = this.pz.zoom > 1;
    const transform = this.pz.transform();
    const sel = ".stage";
    const layer = (side) => {
      const src = side === "before" ? this.beforeSrc : this.afterSrc;
      const hidden = mode === "toggle" && side !== shown;
      const slotted = this.slots.has(side);
      const cut = mode === "slider" && (side === "before" ? this.position <= 0 : this.position >= 100);
      return html`<div class="layer ${side} ${hidden ? "hidden" : ""} ${slotted ? "slotted" : ""}" part=${side}
        role=${ifDefined(slotted ? "group" : void 0)} aria-label=${ifDefined(slotted ? this.labelOf(side) : void 0)}
        aria-hidden=${ifDefined(hidden ? "true" : void 0)} ?inert=${slotted && cut}>
        <slot name=${side}></slot>
        <div class="frame ${this.pz.instant ? "instant" : ""}" style=${styleMap({ transform })} ?hidden=${slotted}>
          ${src && !slotted ? html`<img part="image" src=${src} alt=${this.labelOf(side)} decoding="async" draggable="false"
            @load=${(e) => this.onLoad(side, e)}>` : nothing}
        </div>
      </div>`;
    };
    const name = (side) => mode === "stacked" && !content ? html`<div class="tags"><span class="tag" part="tag label">${this.labelOf(side)}</span></div>` : nothing;
    const stages = mode === "side" || mode === "stacked" ? html`<div class="stage before ${content ? "content" : ""}" part="stage">${layer("before")}${name("before")}</div><div class="stage after ${content ? "content" : ""}" part="stage">${layer("after")}${name("after")}</div>` : html`<div class="stage ${content ? "content" : ""}" part="stage">${mode === "single" ? html`<slot name="before" hidden></slot>` : layer("before")}${layer("after")}</div>`;
    const pct = Math.round(this.position);
    const percent = new Intl.NumberFormat(this.i18n.locale, { style: "percent", maximumFractionDigits: 0 }).format(pct / 100);
    const slider = mode === "slider" ? html`
      ${content ? nothing : html`<div class="tags before"><span class="tag" part="tag label">${this.labelOf("before")}</span></div>
      <div class="tags after"><span class="tag" part="tag label">${this.labelOf("after")}</span></div>`}
      <div class="divider" part="divider" role="slider" tabindex="0"
        aria-label=${this.i18n.t("compareDivider", { before: this.labelOf("before"), after: this.labelOf("after") })}
        aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${pct}
        aria-valuetext=${this.i18n.t("compareShown", { percent, item: this.labelOf("before") })}
        @pointerdown=${this.onDividerDown} @pointermove=${this.onDividerMove} @pointerup=${this.onDividerUp}
        @pointercancel=${this.onDividerUp} @keydown=${this.onDividerKey}></div>
      <span class="handle ${this.sliding ? "sliding" : ""}" part="handle" aria-hidden="true"
        @pointerdown=${this.onDividerDown} @pointermove=${this.onDividerMove} @pointerup=${this.onDividerUp}
        @pointercancel=${this.onDividerUp}><bk-icon name="chevron-left"></bk-icon><bk-icon name="chevron-right"></bk-icon></span>
      <div class="rail"><span class="line ${this.position <= 0 || this.position >= 100 ? "ends" : ""}" part="line"></span></div>` : nothing;
    const zoom = zoomable ? html`<span class="zoom" part="zoom"><bk-zoom variant="compact" size="sm" min="1" max=${MAX_ZOOM} .value=${this.pz.zoom}
      @input=${this.onZoomInput} @change=${(e) => e.stopPropagation()}>
      <bk-button slot="end" variant="ghost" size="sm" icon="fit-screen" label=${this.i18n.t("zoomFit")} ?disabled=${this.pz.zoom <= 1}
        @click=${() => this.pz.set({ zoom: 1 })}></bk-button>
    </bk-zoom></span>` : nothing;
    return html`<div class="compare">
      <div class="view ${mode} ${content ? "has-content" : ""} ${zoomable ? "zoomable" : ""} ${zoomable && this.immersive ? "steps" : ""} ${zoomed ? "zoomed" : ""}" part="view"
        style=${styleMap({ "--_bk-image-compare-pos": `${this.position}%` })}
        tabindex=${ifDefined(zoomable ? "0" : void 0)} role=${ifDefined(zoomable ? "group" : void 0)}
        aria-label=${ifDefined(zoomable ? this.label || this.i18n.t("imageCompare") : void 0)}
        aria-describedby=${ifDefined(zoomable ? "zoom-help" : void 0)}
        @keydown=${this.onViewKey}
        @wheel=${(e) => this.pz.wheel(e, sel)} @dblclick=${(e) => this.pz.doubleClick(e, sel)}
        @pointerdown=${(e) => this.pz.pointerDown(e, sel)} @pointermove=${(e) => this.pz.pointerMove(e, sel)}
        @pointerup=${(e) => this.pz.pointerUp(e, sel)} @pointercancel=${(e) => this.pz.pointerUp(e, sel)}>
        ${stages}
        ${slider !== nothing || zoom !== nothing ? html`<div class="over">${slider}${zoom}</div>` : nothing}
      </div>
      ${zoomable ? html`<span class="sr-only" id="zoom-help">${this.i18n.t("compareZoomHelp")}</span>` : nothing}
      ${mode === "side" ? html`<div class="captions">
        <span class="caption" part="caption label" aria-hidden="true">${this.labelOf("before")}</span>
        <span class="caption" part="caption label" aria-hidden="true">${this.labelOf("after")}</span>
      </div>` : nothing}
      ${mode === "toggle" ? html`<bk-segmented class="switch" part="switch" size="sm" aria-label=${this.i18n.t("compareShow")}
        .value=${shown} @input=${this.onShow} @change=${this.onShow}>
        <bk-segmented-item part="label" value="before">${this.labelOf("before")}</bk-segmented-item>
        <bk-segmented-item part="label" value="after">${this.labelOf("after")}</bk-segmented-item>
      </bk-segmented>` : nothing}
    </div>`;
  }
}
define("bk-image-compare", BkImageCompare);
export {
  BkImageCompare
};
//# sourceMappingURL=bk-image-compare.js.map
