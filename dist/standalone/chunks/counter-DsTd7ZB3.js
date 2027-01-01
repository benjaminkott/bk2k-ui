import "./look-DOEVNJBy.js";
import { c, ct as t, it as n } from "./base-s3v2ML2a.js";
// dist/i18n/parts/en/internal/counter.js
c("en", "internal/counter", {
	characterCount: "{count} / {max}",
	characterCountLabel: ({ max: c }) => c === "" ? {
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
	constructor(c = "characterCountLabel", t = "charactersLeft") {
		this.labelKey = c, this.leftKey = t;
	}
	update(c, t, n, r = !0) {
		let i = n != null && n >= 0 ? n : void 0, a = new Intl.NumberFormat(c.locale), o = a.format(t), s = i === void 0 ? "" : a.format(i), e = i == null || !(i >= 0) ? 0 : t >= i ? 2 : +(t >= Math.ceil(i * .9));
		if (this.visible = i === void 0 ? o : c.t("characterCount", {
			count: o,
			max: s
		}), this.label = c.t(this.labelKey, {
			count: o,
			max: s
		}), e > this.level && r) {
			let n = Math.max(0, i - t);
			this.live = c.t(this.leftKey, {
				count: n,
				left: a.format(n)
			});
		} else (e < this.level || !r) && (this.live = "");
		this.level = e;
	}
};
function i(c) {
	return n`<span class=${c.level === 2 ? "limit" : c.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${c.visible}</span>
    <span class="sr-only" id="counter">${c.label}</span><span class="sr-only" aria-live="polite">${c.live}</span>`;
}
var a = t`
  .foot-end { color: var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  .foot-end .warn { color: var(--bk-input-counter-warning-color, var(--bk-warning-text)); }
  .foot-end .limit { color: var(--bk-input-counter-limit-color, var(--bk-danger-text)); }
`;
export { a as n, i as r, r as t };
