import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-CPJ_o_GO.js";
import { t as i } from "./chunks/styles-Bz8F79EW.js";
// dist/components/bk-carousel-item.js
var a = class extends n {
	static properties = { label: {} };
	internals = this.attachInternals();
	position = "";
	constructor() {
		super(), this.internals.role = "tabpanel", this.internals.ariaRoleDescription = "slide";
	}
	static styles = [i, t`
    :host { display: block; flex: 0 0 var(--bk-carousel-item-size, 100%); min-inline-size: 0; scroll-snap-align: start; scroll-snap-stop: always; align-self: var(--bk-carousel-item-align, start); }
    /* With align stretch the slides are as high as the highest: a single child (a card) fills its slide. */
    ::slotted(:only-child) { block-size: 100%; }
  `];
	setPosition(e) {
		this.position = e, this.syncName();
	}
	syncName() {
		this.internals.ariaLabel = this.label ? `${this.label}, ${this.position}` : this.position;
	}
	updated() {
		this.syncName();
	}
	render() {
		return e`<slot></slot>`;
	}
};
r("bk-carousel-item", a);
export { a as BkCarouselItem };
