import "./lit-CE6ENMV5.js";
// dist/internal/anchor.js
var e = 8, t = typeof CSS < "u" && !!CSS.supports?.("anchor-name: --a"), n = 0, r = /* @__PURE__ */ new WeakMap();
function i(e, t = !1) {
	let [n, r] = String(e || "bottom-start").split("-");
	return {
		side: n === "start" ? t ? "right" : "left" : n === "end" ? t ? "left" : "right" : n === "top" || n === "left" || n === "right" ? n : "bottom",
		align: r === "start" || r === "end" ? r : "center"
	};
}
var a = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
}, o = {
	bottom: "marginTop",
	top: "marginBottom",
	right: "marginLeft",
	left: "marginRight"
};
function s(s, c, l = {}) {
	let u = getComputedStyle(c).direction === "rtl", { side: d, align: f } = i(l.placement, u), p = l.offset ?? 4, m = c.getRootNode() === s.getRootNode(), h = l.strategy === "css" || l.strategy !== "js" && t && m, g = s.style;
	if (g.position = "fixed", g.inset = "auto", g.margin = "0", s.dataset.side = d, h) {
		let e = r.get(c);
		return e || r.set(c, e = `--bk-anchor-${++n}`), c.style.setProperty("anchor-name", e), g.setProperty("position-anchor", e), g.setProperty("position-area", function(e, t) {
			return e === "top" || e === "bottom" ? `${e} ${t === "start" ? "span-x-end" : t === "end" ? "span-x-start" : "center"}` : `${e} ${t === "start" ? "span-bottom" : t === "end" ? "span-top" : "center"}`;
		}(d, f)), g.setProperty("position-try-fallbacks", d === "top" || d === "bottom" ? "flip-block, flip-inline, flip-block flip-inline" : "flip-inline, flip-block, flip-inline flip-block"), g[o[d]] = `${p}px`, () => {};
	}
	for (let e of [
		"position-anchor",
		"position-area",
		"position-try-fallbacks"
	]) g.removeProperty(e);
	let _ = () => {
		if (!c.isConnected || !s.isConnected) return;
		let t = function(t, n, r) {
			let { width: i, height: o } = n, { width: s, height: c } = r.viewport, l = r.offset, u = r.side, d = {
				top: t.top,
				bottom: c - t.bottom,
				left: t.left,
				right: s - t.right
			}, f = u === "top" || u === "bottom" ? o + l : i + l;
			d[u] < f + e && d[a[u]] > d[u] && (u = a[u]);
			let p, m, h = (t, n, r) => Math.max(e, Math.min(t, r - n - e));
			if (u === "top" || u === "bottom") {
				m = u === "bottom" ? t.bottom + l : t.top - l - o;
				let e = r.rtl ? t.right - i : t.left, n = r.rtl ? t.left : t.right - i;
				p = r.align === "start" ? e : r.align === "end" ? n : t.left + (t.width - i) / 2, p = h(p, i, s);
			} else p = u === "right" ? t.right + l : t.left - l - i, m = r.align === "start" ? t.top : r.align === "end" ? t.bottom - o : t.top + (t.height - o) / 2, m = h(m, o, c);
			return {
				x: Math.round(p),
				y: Math.round(m),
				side: u
			};
		}(c.getBoundingClientRect(), {
			width: s.offsetWidth,
			height: s.offsetHeight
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
		g.left = `${t.x}px`, g.top = `${t.y}px`, s.dataset.side !== t.side && (s.dataset.side = t.side);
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
	return x?.observe(s), x?.observe(c), () => {
		cancelAnimationFrame(v), v = 0, window.removeEventListener("scroll", y, b), window.removeEventListener("resize", y), x?.disconnect();
	};
}
function c(e) {
	let t = e.style;
	t.marginTop = "var(--_bk-popup-offset, var(--bk-space-1))";
	let n = parseFloat(getComputedStyle(e).marginTop);
	return t.marginTop = "", Number.isFinite(n) ? n : 4;
}
function l(e, t) {
	if (t === "always") return !0;
	if (t === "never") return !1;
	let n = e.style;
	n.marginTop = "var(--bk-sheet-below, 40rem)";
	let r = parseFloat(getComputedStyle(e).marginTop);
	return n.marginTop = "", r > 0 && document.documentElement.clientWidth < r;
}
function u(e) {
	let t = e.shadowRoot;
	if (t?.delegatesFocus) {
		let e = t.querySelector("button, a[href], input, select, textarea, [tabindex]");
		if (e) return e;
	}
	return e;
}
function d(e) {
	let t = u(e);
	return e.hasAttribute("disabled") || t.matches(":disabled") || t.getAttribute("aria-disabled") === "true";
}
function f(e) {
	let t = e instanceof Element ? [e] : e ? [...e] : [];
	return t.length ? t : null;
}
function p(e, t) {
	if (typeof e.forwardAria == "function") {
		e.forwardAria(t);
		return;
	}
	let n = u(e), r = (e, t) => {
		t !== void 0 && (t === null ? n.removeAttribute(e) : n.setAttribute(e, t));
	};
	r("aria-haspopup", t.haspopup), r("aria-expanded", t.expanded === void 0 ? void 0 : t.expanded === null ? null : String(t.expanded)), t.controls !== void 0 && "ariaControlsElements" in n && (n.ariaControlsElements = f(t.controls)), t.details !== void 0 && "ariaDetailsElements" in n && (n.ariaDetailsElements = f(t.details)), t.description !== void 0 && (n.ariaDescription = t.description);
}
function m(e = document) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
function h(e, t) {
	for (let n = t ?? null; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) if (n === e) return !0;
	return !1;
}
function g(e) {
	return e?.updateComplete ?? Promise.resolve();
}
export { u as a, p as c, m as i, l, h as n, c as o, f as r, g as s, s as t, d as u };
