import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import { a as e, n as t, s as n, t as r, u as i } from "./chunks/lit-DhzMfPbw.js";
import { t as a } from "./chunks/define-C0eNrWwq.js";
import { t as o } from "./chunks/host-vars-B8vg3QrR.js";
import { c as s, l as c, t as l } from "./chunks/i18n-Bmm0-lrE.js";
import { n as u, t as d } from "./chunks/bar-T9aG15j3.js";
import { t as f } from "./chunks/styles-QZza-cKi.js";
import { t as p } from "./chunks/slots-BtFY2vtW.js";
import { i as m } from "./chunks/intl-B_XMJ9rF.js";
// dist/i18n/parts/load/components/bk-progress.js
c("en", "components/bk-progress", {
	progress: "Progress",
	progressAmount: "{value} of {max}",
	progressEta: "About {time} left"
}), s("components/bk-progress", { de: () => import("./chunks/bk-progress-BWBKL1BJ.js") });
// dist/components/bk-progress.js
var h = class extends r {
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
		f,
		d("progress"),
		i`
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
	i18n = new l(this);
	slots = new p(this);
	get pct() {
		if (!(this.value === void 0 || this.value === null || Number.isNaN(this.value))) return Math.min(1, Math.max(0, this.value / (this.max || 100)));
	}
	get parts() {
		let e = Math.floor(this.segments ?? 0), t = this.pct;
		if (e >= 2 && t !== void 0) return Array.from({ length: e }, (n, r) => Math.min(1, Math.max(0, t * e - r)));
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
		let e = this.pct, t = this.start;
		if (!this.eta || e === void 0 || !t || e >= 1 || e - t.v < .0099) return;
		let n = performance.now() - t.t;
		if (n < 1e3) return;
		let r = n / (e - t.v) * (1 - e) / 1e3, [i, a, o] = r < 60 ? [
			Math.max(1, Math.round(r)),
			"second",
			0
		] : r < 3600 ? [
			Math.round(r / 60),
			"minute",
			0
		] : [
			r / 3600,
			"hour",
			1
		], s = new Intl.NumberFormat(this.i18n.locale, {
			style: "unit",
			unit: a,
			unitDisplay: "long",
			maximumFractionDigits: o
		}).format(i);
		return this.i18n.t("progressEta", { time: s });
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
	renderRing(r, i, a, o) {
		let s = this.hideLabel ? "" : this.label;
		return e`<div class="ringrow">
      <div class="ring ${this.tone} ${r === void 0 ? "indeterminate" : ""}" part="track" role="progressbar"
        aria-labelledby=${s ? "label" : t} aria-label=${s ? t : this.hideLabel && this.label || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${r === void 0 ? t : this.max} aria-valuenow=${r === void 0 ? t : this.value ?? t}
        aria-valuetext=${a === void 0 ? t : o ? `${a}, ${o}` : a}>
        ${n`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.showValue && i ? e`<span class="rvalue" aria-hidden="true">${i}</span>` : t}
      </div>
      ${s || o || this.slots.has() ? e`<div class="rlabel"><span id="label" part="label">${s}</span>${o ? e`<span class="reta" aria-hidden="true">${o}</span>` : t}<span class="extra" ?hidden=${!this.slots.has()}><slot></slot></span></div>` : t}
    </div>`;
	}
	render() {
		let e = this.pct, t = e === void 0 ? void 0 : m(this.i18n.locale, e), n = e === void 0 ? void 0 : this.amount() ?? t, r = this.timeLeft();
		if (this.variant === "ring") return this.renderRing(e, t, n, r);
		let i = [this.showValue ? n : void 0, r].filter(Boolean).join(" · ") || void 0;
		return u({
			role: "progressbar",
			label: this.hideLabel ? "" : this.label,
			fallbackName: this.hideLabel && this.label || this.i18n.t("progress"),
			shown: i,
			tone: this.tone,
			trackClass: e === void 0 ? "indeterminate" : "",
			min: 0,
			max: e === void 0 ? void 0 : this.max,
			now: e === void 0 ? void 0 : this.value,
			valueText: n && r ? `${n}, ${r}` : n,
			hasExtra: this.slots.has(),
			parts: this.parts
		});
	}
};
a("bk-progress", h);
export { h as BkProgress };
