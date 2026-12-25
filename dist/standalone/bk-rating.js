import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as e } from "./chunks/i18n-PfFKELlG.js";
import { t as o } from "./chunks/define-WfZfIn-y.js";
import { t as s } from "./chunks/styles-BFPFCrrC.js";
import { i, n, r, t as d } from "./chunks/stars-L7hBDnnt.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./chunks/star-C5cuZiJf.js";
// dist/i18n/parts/load/components/bk-rating.js
l("en", "components/bk-rating", { ratedOf: "Rated {value} out of {max}" }), c("components/bk-rating", { de: () => import("./chunks/bk-rating-D_WYDOZo.js") });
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
	i18n = new e(this);
	constructor() {
		super(), this.value = 0, this.max = 5, this.icon = "star", this.size = "md", d();
	}
	static styles = [
		s,
		i,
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
		let t = this.cap, u = this.shown, c = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 2 }), l = this.label || this.i18n.t("ratedOf", {
			value: c.format(u),
			max: c.format(t)
		}), e = r(this.icon);
		return a`<span class="stars" part="stars" role="img" aria-label=${l}>${Array.from({ length: t }, (t, c) => a`<span class="star" part="star">${n(e, Math.max(0, Math.min(1, u - c)))}</span>`)}</span>`;
	}
};
o("bk-rating", f);
export { f as BkRating };
