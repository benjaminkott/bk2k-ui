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
]), o = [];
function s(e) {
	o.length || requestAnimationFrame(() => {
		let e = o;
		o = [];
		for (let t of e) t();
	}), o.push(e);
}
function c(e) {
	return e === "2xs" || e === "xs" || e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function l(e) {
	return e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function u(t, n, r = 0) {
	if (typeof document > "u" || !t.isConnected) return r;
	let i = e?.ownerDocument === t.ownerDocument ? e : e = t.ownerDocument.createElement("span");
	i.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; margin-left: ${n.startsWith("--") ? `var(${n})` : n}`, (t.shadowRoot ?? t).appendChild(i);
	let a = parseFloat(getComputedStyle(i).marginLeft);
	return i.remove(), Number.isFinite(a) ? a : r;
}
function d(e, o, c = 0) {
	if (!r || !e.shadowRoot || !e.isConnected) return u(e, o, c);
	let l = t.get(e), d = l?.lengths.get(o);
	if (d && !Number.isNaN(d.px)) return d.px;
	let f = function(e, t) {
		let [, n, r] = /^var\((--[\w-]+)(?:,([^]*))?\)$/.exec(t.startsWith("--") ? `var(${t})` : t) ?? [];
		if (!n) return;
		let i = (getComputedStyle(e).getPropertyValue(n) || r || "").trim();
		if (!(!i || /[^\w\s.,()*/+-]/.test(i) || (i.match(/[a-z]+/gi) ?? []).some((e) => !a.has(e)))) return `${i}|${getComputedStyle(e.ownerDocument.documentElement).fontSize}`;
	}(e, o), p = (f === void 0 ? void 0 : i.get(f)) ?? u(e, o, NaN);
	if (Number.isNaN(p)) return c;
	if (f !== void 0 && i.set(f, p), d) return d.px = p, p;
	if (!l) {
		let n = e.ownerDocument.createElement("span");
		n.style.cssText = "position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; contain: strict; visibility: hidden; pointer-events: none", n.ariaHidden = "true";
		let r = e.shadowRoot;
		t.set(e, l = {
			box: n,
			lengths: /* @__PURE__ */ new Map()
		}), s(() => r.append(n));
	}
	let m = e.ownerDocument.createElement("span");
	m.style.cssText = `position: absolute; box-sizing: content-box; block-size: 0; width: ${o.startsWith("--") ? `var(${o})` : o}`;
	let { box: h } = l;
	return l.lengths.set(o, {
		px: p,
		ruler: m
	}), n.set(m, {
		lengths: l.lengths,
		value: o
	}), s(() => {
		h.append(m), r.observe(m);
	}), p;
}
function f(e, t, n = 0) {
	return d(e, `--bk-width-${t}`, n);
}
function p(e, t, n = 0) {
	return d(e, `--bk-breakpoint-${t}`, n);
}
export { u as a, d as i, l as n, f as o, c as r, p as t };
