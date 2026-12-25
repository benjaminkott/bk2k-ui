import "./chunks/tokens-yUStV4Ic.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-C1_30Ewy.js";
import { t as i } from "./chunks/styles-BFPFCrrC.js";
// dist/components/bk-carousel-item.js
var e = class extends t {
	static properties = { label: {} };
	internals = this.attachInternals();
	position = "";
	constructor() {
		super(), this.internals.role = "tabpanel", this.internals.ariaRoleDescription = "slide";
	}
	static styles = [i, n`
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
r("bk-carousel-item", e);
export { e as BkCarouselItem };
