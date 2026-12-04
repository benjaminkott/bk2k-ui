import { u as e } from "./define-ck1XlDEh.js";
import { n as t, t as n } from "./directive-CwRgozUW.js";
import { r } from "./directive-helpers-D32yKIIK.js";
// node_modules/lit-html/directives/keyed.js
var i = n(class extends t {
	constructor() {
		super(...arguments), this.key = e;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (r(e), this.key = t), n;
	}
});
export { i as t };
