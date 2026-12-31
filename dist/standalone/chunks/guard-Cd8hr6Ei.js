import { i } from "./lit-CE6ENMV5.js";
import { n, t } from "./directive-CwRgozUW.js";
// node_modules/lit-html/directives/guard.js
var r = {}, e = t(class extends n {
	constructor() {
		super(...arguments), this.ot = r;
	}
	render(i, n) {
		return n();
	}
	update(n, [t, r]) {
		if (Array.isArray(t)) {
			if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((i, n) => i === this.ot[n])) return i;
		} else if (this.ot === t) return i;
		return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, r);
	}
});
export { e as t };
