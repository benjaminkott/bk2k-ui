import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/style-map-BMvn17E7.js";
import { t as a } from "./chunks/if-defined-z_20pBRr.js";
import { t as o } from "./chunks/define-CzVPD4Zi.js";
import { t as s } from "./chunks/i18n-B6Al9xCK.js";
import { t as c } from "./chunks/events-DQ4e9cPN.js";
import { n as l, t as u } from "./chunks/pan-zoom-CbOGHBG7.js";
import { t as d, x as f } from "./chunks/styles-DwSR-9a3.js";
import "./chunks/bk-icon-DssFsNuB.js";
import "./bk-segmented.js";
import "./bk-button.js";
import "./bk-zoom.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/compare-DGPeqUw7.js";
import "./chunks/fit-screen-zMv7w7bk.js";
import "./chunks/group-RW5fFMy-.js";
// dist/components/bk-image-compare.js
var p = 2, m = 10, h = 8, g = (e, t, n) => Math.min(n, Math.max(t, e)), _ = class extends n {
	static properties = {
		beforeSrc: { attribute: "before-src" },
		afterSrc: { attribute: "after-src" },
		beforeLabel: { attribute: "before-label" },
		afterLabel: { attribute: "after-label" },
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		position: { type: Number },
		show: {
			reflect: !0,
			useDefault: !0
		},
		zoomable: {
			type: Boolean,
			reflect: !0
		},
		ratio: { state: !0 },
		sliding: { state: !0 }
	};
	i18n = new s(this);
	pz = new u(this, { max: h });
	internals = this.attachInternals();
	constructor() {
		super(), this.beforeSrc = "", this.afterSrc = "", this.beforeLabel = "", this.afterLabel = "", this.label = "", this.variant = "slider", this.position = 50, this.show = "after", this.zoomable = !1, this.ratio = 0, this.sliding = !1, this.internals.role = "group";
	}
	static styles = [
		d,
		f,
		r`
    :host {
      display: block; min-width: 0;
      --_bk-image-compare-gap: var(--bk-image-compare-gap, var(--bk-space-2));
      --_bk-image-compare-pad: var(--bk-image-compare-padding, var(--bk-space-2));
      --_bk-image-compare-control-bg: var(--bk-image-compare-control-bg, var(--bk-media-control-bg));
      --_bk-image-compare-control-fg: var(--bk-image-compare-control-fg, var(--bk-on-media));
      --_bk-image-compare-radius: var(--bk-image-compare-radius, var(--bk-radius-md));
    }
    .compare { display: grid; gap: var(--_bk-image-compare-gap); min-width: 0; }
    .view { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--_bk-image-compare-gap); border-radius: var(--_bk-image-compare-radius); }
    .view.side { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
    .view:focus { outline: none; }
    .view:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .view.zoomable { touch-action: pan-x pan-y; }
    .view.zoomed { touch-action: none; cursor: grab; }
    .view.zoomed:active { cursor: grabbing; }
    /* One rounded box cuts all its pictures: the edge is drawn once, with one smooth curve. */
    .stage {
      position: relative; grid-row: 1; grid-column: 1; overflow: hidden; isolation: isolate;
      aspect-ratio: var(--bk-image-compare-ratio, var(--_bk-image-compare-ratio, 4 / 3));
      border-radius: var(--_bk-image-compare-radius); user-select: none; -webkit-user-select: none;
    }
    /* The backdrop stays a hairline inside the edge: the smoothed edge of a picture never mixes with it. */
    .stage::before {
      content: ""; position: absolute; z-index: -1; inset: var(--bk-border-width);
      border-radius: max(0px, calc(var(--_bk-image-compare-radius) - var(--bk-border-width)));
      background: var(--bk-image-compare-bg, var(--bk-media-backdrop));
    }
    .side .stage.after { grid-column: 2; }
    .layer { position: absolute; inset: 0; }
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
      padding: var(--bk-space-1) var(--bk-space-2); border-radius: var(--bk-radius-full);
      background: var(--_bk-image-compare-control-bg); color: var(--_bk-image-compare-control-fg); backdrop-filter: var(--bk-glass);
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight);
    }
    .tags.before .tag { inset-inline-start: var(--_bk-image-compare-pad); }
    .tags.after .tag { inset-inline-end: var(--_bk-image-compare-pad); }
    /* The line lies in a box with the corners of the pictures: at the ends it does not cross the rounded edge. */
    .rail { position: absolute; z-index: 0; inset: 0; overflow: hidden; border-radius: var(--_bk-image-compare-radius); }
    .line.ends { visibility: hidden; }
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
    }
    .switch { justify-self: center; }
    @media (prefers-reduced-motion: reduce) { .frame, .line, .handle { transition: none; } }
    @media (forced-colors: active) {
      .line { background: CanvasText; }
      .handle, .tag, .zoom { border: var(--bk-border-width) solid CanvasText; }
    }
  `
	];
	get view() {
		return this.pz.get();
	}
	set view(e) {
		this.pz.set(e);
	}
	resetZoom() {
		this.pz.set({ zoom: 1 });
	}
	willUpdate(e) {
		e.has("position") && (this.position = g(Number(this.position) || 0, 0, 100)), (e.has("afterSrc") || e.has("beforeSrc")) && (this.ratio = 0), e.has("zoomable") && (this.pz.enabled = this.zoomable, this.zoomable || this.pz.set({ zoom: 1 })), (e.has("label") || e.has("beforeLabel") || e.has("afterLabel")) && (this.internals.ariaLabel = this.label || this.i18n.t("imageCompare"));
	}
	get single() {
		return !this.beforeSrc;
	}
	get mode() {
		return this.single ? "single" : this.variant;
	}
	labelOf(e) {
		return e === "before" ? this.beforeLabel || this.i18n.t("compareBefore") : this.afterLabel || this.i18n.t("compareAfter");
	}
	onLoad(e, t) {
		let n = t.target;
		(e === "after" || !this.afterSrc) && n.naturalWidth && n.naturalHeight && (this.ratio = n.naturalWidth / n.naturalHeight);
	}
	setPosition(e, t) {
		let n = Math.round(g(e, 0, 100) * 10) / 10;
		n !== this.position && (this.position = n, c(this, "input")), t && c(this, "change");
	}
	slideTo(e) {
		let t = e.currentTarget.parentElement.getBoundingClientRect();
		if (!t.width) return;
		let n = getComputedStyle(this).direction === "rtl";
		this.setPosition((n ? t.right - e.clientX : e.clientX - t.left) / t.width * 100, !1);
	}
	onDividerDown(e) {
		(e.pointerType !== "mouse" || e.button === 0) && (e.stopPropagation(), l(e), this.sliding = !0, this.slideTo(e));
	}
	onDividerMove(e) {
		this.sliding && this.slideTo(e);
	}
	onDividerUp() {
		this.sliding && (this.sliding = !1, c(this, "change"));
	}
	onDividerKey(e) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		let t = getComputedStyle(this).direction === "rtl", n = e.shiftKey ? m : p, r = this.position, i = {
			ArrowLeft: t ? r + n : r - n,
			ArrowRight: t ? r - n : r + n,
			ArrowDown: r - n,
			ArrowUp: r + n,
			PageDown: r - m,
			PageUp: r + m,
			Home: 0,
			End: 100
		};
		e.key in i && (e.preventDefault(), e.stopPropagation(), this.setPosition(i[e.key], !0));
	}
	onViewKey(e) {
		e.target === e.currentTarget && this.pz.key(e);
	}
	onZoomInput(e) {
		e.stopPropagation(), this.pz.zoomAt(e.target.value);
	}
	onShow(e) {
		if (e.stopPropagation(), e.type !== "change") return;
		let t = e.target.value;
		(t === "before" || t === "after") && (this.show = t, c(this, "change"));
	}
	render() {
		let n = this.mode, r = n === "single" ? "after" : this.show === "before" ? "before" : "after", o = this.pz.zoom > 1, s = this.pz.transform(), c = ".stage", l = (o) => {
			let c = o === "before" ? this.beforeSrc : this.afterSrc, l = n === "toggle" && o !== r;
			return e`<div class="layer ${o} ${l ? "hidden" : ""}" aria-hidden=${a(l ? "true" : void 0)}>
        <div class="frame ${this.pz.instant ? "instant" : ""}" style=${i({ transform: s })}>
          ${c ? e`<img part="image" src=${c} alt=${this.labelOf(o)} decoding="async" draggable="false"
            @load=${(e) => this.onLoad(o, e)}>` : t}
        </div>
      </div>`;
		}, u = n === "side" ? e`<div class="stage before" part="stage">${l("before")}</div><div class="stage after" part="stage">${l("after")}</div>` : e`<div class="stage" part="stage">${n === "single" ? t : l("before")}${l("after")}</div>`, d = Math.round(this.position), f = new Intl.NumberFormat(this.i18n.locale, {
			style: "percent",
			maximumFractionDigits: 0
		}).format(d / 100), p = n === "slider" ? e`
      <div class="tags before"><span class="tag" part="tag">${this.labelOf("before")}</span></div>
      <div class="tags after"><span class="tag" part="tag">${this.labelOf("after")}</span></div>
      <div class="divider" part="divider" role="slider" tabindex="0"
        aria-label=${this.i18n.t("compareDivider", {
			before: this.labelOf("before"),
			after: this.labelOf("after")
		})}
        aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${d}
        aria-valuetext=${this.i18n.t("compareShown", {
			percent: f,
			item: this.labelOf("before")
		})}
        @pointerdown=${this.onDividerDown} @pointermove=${this.onDividerMove} @pointerup=${this.onDividerUp}
        @pointercancel=${this.onDividerUp} @keydown=${this.onDividerKey}></div>
      <span class="handle ${this.sliding ? "sliding" : ""}" part="handle" aria-hidden="true"
        @pointerdown=${this.onDividerDown} @pointermove=${this.onDividerMove} @pointerup=${this.onDividerUp}
        @pointercancel=${this.onDividerUp}><bk-icon name="chevron-left"></bk-icon><bk-icon name="chevron-right"></bk-icon></span>
      <div class="rail"><span class="line ${this.position <= 0 || this.position >= 100 ? "ends" : ""}" part="line"></span></div>` : t, m = this.zoomable ? e`<span class="zoom" part="zoom"><bk-zoom variant="compact" size="sm" min="1" max=${h} .value=${this.pz.zoom}
      @input=${this.onZoomInput} @change=${(e) => e.stopPropagation()}>
      <bk-button slot="end" variant="ghost" size="sm" icon="fit-screen" label=${this.i18n.t("zoomFit")} ?disabled=${this.pz.zoom <= 1}
        @click=${() => this.resetZoom()}></bk-button>
    </bk-zoom></span>` : t;
		return e`<div class="compare">
      <div class="view ${n} ${this.zoomable ? "zoomable" : ""} ${o ? "zoomed" : ""}" part="view"
        style=${i({
			"--_bk-image-compare-ratio": this.ratio || void 0,
			"--_bk-image-compare-pos": `${this.position}%`
		})}
        tabindex=${a(this.zoomable ? "0" : void 0)} role=${a(this.zoomable ? "group" : void 0)}
        aria-label=${a(this.zoomable ? this.label || this.i18n.t("imageCompare") : void 0)}
        aria-describedby=${a(this.zoomable ? "zoom-help" : void 0)}
        @keydown=${this.onViewKey}
        @wheel=${(e) => this.pz.wheel(e, c)} @dblclick=${(e) => this.pz.doubleClick(e, c)}
        @pointerdown=${(e) => this.pz.pointerDown(e, c)} @pointermove=${(e) => this.pz.pointerMove(e, c)}
        @pointerup=${(e) => this.pz.pointerUp(e, c)} @pointercancel=${(e) => this.pz.pointerUp(e, c)}>
        ${u}
        ${p !== t || m !== t ? e`<div class="over">${p}${m}</div>` : t}
      </div>
      ${this.zoomable ? e`<span class="sr-only" id="zoom-help">${this.i18n.t("compareZoomHelp")}</span>` : t}
      ${n === "side" ? e`<div class="captions">
        <span class="caption" part="caption" aria-hidden="true">${this.labelOf("before")}</span>
        <span class="caption" part="caption" aria-hidden="true">${this.labelOf("after")}</span>
      </div>` : t}
      ${n === "toggle" ? e`<bk-segmented class="switch" part="switch" size="sm" aria-label=${this.i18n.t("compareShow")}
        .value=${r} @input=${this.onShow} @change=${this.onShow}>
        <bk-segmented-item value="before">${this.labelOf("before")}</bk-segmented-item>
        <bk-segmented-item value="after">${this.labelOf("after")}</bk-segmented-item>
      </bk-segmented>` : t}
    </div>`;
	}
};
o("bk-image-compare", _);
export { _ as BkImageCompare };
