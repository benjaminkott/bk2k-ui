import "./look-DOEVNJBy.js";
import "./base-BHYrK8c5.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./common-DByvcmBg.js";
import { E as e, T as t, k as n } from "./parts-wdcVs4U-.js";
// dist/internal/focus-clear.js
var r = class {
	cover;
	area = null;
	item = null;
	focused = null;
	constructor(e) {
		this.cover = e;
	}
	observe(e) {
		e !== this.area && (this.area?.removeEventListener("focusin", this.onFocus), this.area = e, this.item = this.focused = null, e?.addEventListener("focusin", this.onFocus), window.visualViewport?.[e ? "addEventListener" : "removeEventListener"]("resize", this.onViewport));
	}
	onFocus = (e) => {
		let t = e.target, n = e.composedPath()[0];
		t instanceof Element && n instanceof Element && n.matches(":focus-visible") && (this.item = t, this.focused = n, this.check());
	};
	onViewport = () => {
		this.focused && requestAnimationFrame(this.check);
	};
	check = () => {
		requestAnimationFrame(() => {
			let { item: r, focused: i } = this, a = this.cover();
			if (!a || !r?.isConnected || !i?.matches(":focus") || a.element.contains(r)) return;
			let { element: o, edge: s, gap: c } = a, l = o.getBoundingClientRect(), u = n(r), d = s === "bottom" ? l.top - c : l.bottom + c, f = s === "bottom" ? d - u.top : u.bottom - d, p = r.getBoundingClientRect().height <= f ? r : i, m = p.getBoundingClientRect(), h = o.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_PRECEDING;
			s === "bottom" && m.bottom > d && (h || m.top < l.bottom) && t(p, d), s === "top" && m.top < d && m.bottom > l.top && e(p, d);
		});
	};
};
export { r as t };
