// dist/internal/anchor.js
var e = typeof CSS < "u" && !!CSS.supports?.("anchor-name: --a"), t = 0, n = /* @__PURE__ */ new WeakMap();
function r(e, t = !1) {
	let [n, r] = String(e || "bottom-start").split("-");
	return {
		side: n === "start" ? t ? "right" : "left" : n === "end" ? t ? "left" : "right" : n === "top" || n === "left" || n === "right" ? n : "bottom",
		align: r === "start" || r === "end" ? r : "center"
	};
}
var i = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
};
function a(e, t) {
	return e === "top" || e === "bottom" ? `${e} ${t === "start" ? "span-x-end" : t === "end" ? "span-x-start" : "center"}` : `${e} ${t === "start" ? "span-bottom" : t === "end" ? "span-top" : "center"}`;
}
var o = {
	bottom: "marginTop",
	top: "marginBottom",
	right: "marginLeft",
	left: "marginRight"
};
function s(e, t, n) {
	let { width: r, height: a } = t, { width: o, height: s } = n.viewport, c = n.offset, l = n.side, u = {
		top: e.top,
		bottom: s - e.bottom,
		left: e.left,
		right: o - e.right
	}, d = l === "top" || l === "bottom" ? a + c : r + c;
	u[l] < d + 8 && u[i[l]] > u[l] && (l = i[l]);
	let f, p, m = (e, t, n) => Math.max(8, Math.min(e, n - t - 8));
	if (l === "top" || l === "bottom") {
		p = l === "bottom" ? e.bottom + c : e.top - c - a;
		let t = n.rtl ? e.right - r : e.left, i = n.rtl ? e.left : e.right - r;
		f = n.align === "start" ? t : n.align === "end" ? i : e.left + (e.width - r) / 2, f = m(f, r, o);
	} else f = l === "right" ? e.right + c : e.left - c - r, p = n.align === "start" ? e.top : n.align === "end" ? e.bottom - a : e.top + (e.height - a) / 2, p = m(p, a, s);
	return {
		x: Math.round(f),
		y: Math.round(p),
		side: l
	};
}
function c(i, c, l = {}) {
	let u = getComputedStyle(c).direction === "rtl", { side: d, align: f } = r(l.placement, u), p = l.offset ?? 4, m = c.getRootNode() === i.getRootNode(), h = l.strategy === "css" || l.strategy !== "js" && e && m, g = i.style;
	if (g.position = "fixed", g.inset = "auto", g.margin = "0", i.dataset.side = d, h) {
		let e = n.get(c);
		return e || n.set(c, e = `--bk-anchor-${++t}`), c.style.setProperty("anchor-name", e), g.setProperty("position-anchor", e), g.setProperty("position-area", a(d, f)), g.setProperty("position-try-fallbacks", d === "top" || d === "bottom" ? "flip-block, flip-inline, flip-block flip-inline" : "flip-inline, flip-block, flip-inline flip-block"), g[o[d]] = `${p}px`, () => {};
	}
	for (let e of [
		"position-anchor",
		"position-area",
		"position-try-fallbacks"
	]) g.removeProperty(e);
	let _ = () => {
		if (!c.isConnected || !i.isConnected) return;
		let e = s(c.getBoundingClientRect(), {
			width: i.offsetWidth,
			height: i.offsetHeight
		}, {
			side: d,
			align: f,
			offset: p,
			rtl: u,
			viewport: {
				width: document.documentElement.clientWidth,
				height: window.innerHeight
			}
		});
		g.left = `${e.x}px`, g.top = `${e.y}px`, i.dataset.side !== e.side && (i.dataset.side = e.side);
	}, v = 0, y = () => {
		v ||= requestAnimationFrame(() => {
			v = 0, _();
		});
	};
	_();
	let b = {
		capture: !0,
		passive: !0
	};
	window.addEventListener("scroll", y, b), window.addEventListener("resize", y, { passive: !0 });
	let x = typeof ResizeObserver < "u" ? new ResizeObserver(y) : void 0;
	return x?.observe(i), x?.observe(c), () => {
		cancelAnimationFrame(v), v = 0, window.removeEventListener("scroll", y, b), window.removeEventListener("resize", y), x?.disconnect();
	};
}
function l(e) {
	let t = e.style;
	t.marginTop = "var(--_bk-popup-offset, var(--bk-space-1))";
	let n = parseFloat(getComputedStyle(e).marginTop);
	return t.marginTop = "", Number.isFinite(n) ? n : 4;
}
function u(e, t) {
	if (t === "always") return !0;
	if (t === "never") return !1;
	let n = e.style;
	n.marginTop = "var(--bk-sheet-below, 40rem)";
	let r = parseFloat(getComputedStyle(e).marginTop);
	return n.marginTop = "", r > 0 && document.documentElement.clientWidth < r;
}
function d(e) {
	let t = e.shadowRoot;
	if (t?.delegatesFocus) {
		let e = t.querySelector("button, a[href], input, select, textarea, [tabindex]");
		if (e) return e;
	}
	return e;
}
function f(e) {
	let t = d(e);
	return e.hasAttribute("disabled") || t.matches(":disabled") || t.getAttribute("aria-disabled") === "true";
}
function p(e) {
	let t = e instanceof Element ? [e] : e ? [...e] : [];
	return t.length ? t : null;
}
function m(e, t) {
	if (typeof e.forwardAria == "function") {
		e.forwardAria(t);
		return;
	}
	let n = d(e), r = (e, t) => {
		t !== void 0 && (t === null ? n.removeAttribute(e) : n.setAttribute(e, t));
	};
	r("aria-haspopup", t.haspopup), r("aria-expanded", t.expanded === void 0 ? void 0 : t.expanded === null ? null : String(t.expanded)), t.controls !== void 0 && "ariaControlsElements" in n && (n.ariaControlsElements = p(t.controls)), t.details !== void 0 && "ariaDetailsElements" in n && (n.ariaDetailsElements = p(t.details)), t.description !== void 0 && (n.ariaDescription = t.description);
}
function h(e = document) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
function g(e, t) {
	for (let n = t ?? null; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) if (n === e) return !0;
	return !1;
}
function _(e) {
	return e?.updateComplete ?? Promise.resolve();
}
export { d as a, m as c, h as i, u as l, g as n, l as o, p as r, _ as s, c as t, f as u };
