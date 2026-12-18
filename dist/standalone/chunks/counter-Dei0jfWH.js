import { a as e, u as t } from "./lit-DhzMfPbw.js";
import { c as n, l as r } from "./i18n-Bkei1H2i.js";
// dist/i18n/parts/load/internal/counter.js
r("en", "internal/counter", {
	characterCount: "{count} / {max}",
	characterCountLabel: ({ max: e }) => e === "" ? {
		one: "{count} character",
		other: "{count} characters"
	} : "{count} of {max} characters",
	charactersLeft: {
		one: "{left} character left",
		other: "{left} characters left"
	}
}), n("internal/counter", { de: () => import("./counter-DPDysrnN.js") });
function i(e, t) {
	return t == null || !(t >= 0) ? 0 : e >= t ? 2 : +(e >= Math.ceil(t * .9));
}
var a = class {
	labelKey;
	leftKey;
	level = 0;
	live = "";
	visible = "";
	label = "";
	constructor(e = "characterCountLabel", t = "charactersLeft") {
		this.labelKey = e, this.leftKey = t;
	}
	update(e, t, n, r = !0) {
		let a = n != null && n >= 0 ? n : void 0, o = new Intl.NumberFormat(e.locale), s = o.format(t), c = a === void 0 ? "" : o.format(a), l = i(t, a);
		if (this.visible = a === void 0 ? s : e.t("characterCount", {
			count: s,
			max: c
		}), this.label = e.t(this.labelKey, {
			count: s,
			max: c
		}), l > this.level && r) {
			let n = Math.max(0, a - t);
			this.live = e.t(this.leftKey, {
				count: n,
				left: o.format(n)
			});
		} else (l < this.level || !r) && (this.live = "");
		this.level = l;
	}
};
function o(t) {
	return e`<span class=${t.level === 2 ? "limit" : t.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${t.visible}</span>
    <span class="sr-only" id="counter">${t.label}</span><span class="sr-only" aria-live="polite">${t.live}</span>`;
}
var s = t`
  .foot-end { color: var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  .foot-end .warn { color: var(--bk-input-counter-warning-color, var(--bk-warning-text)); }
  .foot-end .limit { color: var(--bk-input-counter-limit-color, var(--bk-danger-text)); }
`;
export { s as n, o as r, a as t };
