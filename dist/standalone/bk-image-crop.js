import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-button.js";
import "./chunks/field-DvN_kc6t.js";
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
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/style-map-BYZZXTL2.js";
import { t as i } from "./chunks/announcer-ChnNRclB.js";
import { o, t as a } from "./chunks/define-Bsyxro1s.js";
import { n as s } from "./chunks/events-CslF_ewR.js";
import { t as u } from "./chunks/form-control-Cv5oJjUT.js";
import { c, l, t as d } from "./chunks/i18n-CkStqZHT.js";
import { C as f, t as p } from "./chunks/styles-BzahBZEO.js";
import { n as m, t as h } from "./chunks/crop-frame-7JcOR0hZ.js";
import "./bk-zoom.js";
// dist/i18n/parts/load/components/bk-image-crop.js
l("en", "components/bk-image-crop", {
	cropFrame: "Crop area",
	cropHelp: "The arrow keys move the picture. Plus and minus zoom. Zero resets the crop. Shift makes the steps larger. A click in the picture moves the centre of the crop there.",
	cropHelpFree: "The arrow keys move the crop. Shift and the arrow keys change its width or height. Plus and minus zoom the picture behind the crop. Zero selects the whole picture.",
	cropStatus: "Zoom {zoom} percent. The centre of the crop is {x} percent from the left and {y} percent from the top.",
	cropStatusFree: "Crop of {width} by {height} pixels, {x} pixels from the left and {y} pixels from the top."
}), c("components/bk-image-crop", { de: () => import("./chunks/bk-image-crop-BxXMKGMI.js") });
// dist/components/bk-image-crop.js
var g = 4, _ = 4, v = class extends u {
	static properties = {
		...u.properties,
		src: {},
		ratio: {},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		shape: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		crossorigin: {},
		zoom: { type: Number },
		natural: { state: !0 },
		box: { state: !0 },
		cx: { state: !0 },
		cy: { state: !0 }
	};
	i18n = new d(this);
	sizes = o(([e]) => {
		this.box = {
			w: e.contentRect.width,
			h: e.contentRect.height
		};
	});
	drag;
	frame = new h(this, {
		maxZoom: g,
		changed: (e) => this.commit(e)
	});
	announceTimer = 0;
	pending;
	constructor() {
		super(), this.ratio = "", this.variant = "fixed", this.shape = "square", this.size = "md", this.zoom = 1, this.box = {
			w: 0,
			h: 0
		}, this.cx = 0, this.cy = 0;
	}
	static styles = [
		p,
		f,
		m,
		n`
    :host { display: block; min-width: 0; }
    :host([hidden]) { display: none; }
    .wrap { display: grid; gap: var(--bk-space-3); }
    .stage {
      position: relative; overflow: hidden; aspect-ratio: var(--bk-image-crop-stage-ratio, 4 / 3); background: var(--bk-image-crop-bg, var(--bk-media-backdrop));
      border-radius: var(--bk-radius-md); cursor: grab; touch-action: none; user-select: none; contain: paint;
    }
    .stage.dragging { cursor: grabbing; }
    :host([disabled]) .stage { cursor: not-allowed; opacity: var(--bk-disabled-opacity); }
    .stage:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .image { position: absolute; inset-block-start: 0; inset-inline-start: 0; max-width: none; transform-origin: 0 0; pointer-events: none; -webkit-user-drag: none; }
    /* The frame: its shadow darkens everything outside it. */
    .frame {
      position: absolute; inset-block-start: 50%; inset-inline-start: 50%; inline-size: var(--_bk-image-crop-fw); block-size: var(--_bk-image-crop-fh); translate: -50% -50%;
      box-shadow: 0 0 0 100vmax var(--bk-image-crop-mask, var(--bk-scrim)); border: var(--bk-image-crop-frame-border, var(--bk-focus-width) solid var(--bk-on-media)); pointer-events: none;
    }
    :host(:dir(rtl)) .frame { translate: 50% -50%; }
    :host([shape="circle"]) .frame { border-radius: var(--bk-radius-full); }
    /* Free: the frame lies over the picture at its own place and takes the pointer. */
    :host([variant="free"]) .stage { cursor: crosshair; }
    /* The geometry of the free variant counts from the left edge, in both writing directions. */
    :host([variant="free"]) .image { inset-inline-start: auto; left: 0; }
    :host {
      --_bk-crop-frame-mask: var(--bk-image-crop-mask); --_bk-crop-frame-border: var(--bk-image-crop-frame-border);
      --_bk-crop-frame-grip-size: var(--bk-image-crop-grip-size); --_bk-crop-frame-grip-width: var(--bk-image-crop-grip-width);
      --_bk-crop-frame-grip-bg: var(--bk-image-crop-grip-bg);
      --_bk-crop-frame-grip-hover: var(--bk-image-crop-grip-hover); --_bk-crop-frame-grip-pressed: var(--bk-image-crop-grip-pressed);
    }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    bk-zoom { display: block; flex: 1 1 10rem; min-width: 0; }
    bk-zoom::part(zoom-in), bk-zoom::part(zoom-out) { min-inline-size: var(--bk-image-crop-handle-size, var(--bk-target-min)); }
    @media (forced-colors: active) { .frame { border-color: Highlight; box-shadow: none; } .stage { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	get lock() {
		let [e, t] = String(this.ratio || "").split("/").map(Number), n = t ? e / t : e;
		return Number.isFinite(n) && n > 0 ? n : void 0;
	}
	get ratioValue() {
		return this.lock ?? 1;
	}
	get free() {
		return this.variant === "free";
	}
	geometry() {
		let { w: e, h: t } = this.box, n = this.natural;
		if (!n || e <= 0 || t <= 0) return;
		let r = Math.min(e, t) * .08, i = this.ratioValue, o = Math.max(8, Math.min(t - 2 * r, (e - 2 * r) / i)), a = o * i, s = Math.max(a / n.w, o / n.h), u = Math.min(g, Math.max(1, this.zoom || 1)), c = s * u, l = a / c, d = o / c, f = Math.min(n.w - l / 2, Math.max(l / 2, this.cx)), p = Math.min(n.h - d / 2, Math.max(d / 2, this.cy));
		return {
			fw: a,
			fh: o,
			cover: s,
			zoom: u,
			scale: c,
			w: e,
			h: t,
			rect: {
				x: f - l / 2,
				y: p - d / 2,
				width: l,
				height: d
			},
			cx: f,
			cy: p
		};
	}
	get rect() {
		if (this.free) return this.frame.rect;
		let e = this.geometry();
		if (!e) return;
		let t = e.rect;
		return {
			x: Math.round(t.x),
			y: Math.round(t.y),
			width: Math.round(t.width),
			height: Math.round(t.height)
		};
	}
	get value() {
		let e = this.rect;
		return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
	}
	get control() {
		return this.renderRoot?.querySelector(".stage") ?? null;
	}
	formValue() {
		return this.value || null;
	}
	resetValue() {
		this.center(1);
	}
	restoreValue(e) {
		let [t, n, r, i] = e.split(",").map(Number);
		[
			t,
			n,
			r,
			i
		].every(Number.isFinite) && r > 0 && i > 0 && this.setRect({
			x: t,
			y: n,
			width: r,
			height: i
		});
	}
	computeValidity() {
		return this.required && !this.value ? {
			flags: { valueMissing: !0 },
			message: ""
		} : {
			flags: {},
			message: ""
		};
	}
	setRect(e) {
		if (!this.natural) {
			this.pending = e;
			return;
		}
		if (this.free) {
			this.frame.setRect({
				x: e.x,
				y: e.y,
				w: e.width,
				h: e.height
			});
			return;
		}
		let t = this.geometry();
		t ? (this.zoom = Math.min(g, Math.max(1, t.fw / (e.width * t.cover))), this.cx = e.x + e.width / 2, this.cy = e.y + e.height / 2) : this.pending = e;
	}
	center(e) {
		let t = this.natural;
		this.free ? this.frame.reset() : (this.zoom = e, this.cx = t ? t.w / 2 : 0, this.cy = t ? t.h / 2 : 0);
	}
	async toBlob(e = {}) {
		let t = this.renderRoot.querySelector(".image"), n = this.rect, r = n ? {
			x: n.x,
			y: n.y,
			width: n.width,
			height: n.height
		} : void 0;
		if (!t || !r) return null;
		let i = Math.max(1, Math.round(e.width ?? Math.min(r.width, 2048))), o = Math.max(1, Math.round(i * (r.height / r.width))), a = document.createElement("canvas");
		return a.width = i, a.height = o, a.getContext("2d").drawImage(t, r.x, r.y, r.width, r.height, 0, 0, i, o), new Promise((t) => a.toBlob(t, e.type ?? "image/png", e.quality));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), clearTimeout(this.announceTimer);
	}
	firstUpdated() {
		let e = this.renderRoot.querySelector(".stage");
		e && this.sizes.observe(e);
	}
	willUpdate(e) {
		e.has("src") && (this.natural = void 0, this.frame.setImage(void 0)), this.frame.box = this.box, (e.has("ratio") || e.has("variant")) && this.natural && this.free && this.frame.setLock(this.lock);
	}
	updated(e) {
		if (super.updated(e), this.pending && this.natural && this.box.w > 0) {
			let e = this.pending;
			this.pending = void 0, this.setRect(e);
		}
	}
	onLoad(e) {
		let t = e.target;
		this.natural = {
			w: t.naturalWidth,
			h: t.naturalHeight
		}, this.free ? (this.frame.lock = this.lock, this.frame.setImage(this.natural), this.pending && this.frame.setRect({
			x: this.pending.x,
			y: this.pending.y,
			w: this.pending.width,
			h: this.pending.height
		}), this.pending = void 0) : this.pending || this.center(this.zoom);
	}
	onError() {
		this.natural = void 0, this.dispatchEvent(new Event("error"));
	}
	keyStart;
	commit(e) {
		if (e === "change" && this.keyStart !== void 0 && this.value === this.keyStart) return;
		let t = this.rect;
		t && s(this, e, t), e === "change" && this.queueAnnounce();
	}
	queueAnnounce() {
		clearTimeout(this.announceTimer), this.announceTimer = window.setTimeout(() => {
			if (this.free) {
				let e = this.rect;
				e && i(this.i18n.t("cropStatusFree", {
					width: e.width,
					height: e.height,
					x: e.x,
					y: e.y
				}));
				return;
			}
			let e = this.geometry();
			if (!e || !this.natural) return;
			let t = (e) => Math.round(e * 100);
			i(this.i18n.t("cropStatus", {
				zoom: t(e.zoom),
				x: t(e.cx / this.natural.w),
				y: t(e.cy / this.natural.h)
			}));
		}, 400);
	}
	nudge(e, t) {
		let n = this.geometry();
		n && !this.isDisabled && (this.cx -= e * n.rect.width, this.cy -= t * n.rect.width, this.commit("change"));
	}
	setZoom(e) {
		this.isDisabled || (this.free ? this.frame.zoomTo(e) : this.zoom = Math.min(g, Math.max(1, e)), this.commit("change"));
	}
	onZoom(e, t) {
		e.stopPropagation(), this.isDisabled || (this.free ? this.frame.zoomTo(e.target.value) : this.zoom = e.target.value, this.commit(t));
	}
	onKeydown(e) {
		if (!(e.altKey || e.ctrlKey || e.metaKey || this.isDisabled)) {
			this.keyStart = this.value;
			try {
				this.onKey(e);
			} finally {
				this.keyStart = void 0;
			}
		}
	}
	onKey(e) {
		if (this.free) {
			this.frame.key(e);
			return;
		}
		let t = e.shiftKey ? .2 : .02, n = {
			ArrowLeft: () => this.nudge(-t, 0),
			ArrowRight: () => this.nudge(t, 0),
			ArrowUp: () => this.nudge(0, -t),
			ArrowDown: () => this.nudge(0, t),
			"+": () => this.setZoom(this.zoom + (e.shiftKey ? .5 : .1)),
			"=": () => this.setZoom(this.zoom + (e.shiftKey ? .5 : .1)),
			"-": () => this.setZoom(this.zoom - (e.shiftKey ? .5 : .1)),
			0: () => {
				this.center(1), this.commit("change");
			}
		}[e.key];
		n && (e.preventDefault(), n());
	}
	onPointerDown(e) {
		if (this.free) this.isDisabled || this.frame.pointerDown(e, e.currentTarget);
		else if (!(this.isDisabled || e.pointerType === "mouse" && e.button !== 0 || !this.natural)) {
			try {
				e.currentTarget.setPointerCapture(e.pointerId);
			} catch {}
			this.drag = {
				id: e.pointerId,
				x: e.clientX,
				y: e.clientY,
				cx: this.cx,
				cy: this.cy,
				moved: !1
			}, this.requestUpdate();
		}
	}
	onPointerMove(e) {
		if (this.free) {
			this.frame.pointerMove(e, e.currentTarget);
			return;
		}
		let t = this.drag, n = this.geometry();
		t && e.pointerId === t.id && n && (!t.moved && Math.hypot(e.clientX - t.x, e.clientY - t.y) < _ || (t.moved = !0, this.cx = t.cx - (e.clientX - t.x) / n.scale, this.cy = t.cy - (e.clientY - t.y) / n.scale, this.commit("input")));
	}
	onPointerUp(e) {
		if (this.free) {
			this.frame.pointerUp(e);
			return;
		}
		let t = this.drag;
		if (!t || e.pointerId !== t.id) return;
		this.drag = void 0;
		let n = this.geometry();
		if (n && !t.moved && e.type === "pointerup") {
			let t = this.renderRoot.querySelector(".stage").getBoundingClientRect();
			this.cx = n.cx + (e.clientX - t.left - n.w / 2) / n.scale, this.cy = n.cy + (e.clientY - t.top - n.h / 2) / n.scale;
			let r = this.geometry();
			r && (this.cx = r.cx, this.cy = r.cy), this.commit("change");
		} else n && (this.cx = n.cx, this.cy = n.cy);
		t.moved && this.commit("change"), this.requestUpdate();
	}
	renderFree() {
		let n = (e) => this.i18n.t(e), i = this.isDisabled;
		return e`<div class="wrap">
      <div class="stage" part="stage" tabindex=${i ? "-1" : "0"} role="group"
        aria-label=${this.label || n("cropFrame")} aria-describedby="help" aria-disabled=${i ? "true" : t}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
        ${this.src ? e`<img class="image" part="image" alt="" src=${this.src} crossorigin=${this.crossorigin ?? t} draggable="false"
          style=${r(this.frame.imageStyle())} @load=${this.onLoad} @error=${this.onError} />` : t}
        ${this.frame.template()}
        <span class="sr-only" id="help">${n("cropHelpFree")}</span>
      </div>
      <div class="controls" part="controls">
        <bk-zoom size=${this.size} min="1" max=${g} step="0.05" increment="0.25" .value=${this.frame.view.z} ?disabled=${i || !this.frame.sel}
          @input=${(e) => this.onZoom(e, "input")} @change=${(e) => this.onZoom(e, "change")}></bk-zoom>
      </div>
    </div>`;
	}
	render() {
		if (this.free) return this.renderFree();
		let n = this.geometry(), i = (e) => this.i18n.t(e), o = this.isDisabled, a = n ? n.w / 2 - n.cx * n.scale : 0, s = n ? n.h / 2 - n.cy * n.scale : 0;
		return e`<div class="wrap">
      <div class="stage ${this.drag ? "dragging" : ""}" part="stage" tabindex=${o ? "-1" : "0"} role="group"
        aria-label=${this.label || i("cropFrame")} aria-describedby="help" aria-disabled=${o ? "true" : t}
        style=${r(n ? {
			"--_bk-image-crop-fw": `${n.fw}px`,
			"--_bk-image-crop-fh": `${n.fh}px`
		} : {})}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
        ${this.src ? e`<img class="image" part="image" alt="" src=${this.src} crossorigin=${this.crossorigin ?? t} draggable="false"
          style=${r(this.natural ? {
			width: `${this.natural.w}px`,
			height: `${this.natural.h}px`,
			transform: `translate(${a}px,${s}px) scale(${n?.scale ?? 1})`
		} : { visibility: "hidden" })}
          @load=${this.onLoad} @error=${this.onError} />` : t}
        <div class="frame" part="frame"></div>
        <span class="sr-only" id="help">${i("cropHelp")}</span>
      </div>
      <div class="controls" part="controls">
        <bk-zoom size=${this.size} min="1" max=${g} step="0.05" increment="0.25" .value=${n?.zoom ?? 1} ?disabled=${o || !n}
          @input=${(e) => this.onZoom(e, "input")} @change=${(e) => this.onZoom(e, "change")}></bk-zoom>
      </div>
    </div>`;
	}
};
a("bk-image-crop", v);
export { v as BkImageCrop };
