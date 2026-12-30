import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-Cv5oJjUT.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/link-BZjnN06h.js";
import "./chunks/choice-item-BT-exfib.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/layout-NQEdzVYS.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/slider-gjDdT8px.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-BPU5gf4L.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/remove-DYF_4AwL.js";
import "./bk-input-number.js";
import "./bk-input-slider.js";
import "./chunks/counter-bf8MWQdA.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/dictation-DfJjPFry.js";
import "./chunks/late-BamYK50P.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/bk-input-text-D6gLJV-J.js";
import "./chunks/zoom-in-DPmFJKxj.js";
import "./chunks/zoom-out-C80mafKo.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/style-map-BYZZXTL2.js";
import { t as f } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as o } from "./chunks/define-Bsyxro1s.js";
import { c, l, t as s } from "./chunks/i18n-CkStqZHT.js";
import { n as m, t as d } from "./chunks/events-CslF_ewR.js";
import { a, n as p, r, t as h } from "./chunks/pan-zoom-D7GMnZgj.js";
import { C, t as _ } from "./chunks/styles-BzahBZEO.js";
import { t as v } from "./chunks/slots-Czs52KPS.js";
import { t as y } from "./chunks/host-vars-DdccxEVF.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-button.js";
import "./bk-zoom.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/compare-CNDQujtZ.js";
import "./chunks/fit-screen-C2TIffPk.js";
import "./chunks/group-Bid22iXi.js";
// dist/i18n/parts/load/components/bk-image-compare.js
l("en", "components/bk-image-compare", {
	captions: "Captions",
	compareAfter: "After",
	compareBefore: "Before",
	compareDivider: "Divider between {before} and {after}",
	compareShow: "Picture to show",
	compareShown: "{item}: {percent}",
	compareZoomHelp: "Plus and Minus zoom. The 0 key shows the whole picture. The arrow keys pan.",
	content: "Content",
	imageCompare: "Image comparison",
	zoom: "Zoom",
	zoomFit: "Fit to view"
}), c("components/bk-image-compare", { de: () => import("./chunks/bk-image-compare-Ld5H_-_p.js") });
// dist/components/bk-image-compare.js
var b = 2, x = 10, S = 8, g = (e, t, n) => Math.min(n, Math.max(t, e)), w = class extends n {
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
		immersive: {
			type: Boolean,
			reflect: !0
		},
		shaped: {
			type: Boolean,
			reflect: !0
		},
		ratio: { state: !0 },
		naturalSize: { state: !0 },
		sliding: { state: !0 }
	};
	i18n = new s(this);
	pz = new h(this, {
		max: S,
		onChange: () => this.onViewChange()
	});
	quiet = !1;
	viewChanged = !1;
	internals = this.attachInternals();
	slots = new v(this);
	dialogKeys = new r(this, () => this.immersive && this.zoomable, (e) => this.pz.key(e));
	constructor() {
		super(), this.beforeSrc = "", this.afterSrc = "", this.beforeLabel = "", this.afterLabel = "", this.label = "", this.variant = "slider", this.position = 50, this.show = "after", this.zoomable = !1, this.immersive = !1, this.shaped = !1, this.ratio = 0, this.naturalSize = 0, this.sliding = !1, this.internals.role = "group";
	}
	static styles = [
		_,
		C,
		u`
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
  `
	];
	get view() {
		return this.pz.get();
	}
	set view(e) {
		this.silently(() => this.pz.set(e));
	}
	resetZoom() {
		this.silently(() => this.pz.set({ zoom: 1 }));
	}
	silently(e) {
		let t = this.quiet;
		this.quiet = !0;
		try {
			e();
		} finally {
			this.quiet = t;
		}
	}
	onViewChange() {
		this.requestUpdate(), this.quiet || (this.viewChanged = !0);
	}
	updated(e) {
		(e.has("immersive") || e.has("zoomable")) && this.dialogKeys.bind(), this.viewChanged && (this.viewChanged = !1, m(this, "viewchange", this.view));
	}
	willUpdate(e) {
		e.has("position") && (this.position = g(Number(this.position) || 0, 0, 100));
		let t = this.zoomable && !this.content;
		this.pz.immersive = t && this.immersive, this.pz.enabled !== t && (this.pz.enabled = t, t || this.silently(() => this.pz.set({ zoom: 1 }))), this.internals.ariaLabel = this.label || this.i18n.t("imageCompare"), this.content ? this.internals.states?.add("content") : this.internals.states?.delete("content"), y(this, {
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
	labelOf(e) {
		return e === "before" ? this.beforeLabel || this.i18n.t("compareBefore") : this.afterLabel || this.i18n.t("compareAfter");
	}
	onLoad(e, t) {
		let n = t.target;
		(e === "after" || !this.afterSrc) && n.naturalWidth && n.naturalHeight && (this.ratio = n.naturalWidth / n.naturalHeight, this.naturalSize = n.naturalWidth), m(this, "load", {
			side: e,
			naturalWidth: n.naturalWidth,
			naturalHeight: n.naturalHeight
		});
	}
	setPosition(e, t) {
		let n = Math.round(g(e, 0, 100) * 10) / 10;
		n !== this.position && (this.position = n, d(this, "input")), t && d(this, "change");
	}
	slideTo(e) {
		let t = e.currentTarget.parentElement.getBoundingClientRect();
		if (!t.width) return;
		let n = getComputedStyle(this).direction === "rtl";
		this.setPosition((n ? t.right - e.clientX : e.clientX - t.left) / t.width * 100, !1);
	}
	onDividerDown(e) {
		(e.pointerType !== "mouse" || e.button === 0) && (e.stopPropagation(), p(e), this.sliding = !0, this.slideTo(e));
	}
	onDividerMove(e) {
		this.sliding && this.slideTo(e);
	}
	onDividerUp() {
		this.sliding && (this.sliding = !1, d(this, "change"));
	}
	onDividerKey(e) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		let t = getComputedStyle(this).direction === "rtl", n = e.shiftKey ? x : b, u = this.position, i = {
			ArrowLeft: t ? u + n : u - n,
			ArrowRight: t ? u - n : u + n,
			ArrowDown: u - n,
			ArrowUp: u + n,
			PageDown: u - x,
			PageUp: u + x,
			Home: 0,
			End: 100
		};
		e.key in i && (e.preventDefault(), e.stopPropagation(), this.setPosition(i[e.key], !0));
	}
	onViewKey(e) {
		(e.target === e.currentTarget || this.immersive && !e.defaultPrevented && !a(e.composedPath(), e.currentTarget)) && this.pz.key(e);
	}
	onZoomInput(e) {
		e.stopPropagation(), this.pz.zoomAt(e.target.value);
	}
	onShow(e) {
		if (e.stopPropagation(), e.type !== "change") return;
		let t = e.target.value;
		(t === "before" || t === "after") && (this.show = t, d(this, "change"));
	}
	render() {
		let n = this.mode, u = n === "single" ? "after" : this.show === "before" ? "before" : "after", o = this.content, c = this.zoomable && !o, l = this.pz.zoom > 1, s = this.pz.transform(), m = ".stage", d = (o) => {
			let c = o === "before" ? this.beforeSrc : this.afterSrc, l = n === "toggle" && o !== u, m = this.slots.has(o), d = n === "slider" && (o === "before" ? this.position <= 0 : this.position >= 100);
			return e`<div class="layer ${o} ${l ? "hidden" : ""} ${m ? "slotted" : ""}" part=${o}
        role=${f(m ? "group" : void 0)} aria-label=${f(m ? this.labelOf(o) : void 0)}
        aria-hidden=${f(l ? "true" : void 0)} ?inert=${m && d}>
        <slot name=${o}></slot>
        <div class="frame ${this.pz.instant ? "instant" : ""}" style=${i({ transform: s })} ?hidden=${m}>
          ${c && !m ? e`<img part="image" src=${c} alt=${this.labelOf(o)} decoding="async" draggable="false"
            @load=${(e) => this.onLoad(o, e)}>` : t}
        </div>
      </div>`;
		}, a = n === "side" ? e`<div class="stage before ${o ? "content" : ""}" part="stage">${d("before")}</div><div class="stage after ${o ? "content" : ""}" part="stage">${d("after")}</div>` : e`<div class="stage ${o ? "content" : ""}" part="stage">${n === "single" ? e`<slot name="before" hidden></slot>` : d("before")}${d("after")}</div>`, p = Math.round(this.position), r = new Intl.NumberFormat(this.i18n.locale, {
			style: "percent",
			maximumFractionDigits: 0
		}).format(p / 100), h = n === "slider" ? e`
      ${o ? t : e`<div class="tags before"><span class="tag" part="tag label">${this.labelOf("before")}</span></div>
      <div class="tags after"><span class="tag" part="tag label">${this.labelOf("after")}</span></div>`}
      <div class="divider" part="divider" role="slider" tabindex="0"
        aria-label=${this.i18n.t("compareDivider", {
			before: this.labelOf("before"),
			after: this.labelOf("after")
		})}
        aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${p}
        aria-valuetext=${this.i18n.t("compareShown", {
			percent: r,
			item: this.labelOf("before")
		})}
        @pointerdown=${this.onDividerDown} @pointermove=${this.onDividerMove} @pointerup=${this.onDividerUp}
        @pointercancel=${this.onDividerUp} @keydown=${this.onDividerKey}></div>
      <span class="handle ${this.sliding ? "sliding" : ""}" part="handle" aria-hidden="true"
        @pointerdown=${this.onDividerDown} @pointermove=${this.onDividerMove} @pointerup=${this.onDividerUp}
        @pointercancel=${this.onDividerUp}><bk-icon name="chevron-left"></bk-icon><bk-icon name="chevron-right"></bk-icon></span>
      <div class="rail"><span class="line ${this.position <= 0 || this.position >= 100 ? "ends" : ""}" part="line"></span></div>` : t, C = c ? e`<span class="zoom" part="zoom"><bk-zoom variant="compact" size="sm" min="1" max=${S} .value=${this.pz.zoom}
      @input=${this.onZoomInput} @change=${(e) => e.stopPropagation()}>
      <bk-button slot="end" variant="ghost" size="sm" icon="fit-screen" label=${this.i18n.t("zoomFit")} ?disabled=${this.pz.zoom <= 1}
        @click=${() => this.pz.set({ zoom: 1 })}></bk-button>
    </bk-zoom></span>` : t;
		return e`<div class="compare">
      <div class="view ${n} ${o ? "has-content" : ""} ${c ? "zoomable" : ""} ${c && this.immersive ? "steps" : ""} ${l ? "zoomed" : ""}" part="view"
        style=${i({ "--_bk-image-compare-pos": `${this.position}%` })}
        tabindex=${f(c ? "0" : void 0)} role=${f(c ? "group" : void 0)}
        aria-label=${f(c ? this.label || this.i18n.t("imageCompare") : void 0)}
        aria-describedby=${f(c ? "zoom-help" : void 0)}
        @keydown=${this.onViewKey}
        @wheel=${(e) => this.pz.wheel(e, m)} @dblclick=${(e) => this.pz.doubleClick(e, m)}
        @pointerdown=${(e) => this.pz.pointerDown(e, m)} @pointermove=${(e) => this.pz.pointerMove(e, m)}
        @pointerup=${(e) => this.pz.pointerUp(e, m)} @pointercancel=${(e) => this.pz.pointerUp(e, m)}>
        ${a}
        ${h !== t || C !== t ? e`<div class="over">${h}${C}</div>` : t}
      </div>
      ${c ? e`<span class="sr-only" id="zoom-help">${this.i18n.t("compareZoomHelp")}</span>` : t}
      ${n === "side" ? e`<div class="captions">
        <span class="caption" part="caption label" aria-hidden="true">${this.labelOf("before")}</span>
        <span class="caption" part="caption label" aria-hidden="true">${this.labelOf("after")}</span>
      </div>` : t}
      ${n === "toggle" ? e`<bk-segmented class="switch" part="switch" size="sm" aria-label=${this.i18n.t("compareShow")}
        .value=${u} @input=${this.onShow} @change=${this.onShow}>
        <bk-segmented-item part="label" value="before">${this.labelOf("before")}</bk-segmented-item>
        <bk-segmented-item part="label" value="after">${this.labelOf("after")}</bk-segmented-item>
      </bk-segmented>` : t}
    </div>`;
	}
};
o("bk-image-compare", w);
export { w as BkImageCompare };
