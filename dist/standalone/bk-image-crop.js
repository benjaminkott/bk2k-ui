import { p as e, s as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/announcer-haFcvqbe.js";
import { n as a } from "./chunks/events-DQ4e9cPN.js";
import { t as o } from "./chunks/form-control-b4tPvZFf.js";
import { t as s } from "./chunks/i18n-e4u4YGtv.js";
import { _ as c, t as l } from "./chunks/styles-BOJehZUz.js";
import "./bk-button.js";
import "./bk-input-slider.js";
// dist/components/bk-image-crop.js
var u = 4, d = class extends o {
	static properties = {
		...o.properties,
		src: {},
		ratio: {},
		shape: { reflect: !0 },
		label: {},
		size: { reflect: !0 },
		crossorigin: {},
		zoom: { type: Number },
		natural: { state: !0 },
		box: { state: !0 },
		cx: { state: !0 },
		cy: { state: !0 }
	};
	i18n = new s(this);
	sizes = new ResizeObserver(([e]) => {
		this.box = {
			w: e.contentRect.width,
			h: e.contentRect.height
		};
	});
	drag;
	announceTimer = 0;
	pending;
	constructor() {
		super(), this.ratio = "1", this.shape = "square", this.size = "md", this.zoom = 1, this.box = {
			w: 0,
			h: 0
		}, this.cx = 0, this.cy = 0;
	}
	static styles = [
		l,
		c,
		e`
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
      position: absolute; inset-block-start: 50%; inset-inline-start: 50%; inline-size: var(--_fw); block-size: var(--_fh); translate: -50% -50%;
      box-shadow: 0 0 0 100vmax var(--bk-image-crop-mask, var(--bk-scrim)); border: var(--bk-image-crop-frame-border, var(--bk-focus-width) solid var(--bk-on-media)); pointer-events: none;
    }
    :host(:dir(rtl)) .frame { translate: 50% -50%; }
    :host([shape="circle"]) .frame { border-radius: var(--bk-radius-full); }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    .zoom { display: flex; flex: 1 1 10rem; align-items: center; gap: var(--bk-space-2); min-width: 0; }
    .zoom bk-input-slider { flex: 1; min-width: 0; }
    .moves { display: flex; gap: var(--bk-space-1); }
    bk-button { min-inline-size: var(--bk-image-crop-handle-size, var(--bk-target-min)); }
    @media (forced-colors: active) { .frame { border-color: Highlight; box-shadow: none; } .stage { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	get ratioValue() {
		let [e, t] = String(this.ratio).split("/").map(Number), n = t ? e / t : e;
		return Number.isFinite(n) && n > 0 ? n : 1;
	}
	geometry() {
		let { w: e, h: t } = this.box, n = this.natural;
		if (!n || e <= 0 || t <= 0) return;
		let r = Math.min(e, t) * .08, i = this.ratioValue, a = Math.max(8, Math.min(t - 2 * r, (e - 2 * r) / i)), o = a * i, s = Math.max(o / n.w, a / n.h), c = Math.min(u, Math.max(1, this.zoom || 1)), l = s * c, d = o / l, f = a / l, p = Math.min(n.w - d / 2, Math.max(d / 2, this.cx)), m = Math.min(n.h - f / 2, Math.max(f / 2, this.cy));
		return {
			fw: o,
			fh: a,
			cover: s,
			zoom: c,
			scale: l,
			w: e,
			h: t,
			rect: {
				x: p - d / 2,
				y: m - f / 2,
				width: d,
				height: f
			},
			cx: p,
			cy: m
		};
	}
	get rect() {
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
		let t = this.geometry();
		t ? (this.zoom = Math.min(u, Math.max(1, t.fw / (e.width * t.cover))), this.cx = e.x + e.width / 2, this.cy = e.y + e.height / 2) : this.pending = e;
	}
	center(e) {
		let t = this.natural;
		this.zoom = e, this.cx = t ? t.w / 2 : 0, this.cy = t ? t.h / 2 : 0;
	}
	async toBlob(e = {}) {
		let t = this.renderRoot.querySelector(".image"), n = this.geometry()?.rect;
		if (!t || !n) return null;
		let r = Math.max(1, Math.round(e.width ?? Math.min(n.width, 2048))), i = Math.max(1, Math.round(r * (n.height / n.width))), a = document.createElement("canvas");
		return a.width = r, a.height = i, a.getContext("2d").drawImage(t, n.x, n.y, n.width, n.height, 0, 0, r, i), new Promise((t) => a.toBlob(t, e.type ?? "image/png", e.quality));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), clearTimeout(this.announceTimer);
	}
	firstUpdated() {
		let e = this.renderRoot.querySelector(".stage");
		e && this.sizes.observe(e);
	}
	willUpdate(e) {
		e.has("src") && (this.natural = void 0);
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
		}, this.pending || this.center(this.zoom);
	}
	onError() {
		this.natural = void 0, this.dispatchEvent(new Event("error"));
	}
	commit(e) {
		let t = this.rect;
		t && a(this, e, t), e === "change" && this.queueAnnounce();
	}
	queueAnnounce() {
		clearTimeout(this.announceTimer), this.announceTimer = window.setTimeout(() => {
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
		this.isDisabled || (this.zoom = Math.min(u, Math.max(1, e)), this.commit("change"));
	}
	onSlider(e, t) {
		e.stopPropagation(), this.zoom = e.target.value / 100, this.commit(t);
	}
	onKeydown(e) {
		if (e.altKey || e.ctrlKey || e.metaKey || this.isDisabled) return;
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
		if (!(this.isDisabled || e.pointerType === "mouse" && e.button !== 0 || !this.natural)) {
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
		let t = this.drag, n = this.geometry();
		t && e.pointerId === t.id && n && (t.moved = !0, this.cx = t.cx - (e.clientX - t.x) / n.scale, this.cy = t.cy - (e.clientY - t.y) / n.scale, this.commit("input"));
	}
	onPointerUp(e) {
		let t = this.drag;
		if (!t || e.pointerId !== t.id) return;
		this.drag = void 0;
		let n = this.geometry();
		n && (this.cx = n.cx, this.cy = n.cy), t.moved && this.commit("change"), this.requestUpdate();
	}
	render() {
		let e = this.geometry(), n = (e) => this.i18n.t(e), i = this.isDisabled, a = e ? e.w / 2 - e.cx * e.scale : 0, o = e ? e.h / 2 - e.cy * e.scale : 0, s = (t, a, o, s) => r`<bk-button variant="ghost" size=${this.size} icon=${a} label=${n(t)} ?disabled=${i || !e} @click=${() => this.nudge(o, s)}></bk-button>`;
		return r`<div class="wrap">
      <div class="stage ${this.drag ? "dragging" : ""}" part="stage" tabindex=${i ? "-1" : "0"} role="group"
        aria-label=${this.label || n("cropFrame")} aria-describedby="help" aria-disabled=${i ? "true" : t}
        style=${e ? `--_fw:${e.fw}px;--_fh:${e.fh}px` : ""}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
        ${this.src ? r`<img class="image" part="image" alt="" src=${this.src} crossorigin=${this.crossorigin ?? t} draggable="false"
          style=${this.natural ? `width:${this.natural.w}px;height:${this.natural.h}px;transform:translate(${a}px,${o}px) scale(${e?.scale ?? 1})` : "visibility:hidden"}
          @load=${this.onLoad} @error=${this.onError} />` : t}
        <div class="frame" part="frame"></div>
        <span class="sr-only" id="help">${n("cropHelp")}</span>
      </div>
      <div class="controls" part="controls">
        <div class="moves" role="group" aria-label=${n("cropMove")}>
          ${s("moveLeft", "arrow-back", -.1, 0)}${s("moveUp", "arrow-up", 0, -.1)}${s("moveDown", "arrow-down", 0, .1)}${s("moveRight", "arrow-forward", .1, 0)}
        </div>
        <div class="zoom">
          <bk-button variant="ghost" size=${this.size} icon="zoom-out" label=${n("zoomOut")} ?disabled=${i || !e} @click=${() => this.setZoom((e?.zoom ?? 1) - .25)}></bk-button>
          <bk-input-slider aria-label=${n("zoomLevel")} size=${this.size} min="100" max=${400} step="5" .value=${Math.round((e?.zoom ?? 1) * 100)} ?disabled=${i || !e}
            @input=${(e) => this.onSlider(e, "input")} @change=${(e) => this.onSlider(e, "change")}></bk-input-slider>
          <bk-button variant="ghost" size=${this.size} icon="zoom-in" label=${n("zoomIn")} ?disabled=${i || !e} @click=${() => this.setZoom((e?.zoom ?? 1) + .25)}></bk-button>
        </div>
      </div>
    </div>`;
	}
};
n("bk-image-crop", d);
export { d as BkImageCrop };
