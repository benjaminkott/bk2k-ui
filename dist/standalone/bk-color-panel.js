import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/live-Crbf00-c.js";
import { t as o } from "./chunks/i18n-CzvfUhTl.js";
import { n as s, r as c } from "./chunks/oklch-ltQaeBG-.js";
import { t as l } from "./chunks/events-DQ4e9cPN.js";
import { t as u } from "./chunks/slider-BHQUxJyR.js";
import { g as d, t as f } from "./chunks/styles-D8KtnTo9.js";
import "./bk-button.js";
import "./chunks/bk-input-text-DOj0gpFb.js";
import "./bk-input-slider.js";
import "./bk-swatch.js";
import { n as p, t as m } from "./chunks/swatches-gTuIiro5.js";
// dist/components/bk-color-panel.js
var h = /* @__PURE__ */ new Set([
	"currentcolor",
	"inherit",
	"initial",
	"unset",
	"revert",
	"revert-layer"
]), g, _ = (e) => Math.min(1, Math.max(0, e)), v = (e) => !!e && e.every((e) => Number.isFinite(e)), y = (e) => [
	_(e[0]),
	_(e[1]),
	_(e[2]),
	_(e[3])
];
function b(e) {
	let t = e.trim().toLowerCase();
	if (!t || h.has(t) || !CSS.supports("color", t)) return null;
	let n = s(t);
	if (v(n)) return y(n);
	if (g ??= document.createElement("canvas").getContext("2d", { willReadFrequently: !0 }), !g) return null;
	g.fillStyle = "#000", g.fillStyle = t;
	let r = s(String(g.fillStyle));
	if (v(r)) return y(r);
	g.clearRect(0, 0, 1, 1), g.fillRect(0, 0, 1, 1);
	let [i, a, o, c] = g.getImageData(0, 0, 1, 1).data;
	return [
		i / 255,
		a / 255,
		o / 255,
		c / 255
	];
}
var x = (e, t) => String(Number(e.toFixed(t))), S = (e) => Math.round(_(e) * 255);
function C([e, t, n, r], i = "hex") {
	let a = r < 1 ? x(r, 3) : "";
	if (i === "rgb") return `rgb(${S(e)} ${S(t)} ${S(n)}${a ? ` / ${a}` : ""})`;
	if (i === "oklch") {
		let { l: r, c: i, h: o } = c([
			e,
			t,
			n,
			1
		]);
		return `oklch(${x(r, 3)} ${x(i, 3)} ${i < 5e-4 ? "0" : x(o, 1)}${a ? ` / ${a}` : ""})`;
	}
	return `#${[
		e,
		t,
		n,
		...r < 1 ? [r] : []
	].map((e) => S(e).toString(16).padStart(2, "0")).join("")}`;
}
function w([e, t, n, r], i) {
	let a = Math.max(e, t, n), o = a - Math.min(e, t, n), s = i?.h ?? 0;
	o > 1e-6 && (s = a === e ? (t - n) / o % 6 : a === t ? (n - e) / o + 2 : (e - t) / o + 4, s = (s * 60 + 360) % 360);
	let c = a > 1e-6 ? o / a : i?.s ?? 0;
	return {
		h: s,
		s: c,
		v: a,
		a: r
	};
}
function T({ h: e, s: t, v: n, a: r }) {
	let i = (r) => {
		let i = (r + e / 60) % 6;
		return n - n * t * Math.max(0, Math.min(i, 4 - i, 1));
	};
	return [
		i(5),
		i(3),
		i(1),
		r
	];
}
function E(e, t, n) {
	let r = e ? b(e) : null;
	return r ? C(n ? r : [
		r[0],
		r[1],
		r[2],
		1
	], t) : "";
}
var D = (e) => typeof e == "string" ? e : e.color, O = class extends e {
	static properties = {
		value: {},
		format: { reflect: !0 },
		alpha: {
			type: Boolean,
			reflect: !0
		},
		swatches: { attribute: !1 },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		color: { state: !0 },
		dragging: { state: !0 }
	};
	i18n = new o(this);
	internals;
	written;
	sliderStart;
	empty = !0;
	eyedropper = typeof window < "u" && "EyeDropper" in window;
	constructor() {
		super(), this.value = "", this.format = "hex", this.alpha = !1, this.swatches = [], this.disabled = !1, this.label = "", this.color = {
			h: 0,
			s: 0,
			v: 0,
			a: 1
		}, this.dragging = !1, this.internals = this.attachInternals(), this.internals.role = "group";
	}
	static styles = [
		f,
		d,
		t`
    :host {
      display: grid; gap: var(--bk-color-panel-gap, var(--bk-space-3)); min-width: 0;
      --_bk-color-panel-thumb: var(--bk-color-panel-thumb-size, var(--bk-icon-md));
      --_bk-color-panel-thumb-border: var(--bk-color-panel-thumb-border, var(--bk-thumb));
      --_bk-color-panel-thumb-ring: var(--bk-color-panel-thumb-ring, var(--bk-line-strong));
      --_bk-color-panel-checker: repeating-conic-gradient(var(--bk-color-panel-checker, var(--bk-line-mid)) 0 25%, transparent 0 50%)
        0 0 / calc(2 * var(--bk-color-panel-checker-size, var(--bk-space-1-5))) calc(2 * var(--bk-color-panel-checker-size, var(--bk-space-1-5)));
    }
    /* The colour space is the content here: its gradients are model colours, not theme colours. */
    .area {
      position: relative; block-size: var(--bk-color-panel-area-height, calc(4 * var(--bk-control-lg)));
      border-radius: var(--bk-color-panel-area-radius, var(--bk-radius-sm));
      --_bk-color-panel-sat-dir: to right;
      background: linear-gradient(to top, black, transparent), linear-gradient(var(--_bk-color-panel-sat-dir), white, hsl(var(--_bk-color-panel-h) 100% 50%));
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring);
      cursor: crosshair; touch-action: none; user-select: none; -webkit-tap-highlight-color: transparent;
      forced-color-adjust: none;
    }
    .thumb {
      --_bk-color-panel-hit: max(var(--_bk-color-panel-thumb), var(--bk-target-min));
      /* Saturation grows in the writing direction, like the hue and opacity tracks. */
      position: absolute; left: calc(var(--_bk-color-panel-s) * 100%); top: calc((1 - var(--_bk-color-panel-v)) * 100%);
      inline-size: var(--_bk-color-panel-hit); block-size: var(--_bk-color-panel-hit); translate: -50% -50%;
      display: grid; place-items: center; border-radius: var(--bk-radius-full); outline: none;
    }
    :host(:dir(rtl)) .area { --_bk-color-panel-sat-dir: to left; }
    :host(:dir(rtl)) .thumb { left: calc((1 - var(--_bk-color-panel-s)) * 100%); }
    .knob {
      inline-size: var(--_bk-color-panel-thumb); block-size: var(--_bk-color-panel-thumb); border-radius: var(--bk-radius-full);
      background: var(--_bk-color-panel-rgb); border: calc(2 * var(--bk-border-width)) solid var(--_bk-color-panel-thumb-border);
      box-shadow: 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring), 0 0 0 var(--bk-input-slider-halo, var(--bk-space-1)) var(--_bk-color-panel-ring, transparent), var(--bk-shadow-control);
      transition: box-shadow var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not([disabled])) .area:hover .knob { --_bk-color-panel-ring: var(--bk-color-panel-thumb-hover, var(--bk-hover)); }
    }
    .thumb.dragging .knob, :host(:not([disabled])) .area:active .knob { --_bk-color-panel-ring: var(--bk-color-panel-thumb-pressed, var(--bk-pressed)); }
    .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    .sliders { display: flex; align-items: center; gap: var(--bk-space-inline); }
    .tracks { flex: 1; min-width: 0; display: grid; }
    bk-input-slider {
      --bk-input-slider-fill: transparent;
      --bk-input-slider-track-height: var(--bk-color-panel-track-height, var(--bk-space-3));
      --bk-input-slider-thumb-border: var(--_bk-color-panel-thumb-border);
      --bk-input-slider-thumb-shadow: 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring), var(--bk-shadow-control);
    }
    .hue {
      --bk-input-slider-thumb-bg: hsl(var(--_bk-color-panel-h) 100% 50%);
      --_bk-color-panel-hues: hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%);
      --bk-input-slider-track: linear-gradient(to right, var(--_bk-color-panel-hues));
    }
    :host(:dir(rtl)) .hue { --bk-input-slider-track: linear-gradient(to left, var(--_bk-color-panel-hues)); }
    .alpha {
      --bk-input-slider-thumb-bg: linear-gradient(var(--_bk-color-panel-rgba), var(--_bk-color-panel-rgba)), var(--_bk-color-panel-checker), var(--bk-thumb);
      --bk-input-slider-track: linear-gradient(to right, transparent, var(--_bk-color-panel-rgb)), var(--_bk-color-panel-checker), var(--bk-thumb);
    }
    :host(:dir(rtl)) .alpha { --bk-input-slider-track: linear-gradient(to left, transparent, var(--_bk-color-panel-rgb)), var(--_bk-color-panel-checker), var(--bk-thumb); }
    bk-input-text { font-variant-numeric: tabular-nums; }
    bk-input-text bk-swatch { --bk-swatch-size-sm: var(--bk-control-icon-sm); }

    :host([disabled]) .area, :host([disabled]) .swatches { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (forced-colors: active) {
      .knob { border-color: Canvas; box-shadow: 0 0 0 var(--bk-border-width) CanvasText; }
      .thumb:focus-visible .knob { outline-color: Highlight; }
    }
  `,
		p("--bk-color-panel-swatch")
	];
	willUpdate(e) {
		if (super.willUpdate(e), e.has("label") && (this.internals.ariaLabel = this.label || null), e.has("value") && this.value !== this.written) {
			let e = this.value ? b(this.value) : null;
			e && (this.color = w(e, this.color)), this.empty = !e;
		}
		(e.has("value") || e.has("format") || e.has("alpha")) && (this.alpha || (this.color = {
			...this.color,
			a: 1
		}), this.written = this.empty ? "" : C(T(this.color), this.format), this.value = this.written);
	}
	updated(e) {
		super.updated(e), this.label || (this.internals.ariaLabel = this.i18n.t("colorPicker"));
	}
	focus(e) {
		this.renderRoot?.querySelector(".thumb")?.focus(e);
	}
	get rgba() {
		return T(this.color);
	}
	get tabStops() {
		return [...this.renderRoot?.querySelectorAll(".thumb, bk-input-slider, bk-input-text, bk-button, .swatch[tabindex=\"0\"]") ?? []];
	}
	setColor(e) {
		let t = {
			...e,
			s: _(e.s),
			v: _(e.v),
			a: this.alpha ? _(e.a) : 1
		}, n = C(T(t), this.format);
		return this.color = t, this.empty = !1, n !== this.value && (this.written = n, this.value = n, l(this, "input"), !0);
	}
	setRgba(e) {
		return this.setColor(w(this.alpha ? e : [
			e[0],
			e[1],
			e[2],
			1
		], this.color));
	}
	onAreaKeydown(e) {
		if (this.disabled || this.dragging) return;
		let t = e.shiftKey ? .1 : .01, { s: n, v: r } = this.color, i = this.matches(":dir(rtl)") ? -1 : 1, a = {
			ArrowRight: { s: n + i * t },
			ArrowLeft: { s: n - i * t },
			ArrowUp: { v: r + t },
			ArrowDown: { v: r - t },
			PageUp: { v: r + .1 },
			PageDown: { v: r - .1 },
			Home: { s: 0 },
			End: { s: 1 }
		}[e.key];
		if (!a) return;
		e.preventDefault();
		let o = (e) => Math.round(e * 100) / 100, s = {
			...this.color,
			...a
		};
		this.setColor({
			...s,
			s: o(s.s),
			v: o(s.v)
		}) && l(this, "change");
	}
	onAreaPointerdown(e) {
		if (e.button !== 0 || this.disabled || this.dragging) return;
		let t = e.currentTarget;
		e.preventDefault(), t.querySelector(".thumb")?.focus({ preventScroll: !0 });
		let n = t.getBoundingClientRect(), r = this.matches(":dir(rtl)"), i = (e, t) => {
			this.setColor({
				...this.color,
				s: (r ? n.right - e : e - n.left) / Math.max(1, n.width),
				v: 1 - (t - n.top) / Math.max(1, n.height)
			});
		}, a = { ...this.color }, o = this.value;
		this.dragging = !0, i(e.clientX, e.clientY), u(e, t, i, (e) => {
			this.dragging = !1, e ? (this.color = a, this.value !== o && (this.written = o, this.value = o, l(this, "input"))) : this.value !== o && l(this, "change");
		});
	}
	onSlider(e, t) {
		if (e.stopPropagation(), this.disabled) return;
		let n = e.target.value;
		e.type === "input" ? (this.sliderStart ??= this.value, this.setColor({
			...this.color,
			[t]: t === "a" ? n / 100 : n
		})) : (this.sliderStart !== void 0 && this.sliderStart !== this.value && l(this, "change"), this.sliderStart = void 0);
	}
	onFieldChange(e) {
		e.stopPropagation();
		let t = e.target, n = b(t.value);
		n && this.setRgba(n) && l(this, "change"), t.value = this.value;
	}
	pickSwatch(e) {
		let t = b(D(e));
		t && this.setRgba(t) && l(this, "change");
	}
	async pickFromScreen() {
		let e = window.EyeDropper;
		try {
			let { sRGBHex: t } = await new e().open(), n = b(t);
			n && this.setRgba([
				n[0],
				n[1],
				n[2],
				this.color.a
			]) && l(this, "change");
		} catch {}
	}
	render() {
		let e = (e, t) => this.i18n.t(e, t), { h: t, s: r, v: o, a: s } = this.color, [c, l, u] = T(this.color).map(S), d = (e) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(e * 100) / 100), f = this.value ? C(T(this.color), "hex") : "", p = this.swatches.findIndex((e) => {
			let t = b(D(e));
			return !!t && C(this.alpha ? t : [
				t[0],
				t[1],
				t[2],
				1
			], "hex") === f;
		});
		return i`<div class="area" part="area" style="--_bk-color-panel-h: ${t}; --_bk-color-panel-s: ${r}; --_bk-color-panel-v: ${o}; --_bk-color-panel-rgb: rgb(${c} ${l} ${u})"
        @pointerdown=${this.onAreaPointerdown}>
        <div class="thumb ${this.dragging ? "dragging" : ""}" part="area-thumb" role="slider" tabindex=${this.disabled ? "-1" : "0"}
          aria-roledescription=${e("colorArea2d")} aria-label=${e("colorArea")}
          aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(r * 100)}
          aria-valuetext=${e("colorAreaValue", {
			saturation: d(r),
			brightness: d(o)
		})}
          aria-disabled=${this.disabled ? "true" : "false"} @keydown=${this.onAreaKeydown}><span class="knob"></span></div>
      </div>
      <div class="sliders" style="--_bk-color-panel-h: ${t}; --_bk-color-panel-rgb: rgb(${c} ${l} ${u}); --_bk-color-panel-rgba: rgb(${c} ${l} ${u} / ${s})">
        <div class="tracks">
          <bk-input-slider class="hue" part="hue" size="sm" min="0" max="360" step="1" .value=${Math.round(t)} aria-label=${e("hue")}
            .formatOptions=${{
			style: "unit",
			unit: "degree",
			maximumFractionDigits: 0
		}} ?disabled=${this.disabled}
            @input=${(e) => this.onSlider(e, "h")} @change=${(e) => this.onSlider(e, "h")}></bk-input-slider>
          ${this.alpha ? i`<bk-input-slider class="alpha" part="alpha" size="sm" min="0" max="100" step="1" .value=${Math.round(s * 100)}
            aria-label=${e("alpha")} .formatOptions=${{
			style: "unit",
			unit: "percent",
			maximumFractionDigits: 0
		}} ?disabled=${this.disabled}
            @input=${(e) => this.onSlider(e, "a")} @change=${(e) => this.onSlider(e, "a")}></bk-input-slider>` : n}
        </div>
        ${this.eyedropper ? i`<bk-button variant="ghost" part="eyedropper" icon="eyedropper" size="sm" label=${e("eyedropper")}
          ?disabled=${this.disabled} @click=${this.pickFromScreen}></bk-button>` : n}
      </div>
      <bk-input-text part="input" size="sm" mono autocomplete="off" aria-label=${e("colorValue")} .value=${a(this.value)}
        ?disabled=${this.disabled} @input=${(e) => e.stopPropagation()} @change=${this.onFieldChange}>
        <bk-swatch slot="start" size="sm" color=${this.value}></bk-swatch>
      </bk-input-text>
      ${this.swatches.length ? m({
			host: this,
			checked: p,
			disabled: this.disabled,
			label: e("colorSwatches"),
			items: this.swatches.map((t) => ({
				color: D(t),
				label: (typeof t == "string" ? "" : t.label) || e("colorSwatch", { value: D(t) })
			})),
			pick: (e) => this.pickSwatch(this.swatches[e])
		}) : n}`;
	}
};
r("bk-color-panel", O);
export { O as BkColorPanel, C as formatColor, T as hsvaToRgb, E as normalizeColor, b as parseCssColor, w as rgbToHsva };
