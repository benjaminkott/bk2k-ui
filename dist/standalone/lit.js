import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { at as e, it as a, nt as c, rt as l, st as s } from "./chunks/base-BHYrK8c5.js";
import { t } from "./chunks/repeat-DW1Vh5Je.js";
import { f as o } from "./chunks/parts-wdcVs4U-.js";
import { i, n, r, st as u } from "./chunks/common-DByvcmBg.js";
// node_modules/lit-html/directives/class-map.js
var d = n(class extends r {
	constructor(e) {
		if (super(e), e.type !== i.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return " " + Object.keys(e).filter((a) => e[a]).join(" ") + " ";
	}
	update(e, [c]) {
		if (this.st === void 0) {
			this.st = /* @__PURE__ */ new Set(), e.strings !== void 0 && (this.nt = new Set(e.strings.join(" ").split(/\s/).filter((e) => e !== "")));
			for (let e in c) c[e] && !this.nt?.has(e) && this.st.add(e);
			return this.render(c);
		}
		let l = e.element.classList;
		for (let e of this.st) e in c || (l.remove(e), this.st.delete(e));
		for (let e in c) {
			let a = !!c[e];
			a === this.st.has(e) || this.nt?.has(e) || (a ? (l.add(e), this.st.add(e)) : (l.remove(e), this.st.delete(e)));
		}
		return a;
	}
});
export { d as classMap, e as html, u as ifDefined, o as live, a as noChange, c as nothing, l as render, t as repeat, s as svg };
