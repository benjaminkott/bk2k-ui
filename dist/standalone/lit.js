import "./chunks/directive-helpers-D1DWc3JQ.js";
import { a as e, i, n, r, s } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/repeat-DbhVnEkP.js";
import { t as o } from "./chunks/live-ISisUpQe.js";
import { t as a } from "./chunks/if-defined-Jy3ojgpy.js";
import { n as c, r as l, t as u } from "./chunks/directive-CwRgozUW.js";
// node_modules/lit-html/directives/class-map.js
var d = u(class extends c {
	constructor(e) {
		if (super(e), e.type !== l.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return " " + Object.keys(e).filter((i) => e[i]).join(" ") + " ";
	}
	update(e, [n]) {
		if (this.st === void 0) {
			this.st = /* @__PURE__ */ new Set(), e.strings !== void 0 && (this.nt = new Set(e.strings.join(" ").split(/\s/).filter((e) => e !== "")));
			for (let e in n) n[e] && !this.nt?.has(e) && this.st.add(e);
			return this.render(n);
		}
		let r = e.element.classList;
		for (let e of this.st) e in n || (r.remove(e), this.st.delete(e));
		for (let e in n) {
			let i = !!n[e];
			i === this.st.has(e) || this.nt?.has(e) || (i ? (r.add(e), this.st.add(e)) : (r.remove(e), this.st.delete(e)));
		}
		return i;
	}
});
export { d as classMap, e as html, a as ifDefined, o as live, i as noChange, n as nothing, r as render, t as repeat, s as svg };
