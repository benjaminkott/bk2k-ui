import "./lit-CE6ENMV5.js";
import "./layout-C9YVmIWa.js";
import { a, n, t } from "./scroll-hck0Kpe9.js";
// dist/internal/focus-clear.js
var r = class {
	cover;
	area = null;
	item = null;
	focused = null;
	constructor(a) {
		this.cover = a;
	}
	observe(a) {
		a !== this.area && (this.area?.removeEventListener("focusin", this.onFocus), this.area = a, this.item = this.focused = null, a?.addEventListener("focusin", this.onFocus), window.visualViewport?.[a ? "addEventListener" : "removeEventListener"]("resize", this.onViewport));
	}
	onFocus = (a) => {
		let n = a.target, t = a.composedPath()[0];
		n instanceof Element && t instanceof Element && t.matches(":focus-visible") && (this.item = n, this.focused = t, this.check());
	};
	onViewport = () => {
		this.focused && requestAnimationFrame(this.check);
	};
	check = () => {
		requestAnimationFrame(() => {
			let { item: r, focused: i } = this, e = this.cover();
			if (!e || !r?.isConnected || !i?.matches(":focus") || e.element.contains(r)) return;
			let { element: o, edge: s, gap: c } = e, l = o.getBoundingClientRect(), u = a(r), d = s === "bottom" ? l.top - c : l.bottom + c, f = s === "bottom" ? d - u.top : u.bottom - d, p = r.getBoundingClientRect().height <= f ? r : i, m = p.getBoundingClientRect(), h = o.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_PRECEDING;
			s === "bottom" && m.bottom > d && (h || m.top < l.bottom) && t(p, d), s === "top" && m.top < d && m.bottom > l.top && n(p, d);
		});
	};
};
export { r as t };
