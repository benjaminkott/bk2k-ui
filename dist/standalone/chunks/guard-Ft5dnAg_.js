import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { rt as e } from "./base-s3v2ML2a.js";
import { n, r } from "./common-_JV9Pund.js";
// node_modules/lit-html/directives/guard.js
var t = {}, i = n(class extends r {
	constructor() {
		super(...arguments), this.ot = t;
	}
	render(e, n) {
		return n();
	}
	update(n, [r, t]) {
		if (Array.isArray(r)) {
			if (Array.isArray(this.ot) && this.ot.length === r.length && r.every((e, n) => e === this.ot[n])) return e;
		} else if (this.ot === r) return e;
		return this.ot = Array.isArray(r) ? Array.from(r) : r, this.render(r, t);
	}
});
export { i as t };
