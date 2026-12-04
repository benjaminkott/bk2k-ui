import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/live-BoZjdFf9.js";
import { t as a } from "./chunks/i18n-CHlNIJFG.js";
import { a as o, i as s } from "./chunks/oklch-BR-mTnMz.js";
import { t as c } from "./chunks/define-nYcWf8OA.js";
import { t as l } from "./chunks/events-DQ4e9cPN.js";
import { t as u } from "./chunks/slider-DhzB4MyM.js";
import { t as d, v as f } from "./chunks/styles-QDmRJ8kG.js";
import "./bk-button.js";
import "./chunks/bk-input-text-BdxNDKGI.js";
import "./bk-input-slider.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import { n as p, t as m } from "./chunks/swatches-CNNHScFy.js";
import "./chunks/eyedropper-DWiDlb7x.js";
// dist/components/bk-color-panel.js
var h = [
	"hex",
	"rgb",
	"hsl",
	"oklch"
], g = {
	hex: "HEX",
	rgb: "RGB",
	hsl: "HSL",
	oklch: "OKLCH"
};
function _(e) {
	let t = new Set((e ?? "").toLowerCase().split(/[\s,]+/)), n = h.filter((e) => t.has(e));
	return n.length ? n : [...h];
}
var v = /* @__PURE__ */ new Set([
	"currentcolor",
	"inherit",
	"initial",
	"unset",
	"revert",
	"revert-layer"
]), y, b = (e) => Math.min(1, Math.max(0, e)), x = (e) => !!e && e.every((e) => Number.isFinite(e)), S = (e) => [
	b(e[0]),
	b(e[1]),
	b(e[2]),
	b(e[3])
];
function C(e) {
	let t = e.trim().toLowerCase();
	if (!t || v.has(t) || !CSS.supports("color", t)) return null;
	let n = s(t);
	if (x(n)) return S(n);
	if (y ??= document.createElement("canvas").getContext("2d", { willReadFrequently: !0 }), !y) return null;
	y.fillStyle = "#000", y.fillStyle = t;
	let r = s(String(y.fillStyle));
	if (x(r)) return S(r);
	y.clearRect(0, 0, 1, 1), y.fillRect(0, 0, 1, 1);
	let [i, a, o, c] = y.getImageData(0, 0, 1, 1).data;
	return [
		i / 255,
		a / 255,
		o / 255,
		c / 255
	];
}
var w = (e, t) => String(Number(e.toFixed(t))), T = (e) => Math.round(b(e) * 255);
function E([e, t, n, r], i = "hex") {
	let a = r < 1 ? w(r, 3) : "";
	if (i === "rgb") return `rgb(${T(e)} ${T(t)} ${T(n)}${a ? ` / ${a}` : ""})`;
	if (i === "hsl") {
		let r = Math.max(e, t, n), i = Math.min(e, t, n), o = r - i, s = (r + i) / 2, c = o < 1e-6 ? 0 : o / (1 - Math.abs(2 * s - 1));
		return `hsl(${w(o < 1e-6 ? 0 : D([
			e,
			t,
			n,
			1
		]).h, 1)} ${w(c * 100, 1)}% ${w(s * 100, 1)}%${a ? ` / ${a}` : ""})`;
	}
	if (i === "oklch") {
		let { l: r, c: i, h: s } = o([
			e,
			t,
			n,
			1
		]);
		return `oklch(${w(r, 3)} ${w(i, 3)} ${i < 5e-4 ? "0" : w(s, 1)}${a ? ` / ${a}` : ""})`;
	}
	return `#${[
		e,
		t,
		n,
		...r < 1 ? [r] : []
	].map((e) => T(e).toString(16).padStart(2, "0")).join("")}`;
}
function D([e, t, n, r], i) {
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
function O({ h: e, s: t, v: n, a: r }) {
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
function k(e, t, n) {
	let r = e ? C(e) : null;
	return r ? E(n ? r : [
		r[0],
		r[1],
		r[2],
		1
	], t) : "";
}
var A = (e) => typeof e == "string" ? e : e.color, j = class extends r {
	static properties = {
		value: {},
		format: { reflect: !0 },
		formats: {},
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
	i18n = new a(this);
	internals;
	written;
	sliderStart;
	empty = !0;
	eyedropper = typeof window < "u" && "EyeDropper" in window;
	constructor() {
		super(), this.value = "", this.format = "hex", this.formats = "", this.alpha = !1, this.swatches = [], this.disabled = !1, this.label = "", this.color = {
			h: 0,
			s: 0,
			v: 0,
			a: 1
		}, this.dragging = !1, this.internals = this.attachInternals(), this.internals.role = "group";
	}
	static styles = [
		d,
		f,
		t`
    :host {
      display: grid; gap: var(--bk-color-panel-gap, var(--bk-space-3)); min-width: 0;
      --_bk-color-panel-thumb: var(--bk-color-panel-thumb-size, var(--bk-icon-md));
      --_bk-color-panel-thumb-border: var(--bk-color-panel-thumb-border, var(--bk-thumb));
      --_bk-color-panel-thumb-ring: var(--bk-color-panel-thumb-ring, var(--bk-line-strong));
      /* Every knob of the panel reacts as the knob of a slider: an accent halo on hover, a stronger one while held. */
      --_bk-color-panel-hover: var(--bk-color-panel-thumb-hover, var(--bk-input-slider-thumb-hover, var(--bk-accent-soft)));
      --_bk-color-panel-pressed: var(--bk-color-panel-thumb-pressed, var(--bk-input-slider-thumb-pressed, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 25%)));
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
      box-shadow: 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring), 0 0 0 var(--bk-input-slider-halo, var(--bk-space-1-5)) var(--_bk-color-panel-ring, transparent), var(--bk-shadow-control);
      transition: box-shadow var(--bk-duration-fast), scale var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) {
      :host(:not([disabled])) .area:hover .knob { --_bk-color-panel-ring: var(--_bk-color-panel-hover); }
    }
    .thumb.dragging .knob, :host(:not([disabled])) .area:active .knob {
      --_bk-color-panel-ring: var(--_bk-color-panel-pressed); scale: var(--bk-input-slider-thumb-grab-scale, 1.15);
    }
    .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    .sliders { display: flex; align-items: center; gap: var(--bk-space-inline); }
    .tracks { flex: 1; min-width: 0; display: grid; }
    /*
     * The knob of a hue or opacity slider shows the colour: no accent dot, a neutral halo, no value bubble.
     * The rail runs under the whole track, so the ramps start and end at the thumb centres (half a thumb in).
     */
    bk-input-slider {
      --_bk-color-panel-slider-thumb: var(--bk-icon-sm);
      --_bk-color-panel-ramp-start: calc(var(--_bk-color-panel-slider-thumb) / 2);
      --_bk-color-panel-ramp-end: calc(100% - var(--_bk-color-panel-slider-thumb) / 2);
      --bk-input-slider-thumb-size: var(--_bk-color-panel-slider-thumb);
      --bk-input-slider-thumb-dot: transparent;
      --bk-input-slider-thumb-hover: var(--_bk-color-panel-hover);
      --bk-input-slider-thumb-pressed: var(--_bk-color-panel-pressed);
      --bk-input-slider-fill: transparent;
      --bk-input-slider-track-height: var(--bk-color-panel-track-height, var(--bk-space-3));
      --bk-input-slider-thumb-border: var(--_bk-color-panel-thumb-border);
      /* A white edge of 2 px, as the area thumb: the knob stands out on every colour. */
      --bk-input-slider-thumb-border-width: calc(2 * var(--bk-border-width));
      --bk-input-slider-thumb-shadow: 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring), var(--bk-shadow-control);
    }
    bk-input-slider::part(bubble) { display: none; }
    .hue {
      --bk-input-slider-thumb-bg: hsl(var(--_bk-color-panel-h) 100% 50%);
      --_bk-color-panel-hue-ramp: hsl(0 100% 50%) var(--_bk-color-panel-ramp-start), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%) var(--_bk-color-panel-ramp-end);
      --bk-input-slider-track: linear-gradient(to right, var(--_bk-color-panel-hue-ramp));
    }
    :host(:dir(rtl)) .hue { --bk-input-slider-track: linear-gradient(to left, var(--_bk-color-panel-hue-ramp)); }
    .alpha {
      --bk-input-slider-thumb-bg: linear-gradient(var(--_bk-color-panel-rgba), var(--_bk-color-panel-rgba)), var(--_bk-color-panel-checker), var(--bk-thumb);
      --bk-input-slider-track: linear-gradient(to right, transparent var(--_bk-color-panel-ramp-start), var(--_bk-color-panel-rgb) var(--_bk-color-panel-ramp-end)), var(--_bk-color-panel-checker), var(--bk-thumb);
    }
    :host(:dir(rtl)) .alpha { --bk-input-slider-track: linear-gradient(to left, transparent var(--_bk-color-panel-ramp-start), var(--_bk-color-panel-rgb) var(--_bk-color-panel-ramp-end)), var(--_bk-color-panel-checker), var(--bk-thumb); }
    /* The preview shows the colour over the checkerboard, so an opacity below 100% shows. */
    .preview {
      flex: none; inline-size: var(--bk-color-panel-preview-size, var(--bk-control-md)); block-size: var(--bk-color-panel-preview-size, var(--bk-control-md));
      border-radius: var(--bk-radius-full); forced-color-adjust: none;
      background: linear-gradient(var(--_bk-color-panel-rgba), var(--_bk-color-panel-rgba)), var(--_bk-color-panel-checker), var(--bk-thumb);
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--_bk-color-panel-thumb-ring);
    }
    bk-input-text { font-variant-numeric: tabular-nums; }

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
			let e = this.value ? C(this.value) : null;
			e && (this.color = D(e, this.color)), this.empty = !e;
		}
		if (e.has("format") || e.has("formats")) {
			let e = _(this.formats);
			e.includes(this.format) || (this.format = e[0]);
		}
		(e.has("value") || e.has("format") || e.has("formats") || e.has("alpha")) && (this.alpha || (this.color = {
			...this.color,
			a: 1
		}), this.written = this.empty ? "" : E(O(this.color), this.format), this.value = this.written);
	}
	updated(e) {
		super.updated(e), this.label || (this.internals.ariaLabel = this.i18n.t("colorPicker"));
	}
	focus(e) {
		this.renderRoot?.querySelector(".thumb")?.focus(e);
	}
	get rgba() {
		return O(this.color);
	}
	get tabStops() {
		return [...this.renderRoot?.querySelectorAll(".thumb, bk-input-slider, bk-button, bk-segmented, bk-input-text, .swatch[tabindex=\"0\"]") ?? []];
	}
	setColor(e) {
		let t = {
			...e,
			s: b(e.s),
			v: b(e.v),
			a: this.alpha ? b(e.a) : 1
		}, n = E(O(t), this.format);
		return this.color = t, this.empty = !1, n !== this.value && (this.written = n, this.value = n, l(this, "input"), !0);
	}
	setRgba(e) {
		return this.setColor(D(this.alpha ? e : [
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
		let t = e.target, n = C(t.value);
		n && this.setRgba(n) && l(this, "change"), t.value = this.value;
	}
	onFormat(e) {
		if (e.stopPropagation(), e.type !== "change" || this.disabled) return;
		let t = e.target.value;
		if (t === this.format || !_(this.formats).includes(t) || (this.format = t, this.empty)) return;
		let n = E(O(this.color), t);
		this.written = n, this.value = n, l(this, "input"), l(this, "change");
	}
	pickSwatch(e) {
		let t = C(A(e));
		t && this.setRgba(t) && l(this, "change");
	}
	async pickFromScreen() {
		let e = window.EyeDropper;
		try {
			let { sRGBHex: t } = await new e().open(), n = C(t);
			n && this.setRgba([
				n[0],
				n[1],
				n[2],
				this.color.a
			]) && l(this, "change");
		} catch {}
	}
	render() {
		let t = (e, t) => this.i18n.t(e, t), { h: r, s: a, v: o, a: s } = this.color, c = _(this.formats), [l, u, d] = O(this.color).map(T), f = (e) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(e * 100) / 100), p = this.value ? E(O(this.color), "hex") : "", h = this.swatches.findIndex((e) => {
			let t = C(A(e));
			return !!t && E(this.alpha ? t : [
				t[0],
				t[1],
				t[2],
				1
			], "hex") === p;
		});
		return e`<div class="area" part="area" style="--_bk-color-panel-h: ${r}; --_bk-color-panel-s: ${a}; --_bk-color-panel-v: ${o}; --_bk-color-panel-rgb: rgb(${l} ${u} ${d})"
        @pointerdown=${this.onAreaPointerdown}>
        <div class="thumb ${this.dragging ? "dragging" : ""}" part="area-thumb" role="slider" tabindex=${this.disabled ? "-1" : "0"}
          aria-roledescription=${t("colorArea2d")} aria-label=${t("colorArea")}
          aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(a * 100)}
          aria-valuetext=${t("colorAreaValue", {
			saturation: f(a),
			brightness: f(o)
		})}
          aria-disabled=${this.disabled ? "true" : "false"} @keydown=${this.onAreaKeydown}><span class="knob"></span></div>
      </div>
      <div class="sliders" style="--_bk-color-panel-h: ${r}; --_bk-color-panel-rgb: rgb(${l} ${u} ${d}); --_bk-color-panel-rgba: rgb(${l} ${u} ${d} / ${s})">
        <span class="preview" part="preview"></span>
        <div class="tracks">
          <bk-input-slider class="hue" part="hue" size="sm" min="0" max="360" step="1" .value=${Math.round(r)} aria-label=${t("hue")}
            .formatOptions=${{
			style: "unit",
			unit: "degree",
			maximumFractionDigits: 0
		}} ?disabled=${this.disabled}
            @input=${(e) => this.onSlider(e, "h")} @change=${(e) => this.onSlider(e, "h")}></bk-input-slider>
          ${this.alpha ? e`<bk-input-slider class="alpha" part="alpha" size="sm" min="0" max="100" step="1" .value=${Math.round(s * 100)}
            aria-label=${t("alpha")} .formatOptions=${{
			style: "unit",
			unit: "percent",
			maximumFractionDigits: 0
		}} ?disabled=${this.disabled}
            @input=${(e) => this.onSlider(e, "a")} @change=${(e) => this.onSlider(e, "a")}></bk-input-slider>` : n}
        </div>
        ${this.eyedropper ? e`<bk-button variant="ghost" part="eyedropper" icon="eyedropper" size="sm" label=${t("eyedropper")}
          ?disabled=${this.disabled} @click=${this.pickFromScreen}></bk-button>` : n}
      </div>
      ${c.length > 1 ? e`<bk-segmented part="formats" size="sm" block aria-label=${t("colorFormat")} .value=${this.format}
        ?disabled=${this.disabled} @input=${this.onFormat} @change=${this.onFormat}>
        ${c.map((t) => e`<bk-segmented-item value=${t}>${g[t]}</bk-segmented-item>`)}
      </bk-segmented>` : n}
      <bk-input-text part="input" size="sm" mono autocomplete="off" aria-label=${t("colorValue")} .value=${i(this.value)}
        ?disabled=${this.disabled} @input=${(e) => e.stopPropagation()} @change=${this.onFieldChange}></bk-input-text>
      ${this.swatches.length ? m({
			host: this,
			checked: h,
			disabled: this.disabled,
			label: t("colorSwatches"),
			items: this.swatches.map((e) => ({
				color: A(e),
				label: (typeof e == "string" ? "" : e.label) || t("colorSwatch", { value: A(e) })
			})),
			pick: (e) => this.pickSwatch(this.swatches[e])
		}) : n}`;
	}
};
c("bk-color-panel", j);
export { j as BkColorPanel, h as COLOR_FORMATS, _ as allowedFormats, E as formatColor, O as hsvaToRgb, k as normalizeColor, C as parseCssColor, D as rgbToHsva };
