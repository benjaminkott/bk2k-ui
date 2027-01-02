import "./look-DOEVNJBy.js";
import { at as e, c, lt as n } from "./base-BHYrK8c5.js";
// dist/i18n/parts/en/internal/counter.js
c("en", "internal/counter", {
	characterCount: "{count} / {max}",
	characterCountLabel: ({ max: e }) => e === "" ? {
		one: "{count} character",
		other: "{count} characters"
	} : "{count} of {max} characters",
	charactersLeft: {
		one: "{left} character left",
		other: "{left} characters left"
	}
});
var r = class {
	labelKey;
	leftKey;
	level = 0;
	live = "";
	visible = "";
	label = "";
	constructor(e = "characterCountLabel", c = "charactersLeft") {
		this.labelKey = e, this.leftKey = c;
	}
	update(e, c, n, r = !0) {
		let i = n != null && n >= 0 ? n : void 0, a = new Intl.NumberFormat(e.locale), o = a.format(c), s = i === void 0 ? "" : a.format(i), t = i == null || !(i >= 0) ? 0 : c >= i ? 2 : +(c >= Math.ceil(i * .9));
		if (this.visible = i === void 0 ? o : e.t("characterCount", {
			count: o,
			max: s
		}), this.label = e.t(this.labelKey, {
			count: o,
			max: s
		}), t > this.level && r) {
			let n = Math.max(0, i - c);
			this.live = e.t(this.leftKey, {
				count: n,
				left: a.format(n)
			});
		} else (t < this.level || !r) && (this.live = "");
		this.level = t;
	}
};
function i(c) {
	return e`<span class=${c.level === 2 ? "limit" : c.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${c.visible}</span>
    <span class="sr-only" id="counter">${c.label}</span><span class="sr-only" aria-live="polite">${c.live}</span>`;
}
var a = n`
  .foot-end { color: var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  .foot-end .warn { color: var(--bk-input-counter-warning-color, var(--bk-warning-text)); }
  .foot-end .limit { color: var(--bk-input-counter-limit-color, var(--bk-danger-text)); }
`;
export { a as n, i as r, r as t };
