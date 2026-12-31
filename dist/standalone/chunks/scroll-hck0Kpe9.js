import "./lit-CE6ENMV5.js";
import { n as e } from "./layout-C9YVmIWa.js";
// dist/internal/scroll.js
function t(e, t) {
	if (e) for (let n = s(e); n && n !== t; n = s(n)) {
		if (!(n instanceof HTMLElement) || !c(n)) continue;
		let t = n.getBoundingClientRect(), r = e.getBoundingClientRect(), i = getComputedStyle(n), a = (e) => Number.parseFloat(e) || 0, o = t.top + n.clientTop + a(i.scrollPaddingTop), s = t.left + n.clientLeft + a(i.scrollPaddingLeft), l = t.top + n.clientTop + n.clientHeight - a(i.scrollPaddingBottom), u = t.left + n.clientLeft + n.clientWidth - a(i.scrollPaddingRight);
		r.top < o ? n.scrollTop -= o - r.top : r.bottom > l && (n.scrollTop += Math.min(r.bottom - l, r.top - o)), r.left < s ? n.scrollLeft -= s - r.left : r.right > u && (n.scrollLeft += Math.min(r.right - u, r.left - s));
	}
}
var n = /* @__PURE__ */ new WeakMap();
function r(r, i) {
	n.get(r)?.(), n.set(r, e(() => () => {
		n.delete(r), r.isConnected && t(i(), r);
	}));
}
function i(e, t) {
	let { scroller: n, top: r } = o(e);
	if (!n) return;
	let i = e.getBoundingClientRect(), a = Math.min(i.bottom - t, i.top - r);
	a > 0 && (n.scrollTop += a);
}
function a(e, t) {
	let { scroller: n } = o(e), r = t - e.getBoundingClientRect().top;
	n && r > 0 && (n.scrollTop -= r);
}
function o(e) {
	let t = s(e);
	for (; t && !(t instanceof HTMLElement && t !== document.body && t !== document.documentElement && c(t));) t = s(t);
	let n = t ?? document.scrollingElement;
	if (!n) return {
		scroller: n,
		top: 0,
		bottom: 0
	};
	let r = t ? t.getBoundingClientRect().top : 0, i = getComputedStyle(n), a = (e) => Number.parseFloat(e) || 0;
	return {
		scroller: n,
		top: r + a(i.scrollPaddingTop),
		bottom: r + n.clientHeight - a(i.scrollPaddingBottom)
	};
}
function s(e) {
	if (e.assignedSlot) return e.assignedSlot;
	if (e.parentElement) return e.parentElement;
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t.host : null;
}
function c(e) {
	if (e.scrollHeight <= e.clientHeight && e.scrollWidth <= e.clientWidth) return !1;
	let t = getComputedStyle(e);
	return /(auto|scroll)/.test(t.overflowY + t.overflowX);
}
export { o as a, r as i, a as n, t as r, i as t };
