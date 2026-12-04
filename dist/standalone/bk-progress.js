import { g as e, h as t, l as n, p as r, t as i, u as a } from "./chunks/define-ck1XlDEh.js";
import { t as o } from "./chunks/i18n-CW5us3ys.js";
import { n as s, t as c } from "./chunks/bar-CG2S9Sie.js";
import { t as l } from "./chunks/styles-BeN4emrq.js";
import { t as u } from "./chunks/slots-CS9tU4ID.js";
import { n as d } from "./chunks/format-C0w17pfR.js";
// dist/components/bk-progress.js
var f = class extends n {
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
		tone: { reflect: !0 },
		size: { reflect: !0 },
		variant: { reflect: !0 },
		unit: {},
		eta: { type: Boolean }
	};
	constructor() {
		super(), this.max = 100, this.label = "", this.showValue = !1, this.hideLabel = !1, this.tone = "accent", this.size = "md", this.variant = "bar", this.eta = !1;
	}
	static styles = [
		l,
		c("progress"),
		e`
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
	i18n = new o(this);
	slots = new u(this);
	get pct() {
		if (!(this.value === void 0 || this.value === null || Number.isNaN(this.value))) return Math.min(1, Math.max(0, this.value / (this.max || 100)));
	}
	start;
	willUpdate(e) {
		if ((e.has("value") || e.has("max")) && this.style?.setProperty("--_bk-bar-p", String(this.pct ?? 0)), e.has("value")) {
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
		} catch {
			return;
		}
	}
	renderRing(e, n, i, o) {
		let s = this.hideLabel ? "" : this.label;
		return r`<div class="ringrow">
      <div class="ring ${this.tone} ${e === void 0 ? "indeterminate" : ""}" part="track" role="progressbar"
        aria-labelledby=${s ? "label" : a} aria-label=${s ? a : this.hideLabel && this.label || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${e === void 0 ? a : this.max} aria-valuenow=${e === void 0 ? a : this.value ?? a}
        aria-valuetext=${i === void 0 ? a : o ? `${i}, ${o}` : i}>
        ${t`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.showValue && n ? r`<span class="rvalue" aria-hidden="true">${n}</span>` : a}
      </div>
      ${s || o || this.slots.has() ? r`<div class="rlabel"><span id="label" part="label">${s}</span>${o ? r`<span class="reta" aria-hidden="true">${o}</span>` : a}<span class="extra" ?hidden=${!this.slots.has()}><slot></slot></span></div>` : a}
    </div>`;
	}
	render() {
		let e = this.pct, t = e === void 0 ? void 0 : d(this.i18n.locale, e), n = e === void 0 ? void 0 : this.amount() ?? t, r = this.timeLeft();
		if (this.variant === "ring") return this.renderRing(e, t, n, r);
		let i = [this.showValue ? n : void 0, r].filter(Boolean).join(" · ") || void 0;
		return s({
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
			hasExtra: this.slots.has()
		});
	}
};
i("bk-progress", f);
export { f as BkProgress };
