import { i } from "./lit-CE6ENMV5.js";
import { n, r, t } from "./directive-CwRgozUW.js";
var e = t(class extends n {
	previous = /* @__PURE__ */ new Set();
	constructor(i) {
		if (super(i), i.type !== r.ATTRIBUTE || i.name !== "style" || (i.strings?.length ?? 0) > 2) throw Error("The `styleMap` directive must be the only part of a `style` attribute.");
	}
	render(i) {
		return Object.entries(i).reduce((i, [n, r]) => r == null ? i : `${i}${n.includes("-") ? n : n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${r};`, "");
	}
	update(n, [r]) {
		let t = n.element.style;
		for (let i of this.previous) r[i] ?? (this.previous.delete(i), i.includes("-") ? t.removeProperty(i) : t[i] = "");
		for (let [i, n] of Object.entries(r)) {
			if (n == null) continue;
			this.previous.add(i);
			let r = typeof n == "string" && n.endsWith(" !important");
			i.includes("-") || r ? t.setProperty(i, r ? n.slice(0, -11) : String(n), r ? "important" : "") : t[i] = String(n);
		}
		return i;
	}
});
export { e as t };
