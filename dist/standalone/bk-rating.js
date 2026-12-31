import "./chunks/tokens-B-dk20vn.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { c, t as e } from "./chunks/i18n-CZhU98gG.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import { i as s, n, r, t as l } from "./chunks/stars-BnIwts91.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/star-C5cuZiJf.js";
// dist/i18n/parts/en/components/bk-rating.js
c("en", "components/bk-rating", { ratedOf: "Rated {value} out of {max}" });
// dist/components/bk-rating.js
var d = class extends i {
	static properties = {
		value: { type: Number },
		max: { type: Number },
		icon: {},
		label: {},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new e(this);
	constructor() {
		super(), this.value = 0, this.max = 5, this.icon = "star", this.size = "md", l();
	}
	static styles = [
		o,
		s,
		u`
    :host {
      display: inline-flex; vertical-align: top;
      --_bk-rating-size: var(--bk-rating-size, var(--bk-icon-md));
      --_bk-stars-empty: var(--bk-rating-empty, var(--bk-line-mid));
      --_bk-stars-filled: var(--bk-rating-fill, var(--bk-warning-solid));
    }
    :host([size="sm"]) { --_bk-rating-size: var(--bk-rating-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_bk-rating-size: var(--bk-rating-size, var(--bk-icon-lg)); }
    .stars { display: inline-flex; gap: var(--bk-rating-gap, var(--bk-space-0)); }
    .star { display: grid; flex: none; inline-size: var(--_bk-rating-size); block-size: var(--_bk-rating-size); --bk-icon-size: var(--_bk-rating-size); }
  `
	];
	get cap() {
		return Math.max(1, Math.floor(this.max) || 5);
	}
	get shown() {
		return Number.isFinite(this.value) ? Math.min(this.cap, Math.max(0, this.value)) : 0;
	}
	render() {
		let u = this.cap, i = this.shown, t = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 2 }), c = this.label || this.i18n.t("ratedOf", {
			value: t.format(i),
			max: t.format(u)
		}), e = r(this.icon);
		return a`<span class="stars" part="stars" role="img" aria-label=${c}>${Array.from({ length: u }, (u, t) => a`<span class="star" part="star">${n(e, Math.max(0, Math.min(1, i - t)))}</span>`)}</span>`;
	}
};
t("bk-rating", d);
export { d as BkRating };
