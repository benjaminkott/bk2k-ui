import { i, n } from "./lit-CE6ENMV5.js";
import { n as e, r, t } from "./directive-CwRgozUW.js";
import { i as a, r as o } from "./directive-helpers-D1DWc3JQ.js";
// node_modules/lit-html/directives/live.js
var s = t(class extends e {
	constructor(i) {
		if (super(i), i.type !== r.PROPERTY && i.type !== r.ATTRIBUTE && i.type !== r.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!a(i)) throw Error("`live` bindings can only contain a single expression");
	}
	render(i) {
		return i;
	}
	update(e, [t]) {
		if (t === i || t === n) return t;
		let a = e.element, s = e.name;
		if (e.type === r.PROPERTY) {
			if (t === a[s]) return i;
		} else if (e.type === r.BOOLEAN_ATTRIBUTE) {
			if (!!t === a.hasAttribute(s)) return i;
		} else if (e.type === r.ATTRIBUTE && a.getAttribute(s) === t + "") return i;
		return o(e), t;
	}
});
export { s as t };
