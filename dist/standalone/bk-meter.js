import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-YuB8hGS8.js";
import { K as e, W as t, Y as d, _ as r, c, ct as a, it as o, t as s, tt as i } from "./chunks/base-DaKMC_vQ.js";
import { S as l, v as u } from "./chunks/parts-QQiPdDw7.js";
import { n, t as f } from "./chunks/bar-DGfYPIuG.js";
// dist/i18n/parts/en/components/bk-meter.js
c("en", "components/bk-meter", { meter: "Meter" });
// dist/components/bk-meter.js
function p(e) {
	let t = e.min ?? 0, d = Math.max(t, e.max ?? 1), r = Math.min(d, Math.max(t, e.value)), c = Math.min(d, Math.max(t, e.low ?? t)), a = Math.min(d, Math.max(c, e.high ?? d)), o = Math.min(d, Math.max(t, e.optimum ?? (t + d) / 2));
	return o < c ? r < c ? "success" : r <= a ? "warning" : "danger" : o > a ? r > a ? "success" : r >= c ? "warning" : "danger" : r < c || r > a ? "warning" : "success";
}
var m = class extends d {
	static properties = {
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		low: { type: Number },
		high: { type: Number },
		optimum: { type: Number },
		mark: { type: Number },
		markText: { attribute: "mark-text" },
		tone: { reflect: !0 },
		label: {},
		showValue: {
			type: Boolean,
			attribute: "show-value"
		},
		valueText: { attribute: "value-text" },
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals = this.attachInternals();
	i18n = new s(this);
	slots = new t(this);
	constructor() {
		super(), this.value = 0, this.min = 0, this.max = 1, this.label = "", this.showValue = !1, this.size = "md", this.variant = "bar";
	}
	static styles = [
		r,
		f("meter"),
		a`
    .rail { position: relative; }
    /* The mark: a slim pill, higher than the bar, in a gap that the mask cuts out of the bar. The gap shows the surface
       below, whatever its colour. The pill stays inside the bar at both ends, on whole pixels. */
    :host(:state(mark)) {
      --_bk-meter-mark-w: var(--bk-meter-mark-width, var(--bk-indicator-width));
      --_bk-meter-mark-x: round(calc((100% - var(--_bk-meter-mark-w)) * var(--_bk-bar-mark-p)), 1px);
      --_bk-meter-mark-gap: var(--bk-meter-mark-gap, var(--bk-space-0));
      --_bk-meter-mark-to: right;
    }
    :host(:state(mark):dir(rtl)) { --_bk-meter-mark-to: left; }
    :host(:state(mark)) .track {
      mask: linear-gradient(to var(--_bk-meter-mark-to),
        currentColor calc(var(--_bk-meter-mark-x) - var(--_bk-meter-mark-gap)), transparent 0,
        transparent calc(var(--_bk-meter-mark-x) + var(--_bk-meter-mark-w) + var(--_bk-meter-mark-gap)), currentColor 0);
    }
    .mark {
      position: absolute; inset-block: calc(-1 * var(--bk-space-0) - var(--bk-border-width)); inset-inline-start: var(--_bk-meter-mark-x);
      inline-size: var(--_bk-meter-mark-w); border-radius: var(--bk-radius-full);
      background: var(--bk-meter-mark, var(--bk-text)); pointer-events: none;
    }
    /* A soft tint of the fill from the start to the mark: what is left up to the mark. */
    .reach {
      position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: calc(var(--_bk-bar-mark-p) * 100%);
      background: var(--bk-meter-fill, var(--_bk-bar-fill)); opacity: var(--bk-meter-reach-opacity, 0.22);
    }
    /* The text is centred below its mark: its box starts at the nearer end of the bar and has the mark in its middle.
       A text that is wider than this box stays at that end, so it never leaves the bar. */
    .mark-row { display: flex; font-size: var(--bk-text-xs); color: var(--bk-meter-mark-text, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    :host(:state(mark-late)) .mark-row { justify-content: end; }
    #mark-text { min-inline-size: calc(min(var(--_bk-bar-mark-p), 1 - var(--_bk-bar-mark-p)) * 200%); max-inline-size: 100%; text-align: center; overflow-wrap: anywhere; }
    @media (forced-colors: active) { .mark { background: CanvasText; } .reach { display: none; } }
    :host([variant="ring"]) { display: inline-flex; vertical-align: middle; }
    .ring-wrap { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    .ring {
      --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-sm));
      flex: none; inline-size: var(--_bk-meter-size); block-size: var(--_bk-meter-size); border-radius: var(--bk-radius-full);
      background: conic-gradient(var(--bk-meter-fill, var(--_bk-bar-fill)) calc(var(--_bk-bar-p, 0) * 360deg), var(--bk-meter-track, var(--bk-track)) 0);
      /* The hole: a mask (only its alpha counts, so any opaque colour works). */
      mask: radial-gradient(farthest-side, transparent calc(100% - var(--bk-meter-ring-width, calc(var(--_bk-meter-size) / 5))), currentColor calc(100% - var(--bk-meter-ring-width, calc(var(--_bk-meter-size) / 5)) + var(--bk-border-width)));
    }
    /* The accent fill can be a gradient; the ring needs a colour. */
    .ring.accent { --_bk-bar-fill: var(--bk-meter-accent, var(--bk-accent-solid)); }
    :host([size="sm"]) .ring { --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-xs)); }
    :host([size="lg"]) .ring { --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-md)); }
    .ring-value { font-size: var(--bk-text-sm); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; color: var(--bk-meter-value-color, var(--_bk-meter-tone-text)); white-space: nowrap; }
    .ring-wrap.neutral { --_bk-meter-tone-text: var(--bk-meter-neutral-text, var(--bk-text-muted)); }
    .ring-wrap.accent { --_bk-meter-tone-text: var(--bk-meter-accent-text, var(--bk-accent-text)); }
    .ring-wrap.info { --_bk-meter-tone-text: var(--bk-meter-info-text, var(--bk-info-text)); }
    .ring-wrap.success { --_bk-meter-tone-text: var(--bk-meter-success-text, var(--bk-success-text)); }
    .ring-wrap.warning { --_bk-meter-tone-text: var(--bk-meter-warning-text, var(--bk-warning-text)); }
    .ring-wrap.danger { --_bk-meter-tone-text: var(--bk-meter-danger-text, var(--bk-danger-text)); }
    .ring-wrap.attention { --_bk-meter-tone-text: var(--bk-meter-attention-text, var(--bk-attention-text)); }
    @media (forced-colors: active) { .ring { background: conic-gradient(Highlight calc(var(--_bk-bar-p, 0) * 360deg), CanvasText 0); } }
  `
	];
	get range() {
		let e = Number.isFinite(this.min) ? this.min : 0, t = Number.isFinite(this.max) ? Math.max(e, this.max) : Math.max(e, 1), d = Math.min(t, Math.max(e, Number.isFinite(this.value) ? this.value : e)), r = (d) => t > e ? (Math.min(t, Math.max(e, d)) - e) / (t - e) : 0;
		return {
			min: e,
			max: t,
			value: d,
			fraction: r(d),
			mark: typeof this.mark == "number" && Number.isFinite(this.mark) ? r(this.mark) : void 0
		};
	}
	get currentTone() {
		if (this.tone) return this.tone;
		let { min: e, max: t, value: d } = this.range;
		return p({
			value: d,
			min: e,
			max: t,
			low: this.low,
			high: this.high,
			optimum: this.optimum
		});
	}
	willUpdate(e) {
		if (![
			"value",
			"min",
			"max",
			"mark",
			"variant"
		].some((t) => e.has(t))) return;
		let { fraction: t, mark: d } = this.range;
		u(this, {
			"--_bk-bar-p": String(t),
			"--_bk-bar-mark-p": d === void 0 ? "" : String(d)
		});
		let r = d !== void 0 && this.variant !== "ring";
		for (let [e, t] of [["mark", r], ["mark-late", r && d > .5]]) t ? this.internals.states.add(e) : this.internals.states.delete(e);
	}
	text() {
		return this.valueText || l(this.i18n.locale, this.range.fraction);
	}
	render() {
		let { min: e, max: t, value: d } = this.range, r = this.text();
		if (this.variant === "ring") {
			let c = this.currentTone;
			return o`<span class="ring-wrap ${c}">
        <span class="ring ${c}" part="track" role="meter" aria-label=${this.label || this.getAttribute("aria-label") || this.i18n.t("meter")}
          aria-valuemin=${e} aria-valuemax=${t} aria-valuenow=${d} aria-valuetext=${r}></span>
        ${this.showValue ? o`<span class="ring-value" part="label" aria-hidden="true">${r}</span>` : i}
        <span ?hidden=${!this.slots.has()}><slot></slot></span>
      </span>`;
		}
		return n({
			role: "meter",
			label: this.label,
			fallbackName: this.getAttribute("aria-label") || this.i18n.t("meter"),
			shown: this.showValue ? r : void 0,
			tone: this.currentTone,
			min: e,
			max: t,
			now: d,
			valueText: r,
			hasExtra: this.slots.has(),
			mark: this.range.mark !== void 0,
			markText: this.markText
		});
	}
};
e("bk-meter", m);
export { m as BkMeter, p as meterTone };
