import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { K as e, Y as o, _ as l, c, ct as s, it as a, t } from "./chunks/base-s3v2ML2a.js";
import { i, n, r, t as u } from "./chunks/stars-B6y25se1.js";
import "./chunks/common-_JV9Pund.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/i18n/parts/en/components/bk-rating.js
c("en", "components/bk-rating", { ratedOf: "Rated {value} out of {max}" });
// dist/components/bk-rating.js
var d = class extends o {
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
	i18n = new t(this);
	constructor() {
		super(), this.value = 0, this.max = 5, this.icon = "star", this.size = "md", u();
	}
	static styles = [
		l,
		i,
		s`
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
		let e = this.cap, o = this.shown, l = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 2 }), c = this.label || this.i18n.t("ratedOf", {
			value: l.format(o),
			max: l.format(e)
		}), s = r(this.icon);
		return a`<span class="stars" part="stars" role="img" aria-label=${c}>${Array.from({ length: e }, (e, l) => a`<span class="star" part="star">${n(s, Math.max(0, Math.min(1, o - l)))}</span>`)}</span>`;
	}
};
e("bk-rating", d);
export { d as BkRating };
