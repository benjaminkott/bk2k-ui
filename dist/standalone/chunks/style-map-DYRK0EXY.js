import { i as e } from "./lit-CWIsG8Ds.js";
import { n as t, r as n, t as r } from "./directive-CwRgozUW.js";
var i = r(class extends t {
	previous = /* @__PURE__ */ new Set();
	constructor(e) {
		if (super(e), e.type !== n.ATTRIBUTE || e.name !== "style" || (e.strings?.length ?? 0) > 2) throw Error("The `styleMap` directive must be the only part of a `style` attribute.");
	}
	render(e) {
		return Object.entries(e).reduce((e, [t, n]) => n == null ? e : `${e}${t.includes("-") ? t : t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${n};`, "");
	}
	update(t, [n]) {
		let r = t.element.style;
		for (let e of this.previous) n[e] ?? (this.previous.delete(e), e.includes("-") ? r.removeProperty(e) : r[e] = "");
		for (let [e, t] of Object.entries(n)) {
			if (t == null) continue;
			this.previous.add(e);
			let n = typeof t == "string" && t.endsWith(" !important");
			e.includes("-") || n ? r.setProperty(e, n ? t.slice(0, -11) : String(t), n ? "important" : "") : r[e] = String(t);
		}
		return e;
	}
});
export { i as t };
