import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Y as o, _ as n, c, ct as i, it as l, t, tt as s } from "./chunks/base-BmP-RTiA.js";
import { v as r } from "./chunks/parts-Ck7O1K0a.js";
import { a, t as u } from "./chunks/common-CB91Ehn2.js";
// dist/i18n/parts/en/components/bk-scale.js
c("en", "components/bk-scale", {
	meter: "Meter",
	scaleEmpty: "No value",
	scaleGoal: "{value}, goal {goal}",
	scaleStale: "{value}, out of date"
});
// dist/components/bk-scale.js
var d = class extends o {
	static properties = {
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		goal: { type: Number },
		tolerance: { type: Number },
		hold: { type: Number },
		active: {
			type: Boolean,
			reflect: !0
		},
		stale: {
			type: Boolean,
			reflect: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		major: { type: Number },
		minor: { type: Number },
		label: {},
		showValue: {
			type: Boolean,
			attribute: "show-value"
		},
		valueText: { attribute: "value-text" },
		formatOptions: {
			attribute: !1,
			hasChanged: a
		}
	};
	internals = this.attachInternals();
	i18n = new t(this);
	reachedGoal;
	constructor() {
		super(), this.value = 0, this.min = 0, this.max = 100, this.tolerance = 0, this.hold = 0, this.active = !1, this.stale = !1, this.size = "md", this.label = "", this.showValue = !1;
	}
	static styles = [n, i`
    :host { display: block; overflow-x: clip; --_bk-scale-h: var(--bk-scale-tick-height, var(--bk-space-3)); --_bk-scale-p: var(--bk-scale-pointer, var(--bk-text)); --_bk-scale-size: var(--bk-scale-pointer-size, var(--bk-space-3)); }
    :host(:state(goal)) { --_bk-scale-p: var(--bk-scale-pointer, var(--bk-warning-text)); }
    :host(:state(reached)) { --_bk-scale-p: var(--bk-scale-pointer, var(--bk-success-text)); }
    .head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--bk-space-inline); margin-block-end: var(--bk-space-1-5); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); color: var(--bk-scale-label-color, var(--bk-text-muted)); }
    :host([active]) .head, :host([active]) .value { color: var(--bk-scale-active-color, var(--bk-accent-text)); }
    .value { color: var(--bk-scale-value-color, var(--bk-text)); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; white-space: nowrap; }
    :host([stale]) .value { color: var(--bk-text-muted); }
    /* Room at the sides for half a number and half the pointer. */
    .track { position: relative; margin-inline: var(--bk-space-4); padding-block-start: var(--bk-space-3); }
    .ticks { position: relative; block-size: var(--_bk-scale-h); }
    .tick { position: absolute; inset-block-end: 0; inset-inline-start: calc(var(--_bk-scale-at) * (100% - var(--bk-border-width))); inline-size: var(--bk-border-width); block-size: round(calc(var(--_bk-scale-h) * 0.5), 1px); background: var(--bk-scale-tick, var(--bk-line-strong)); }
    .tick.major { block-size: 100%; background: var(--bk-scale-major-tick, var(--bk-text-muted)); }
    .zone {
      position: absolute; inset-block: 0; inset-inline-start: calc(var(--_bk-scale-from) * 100%); inline-size: calc((var(--_bk-scale-to) - var(--_bk-scale-from)) * 100%);
      background: var(--bk-scale-zone-bg, var(--bk-success-soft)); border-inline: var(--bk-indicator-width) solid var(--bk-scale-zone-border, var(--bk-success-solid));
    }
    /* The box is as wide as the scale and moves by its own width: only the compositor works while the value changes. */
    .pointer { position: absolute; inset-block-start: 0; inset-inline: 0; block-size: var(--bk-space-2-5); pointer-events: none; translate: calc(var(--_bk-scale-dir, 1) * var(--_bk-scale-now) * 100%) 0; transition: translate var(--bk-duration) var(--bk-ease); }
    :host(:dir(rtl)) { --_bk-scale-dir: -1; }
    .pointer::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: calc(var(--_bk-scale-size) / -2); inline-size: var(--_bk-scale-size); background: var(--_bk-scale-p); clip-path: polygon(0 0, 100% 0, 50% 100%); transition: background-color var(--bk-duration); }
    /* Out of date: a hollow pointer, so the colour is not the only sign. */
    :host([stale]) { --_bk-scale-p: var(--bk-scale-pointer, var(--bk-text-muted)); }
    :host([stale]) .pointer::before { clip-path: polygon(evenodd, 0 0, 100% 0, 50% 100%, 0 0, 25% 15%, 75% 15%, 50% 65%, 25% 15%); }
    :host([size="sm"]) { --_bk-scale-h: var(--bk-scale-tick-height, var(--bk-space-2)); --_bk-scale-size: var(--bk-scale-pointer-size, var(--bk-space-2-5)); }
    :host([size="sm"]) .head { font-size: var(--bk-text-xs); margin-block-end: var(--bk-space-1); }
    :host([size="sm"]) .track { margin-inline: var(--bk-space-1-5); padding-block-start: var(--bk-space-2-5); }
    :host([size="sm"]) .pointer { block-size: var(--bk-space-2); }
    :host([size="lg"]) { --_bk-scale-h: var(--bk-scale-tick-height, var(--bk-space-5)); --_bk-scale-size: var(--bk-scale-pointer-size, var(--bk-space-4)); }
    :host([size="lg"]) .head { font-size: var(--bk-type-lead); }
    :host([size="lg"]) .track { padding-block-start: var(--bk-space-4); }
    :host([size="lg"]) .pointer { block-size: var(--bk-space-3); }
    .texts { position: relative; block-size: var(--bk-line-height-body); margin-block-start: var(--bk-space-1); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-scale-text-color, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    :host([size="lg"]) .texts { font-size: var(--bk-type-body); }
    .text { position: absolute; inset-inline-start: calc(var(--_bk-scale-at) * 100%); inline-size: 0; display: flex; justify-content: center; white-space: nowrap; }
    @media (forced-colors: active) { .tick { background: CanvasText; } .zone { border-color: Highlight; } .pointer::before { background: CanvasText; forced-color-adjust: none; } }
  `];
	get lo() {
		return Math.min(this.min, this.max);
	}
	get hi() {
		return Math.max(this.min, this.max);
	}
	get hasGoal() {
		return typeof this.goal == "number" && Number.isFinite(this.goal);
	}
	get room() {
		return this.tolerance > 0 ? this.tolerance : (this.hi - this.lo) / 20;
	}
	get hasValue() {
		return typeof this.value == "number" && Number.isFinite(this.value);
	}
	get reached() {
		if (!this.hasGoal || !this.hasValue || this.stale) return !1;
		let e = this.reachedGoal === this.goal && this.hold > 0 ? this.hold : 0;
		return Math.abs(this.value - this.goal) <= this.room + e + 1e-9;
	}
	share(e) {
		return this.hi > this.lo ? Math.min(1, Math.max(0, (e - this.lo) / (this.hi - this.lo))) : 0;
	}
	willUpdate(e) {
		super.willUpdate(e), r(this, { "--_bk-scale-now": String(this.share(this.hasValue ? this.value : this.lo)) }), this.reachedGoal = this.reached ? this.goal : void 0;
		for (let [e, o] of [["goal", this.hasGoal], ["reached", this.reached]]) o ? this.internals.states.add(e) : this.internals.states.delete(e);
	}
	steps(e) {
		if (!(e > 0) || (this.hi - this.lo) / e > 200) return [];
		let o = this.lo <= 0 && this.hi >= 0 ? 0 : this.lo, n = e / 1e3, c = [];
		for (let i = Math.ceil((this.lo - o - n) / e); o + i * e <= this.hi + n; i++) c.push(o + i * e);
		return c;
	}
	render() {
		let e = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? { maximumFractionDigits: 2 }), o = this.label || this.getAttribute("aria-label") || this.i18n.t("meter"), n = this.valueText ?? (this.hasValue ? e.format(this.value) : "–"), c = this.hasValue ? this.stale ? this.i18n.t("scaleStale", { value: n }) : n : this.i18n.t("scaleEmpty"), i = this.major && this.major > 0 ? this.major : (this.hi - this.lo) / 4, t = this.steps(i), r = this.hasGoal ? e.format(this.goal) : void 0, a = this.steps(this.minor && this.minor > 0 ? this.minor : i / 5).filter((e) => !t.some((o) => Math.abs(o - e) < i / 50)), d = r === void 0 ? c : this.i18n.t("scaleGoal", {
			value: c,
			goal: r
		}), f = (e) => ({ "--_bk-scale-at": String(this.share(e)) });
		return l`
      ${this.label || this.showValue ? l`<div class="head" part="label"><span id="label">${this.label}</span>${this.showValue ? l`<span class="value" part="value" aria-hidden="true">${n}</span>` : s}</div>` : s}
      <div class="track" part="track" role=${this.hasValue ? "meter" : "img"} aria-label=${this.hasValue ? o : `${o}: ${d}`}
        aria-valuemin=${this.hasValue ? this.lo : s} aria-valuemax=${this.hasValue ? this.hi : s} aria-current=${this.active ? "true" : s}
        aria-valuenow=${this.hasValue ? Math.min(this.hi, Math.max(this.lo, this.value)) : s} aria-valuetext=${this.hasValue ? d : s}>
        <div class="ticks">
          ${r === void 0 ? s : l`<span class="zone" part="zone" style=${u({
			"--_bk-scale-from": String(this.share(this.goal - this.room)),
			"--_bk-scale-to": String(this.share(this.goal + this.room))
		})}></span>`}
          ${a.map((e) => l`<span class="tick" style=${u(f(e))}></span>`)}${t.map((e) => l`<span class="tick major" style=${u(f(e))}></span>`)}
        </div>
        ${this.hasValue ? l`<span class="pointer" part="pointer"></span>` : s}
        ${this.size === "sm" ? s : l`<div class="texts" aria-hidden="true">${r === void 0 ? t.map((o) => l`<span class="text" part="text" style=${u(f(o))}>${e.format(Object.is(o, -0) ? 0 : o)}</span>`) : l`<span class="text" part="text" style=${u(f(this.goal))}>${r}</span>`}</div>`}
      </div>`;
	}
};
e("bk-scale", d);
export { d as BkScale };
