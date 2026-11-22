import { c as e, o as t } from "./define-DuHOzgPA.js";
import { n, r, t as i } from "./directive-CwRgozUW.js";
import { i as a, r as o } from "./directive-helpers-DGTkdtDU.js";
// node_modules/lit-html/directives/live.js
var s = i(class extends n {
	constructor(e) {
		if (super(e), e.type !== r.PROPERTY && e.type !== r.ATTRIBUTE && e.type !== r.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!a(e)) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(n, [i]) {
		if (i === e || i === t) return i;
		let a = n.element, s = n.name;
		if (n.type === r.PROPERTY) {
			if (i === a[s]) return e;
		} else if (n.type === r.BOOLEAN_ATTRIBUTE) {
			if (!!i === a.hasAttribute(s)) return e;
		} else if (n.type === r.ATTRIBUTE && a.getAttribute(s) === i + "") return e;
		return o(n), i;
	}
});
export { s as t };
