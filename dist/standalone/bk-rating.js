import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/i18n-CVGeNNBO.js";
import { t as i } from "./chunks/define-CzVPD4Zi.js";
import { t as a } from "./chunks/styles-DwSR-9a3.js";
import { i as o, n as s, r as c, t as l } from "./chunks/stars-BN9M_9Q1.js";
import "./chunks/bk-icon-DssFsNuB.js";
import "./chunks/star-BV5ZdPSf.js";
// dist/components/bk-rating.js
var u = class extends t {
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
	i18n = new r(this);
	constructor() {
		super(), this.value = 0, this.max = 5, this.icon = "star", this.size = "md", l();
	}
	static styles = [
		a,
		o,
		n`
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
		let t = this.cap, n = this.shown, r = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 2 }), i = this.label || this.i18n.t("ratedOf", {
			value: r.format(n),
			max: r.format(t)
		}), a = c(this.icon);
		return e`<span class="stars" part="stars" role="img" aria-label=${i}>${Array.from({ length: t }, (t, r) => e`<span class="star" part="star">${s(a, Math.max(0, Math.min(1, n - r)))}</span>`)}</span>`;
	}
};
i("bk-rating", u);
export { u as BkRating };
