import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { B as e, X as t, _, at as p, c, et as u, lt as o, nt as s, q as i, t as l } from "./chunks/base-BHYrK8c5.js";
import { a, t as d } from "./chunks/common-DByvcmBg.js";
import { _ as f, r } from "./chunks/state-C5jUTwtS.js";
import { n, t as h } from "./chunks/crop-frame-Bs9rvmQ0.js";
import { n as g, t as m } from "./chunks/picture-tags-t7o2ncxS.js";
// dist/i18n/parts/en/components/bk-image-crops.js
c("en", "components/bk-image-crops", {
	cropsHelp: "The arrow keys move the crop. Shift and the arrow keys change its width or height. Zero selects the largest crop.",
	cropsLabel: "Crops",
	cropsStatus: "{name}: {width} wide and {height} high, {x} from the left, {y} from the top"
});
// dist/components/bk-image-crops.js
var v = class extends t {
	static properties = {
		crops: {
			type: Array,
			hasChanged: a
		},
		value: {},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		box: { state: !0 }
	};
	i18n = new l(this);
	frame = new h(this, {
		maxZoom: 1,
		still: !0,
		changed: (e) => this.commit(e)
	});
	sizes = u(([e]) => {
		e.contentRect.width > 0 && this.incomplete && (this.box = {
			w: e.contentRect.width,
			h: e.contentRect.height
		});
	});
	announceTimer = 0;
	startValue;
	constructor() {
		super(), this.crops = [], this.value = "", this.readonly = !1, this.box = {
			w: 0,
			h: 0
		};
	}
	static styles = [
		_,
		e,
		n,
		m,
		o`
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
      top: calc(var(--_bk-image-crops-top) + var(--bk-space-3));
    }
  `
	];
	get incomplete() {
		return (this.crops ?? []).some((e) => !y(e));
	}
	get chosen() {
		return (this.crops ?? []).find((e) => e.id === this.value);
	}
	connectedCallback() {
		super.connectedCallback(), this.sizes.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), clearTimeout(this.announceTimer);
	}
	willUpdate(e) {
		super.willUpdate(e), this.box.w > 0 && this.incomplete && (this.crops = this.crops.map((e) => y(e) ? e : {
			...e,
			...this.parts(this.largest(e))
		})), this.frame.dragging || this.sync();
	}
	sync() {
		let e = this.chosen, t = this.box.w > 0 ? this.box : {
			w: 1e3,
			h: 1e3
		};
		this.frame.natural = t, this.frame.box = t, this.frame.lock = e && this.box.w > 0 ? b(e) : void 0, this.frame.sel = e && y(e) ? {
			x: e.x * t.w,
			y: e.y * t.h,
			w: e.width * t.w,
			h: e.height * t.h
		} : void 0;
	}
	measure() {
		let e = this.getBoundingClientRect();
		e.width > 0 && !this.frame.dragging && ((e.width !== this.box.w || e.height !== this.box.h) && (this.box = {
			w: e.width,
			h: e.height
		}), this.sync());
	}
	largest(e) {
		let { w: t, h: _ } = this.box, p = b(e) ?? t / _, c = Math.min(t, _ * p), u = c / p;
		return {
			x: (t - c) / 2,
			y: (_ - u) / 2,
			w: c,
			h: u
		};
	}
	parts(e) {
		let t = (e) => Math.round(e * 1e4) / 1e4;
		return {
			x: t(e.x / this.box.w),
			y: t(e.y / this.box.h),
			width: t(e.w / this.box.w),
			height: t(e.h / this.box.h)
		};
	}
	choose(e) {
		e.id !== this.value && f(this, "select", { ...e }, !0) && (this.value = e.id);
	}
	commit(e) {
		let t = this.chosen, _ = this.frame.sel;
		if (!t || !_) return;
		let p = {
			...t,
			...this.parts(_)
		};
		(e !== "change" || JSON.stringify(p) !== this.startValue) && (this.crops = this.crops.map((e) => e === t ? p : e), f(this, e, { ...p }), e === "change" && this.queueAnnounce(p));
	}
	queueAnnounce(e) {
		clearTimeout(this.announceTimer), this.announceTimer = window.setTimeout(() => {
			let t = this.percent();
			r(this.i18n.t("cropsStatus", {
				name: e.label,
				width: t(e.width),
				height: t(e.height),
				x: t(e.x),
				y: t(e.y)
			}));
		}, 400);
	}
	percent() {
		let e = new Intl.NumberFormat(this.i18n.locale, { style: "percent" });
		return (t) => e.format(t);
	}
	onKeydown(e) {
		if (!this.readonly && this.chosen) {
			if (this.frame.dragging) {
				if (e.key !== "Escape") return;
				e.preventDefault(), e.stopPropagation(), this.frame.cancel(), this.commit("input");
			} else this.measure(), this.startValue = JSON.stringify(this.chosen), this.frame.key(e);
		}
	}
	onPointerdown(e) {
		this.readonly || (this.measure(), this.startValue = JSON.stringify(this.chosen), this.frame.pointerDown(e, e.currentTarget));
	}
	render() {
		let e = (this.crops ?? []).filter(y), t = this.chosen, _ = g(e.map((e) => ({
			x: e.x,
			y: e.y,
			label: e.label
		})));
		return p`<div class="stage" part="stage" role="group" aria-label=${this.label || this.i18n.t("cropsLabel")}>
      ${e.map((e) => e === t ? s : p`<div class="other" part="other" style=${d({
			left: `${e.x * 100}%`,
			top: `${e.y * 100}%`,
			width: `${e.width * 100}%`,
			height: `${e.height * 100}%`
		})} @click=${() => this.choose(e)}></div>`)}
      ${t && y(t) ? p`<div class="chosen" role="group" tabindex=${this.readonly ? s : "0"} aria-label=${t.label} aria-describedby=${this.readonly ? s : "help"}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown}
        @pointermove=${(e) => this.frame.pointerMove(e, e.currentTarget)} @pointerup=${(e) => this.frame.pointerUp(e)} @pointercancel=${(e) => this.frame.pointerUp(e)}>
        ${this.frame.template(!this.readonly)}<span class="sr-only" id="help">${this.i18n.t("cropsHelp")}</span></div>` : s}
      ${e.map((e, c) => p`<button class="tag" part="tag" type="button" aria-pressed=${e === t ? "true" : "false"}
        style=${d({
			"--_bk-image-crops-x": String(e.x * 100),
			"--_bk-image-crops-top": _[c]
		})} @click=${() => this.choose(e)}>${e.label}</button>`)}
    </div>`;
	}
}, y = (e) => [
	e.x,
	e.y,
	e.width,
	e.height
].every((e) => Number.isFinite(e));
function b(e) {
	let [t, _] = String(e.ratio || "").split("/").map(Number), p = _ ? t / _ : t;
	return Number.isFinite(p) && p > 0 ? p : void 0;
}
i("bk-image-crops", v);
export { v as BkImageCrops };
