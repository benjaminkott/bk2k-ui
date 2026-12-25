import { a, u as t } from "./lit-CE6ENMV5.js";
import { c, l as r } from "./i18n-D3y5_9G0.js";
// dist/i18n/parts/load/internal/counter.js
r("en", "internal/counter", {
	characterCount: "{count} / {max}",
	characterCountLabel: ({ max: a }) => a === "" ? {
		one: "{count} character",
		other: "{count} characters"
	} : "{count} of {max} characters",
	charactersLeft: {
		one: "{left} character left",
		other: "{left} characters left"
	}
}), c("internal/counter", { de: () => import("./counter-CtbstBgQ.js") });
var i = class {
	labelKey;
	leftKey;
	level = 0;
	live = "";
	visible = "";
	label = "";
	constructor(a = "characterCountLabel", t = "charactersLeft") {
		this.labelKey = a, this.leftKey = t;
	}
	update(a, t, c, r = !0) {
		let i = c != null && c >= 0 ? c : void 0, e = new Intl.NumberFormat(a.locale), o = e.format(t), s = i === void 0 ? "" : e.format(i), n = i == null || !(i >= 0) ? 0 : t >= i ? 2 : +(t >= Math.ceil(i * .9));
		if (this.visible = i === void 0 ? o : a.t("characterCount", {
			count: o,
			max: s
		}), this.label = a.t(this.labelKey, {
			count: o,
			max: s
		}), n > this.level && r) {
			let c = Math.max(0, i - t);
			this.live = a.t(this.leftKey, {
				count: c,
				left: e.format(c)
			});
		} else (n < this.level || !r) && (this.live = "");
		this.level = n;
	}
};
function e(t) {
	return a`<span class=${t.level === 2 ? "limit" : t.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${t.visible}</span>
    <span class="sr-only" id="counter">${t.label}</span><span class="sr-only" aria-live="polite">${t.live}</span>`;
}
var o = t`
  .foot-end { color: var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  .foot-end .warn { color: var(--bk-input-counter-warning-color, var(--bk-warning-text)); }
  .foot-end .limit { color: var(--bk-input-counter-limit-color, var(--bk-danger-text)); }
`;
export { o as n, e as r, i as t };
