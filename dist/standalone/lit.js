import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { it as e, nt as a, ot as c, rt as l, tt as s } from "./chunks/base-DaKMC_vQ.js";
import { t } from "./chunks/repeat-CmkPDAqG.js";
import { f as o } from "./chunks/parts-QQiPdDw7.js";
import { i, n, r, st as u } from "./chunks/common-YuB8hGS8.js";
// node_modules/lit-html/directives/class-map.js
var d = n(class extends r {
	constructor(e) {
		if (super(e), e.type !== i.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return " " + Object.keys(e).filter((a) => e[a]).join(" ") + " ";
	}
	update(e, [a]) {
		if (this.st === void 0) {
			this.st = /* @__PURE__ */ new Set(), e.strings !== void 0 && (this.nt = new Set(e.strings.join(" ").split(/\s/).filter((e) => e !== "")));
			for (let e in a) a[e] && !this.nt?.has(e) && this.st.add(e);
			return this.render(a);
		}
		let c = e.element.classList;
		for (let e of this.st) e in a || (c.remove(e), this.st.delete(e));
		for (let e in a) {
			let l = !!a[e];
			l === this.st.has(e) || this.nt?.has(e) || (l ? (c.add(e), this.st.add(e)) : (c.remove(e), this.st.delete(e)));
		}
		return l;
	}
});
export { d as classMap, e as html, u as ifDefined, o as live, l as noChange, s as nothing, a as render, t as repeat, c as svg };
