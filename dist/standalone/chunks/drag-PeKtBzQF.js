function e(e) {
	e.preventDefault();
}
function t(e) {
	e.preventDefault(), e.stopPropagation(), window.removeEventListener("click", t, !0);
}
function n() {
	window.addEventListener("click", t, !0), setTimeout(() => window.removeEventListener("click", t, !0), 0);
}
function r(e) {
	let t = [], n = e;
	for (; n && ((n = n.assignedSlot ?? n.parentNode ?? null) instanceof ShadowRoot && (n = n.host), n instanceof Element && n !== document.documentElement && n !== document.body);) {
		let e = getComputedStyle(n);
		/(auto|scroll|overlay)/.test(e.overflowY + e.overflowX) && t.push(n);
	}
	return document.scrollingElement && t.push(document.scrollingElement), t;
}
function i(e, t, n) {
	for (let r of e) {
		let e = r === document.scrollingElement, i = e ? {
			top: 0,
			left: 0,
			bottom: innerHeight,
			right: innerWidth
		} : r.getBoundingClientRect();
		if (!e && (t < i.left || t > i.right || n < i.top || n > i.bottom)) continue;
		let a = (e) => e < 48 ? Math.ceil(18 * (1 - Math.max(e, 0) / 48)) : 0, o = a(i.bottom - n) - a(n - i.top), s = a(i.right - t) - a(t - i.left), c = o > 0 && r.scrollTop + r.clientHeight < r.scrollHeight || o < 0 && r.scrollTop > 0, l = s > 0 && r.scrollLeft + r.clientWidth < r.scrollWidth || s < 0 && r.scrollLeft > 0;
		if (c || l) {
			r.scrollBy(l ? s : 0, c ? o : 0);
			return;
		}
	}
}
export { n as i, e as n, r, i as t };
