import { o as e, p as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { t as i } from "./chunks/styles-DK6FAWjz.js";
// dist/components/bk-carousel-item.js
var a = class extends e {
	static properties = { label: {} };
	internals = this.attachInternals();
	position = "";
	constructor() {
		super(), this.internals.role = "tabpanel", this.internals.ariaRoleDescription = "slide";
	}
	static styles = [i, t`
    :host { display: block; flex: 0 0 100%; min-inline-size: 0; scroll-snap-align: start; scroll-snap-stop: always; align-self: var(--bk-carousel-item-align, start); }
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
		return r`<slot></slot>`;
	}
};
n("bk-carousel-item", a);
export { a as BkCarouselItem };
