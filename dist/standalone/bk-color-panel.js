import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/counter-DgHr28Zp.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/dictation-BqJEZsR9.js";
import "./chunks/late-BS7koCCb.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-kn61hlLt.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-8LNS0hde.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/remove-DYF_4AwL.js";
import "./bk-input-number.js";
import "./chunks/link-BZjnN06h.js";
import "./chunks/choice-item-eEmz2OGJ.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./bk-swatch.js";
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { i as r, t as i } from "./chunks/define-DhPnT8na.js";
import { t as l } from "./chunks/style-map-BYZZXTL2.js";
import { t as o } from "./chunks/live-ISisUpQe.js";
import { c, t as s } from "./chunks/i18n-CZhU98gG.js";
import { a, i as u } from "./chunks/oklch-D4zTr4xu.js";
import { t as d } from "./chunks/events-CslF_ewR.js";
import { t as f } from "./chunks/slider-gjDdT8px.js";
import { t as p, y } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/bk-input-text-B3R8bIpU.js";
import "./bk-input-slider.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import { n as h, t as g } from "./chunks/swatches-FOeMFr8j.js";
import "./chunks/eyedropper-Dk6MMXnm.js";
// dist/i18n/parts/en/components/bk-color-panel.js
c("en", "components/bk-color-panel", {
	alpha: "Opacity",
	colorArea: "Saturation and brightness",
	colorArea2d: "2D slider",
	colorAreaValue: "saturation {saturation}, brightness {brightness}",
	colorFormat: "Colour format",
	colorInvalid: "Enter a valid colour.",
	colorPicker: "Colour picker",
	colorSwatch: "Colour {value}",
	colorSwatches: "Swatches",
	colorValue: "Colour value",
	eyedropper: "Select a colour on the screen",
	hue: "Hue"
});
// dist/components/bk-color-panel.js
var _ = [
	"hex",
	"rgb",
	"hsl",
	"oklch"
], v = {
	hex: "HEX",
	rgb: "RGB",
	hsl: "HSL",
	oklch: "OKLCH"
};
function m(e) {
	let t = new Set((e ?? "").toLowerCase().split(/[\s,]+/)), n = _.filter((e) => t.has(e));
	return n.length ? n : [..._];
}
var b = /* @__PURE__ */ new Set([
	"currentcolor",
	"inherit",
	"initial",
	"unset",
	"revert",
	"revert-layer"
]), x, S = (e) => Math.min(1, Math.max(0, e)), C = (e) => !!e && e.every((e) => Number.isFinite(e)), w = (e) => [
	S(e[0]),
	S(e[1]),
	S(e[2]),
	S(e[3])
];
function T(e) {
	let t = e.trim().toLowerCase();
	if (!t || b.has(t)) return null;
	let n = u(t);
	if (typeof CSS > "u") return C(n) ? w(n) : null;
	if (!CSS.supports("color", t)) return null;
	if (C(n)) return w(n);
	if (!(x ??= document.createElement("canvas").getContext("2d", { willReadFrequently: !0 }))) return null;
	x.fillStyle = "#000", x.fillStyle = t;
	let r = u(String(x.fillStyle));
	if (C(r)) return w(r);
	x.clearRect(0, 0, 1, 1), x.fillRect(0, 0, 1, 1);
	let [i, l, o, c] = x.getImageData(0, 0, 1, 1).data;
	return [
		i / 255,
		l / 255,
		o / 255,
		c / 255
	];
}
var E = (e, t) => String(Number(e.toFixed(t))), D = (e) => Math.round(S(e) * 255);
function O([e, t, n, r], i = "hex") {
	let l = r < 1 ? E(r, 3) : "";
	if (i === "rgb") return `rgb(${D(e)} ${D(t)} ${D(n)}${l ? ` / ${l}` : ""})`;
	if (i === "hsl") {
		let r = Math.max(e, t, n), i = Math.min(e, t, n), o = r - i, c = (r + i) / 2, s = o < 1e-6 ? 0 : o / (1 - Math.abs(2 * c - 1));
		return `hsl(${E(o < 1e-6 ? 0 : k([
			e,
			t,
			n,
			1
		]).h, 1)} ${E(s * 100, 1)}% ${E(c * 100, 1)}%${l ? ` / ${l}` : ""})`;
	}
	if (i === "oklch") {
		let { l: r, c: i, h: o } = a([
			e,
			t,
			n,
			1
		]);
		return `oklch(${E(r, 3)} ${E(i, 3)} ${i < 5e-4 ? "0" : E(o, 1)}${l ? ` / ${l}` : ""})`;
	}
	return `#${[
		e,
		t,
		n,
		...r < 1 ? [r] : []
	].map((e) => D(e).toString(16).padStart(2, "0")).join("")}`;
}
function k([e, t, n, r], i) {
	let l = Math.max(e, t, n), o = l - Math.min(e, t, n), c = i?.h ?? 0;
	o > 1e-6 && (c = l === e ? (t - n) / o % 6 : l === t ? (n - e) / o + 2 : (e - t) / o + 4, c = (c * 60 + 360) % 360);
	let s = l > 1e-6 ? o / l : i?.s ?? 0;
	return {
		h: c,
		s,
		v: l,
		a: r
	};
}
function A({ h: e, s: t, v: n, a: r }) {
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
function j(e, t, n) {
	let r = e ? T(e) : null;
	return r ? O(n ? r : [
		r[0],
		r[1],
		r[2],
		1
	], t) : "";
}
var M = (e) => typeof e == "string" ? e : e.color, N = class extends r {
	static properties = {
		value: {},
		format: {
			reflect: !0,
			useDefault: !0
		},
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
		dragging: { state: !0 },
		draft: { state: !0 }
	};
	i18n = new s(this);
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
		p,
		y,
		n`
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
		h("--bk-color-panel-swatch")
	];
	willUpdate(e) {
		if (super.willUpdate(e), e.has("label") && (this.internals.ariaLabel = this.label || null), e.has("value") && e.get("value") !== void 0 && (this.draft = void 0), e.has("value") && this.value !== this.written) {
			let e = this.value ? T(this.value) : null;
			e && (this.color = k(e, this.color)), this.empty = !e;
		}
		if (e.has("format") || e.has("formats")) {
			let e = m(this.formats);
			e.includes(this.format) || (this.format = e[0]);
		}
		(e.has("value") || e.has("format") || e.has("formats") || e.has("alpha")) && (this.alpha || (this.color = {
			...this.color,
			a: 1
		}), this.written = this.empty ? "" : O(A(this.color), this.format), this.value = this.written);
	}
	updated(e) {
		super.updated(e), this.label || (this.internals.ariaLabel = this.i18n.t("colorPicker"));
	}
	focus(e) {
		this.renderRoot?.querySelector(".thumb")?.focus(e);
	}
	get rgba() {
		return A(this.color);
	}
	get tabStops() {
		return [...this.renderRoot?.querySelectorAll(".thumb, bk-input-slider, bk-button, bk-segmented, bk-input-text, .swatch[tabindex=\"0\"]") ?? []];
	}
	setColor(e) {
		let t = {
			...e,
			s: S(e.s),
			v: S(e.v),
			a: this.alpha ? S(e.a) : 1
		}, n = O(A(t), this.format);
		return this.color = t, this.empty = !1, n !== this.value && (this.written = n, this.value = n, d(this, "input"), !0);
	}
	setRgba(e) {
		return this.setColor(k(this.alpha ? e : [
			e[0],
			e[1],
			e[2],
			1
		], this.color));
	}
	onAreaKeydown(e) {
		if (this.disabled || this.dragging) return;
		let t = e.shiftKey ? .1 : .01, { s: n, v: r } = this.color, i = this.matches(":dir(rtl)") ? -1 : 1, l = {
			ArrowRight: { s: n + i * t },
			ArrowLeft: { s: n - i * t },
			ArrowUp: { v: r + t },
			ArrowDown: { v: r - t },
			PageUp: { v: r + .1 },
			PageDown: { v: r - .1 },
			Home: { s: 0 },
			End: { s: 1 }
		}[e.key];
		if (!l) return;
		e.preventDefault();
		let o = (e) => Math.round(e * 100) / 100, c = {
			...this.color,
			...l
		};
		this.setColor({
			...c,
			s: o(c.s),
			v: o(c.v)
		}) && d(this, "change");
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
		}, l = { ...this.color }, o = this.value;
		this.dragging = !0, i(e.clientX, e.clientY), f(e, t, i, (e) => {
			this.dragging = !1, e ? (this.color = l, this.value !== o && (this.written = o, this.value = o, d(this, "input"))) : this.value !== o && d(this, "change");
		});
	}
	onSlider(e, t) {
		if (e.stopPropagation(), this.disabled) return;
		let n = e.target.value;
		e.type === "input" ? (this.sliderStart ??= this.value, this.setColor({
			...this.color,
			[t]: t === "a" ? n / 100 : n
		})) : (this.sliderStart !== void 0 && this.sliderStart !== this.value && d(this, "change"), this.sliderStart = void 0);
	}
	onFieldChange(e) {
		e.stopPropagation();
		let t = e.target, n = t.value.trim(), r = n ? T(n) : null;
		n && !r ? this.draft = t.value : (this.draft = void 0, r && this.setRgba(r) && d(this, "change"), t.value = this.value);
	}
	onFormat(e) {
		if (e.stopPropagation(), e.type !== "change" || this.disabled) return;
		let t = e.target.value;
		if (t === this.format || !m(this.formats).includes(t) || (this.format = t, this.empty)) return;
		let n = O(A(this.color), t);
		this.written = n, this.value = n, d(this, "input"), d(this, "change");
	}
	pickSwatch(e) {
		let t = T(M(e));
		t && this.setRgba(t) && d(this, "change");
	}
	async pickFromScreen() {
		let e = window.EyeDropper;
		try {
			let { sRGBHex: t } = await new e().open(), n = T(t);
			n && this.setRgba([
				n[0],
				n[1],
				n[2],
				this.color.a
			]) && d(this, "change");
		} catch {}
	}
	render() {
		let n = (e, t) => this.i18n.t(e, t), { h: r, s: i, v: c, a: s } = this.color, a = m(this.formats), [u, d, f] = A(this.color).map(D), p = (e) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(e * 100) / 100), y = this.value ? O(A(this.color), "hex") : "", h = this.swatches.findIndex((e) => {
			let t = T(M(e));
			return !!t && O(this.alpha ? t : [
				t[0],
				t[1],
				t[2],
				1
			], "hex") === y;
		});
		return e`<div class="area" part="area" style=${l({
			"--_bk-color-panel-h": String(r),
			"--_bk-color-panel-s": String(i),
			"--_bk-color-panel-v": String(c),
			"--_bk-color-panel-rgb": `rgb(${u} ${d} ${f})`
		})}
        @pointerdown=${this.onAreaPointerdown}>
        <div class="thumb ${this.dragging ? "dragging" : ""}" part="area-thumb" role="slider" tabindex=${this.disabled ? "-1" : "0"}
          aria-roledescription=${n("colorArea2d")} aria-label=${n("colorArea")}
          aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(i * 100)}
          aria-valuetext=${n("colorAreaValue", {
			saturation: p(i),
			brightness: p(c)
		})}
          aria-disabled=${this.disabled ? "true" : "false"} @keydown=${this.onAreaKeydown}><span class="knob"></span></div>
      </div>
      <div class="sliders" style=${l({
			"--_bk-color-panel-h": String(r),
			"--_bk-color-panel-rgb": `rgb(${u} ${d} ${f})`,
			"--_bk-color-panel-rgba": `rgb(${u} ${d} ${f} / ${s})`
		})}>
        <span class="preview" part="preview"></span>
        <div class="tracks">
          <bk-input-slider class="hue" part="hue" size="sm" min="0" max="360" step="1" .value=${Math.round(r)} aria-label=${n("hue")}
            .formatOptions=${{
			style: "unit",
			unit: "degree",
			maximumFractionDigits: 0
		}} ?disabled=${this.disabled}
            @input=${(e) => this.onSlider(e, "h")} @change=${(e) => this.onSlider(e, "h")}></bk-input-slider>
          ${this.alpha ? e`<bk-input-slider class="alpha" part="alpha" size="sm" min="0" max="100" step="1" .value=${Math.round(s * 100)}
            aria-label=${n("alpha")} .formatOptions=${{
			style: "unit",
			unit: "percent",
			maximumFractionDigits: 0
		}} ?disabled=${this.disabled}
            @input=${(e) => this.onSlider(e, "a")} @change=${(e) => this.onSlider(e, "a")}></bk-input-slider>` : t}
        </div>
        ${this.eyedropper ? e`<bk-button variant="ghost" part="eyedropper" icon="eyedropper" size="sm" label=${n("eyedropper")}
          ?disabled=${this.disabled} @click=${this.pickFromScreen}></bk-button>` : t}
      </div>
      ${a.length > 1 ? e`<bk-segmented part="formats" size="sm" block aria-label=${n("colorFormat")} .value=${this.format}
        ?disabled=${this.disabled} @input=${this.onFormat} @change=${this.onFormat}>
        ${a.map((t) => e`<bk-segmented-item value=${t}>${v[t]}</bk-segmented-item>`)}
      </bk-segmented>` : t}
      <bk-input-text part="input" size="sm" mono autocomplete="off" aria-label=${n("colorValue")} .value=${o(this.draft ?? this.value)}
        error=${this.draft === void 0 ? "" : n("colorInvalid")} ?disabled=${this.disabled} @input=${(e) => e.stopPropagation()} @change=${this.onFieldChange}></bk-input-text>
      ${this.swatches.length ? g({
			host: this,
			checked: h,
			disabled: this.disabled,
			label: n("colorSwatches"),
			items: this.swatches.map((e) => ({
				color: M(e),
				label: (typeof e == "string" ? "" : e.label) || n("colorSwatch", { value: M(e) })
			})),
			pick: (e) => this.pickSwatch(this.swatches[e])
		}) : t}`;
	}
};
i("bk-color-panel", N);
export { N as BkColorPanel, _ as COLOR_FORMATS, m as allowedFormats, O as formatColor, A as hsvaToRgb, j as normalizeColor, T as parseCssColor, k as rgbToHsva };
