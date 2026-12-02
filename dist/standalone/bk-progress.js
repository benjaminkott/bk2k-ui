import { f as e, o as t, p as n, s as r, t as i, u as a } from "./chunks/define-D5nfJz_H.js";
import { t as o } from "./chunks/i18n-CzvfUhTl.js";
import { n as s, t as c } from "./chunks/bar-BeH-UJld.js";
import { t as l } from "./chunks/styles-D8KtnTo9.js";
import { t as u } from "./chunks/slots-CS9tU4ID.js";
import { n as d } from "./chunks/format-C0w17pfR.js";
// dist/components/bk-progress.js
var f = class extends t {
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
		unit: {}
	};
	constructor() {
		super(), this.max = 100, this.label = "", this.showValue = !1, this.hideLabel = !1, this.tone = "accent", this.size = "md", this.variant = "bar";
	}
	static styles = [
		l,
		c("progress"),
		n`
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
    .rlabel { display: grid; gap: var(--bk-space-0); min-width: 0; font-size: var(--bk-type-small); color: var(--bk-progress-label-color, var(--bk-text)); }
    @media (forced-colors: active) { .rtrack { stroke: GrayText; } .rfill { stroke: Highlight; } }
  `
	];
	i18n = new o(this);
	slots = new u(this);
	get pct() {
		if (!(this.value === void 0 || this.value === null || Number.isNaN(this.value))) return Math.min(1, Math.max(0, this.value / (this.max || 100)));
	}
	willUpdate(e) {
		(e.has("value") || e.has("max")) && this.style.setProperty("--_bk-bar-p", String(this.pct ?? 0));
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
	renderRing(t, n, i) {
		let o = this.hideLabel ? "" : this.label;
		return a`<div class="ringrow">
      <div class="ring ${this.tone} ${t === void 0 ? "indeterminate" : ""}" part="track" role="progressbar"
        aria-labelledby=${o ? "label" : r} aria-label=${o ? r : this.hideLabel && this.label || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${t === void 0 ? r : this.max} aria-valuenow=${t === void 0 ? r : this.value ?? r}
        aria-valuetext=${i ?? r}>
        ${e`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.showValue && n ? a`<span class="rvalue" aria-hidden="true">${n}</span>` : r}
      </div>
      ${o || this.slots.has() ? a`<div class="rlabel"><span id="label" part="label">${o}</span><span class="extra" ?hidden=${!this.slots.has()}><slot></slot></span></div>` : r}
    </div>`;
	}
	render() {
		let e = this.pct, t = e === void 0 ? void 0 : d(this.i18n.locale, e), n = e === void 0 ? void 0 : this.amount() ?? t;
		return this.variant === "ring" ? this.renderRing(e, t, n) : s({
			role: "progressbar",
			label: this.hideLabel ? "" : this.label,
			fallbackName: this.hideLabel && this.label || this.i18n.t("progress"),
			shown: this.showValue ? n : void 0,
			tone: this.tone,
			trackClass: e === void 0 ? "indeterminate" : "",
			min: 0,
			max: e === void 0 ? void 0 : this.max,
			now: e === void 0 ? void 0 : this.value,
			valueText: n,
			hasExtra: this.slots.has()
		});
	}
};
i("bk-progress", f);
export { f as BkProgress };
