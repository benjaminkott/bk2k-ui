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
var i = (e) => e < 48 ? Math.ceil(18 * (1 - Math.max(e, 0) / 48)) : 0;
function a(e, t, n) {
	for (let r of e) {
		let e = r === document.scrollingElement, a = e ? {
			top: 0,
			left: 0,
			bottom: innerHeight,
			right: innerWidth
		} : r.getBoundingClientRect();
		if (!e && (t < a.left || t > a.right || n < a.top || n > a.bottom)) continue;
		let o = i(a.bottom - n) - i(n - a.top), s = i(a.right - t) - i(t - a.left), c = o > 0 && r.scrollTop + r.clientHeight < r.scrollHeight || o < 0 && r.scrollTop > 0, l = s > 0 && r.scrollLeft + r.clientWidth < r.scrollWidth || s < 0 && r.scrollLeft > 0;
		if (c || l) {
			r.scrollBy(l ? s : 0, c ? o : 0);
			return;
		}
	}
}
export { n as a, r as i, i as n, e as r, a as t };
