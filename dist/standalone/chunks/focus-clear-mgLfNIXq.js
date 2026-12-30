import { i, n, t } from "./scroll-BpNiWY0n.js";
// dist/internal/focus-clear.js
var r = class {
	cover;
	area = null;
	item = null;
	focused = null;
	constructor(i) {
		this.cover = i;
	}
	observe(i) {
		i !== this.area && (this.area?.removeEventListener("focusin", this.onFocus), this.area = i, this.item = this.focused = null, i?.addEventListener("focusin", this.onFocus), window.visualViewport?.[i ? "addEventListener" : "removeEventListener"]("resize", this.onViewport));
	}
	onFocus = (i) => {
		let n = i.target, t = i.composedPath()[0];
		n instanceof Element && t instanceof Element && t.matches(":focus-visible") && (this.item = n, this.focused = t, this.check());
	};
	onViewport = () => {
		this.focused && requestAnimationFrame(this.check);
	};
	check = () => {
		requestAnimationFrame(() => {
			let { item: r, focused: e } = this, a = this.cover();
			if (!a || !r?.isConnected || !e?.matches(":focus") || a.element.contains(r)) return;
			let { element: o, edge: s, gap: c } = a, l = o.getBoundingClientRect(), u = i(r), d = s === "bottom" ? l.top - c : l.bottom + c, f = s === "bottom" ? d - u.top : u.bottom - d, p = r.getBoundingClientRect().height <= f ? r : e, m = p.getBoundingClientRect(), h = o.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_PRECEDING;
			s === "bottom" && m.bottom > d && (h || m.top < l.bottom) && t(p, d), s === "top" && m.top < d && m.bottom > l.top && n(p, d);
		});
	};
};
export { r as t };
