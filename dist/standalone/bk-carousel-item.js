import "./chunks/tokens-B-dk20vn.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as n } from "./chunks/styles-BzahBZEO.js";
// dist/components/bk-carousel-item.js
var e = class extends i {
	static properties = { label: {} };
	internals = this.attachInternals();
	position = "";
	constructor() {
		super(), this.internals.role = "tabpanel", this.internals.ariaRoleDescription = "slide";
	}
	static styles = [n, r`
    :host { display: block; flex: 0 0 var(--bk-carousel-item-size, 100%); min-inline-size: 0; scroll-snap-align: start; scroll-snap-stop: always; align-self: var(--bk-carousel-item-align, start); }
    /* With align stretch the slides are as high as the highest: a single child (a card) fills its slide. */
    ::slotted(:only-child) { block-size: 100%; }
  `];
	setPosition(a) {
		this.position = a, this.syncName();
	}
	syncName() {
		this.internals.ariaLabel = this.label ? `${this.label}, ${this.position}` : this.position;
	}
	updated() {
		this.syncName();
	}
	render() {
		return a`<slot></slot>`;
	}
};
t("bk-carousel-item", e);
export { e as BkCarouselItem };
