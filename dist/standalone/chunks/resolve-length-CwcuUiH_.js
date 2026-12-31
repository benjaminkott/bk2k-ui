import "./lit-CE6ENMV5.js";
// dist/internal/resolve-length.js
var e, t = /* @__PURE__ */ new WeakMap(), n = /* @__PURE__ */ new WeakMap(), r = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver((e) => {
	for (let { target: t, contentRect: i } of e) {
		let e = n.get(t);
		if (!t.isConnected) {
			r.unobserve(t), e?.lengths.delete(e.value), t.remove();
			continue;
		}
		let a = e?.lengths.get(e.value);
		a && Math.abs(a.px - i.width) > .1 && (a.px = NaN);
	}
}), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set([
	"calc",
	"min",
	"max",
	"round",
	"clamp",
	"up",
	"down",
	"nearest",
	"px",
	"rem"
]), o = (e) => getComputedStyle(e.ownerDocument.documentElement).fontSize;
function s(e, t) {
	let [, n, r] = /^var\((--[\w-]+)(?:,([^]*))?\)$/.exec(t.startsWith("--") ? `var(${t})` : t) ?? [];
	if (n) return c((getComputedStyle(e).getPropertyValue(n) || r || "").trim(), o(e));
}
function c(e, t) {
	if (!(!e || /[^\w\s.,()*/+-]/.test(e) || (e.match(/[a-z]+/gi) ?? []).some((e) => !a.has(e)))) return `${e}|${t}`;
}
var l = [];
function u(e) {
	l.length || requestAnimationFrame(() => {
		let e = l;
		l = [];
		for (let t of e) t();
	}), l.push(e);
}
function d(e) {
	return e === "2xs" || e === "xs" || e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function f(e) {
	return e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function p(t, n, r = 0) {
	if (typeof document > "u" || !t.isConnected) return r;
	let i = e?.ownerDocument === t.ownerDocument ? e : e = t.ownerDocument.createElement("span");
	i.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; margin-left: ${n.startsWith("--") ? `var(${n})` : n}`, (t.shadowRoot ?? t).appendChild(i);
	let a = parseFloat(getComputedStyle(i).marginLeft);
	return i.remove(), Number.isFinite(a) ? a : r;
}
function m(e, a, o = 0) {
	if (!r || !e.shadowRoot || !e.isConnected) return p(e, a, o);
	let c = t.get(e), l = c?.lengths.get(a);
	if (l && !Number.isNaN(l.px)) return l.px;
	let d = s(e, a), f = (d === void 0 ? void 0 : i.get(d)) ?? p(e, a, NaN);
	if (Number.isNaN(f)) return o;
	if (d !== void 0 && i.set(d, f), l) return l.px = f, f;
	if (!c) {
		let n = e.ownerDocument.createElement("span");
		n.style.cssText = "position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; contain: strict; visibility: hidden; pointer-events: none", n.ariaHidden = "true";
		let r = e.shadowRoot;
		t.set(e, c = {
			box: n,
			lengths: /* @__PURE__ */ new Map()
		}), u(() => r.append(n));
	}
	let m = e.ownerDocument.createElement("span");
	m.style.cssText = `position: absolute; box-sizing: content-box; block-size: 0; width: ${a.startsWith("--") ? `var(${a})` : a}`;
	let { box: h } = c;
	return c.lengths.set(a, {
		px: f,
		ruler: m
	}), n.set(m, {
		lengths: c.lengths,
		value: a
	}), u(() => {
		h.append(m), r.observe(m);
	}), f;
}
function h(e, t, n = 0) {
	if (!e.isConnected) return n;
	let r = s(e, t), a = (r === void 0 ? void 0 : i.get(r)) ?? p(e, t, NaN);
	return Number.isNaN(a) ? n : (r !== void 0 && i.set(r, a), a);
}
function g(e, t) {
	let n = { ...t };
	if (!e.isConnected) return n;
	let r = getComputedStyle(e), a = o(e), s = [];
	for (let o of Object.keys(t)) {
		let t = r.getPropertyValue(o).trim();
		if (!t) continue;
		let l = c(t, a), u = l === void 0 ? void 0 : i.get(l);
		if (u !== void 0) {
			n[o] = u;
			continue;
		}
		let d = e.ownerDocument.createElement("span");
		d.style.marginLeft = `var(${o})`, s.push({
			name: o,
			key: l,
			part: d
		});
	}
	if (!s.length) return n;
	let l = e.ownerDocument.createElement("span");
	l.style.cssText = "position: absolute; visibility: hidden; pointer-events: none", l.append(...s.map((e) => e.part)), (e.shadowRoot ?? e).appendChild(l);
	for (let { name: e, key: t, part: r } of s) {
		let a = parseFloat(getComputedStyle(r).marginLeft);
		Number.isFinite(a) && (n[e] = a, t !== void 0 && i.set(t, a));
	}
	return l.remove(), n;
}
function _(e, t, n = 0) {
	return m(e, `--bk-width-${t}`, n);
}
function v(e, t, n = 0) {
	return m(e, `--bk-breakpoint-${t}`, n);
}
export { d as a, _ as c, f as i, h as n, m as o, g as r, p as s, v as t };
