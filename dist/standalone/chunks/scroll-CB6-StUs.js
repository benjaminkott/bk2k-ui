// dist/internal/scroll.js
function e(e, r) {
	if (e) for (let i = t(e); i && i !== r; i = t(i)) {
		if (!(i instanceof HTMLElement) || !n(i)) continue;
		let t = i.getBoundingClientRect(), r = e.getBoundingClientRect(), a = t.top + i.clientTop, o = t.left + i.clientLeft, s = a + i.clientHeight, c = o + i.clientWidth;
		r.top < a ? i.scrollTop -= a - r.top : r.bottom > s && (i.scrollTop += Math.min(r.bottom - s, r.top - a)), r.left < o ? i.scrollLeft -= o - r.left : r.right > c && (i.scrollLeft += Math.min(r.right - c, r.left - o));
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
