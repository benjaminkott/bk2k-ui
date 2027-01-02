import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { X as e, _ as o, at as l, c, lt as s, q as a, t } from "./chunks/base-BHYrK8c5.js";
import { i, n, r, t as u } from "./chunks/stars-BQCquihw.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-rating.js
c("en", "components/bk-rating", { ratedOf: "Rated {value} out of {max}" });
// dist/components/bk-rating.js
var d = class extends e {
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
		o,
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
		let e = this.cap, o = this.shown, c = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 2 }), s = this.label || this.i18n.t("ratedOf", {
			value: c.format(o),
			max: c.format(e)
		}), a = r(this.icon);
		return l`<span class="stars" part="stars" role="img" aria-label=${s}>${Array.from({ length: e }, (e, c) => l`<span class="star" part="star">${n(a, Math.max(0, Math.min(1, o - c)))}</span>`)}</span>`;
	}
};
a("bk-rating", d);
export { d as BkRating };
