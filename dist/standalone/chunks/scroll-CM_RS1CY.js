// dist/internal/scroll.js
function e(e, t) {
	if (e) for (let i = n(e); i && i !== t; i = n(i)) {
		if (!(i instanceof HTMLElement) || !r(i)) continue;
		let t = i.getBoundingClientRect(), n = e.getBoundingClientRect(), a = getComputedStyle(i), o = (e) => Number.parseFloat(e) || 0, s = t.top + i.clientTop + o(a.scrollPaddingTop), c = t.left + i.clientLeft + o(a.scrollPaddingLeft), l = t.top + i.clientTop + i.clientHeight - o(a.scrollPaddingBottom), u = t.left + i.clientLeft + i.clientWidth - o(a.scrollPaddingRight);
		n.top < s ? i.scrollTop -= s - n.top : n.bottom > l && (i.scrollTop += Math.min(n.bottom - l, n.top - s)), n.left < c ? i.scrollLeft -= c - n.left : n.right > u && (i.scrollLeft += Math.min(n.right - u, n.left - c));
	}
}
function t(e, t) {
	let i = n(e);
	for (; i && !(i instanceof HTMLElement && i !== document.body && i !== document.documentElement && r(i));) i = n(i);
	let a = i ?? document.scrollingElement;
	if (!a) return;
	let o = e.getBoundingClientRect(), s = i ? i.getBoundingClientRect().top : 0, c = Math.min(o.bottom - t, o.top - s);
	c > 0 && (a.scrollTop += c);
}
function n(e) {
	if (e.assignedSlot) return e.assignedSlot;
	if (e.parentElement) return e.parentElement;
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t.host : null;
}
function r(e) {
	if (e.scrollHeight <= e.clientHeight && e.scrollWidth <= e.clientWidth) return !1;
	let t = getComputedStyle(e);
	return /(auto|scroll)/.test(t.overflowY + t.overflowX);
}
export { e as n, t };
