import { o as e, p as t, s as n, t as r, u as i } from "./define-D5nfJz_H.js";
import { n as a, t as o } from "./directive-CwRgozUW.js";
import { r as s } from "./directive-helpers-D6ET7E1h.js";
import { t as c } from "./i18n-CzvfUhTl.js";
import { n as l, t as u } from "./events-DQ4e9cPN.js";
import { t as d, y as f } from "./styles-D8KtnTo9.js";
import "./bk-icon-sjDnBMdf.js";
import "../bk-button.js";
import "../bk-spinner.js";
import { t as p } from "./scroll-CB6-StUs.js";
// node_modules/lit-html/directives/keyed.js
var m = o(class extends a {
	constructor() {
		super(...arguments), this.key = n;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (s(e), this.key = t), n;
	}
}), h = 8, g = 16, _ = 3, v = 1.5, y = 2.5, b = 48, x = 8, S = 300, C = (e, t, n) => Math.min(n, Math.max(t, e)), w = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		items: { attribute: !1 },
		index: { type: Number },
		filmstrip: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		prevLabel: { attribute: "prev-label" },
		nextLabel: { attribute: "next-label" },
		zoomInLabel: { attribute: "zoom-in-label" },
		zoomOutLabel: { attribute: "zoom-out-label" },
		fitLabel: { attribute: "fit-label" },
		actualSizeLabel: { attribute: "actual-size-label" },
		errorLabel: { attribute: "error-label" },
		panLabel: { attribute: "pan-label" },
		loading: { state: !0 },
		failed: { state: !0 },
		zoomed: { state: !0 },
		ratio: { state: !0 }
	};
	scale = 1;
	tx = 0;
	ty = 0;
	swipeX = 0;
	smooth = !1;
	raf = 0;
	box = {
		x: 0,
		y: 0,
		w: 0,
		h: 0
	};
	fit = {
		w: 0,
		h: 0
	};
	natural = {
		w: 0,
		h: 0
	};
	percent;
	sizeWatch = 0;
	pointers = /* @__PURE__ */ new Map();
	drag = {
		x: 0,
		y: 0,
		tx: 0,
		ty: 0,
		moved: !1
	};
	pinch = {
		dist: 1,
		scale: 1,
		x: 0,
		y: 0
	};
	lastTap = {
		t: 0,
		x: 0,
		y: 0
	};
	preloaded = /* @__PURE__ */ new Set();
	observed = null;
	resizer = new ResizeObserver(() => {
		this.measure(), this.clampPan(), this.apply(!1);
	});
	i18n = new c(this);
	constructor() {
		super(), this.items = [], this.index = 0, this.filmstrip = !1, this.label = "", this.prevLabel = "", this.nextLabel = "", this.zoomInLabel = "", this.zoomOutLabel = "", this.fitLabel = "", this.actualSizeLabel = "", this.errorLabel = "", this.panLabel = "", this.loading = !1, this.failed = !1, this.zoomed = !1, this.ratio = 0;
	}
	static styles = [
		d,
		f,
		t`
    :host { display: block; height: 100%; min-height: 0; }
    .viewer {
      color-scheme: var(--bk-image-viewer-color-scheme, dark);
      --_bk-image-viewer-pad: var(--bk-image-viewer-padding, var(--bk-space-3));
      --_bk-image-viewer-control: var(--bk-image-viewer-control-size, var(--bk-control-lg));
      --_bk-image-viewer-fg: var(--bk-image-viewer-fg, var(--bk-on-media));
      --_bk-image-viewer-control-bg: var(--bk-image-viewer-control-bg, var(--bk-media-control-bg));
      --_bk-image-viewer-control-radius: var(--bk-image-viewer-control-radius, var(--bk-radius-full));
      position: relative; height: 100%; min-height: 0; overflow: hidden; border-radius: inherit;
      display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
      background: var(--bk-image-viewer-bg, var(--bk-media-backdrop));
      color: var(--_bk-image-viewer-fg); font-family: var(--bk-font);
    }
    .viewer:focus { outline: none; }
    .viewer:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .empty { height: 100%; background: var(--bk-image-viewer-bg, var(--bk-media-backdrop)); }

    .control {
      --bk-button-ghost-bg: var(--_bk-image-viewer-control-bg);
      --bk-button-neutral-text: var(--bk-image-viewer-control-fg, var(--_bk-image-viewer-fg));
      --bk-button-neutral-tint: var(--bk-image-viewer-control-hover, var(--bk-hover));
      --bk-button-height-lg: var(--_bk-image-viewer-control);
      --bk-button-radius: var(--_bk-image-viewer-control-radius);
      --bk-button-icon-size: var(--bk-icon-lg);
      backdrop-filter: var(--bk-glass); border-radius: var(--_bk-image-viewer-control-radius);
    }
    ::slotted([slot="actions"]) { border-radius: var(--_bk-image-viewer-control-radius); backdrop-filter: var(--bk-glass); }

    /* Counter at the start, the zoom tools in the middle, the actions (a close button) at the end. */
    .bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--bk-space-2); padding: var(--_bk-image-viewer-pad); }
    .counter { justify-self: start; }
    .actions { display: flex; align-items: center; justify-self: end; gap: var(--bk-space-2); }
    .counter {
      padding-inline: var(--bk-space-2); font-size: var(--bk-type-body); font-variant-numeric: tabular-nums;
      color: var(--bk-image-viewer-muted, var(--bk-on-media-muted));
    }
    /* The zoom tools are one bar: one glass background, the buttons in it have none of their own. The bar
       is as tall as a button outside it (the close button), so the toolbar stays one line. */
    .tools {
      --_bk-image-viewer-tools-pad: var(--bk-image-viewer-tools-padding, var(--bk-space-1));
      display: flex; align-items: center; gap: var(--bk-image-viewer-tools-gap, var(--bk-space-0)); padding: var(--_bk-image-viewer-tools-pad);
      border-radius: var(--_bk-image-viewer-control-radius); background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }
    .tools .control { --bk-button-ghost-bg: transparent; --bk-button-height-lg: calc(var(--_bk-image-viewer-control) - 2 * var(--_bk-image-viewer-tools-pad)); backdrop-filter: none; }
    .level {
      min-width: 5ch; text-align: center; font-size: var(--bk-type-small); font-variant-numeric: tabular-nums;
      color: var(--bk-image-viewer-muted, var(--bk-on-media-muted));
    }

    .main { position: relative; min-height: 0; }
    .stage { position: absolute; inset: 0; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
    .stage.zoomed { cursor: grab; }
    .stage.zoomed:active { cursor: grabbing; }
    .frame { position: absolute; inset: 0 calc(var(--_bk-image-viewer-control) + 2 * var(--_bk-image-viewer-pad)); transform-origin: 50% 50%; container-type: size; }
    .frame.animate { transition: transform var(--bk-duration) var(--bk-ease); }
    .frame img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; -webkit-user-drag: none; }
    .image { z-index: 1; opacity: 0; transition: opacity var(--bk-duration) var(--bk-ease); }
    .image.loaded { opacity: 1; }
    /* A broken image shows no alt text or broken-image mark; the error message says it. */
    .image.failed { visibility: hidden; }
    .image.pixelated { image-rendering: pixelated; }
    /* The placeholder shows only in the shape of the full image (cut to it), so nothing jumps when that arrives. */
    .placeholder { visibility: hidden; }
    .placeholder.shaped {
      visibility: inherit; margin: auto; object-fit: cover;
      width: min(100cqw, 100cqh * var(--_bk-image-viewer-ratio)); height: min(100cqh, 100cqw / var(--_bk-image-viewer-ratio));
    }
    .image.loaded ~ .placeholder { visibility: hidden; transition: visibility 0s var(--bk-duration); }
    .spinner {
      position: absolute; inset: 0; margin: auto; z-index: 2; width: fit-content; height: fit-content; display: flex;
      padding: var(--bk-space-2); border-radius: var(--bk-radius-full); background: var(--_bk-image-viewer-control-bg); color: var(--_bk-image-viewer-fg);
      /* Appears only if loading takes a moment, so cached images don't flash it. */
      opacity: 0; animation: bk-image-viewer-appear var(--bk-duration) var(--bk-ease) 250ms forwards;
    }
    @keyframes bk-image-viewer-appear { to { opacity: 1; } }
    .error {
      position: absolute; inset: 0; margin: auto; z-index: 2; width: fit-content; height: fit-content;
      display: flex; align-items: center; gap: var(--bk-space-2); font-size: var(--bk-type-body);
    }
    .pan {
      position: absolute; z-index: 3; inset-block-end: var(--_bk-image-viewer-pad); inset-inline: 0; margin-inline: auto; inline-size: fit-content;
      display: flex; align-items: center; gap: var(--bk-image-viewer-tools-gap, var(--bk-space-0)); padding: var(--bk-image-viewer-tools-padding, var(--bk-space-1));
      border-radius: var(--_bk-image-viewer-control-radius); background: var(--_bk-image-viewer-control-bg); backdrop-filter: var(--bk-glass);
    }
    .pan[hidden] { display: none; }
    .pan .control { --bk-button-ghost-bg: transparent; --bk-button-icon-size: var(--bk-icon-md); backdrop-filter: none; }
    .nav { position: absolute; top: 50%; translate: 0 -50%; z-index: 3; }
    .prev { left: var(--_bk-image-viewer-pad); }
    .next { right: var(--_bk-image-viewer-pad); }

    .foot { display: grid; justify-items: center; gap: var(--bk-space-3); padding: var(--_bk-image-viewer-pad); min-width: 0; }
    .caption {
      margin: 0; max-width: var(--bk-measure-prose); text-align: center; line-height: var(--bk-leading-body);
      font-size: var(--bk-image-viewer-caption-size, var(--bk-type-body));
      color: var(--bk-image-viewer-caption-color, var(--_bk-image-viewer-fg));
    }
    .filmstrip {
      display: flex; gap: var(--bk-space-2); max-width: 100%; overflow-x: auto;
      padding: var(--bk-space-1); scrollbar-width: thin;
    }
    .thumb {
      --_bk-image-viewer-size: var(--bk-image-viewer-filmstrip-size, 56px);
      flex: none; width: var(--_bk-image-viewer-size); height: var(--_bk-image-viewer-size); padding: 0; overflow: hidden; cursor: pointer;
      border: 2px solid transparent; border-radius: var(--bk-image-viewer-filmstrip-radius, var(--bk-radius-sm));
      background: var(--bk-image-viewer-thumb-bg, var(--bk-surface-2)); opacity: 0.6;
      -webkit-tap-highlight-color: transparent;
      transition: opacity var(--bk-duration-fast) var(--bk-ease), border-color var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { .thumb:hover { opacity: 0.9; } }
    .thumb:active { opacity: 1; }
    .thumb[aria-current="true"] { opacity: 1; border-color: var(--bk-image-viewer-filmstrip-active, var(--bk-accent-solid)); }
    .thumb:focus { outline: none; }
    /* The filmstrip scrolls, so the ring sits inside the thumbnail. */
    .thumb:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); opacity: 1; }
    .thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }

    @media (max-width: 640px) {
      .frame { inset: 0; }
    }
    @media (max-width: 480px) {
      .level, .fit, .actual { display: none; }
    }
    @media (prefers-reduced-motion: reduce) { .frame.animate, .image { transition: none; } }
    @media (forced-colors: active) {
      .viewer { background: Canvas; color: CanvasText; }
      .spinner { background: Canvas; }
      .thumb { opacity: 1; border-color: CanvasText; }
      .thumb[aria-current="true"] { border-color: Highlight; outline: 2px solid Highlight; }
    }
  `
	];
	get frame() {
		return this.renderRoot?.querySelector(".frame") ?? null;
	}
	get image() {
		return this.renderRoot?.querySelector(".image") ?? null;
	}
	focus(e) {
		let t = this.renderRoot?.querySelector(".viewer");
		t ? t.focus(e) : this.updateComplete.then(() => this.renderRoot.querySelector(".viewer")?.focus(e));
	}
	previous() {
		this.go(this.index - 1);
	}
	next() {
		this.go(this.index + 1);
	}
	resetZoom() {
		this.scale = 1, this.tx = this.ty = 0, this.apply(!0);
	}
	actualSize() {
		this.box.w || this.measure(), this.zoomTo(this.actualScale);
	}
	get current() {
		return this.items[this.index];
	}
	get actualScale() {
		return this.natural.w && this.fit.w ? this.natural.w / this.fit.w : 1;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.resizer.disconnect(), this.observed = null, this.pointers.clear(), cancelAnimationFrame(this.raf), this.raf = 0, cancelAnimationFrame(this.sizeWatch), this.sizeWatch = 0;
	}
	willUpdate(e) {
		let t = this.items.length;
		if (this.index = C(Math.trunc(this.index) || 0, 0, Math.max(0, t - 1)), e.has("index") || e.has("items")) {
			this.loading = t > 0, this.failed = !1, this.scale = 1, this.tx = this.ty = this.swipeX = 0, this.zoomed = !1, this.natural = {
				w: 0,
				h: 0
			};
			let e = this.items[this.index];
			this.ratio = e?.width && e.height ? e.width / e.height : 0;
		}
	}
	updated(e) {
		let t = this.frame;
		if (t !== this.observed && (this.resizer.disconnect(), t && this.resizer.observe(t), this.observed = t), e.has("index") || e.has("items")) {
			let e = this.image;
			e?.complete && e.naturalWidth && this.onImageLoad(), this.apply(!1), this.ratio || this.watchSize(), this.preloadNeighbours(), p(this.renderRoot.querySelector(".thumb[aria-current=\"true\"]"), this);
		}
	}
	watchSize() {
		cancelAnimationFrame(this.sizeWatch);
		let e = () => {
			this.sizeWatch = 0;
			let t = this.image;
			!t || this.failed || this.ratio || (t.naturalWidth && t.naturalHeight ? (this.ratio = t.naturalWidth / t.naturalHeight, this.measure(), this.apply(!1)) : this.sizeWatch = requestAnimationFrame(e));
		};
		this.sizeWatch = requestAnimationFrame(e);
	}
	preloadNeighbours() {
		let e = this.items.length;
		if (!(e < 2)) for (let t of [this.index + 1, this.index - 1]) {
			let n = this.items[(t + e) % e], r = n.full || n.src;
			if (this.preloaded.has(r)) continue;
			this.preloaded.add(r);
			let i = new Image();
			i.decoding = "async", i.src = r;
		}
	}
	go(e) {
		let t = this.items.length;
		if (t < 2) return;
		let n = (e % t + t) % t;
		n !== this.index && (this.index = n, l(this, "change", { index: n }));
	}
	get panStep() {
		return Math.max(40, this.box.w * .1);
	}
	onKey(e) {
		if (e.altKey || e.ctrlKey || e.metaKey) return;
		let t = this.panStep, n = this.zoomed ? {
			ArrowLeft: () => this.panBy(t, 0),
			ArrowRight: () => this.panBy(-t, 0),
			ArrowUp: () => this.panBy(0, t),
			ArrowDown: () => this.panBy(0, -t)
		} : {
			ArrowLeft: () => this.go(this.index - 1),
			ArrowRight: () => this.go(this.index + 1)
		};
		Object.assign(n, {
			Home: () => this.go(0),
			End: () => this.go(this.items.length - 1),
			"+": () => this.zoomTo(this.scale * v),
			"=": () => this.zoomTo(this.scale * v),
			"-": () => this.zoomTo(this.scale / v),
			0: () => this.resetZoom(),
			1: () => this.actualSize()
		});
		let r = n[e.key];
		r && (e.preventDefault(), r());
	}
	measure() {
		let e = this.frame;
		if (!e) return;
		let t = e.getBoundingClientRect(), n = t.width / this.scale, r = t.height / this.scale;
		this.box = {
			x: t.left + t.width / 2 - this.tx - this.swipeX,
			y: t.top + t.height / 2 - this.ty,
			w: n,
			h: r
		};
		let i = this.image;
		if (i?.naturalWidth && i.naturalHeight) {
			let e = Math.min(n / i.naturalWidth, r / i.naturalHeight);
			this.fit = {
				w: i.naturalWidth * e,
				h: i.naturalHeight * e
			}, this.natural = {
				w: i.naturalWidth,
				h: i.naturalHeight
			};
		} else this.ratio ? (this.fit = this.ratio > n / r ? {
			w: n,
			h: n / this.ratio
		} : {
			w: r * this.ratio,
			h: r
		}, this.natural = {
			w: 0,
			h: 0
		}) : (this.fit = {
			w: n,
			h: r
		}, this.natural = {
			w: 0,
			h: 0
		});
	}
	apply(e) {
		this.smooth = e;
		let t = this.scale > 1.001;
		t !== this.zoomed && (this.zoomed = t), this.raf ||= requestAnimationFrame(() => {
			this.raf = 0;
			let e = this.frame;
			if (!e) return;
			e.classList.toggle("animate", this.smooth), e.style.transform = `translate3d(${this.tx + this.swipeX}px, ${this.ty}px, 0) scale(${this.scale})`;
			let t = this.natural.w ? this.scale / this.actualScale : 0;
			this.image?.classList.toggle("pixelated", t >= _);
			let n = this.renderRoot.querySelector(".level");
			n && (n.textContent = t ? this.formatPercent(t) : "");
		});
	}
	formatPercent(e) {
		let t = this.i18n.locale;
		return this.percent?.resolvedOptions().locale !== t && (this.percent = new Intl.NumberFormat(t, {
			style: "percent",
			maximumFractionDigits: 0
		})), this.percent.format(e);
	}
	clampPan() {
		let e = Math.max(0, (this.fit.w * this.scale - this.box.w) / 2), t = Math.max(0, (this.fit.h * this.scale - this.box.h) / 2);
		this.tx = C(this.tx, -e, e), this.ty = C(this.ty, -t, t);
	}
	zoomTo(e, t = this.box.x, n = this.box.y, r = !0) {
		this.box.w || this.measure();
		let i = this.actualScale, a = C(e, Math.min(1, i), Math.max(h, i * g)), o = t - this.box.x, s = n - this.box.y;
		this.tx = o - (o - this.tx) * (a / this.scale), this.ty = s - (s - this.ty) * (a / this.scale), this.scale = a, this.clampPan(), this.apply(r);
	}
	panBy(e, t) {
		this.tx += e, this.ty += t, this.clampPan(), this.apply(!0);
	}
	onWheel(e) {
		e.preventDefault();
		let t = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
		this.zoomTo(this.scale * Math.exp(-t * (e.ctrlKey ? .01 : .002)), e.clientX, e.clientY, !1);
	}
	onPointerDown(e) {
		if (e.pointerType !== "mouse" || e.button === 0) {
			if (e.currentTarget.setPointerCapture(e.pointerId), this.pointers.set(e.pointerId, {
				x: e.clientX,
				y: e.clientY
			}), this.pointers.size === 1) this.measure(), this.drag = {
				x: e.clientX,
				y: e.clientY,
				tx: this.tx,
				ty: this.ty,
				moved: !1
			};
			else if (this.pointers.size === 2) {
				let [e, t] = [...this.pointers.values()];
				this.pinch = {
					dist: Math.hypot(e.x - t.x, e.y - t.y) || 1,
					scale: this.scale,
					x: (e.x + t.x) / 2,
					y: (e.y + t.y) / 2
				}, this.swipeX = 0, this.drag.moved = !0;
			}
		}
	}
	onPointerMove(e) {
		let t = this.pointers.get(e.pointerId);
		if (!t) return;
		if (t.x = e.clientX, t.y = e.clientY, this.pointers.size === 2) {
			let [e, t] = [...this.pointers.values()], n = (e.x + t.x) / 2, r = (e.y + t.y) / 2;
			this.tx += n - this.pinch.x, this.ty += r - this.pinch.y, this.pinch.x = n, this.pinch.y = r, this.zoomTo(this.pinch.scale * (Math.hypot(e.x - t.x, e.y - t.y) / this.pinch.dist), n, r, !1);
			return;
		}
		if (this.pointers.size !== 1) return;
		let n = e.clientX - this.drag.x, r = e.clientY - this.drag.y;
		!this.drag.moved && Math.hypot(n, r) < x || (this.drag.moved = !0, this.zoomed ? (this.tx = this.drag.tx + n, this.ty = this.drag.ty + r, this.clampPan()) : this.items.length > 1 && (this.swipeX = n), this.apply(!1));
	}
	onPointerUp(e) {
		if (!this.pointers.delete(e.pointerId)) return;
		if (this.pointers.size === 1) {
			let [e] = [...this.pointers.values()];
			this.drag = {
				x: e.x,
				y: e.y,
				tx: this.tx,
				ty: this.ty,
				moved: !0
			};
			return;
		}
		if (this.pointers.size) return;
		let t = this.swipeX;
		t ? (this.swipeX = 0, e.type !== "pointercancel" && Math.abs(t) > b ? this.go(this.index + (t < 0 ? 1 : -1)) : this.apply(!0)) : !this.drag.moved && e.type === "pointerup" && this.onTap(e);
	}
	onTap(e) {
		let t = e.timeStamp, n = this.lastTap;
		if (t - n.t < S && Math.hypot(e.clientX - n.x, e.clientY - n.y) < 30) {
			this.lastTap = {
				t: 0,
				x: 0,
				y: 0
			}, this.zoomed ? this.resetZoom() : this.zoomTo(y, e.clientX, e.clientY);
			return;
		}
		this.lastTap = {
			t,
			x: e.clientX,
			y: e.clientY
		};
		let r = Math.abs(e.clientX - this.box.x) > this.fit.w / 2 || Math.abs(e.clientY - this.box.y) > this.fit.h / 2;
		!this.zoomed && r && u(this, "dismiss");
	}
	onImageLoad(e) {
		if (e && e.target !== this.image) return;
		this.loading = !1;
		let t = this.image;
		t?.naturalWidth && t.naturalHeight && (this.ratio = t.naturalWidth / t.naturalHeight), this.preloaded.add(t?.getAttribute("src") ?? ""), this.measure(), this.apply(!1);
	}
	onImageError(e) {
		e.target === this.image && (this.loading = !1, this.failed = !0);
	}
	render() {
		let e = this.items[this.index];
		return e ? this.renderViewer(e) : i`<div class="empty" part="base"></div>`;
	}
	renderViewer(e) {
		let t = this.items.length, r = t > 1, a = e.full || e.src, o = this.filmstrip && r;
		return i`<div class="viewer" part="base" role="region" tabindex="0"
        aria-label=${this.label || this.i18n.t("imageViewer")} @keydown=${this.onKey}>
      <div class="bar" part="toolbar">
        <span class="counter" part="counter" aria-live="polite" aria-atomic="true">${r ? i`<span aria-hidden="true">${this.index + 1} / ${t}</span><span class="sr-only">${this.i18n.t("imageCounter", {
			index: this.index + 1,
			total: t
		})}</span>` : ""}</span>
        <span class="tools">
          <bk-button variant="ghost" class="control" size="lg" label=${this.zoomOutLabel || this.i18n.t("zoomOut")} icon="zoom-out" @click=${() => this.zoomTo(this.scale / v)}></bk-button>
          <output class="level" part="zoom-level" aria-live="off" aria-label=${this.i18n.t("zoomLevel")}></output>
          <bk-button variant="ghost" class="control" size="lg" label=${this.zoomInLabel || this.i18n.t("zoomIn")} icon="zoom-in" @click=${() => this.zoomTo(this.scale * v)}></bk-button>
          <bk-button variant="ghost" class="control fit" size="lg" label=${this.fitLabel || this.i18n.t("zoomFit")} icon="fit-screen" @click=${() => this.resetZoom()}></bk-button>
          <bk-button variant="ghost" class="control actual" size="lg" label=${this.actualSizeLabel || this.i18n.t("zoomActual")} icon="actual-size" @click=${() => this.actualSize()}></bk-button>
        </span>
        <span class="actions"><slot name="actions"></slot></span>
      </div>
      <div class="main">
        <div class="stage ${this.zoomed ? "zoomed" : ""}" part="stage" @wheel=${this.onWheel}
          @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}>
          <div class="frame">${m(`${this.index}|${a}`, i`
            <img class="image ${this.loading ? "" : "loaded"} ${this.failed ? "failed" : ""}" part="image" src=${a} alt=${e.alt} decoding="async"
              draggable="false" @load=${this.onImageLoad} @error=${this.onImageError}>
            ${a === e.src ? n : i`<img class="placeholder ${this.ratio ? "shaped" : ""}" style=${this.ratio ? `--_bk-image-viewer-ratio: ${this.ratio}` : n}
              src=${e.src} alt="" aria-hidden="true" decoding="async" draggable="false">`}`)}
          </div>
          ${this.loading ? i`<span class="spinner"><bk-spinner size="lg"></bk-spinner></span>` : n}
          ${this.failed ? i`<p class="error" role="alert"><bk-icon name="error" size="md"></bk-icon>${this.errorLabel || this.i18n.t("imageError")}</p>` : n}
        </div>
        <span class="pan" part="pan" role="group" aria-label=${this.panLabel || this.i18n.t("panGroup")} ?hidden=${!this.zoomed}>
          <bk-button variant="ghost" class="control" size="sm" icon="chevron-left" label=${this.i18n.t("panLeft")} @click=${() => this.panBy(this.panStep, 0)}></bk-button>
          <bk-button variant="ghost" class="control" size="sm" icon="chevron-up" label=${this.i18n.t("panUp")} @click=${() => this.panBy(0, this.panStep)}></bk-button>
          <bk-button variant="ghost" class="control" size="sm" icon="chevron-down" label=${this.i18n.t("panDown")} @click=${() => this.panBy(0, -this.panStep)}></bk-button>
          <bk-button variant="ghost" class="control" size="sm" icon="chevron-right" label=${this.i18n.t("panRight")} @click=${() => this.panBy(-this.panStep, 0)}></bk-button>
        </span>
        ${r ? i`
          <bk-button variant="ghost" class="control nav prev" part="nav" size="lg" icon="chevron-left" label=${this.prevLabel || this.i18n.t("previousImage")} @click=${() => this.go(this.index - 1)}></bk-button>
          <bk-button variant="ghost" class="control nav next" part="nav" size="lg" icon="chevron-right" label=${this.nextLabel || this.i18n.t("nextImage")} @click=${() => this.go(this.index + 1)}></bk-button>` : n}
      </div>
      <div class="foot" ?hidden=${!e.caption && !o}>
        ${e.caption ? i`<p class="caption" part="caption">${e.caption}</p>` : n}
        ${o ? i`<div class="filmstrip" part="filmstrip">
          ${this.items.map((e, n) => i`<button type="button" class="thumb" part="thumb" aria-label=${e.alt || this.i18n.t("imageCounter", {
			index: n + 1,
			total: t
		})}
            aria-current=${n === this.index ? "true" : "false"} @click=${() => this.go(n)}>
            <img src=${e.src} alt="" loading="lazy" decoding="async" draggable="false">
          </button>`)}
        </div>` : n}
      </div>
    </div>`;
	}
};
r("bk-image-viewer", w);
export { w as t };
