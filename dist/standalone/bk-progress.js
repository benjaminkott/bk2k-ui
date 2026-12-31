import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import { a as e, n, s, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as o } from "./chunks/host-vars-DdccxEVF.js";
import { c, t as a } from "./chunks/i18n-B_REup1t.js";
import { n as l, t as r } from "./chunks/bar-5bifuOGR.js";
import { t as d } from "./chunks/styles-BzahBZEO.js";
import { n as f } from "./chunks/slots-BPZzc_Aq.js";
import { i as p } from "./chunks/intl-B_XMJ9rF.js";
// dist/i18n/parts/en/components/bk-progress.js
c("en", "components/bk-progress", {
	progress: "Progress",
	progressAmount: "{value} of {max}",
	progressEta: "About {time} left"
});
// dist/components/bk-progress.js
var m = class extends i {
	static properties = {
		value: { type: Number },
		max: { type: Number },
		label: {},
		showValue: {
			type: Boolean,
			attribute: "show-value"
		},
		hideLabel: {
			type: Boolean,
			attribute: "hide-label",
			reflect: !0
		},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		unit: {},
		eta: { type: Boolean },
		segments: { type: Number }
	};
	constructor() {
		super(), this.max = 100, this.label = "", this.showValue = !1, this.hideLabel = !1, this.tone = "accent", this.size = "md", this.variant = "bar", this.eta = !1;
	}
	static styles = [
		d,
		r("progress"),
		u`
    .indeterminate .bar { width: 40%; transform: none; animation: slide 1.4s var(--bk-ease) infinite; }
    @keyframes slide { from { translate: -100% 0; } to { translate: 250% 0; } }
    @media (prefers-reduced-motion: reduce) { .indeterminate .bar { animation-duration: 3s; } }

    /* Ring: an SVG circle drawn with pathLength 100, so the fill is a dash of --_bk-bar-p * 100. */
    :host([variant="ring"]) { display: inline-block; --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-md)); }
    :host([variant="ring"][size="sm"]) { --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-sm)); }
    :host([variant="ring"][size="lg"]) { --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-lg)); }
    .ringrow { display: flex; align-items: center; gap: var(--bk-space-2); }
    .ring { position: relative; flex: none; display: grid; place-items: center; inline-size: var(--_bk-progress-ring); block-size: var(--_bk-progress-ring); }
    .ring svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; transform: rotate(-90deg); overflow: visible; }
    /* The accent fill of the bar is a gradient. A stroke takes only a colour. */
    .ring.accent { --_bk-bar-fill: var(--bk-progress-accent, var(--bk-accent-solid)); }
    .ring circle { fill: none; stroke-width: var(--bk-progress-ring-width, 3); }
    .rtrack { stroke: var(--bk-progress-ring-track, var(--bk-progress-track, var(--bk-track))); }
    .rfill {
      stroke: var(--bk-progress-fill, var(--_bk-bar-fill)); stroke-linecap: round;
      stroke-dasharray: calc(var(--_bk-bar-p, 0) * 100) 100; transition: stroke-dasharray var(--bk-duration) var(--bk-ease);
    }
    .ring.indeterminate svg { animation: spin 1.2s linear infinite; }
    .ring.indeterminate .rfill { stroke-dasharray: 25 75; transition: none; }
    @keyframes spin { to { transform: rotate(270deg); } }
    @media (prefers-reduced-motion: reduce) { .ring.indeterminate svg { animation-duration: 4s; } }
    .rvalue { position: relative; font-size: var(--bk-progress-ring-value-size, clamp(0.5rem, calc(var(--_bk-progress-ring) * 0.24), var(--bk-text-xs))); color: var(--bk-progress-value-color, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    .reta { color: var(--bk-progress-value-color, var(--bk-text-muted)); }
    .rlabel { display: grid; gap: var(--bk-space-0); min-width: 0; font-size: var(--bk-type-small); color: var(--bk-progress-label-color, var(--bk-text)); }
    @media (forced-colors: active) { .rtrack { stroke: GrayText; } .rfill { stroke: Highlight; } }
  `
	];
	i18n = new a(this);
	slots = new f(this);
	get pct() {
		if (!(this.value === void 0 || this.value === null || Number.isNaN(this.value))) return Math.min(1, Math.max(0, this.value / (this.max || 100)));
	}
	get parts() {
		let e = Math.floor(this.segments ?? 0), n = this.pct;
		if (e >= 2 && n !== void 0) return Array.from({ length: e }, (s, u) => Math.min(1, Math.max(0, n * e - u)));
	}
	start;
	willUpdate(e) {
		if ((e.has("value") || e.has("max")) && o(this, { "--_bk-bar-p": String(this.pct ?? 0) }), e.has("value")) {
			let e = this.pct;
			(e === void 0 || this.start && e < this.start.v) && (this.start = void 0), e !== void 0 && !this.start && (this.start = {
				t: performance.now(),
				v: e
			});
		}
	}
	timeLeft() {
		let e = this.pct, n = this.start;
		if (!this.eta || e === void 0 || !n || e >= 1 || e - n.v < .0099) return;
		let s = performance.now() - n.t;
		if (s < 1e3) return;
		let u = s / (e - n.v) * (1 - e) / 1e3, [i, t, o] = u < 60 ? [
			Math.max(1, Math.round(u)),
			"second",
			0
		] : u < 3600 ? [
			Math.round(u / 60),
			"minute",
			0
		] : [
			u / 3600,
			"hour",
			1
		], c = new Intl.NumberFormat(this.i18n.locale, {
			style: "unit",
			unit: t,
			unitDisplay: "long",
			maximumFractionDigits: o
		}).format(i);
		return this.i18n.t("progressEta", { time: c });
	}
	amount() {
		if (this.unit) try {
			let e = new Intl.NumberFormat(this.i18n.locale, {
				style: "unit",
				unit: this.unit,
				unitDisplay: "short"
			}).format(this.max || 100);
			return this.i18n.t("progressAmount", {
				value: new Intl.NumberFormat(this.i18n.locale).format(this.value ?? 0),
				max: e
			});
		} catch {}
	}
	renderRing(u, i, t, o) {
		let c = this.hideLabel ? "" : this.label;
		return e`<div class="ringrow">
      <div class="ring ${this.tone} ${u === void 0 ? "indeterminate" : ""}" part="track" role="progressbar"
        aria-labelledby=${c ? "label" : n} aria-label=${c ? n : this.hideLabel && this.label || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${u === void 0 ? n : this.max} aria-valuenow=${u === void 0 ? n : this.value ?? n}
        aria-valuetext=${t === void 0 ? n : o ? `${t}, ${o}` : t}>
        ${s`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.showValue && i ? e`<span class="rvalue" aria-hidden="true">${i}</span>` : n}
      </div>
      ${c || o || this.slots.has() ? e`<div class="rlabel"><span id="label" part="label">${c}</span>${o ? e`<span class="reta" aria-hidden="true">${o}</span>` : n}<span class="extra" ?hidden=${!this.slots.has()}><slot></slot></span></div>` : n}
    </div>`;
	}
	render() {
		let e = this.pct, n = e === void 0 ? void 0 : p(this.i18n.locale, e), s = e === void 0 ? void 0 : this.amount() ?? n, u = this.timeLeft();
		if (this.variant === "ring") return this.renderRing(e, n, s, u);
		let i = [this.showValue ? s : void 0, u].filter(Boolean).join(" · ") || void 0;
		return l({
			role: "progressbar",
			label: this.hideLabel ? "" : this.label,
			fallbackName: this.hideLabel && this.label || this.i18n.t("progress"),
			shown: i,
			tone: this.tone,
			trackClass: e === void 0 ? "indeterminate" : "",
			min: 0,
			max: e === void 0 ? void 0 : this.max,
			now: e === void 0 ? void 0 : this.value,
			valueText: s && u ? `${s}, ${u}` : s,
			hasExtra: this.slots.has(),
			parts: this.parts
		});
	}
};
t("bk-progress", m);
export { m as BkProgress };
