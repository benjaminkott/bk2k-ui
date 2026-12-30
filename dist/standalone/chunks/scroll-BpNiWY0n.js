// dist/internal/scroll.js
function e(e, t) {
	if (e) for (let n = i(e); n && n !== t; n = i(n)) {
		if (!(n instanceof HTMLElement) || !a(n)) continue;
		let t = n.getBoundingClientRect(), r = e.getBoundingClientRect(), i = getComputedStyle(n), o = (e) => Number.parseFloat(e) || 0, s = t.top + n.clientTop + o(i.scrollPaddingTop), c = t.left + n.clientLeft + o(i.scrollPaddingLeft), l = t.top + n.clientTop + n.clientHeight - o(i.scrollPaddingBottom), u = t.left + n.clientLeft + n.clientWidth - o(i.scrollPaddingRight);
		r.top < s ? n.scrollTop -= s - r.top : r.bottom > l && (n.scrollTop += Math.min(r.bottom - l, r.top - s)), r.left < c ? n.scrollLeft -= c - r.left : r.right > u && (n.scrollLeft += Math.min(r.right - u, r.left - c));
	}
}
function t(e, t) {
	let { scroller: n, top: i } = r(e);
	if (!n) return;
	let a = e.getBoundingClientRect(), o = Math.min(a.bottom - t, a.top - i);
	o > 0 && (n.scrollTop += o);
}
function n(e, t) {
	let { scroller: n } = r(e), i = t - e.getBoundingClientRect().top;
	n && i > 0 && (n.scrollTop -= i);
}
function r(e) {
	let t = i(e);
	for (; t && !(t instanceof HTMLElement && t !== document.body && t !== document.documentElement && a(t));) t = i(t);
	let n = t ?? document.scrollingElement;
	if (!n) return {
		scroller: n,
		top: 0,
		bottom: 0
	};
	let r = t ? t.getBoundingClientRect().top : 0, o = getComputedStyle(n), s = (e) => Number.parseFloat(e) || 0;
	return {
		scroller: n,
		top: r + s(o.scrollPaddingTop),
		bottom: r + n.clientHeight - s(o.scrollPaddingBottom)
	};
}
function i(e) {
	if (e.assignedSlot) return e.assignedSlot;
	if (e.parentElement) return e.parentElement;
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t.host : null;
}
function a(e) {
	if (e.scrollHeight <= e.clientHeight && e.scrollWidth <= e.clientWidth) return !1;
	let t = getComputedStyle(e);
	return /(auto|scroll)/.test(t.overflowY + t.overflowX);
}
export { r as i, n, e as r, t };
