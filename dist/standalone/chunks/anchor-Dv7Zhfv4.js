import "./tokens-B-dk20vn.js";
import "./lit-CE6ENMV5.js";
import { n as e } from "./resolve-length-CwcuUiH_.js";
import { c as t } from "./define-DhPnT8na.js";
var n = 8, r = typeof CSS < "u" && !!CSS.supports?.("anchor-name: --a"), i = 0, a = /* @__PURE__ */ new WeakMap();
function o(e, t = !1) {
	let [n, r] = String(e || "bottom-start").split("-");
	return {
		side: n === "start" ? t ? "right" : "left" : n === "end" ? t ? "left" : "right" : n === "top" || n === "left" || n === "right" ? n : "bottom",
		align: r === "start" || r === "end" ? r : "center"
	};
}
var s = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
}, c = {
	bottom: "marginTop",
	top: "marginBottom",
	right: "marginLeft",
	left: "marginRight"
};
function l(e, t, n) {
	return n.strategy === "css" || n.strategy !== "js" && r && t.getRootNode() === e.getRootNode();
}
function u(e, t) {
	try {
		e.showPopover(t ? { source: t } : void 0);
	} catch {
		e.showPopover();
	}
}
function d(e, t, n = {}, r) {
	let i = l(e, t, n) ? m(e, t, n) : void 0;
	return e.matches(":popover-open") || u(e, r), i ?? m(e, t, n);
}
function f(e, t) {
	return l(e, t, {}) ? "anchor-size(width)" : `${t.getBoundingClientRect().width}px`;
}
function p(e, t) {
	e.style.minWidth = f(e, t);
}
function m(e, r, u = {}) {
	let d = r.matches(":dir(rtl)"), { side: f, align: p } = o(u.placement, d), m = u.offset ?? "var(--_bk-popup-offset, var(--bk-space-1))", h = l(e, r, u), g = e.style;
	if (g.position = "fixed", g.inset = "auto", g.margin = "0", e.dataset.side = f, h) {
		let e = a.get(r);
		return e || a.set(r, e = `--bk-anchor-${++i}`), r.style.setProperty("anchor-name", e), g.setProperty("position-anchor", e), g.setProperty("position-area", function(e, t) {
			return e === "top" || e === "bottom" ? `${e} ${t === "start" ? "span-x-end" : t === "end" ? "span-x-start" : "center"}` : `${e} ${t === "start" ? "span-bottom" : t === "end" ? "span-top" : "center"}`;
		}(f, p)), g.setProperty("position-try-fallbacks", f === "top" || f === "bottom" ? "flip-block, flip-inline, flip-block flip-inline" : "flip-inline, flip-block, flip-inline flip-block"), g[c[f]] = typeof m == "number" ? `${m}px` : m, () => {};
	}
	for (let e of [
		"position-anchor",
		"position-area",
		"position-try-fallbacks"
	]) g.removeProperty(e);
	let _ = typeof m == "number" ? m : function(e, t) {
		let n = e.style, r = n.marginTop;
		n.marginTop = t;
		let i = parseFloat(getComputedStyle(e).marginTop);
		return n.marginTop = r, Number.isFinite(i) ? i : 0;
	}(e, m), v = () => {
		if (!r.isConnected || !e.isConnected) return;
		let t = function(e, t, r) {
			let { width: i, height: a } = t, { width: o, height: c } = r.viewport, l = r.offset, u = r.side, d = {
				top: e.top,
				bottom: c - e.bottom,
				left: e.left,
				right: o - e.right
			}, f = u === "top" || u === "bottom" ? a + l : i + l;
			d[u] < f + n && d[s[u]] > d[u] && (u = s[u]);
			let p, m, h = (e, t, r) => Math.max(n, Math.min(e, r - t - n));
			if (u === "top" || u === "bottom") {
				m = u === "bottom" ? e.bottom + l : e.top - l - a;
				let t = r.rtl ? e.right - i : e.left, n = r.rtl ? e.left : e.right - i;
				p = r.align === "start" ? t : r.align === "end" ? n : e.left + (e.width - i) / 2, p = h(p, i, o);
			} else p = u === "right" ? e.right + l : e.left - l - i, m = r.align === "start" ? e.top : r.align === "end" ? e.bottom - a : e.top + (e.height - a) / 2, m = h(m, a, c);
			return {
				x: Math.round(p),
				y: Math.round(m),
				side: u
			};
		}(r.getBoundingClientRect(), {
			width: e.offsetWidth,
			height: e.offsetHeight
		}, {
			side: f,
			align: p,
			offset: _,
			rtl: d,
			viewport: {
				width: document.documentElement.clientWidth,
				height: window.innerHeight
			}
		});
		g.left = `${t.x}px`, g.top = `${t.y}px`, e.dataset.side !== t.side && (e.dataset.side = t.side);
	}, y = 0, b = () => {
		y ||= requestAnimationFrame(() => {
			y = 0, v();
		});
	};
	v();
	let x = {
		capture: !0,
		passive: !0
	};
	window.addEventListener("scroll", b, x), window.addEventListener("resize", b, { passive: !0 });
	let S = typeof ResizeObserver < "u" ? t(b) : void 0;
	return S?.observe(e), S?.observe(r), () => {
		cancelAnimationFrame(y), y = 0, window.removeEventListener("scroll", b, x), window.removeEventListener("resize", b), S?.disconnect();
	};
}
function h(t, n) {
	if (n === "always") return !0;
	if (n === "never") return !1;
	let r = t.getRootNode(), i = e(r instanceof ShadowRoot ? r.host : t, "var(--bk-sheet-below, 40rem)");
	return i > 0 && window.matchMedia(`(width < ${i}px)`).matches;
}
function g(e) {
	let t = e.shadowRoot;
	if (t?.delegatesFocus) {
		let e = t.querySelector("button, a[href], input, select, textarea, [tabindex]");
		if (e) return e;
	}
	return e;
}
function _(e) {
	let t = g(e);
	return e.hasAttribute("disabled") || t.matches(":disabled") || t.getAttribute("aria-disabled") === "true";
}
function v(e) {
	let t = e instanceof Element ? [e] : e ? [...e] : [];
	return t.length ? t : null;
}
function y(e, t) {
	if (typeof e.forwardAria == "function") {
		e.forwardAria(t);
		return;
	}
	let n = g(e), r = (e, t) => {
		t !== void 0 && (t === null ? n.removeAttribute(e) : n.setAttribute(e, t));
	};
	r("aria-haspopup", t.haspopup), r("aria-expanded", t.expanded === void 0 ? void 0 : t.expanded === null ? null : String(t.expanded)), t.controls !== void 0 && "ariaControlsElements" in n && (n.ariaControlsElements = v(t.controls)), t.details !== void 0 && "ariaDetailsElements" in n && (n.ariaDetailsElements = v(t.details)), t.description !== void 0 && (n.ariaDescription = t.description);
}
function b(e = document) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
function x(e, t) {
	for (let n = t ?? null; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) if (n === e) return !0;
	return !1;
}
function S(e) {
	return e?.updateComplete ?? Promise.resolve();
}
export { b as a, y as c, u as d, _ as f, v as i, h as l, p as n, g as o, f as p, x as r, S as s, m as t, d as u };
