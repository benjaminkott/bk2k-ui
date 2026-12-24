import "./lit-CE6ENMV5.js";
// dist/internal/resolve-length.js
var e, t = /* @__PURE__ */ new WeakMap(), n = /* @__PURE__ */ new WeakMap(), r = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver((e) => {
	for (let { target: t, contentRect: r } of e) {
		let e = n.get(t), i = e?.lengths.get(e.value);
		i && Math.abs(i.px - r.width) > .1 && (i.px = NaN);
	}
});
function i(e) {
	return e === "2xs" || e === "xs" || e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function a(e) {
	return e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function o(t, n, r = 0) {
	if (typeof document > "u" || !t.isConnected) return r;
	let i = e?.ownerDocument === t.ownerDocument ? e : e = t.ownerDocument.createElement("span");
	i.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; margin-left: ${n.startsWith("--") ? `var(${n})` : n}`, (t.shadowRoot ?? t).appendChild(i);
	let a = parseFloat(getComputedStyle(i).marginLeft);
	return i.remove(), Number.isFinite(a) ? a : r;
}
function s(e, i, a = 0) {
	if (!r || !e.shadowRoot || !e.isConnected) return o(e, i, a);
	let s = t.get(e), c = s?.lengths.get(i);
	if (c && !Number.isNaN(c.px)) return c.px;
	let l = o(e, i, NaN);
	if (Number.isNaN(l)) return a;
	if (c) return c.px = l, l;
	if (!s) {
		let n = e.ownerDocument.createElement("span");
		n.style.cssText = "position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; contain: strict; visibility: hidden; pointer-events: none", n.ariaHidden = "true", t.set(e, s = {
			box: n,
			lengths: /* @__PURE__ */ new Map()
		}), e.shadowRoot.append(n);
	}
	let u = e.ownerDocument.createElement("span");
	return u.style.cssText = `position: absolute; box-sizing: content-box; block-size: 0; width: ${i.startsWith("--") ? `var(${i})` : i}`, s.box.append(u), s.lengths.set(i, {
		px: l,
		ruler: u
	}), n.set(u, {
		lengths: s.lengths,
		value: i
	}), r.observe(u), l;
}
function c(e, t, n = 0) {
	return s(e, `--bk-width-${t}`, n);
}
function l(e, t, n = 0) {
	return s(e, `--bk-breakpoint-${t}`, n);
}
export { o as a, s as i, a as n, c as o, i as r, l as t };
