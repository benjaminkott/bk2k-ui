import "./chunks/directive-helpers-BWELZlCh.js";
import { a as e, i as t, n, r, s as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/repeat-Dxf3qZZl.js";
import { t as o } from "./chunks/live-CgLyfc6z.js";
import { t as s } from "./chunks/if-defined-z_20pBRr.js";
import { n as c, r as l, t as u } from "./chunks/directive-CwRgozUW.js";
// node_modules/lit-html/directives/class-map.js
var d = u(class extends c {
	constructor(e) {
		if (super(e), e.type !== l.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return " " + Object.keys(e).filter((t) => e[t]).join(" ") + " ";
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
			let t = !!n[e];
			t === this.st.has(e) || this.nt?.has(e) || (t ? (r.add(e), this.st.add(e)) : (r.remove(e), this.st.delete(e)));
		}
		return t;
	}
});
export { d as classMap, e as html, s as ifDefined, o as live, t as noChange, n as nothing, r as render, a as repeat, i as svg };
