import "./chunks/look-DOEVNJBy.js";
import { K as e, Y as t, _ as n, ct as r, it as i } from "./chunks/base-s3v2ML2a.js";
// dist/components/bk-carousel-item.js
var a = class extends t {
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
		return i`<slot></slot>`;
	}
};
e("bk-carousel-item", a);
export { a as BkCarouselItem };
