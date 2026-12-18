// dist/internal/scroll.js
function e(e, r) {
	if (e) for (let i = t(e); i && i !== r; i = t(i)) {
		if (!(i instanceof HTMLElement) || !n(i)) continue;
		let t = i.getBoundingClientRect(), r = e.getBoundingClientRect(), a = getComputedStyle(i), o = (e) => Number.parseFloat(e) || 0, s = t.top + i.clientTop + o(a.scrollPaddingTop), c = t.left + i.clientLeft + o(a.scrollPaddingLeft), l = t.top + i.clientTop + i.clientHeight - o(a.scrollPaddingBottom), u = t.left + i.clientLeft + i.clientWidth - o(a.scrollPaddingRight);
		r.top < s ? i.scrollTop -= s - r.top : r.bottom > l && (i.scrollTop += Math.min(r.bottom - l, r.top - s)), r.left < c ? i.scrollLeft -= c - r.left : r.right > u && (i.scrollLeft += Math.min(r.right - u, r.left - c));
	}
}
function t(e) {
	if (e.assignedSlot) return e.assignedSlot;
	if (e.parentElement) return e.parentElement;
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t.host : null;
}
function n(e) {
	if (e.scrollHeight <= e.clientHeight && e.scrollWidth <= e.clientWidth) return !1;
	let t = getComputedStyle(e);
	return /(auto|scroll)/.test(t.overflowY + t.overflowX);
}
export { e as t };
