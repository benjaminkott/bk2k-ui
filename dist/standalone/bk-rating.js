import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { c as r, l as i, t as a } from "./chunks/i18n-BcvrIcOe.js";
import { t as o } from "./chunks/define-BvAAyfAu.js";
import { t as s } from "./chunks/styles-DasXxGNe.js";
import { i as c, n as l, r as u, t as d } from "./chunks/stars-CgeB4o8C.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./chunks/star-BV5ZdPSf.js";
// dist/i18n/parts/load/components/bk-rating.js
i("en", "components/bk-rating", { ratedOf: "Rated {value} out of {max}" }), r("components/bk-rating", { de: () => import("./chunks/bk-rating-xx0zTFdG.js") });
// dist/components/bk-rating.js
var f = class extends t {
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
	i18n = new a(this);
	constructor() {
		super(), this.value = 0, this.max = 5, this.icon = "star", this.size = "md", d();
	}
	static styles = [
		s,
		c,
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
		}), a = u(this.icon);
		return e`<span class="stars" part="stars" role="img" aria-label=${i}>${Array.from({ length: t }, (t, r) => e`<span class="star" part="star">${l(a, Math.max(0, Math.min(1, n - r)))}</span>`)}</span>`;
	}
};
o("bk-rating", f);
export { f as BkRating };
