import { l as e, n as t } from "./palettes-B-hpHOO_.js";
// dist/theme.js
var n = "bk-theme", r = "bk-theme-change", i = (e) => e === "system" || e === "light" || e === "dark";
function a(e = document.documentElement) {
	let t = e.dataset.theme;
	return t === "light" || t === "dark" ? t : "system";
}
function o(e = document.documentElement) {
	let t = a(e);
	return t === "system" ? matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : t;
}
function s(e, { persist: t = !0, storageKey: i = n, root: a = document.documentElement } = {}) {
	if (e === "system" ? delete a.dataset.theme : a.dataset.theme = e, t) try {
		e === "system" ? localStorage.removeItem(i) : localStorage.setItem(i, e);
	} catch {}
	window.dispatchEvent(new CustomEvent(r, { detail: e }));
}
function c(e = n) {
	let t = null;
	try {
		t = localStorage.getItem(e);
	} catch {}
	let r = i(t) ? t : "system";
	return s(r, {
		persist: !1,
		storageKey: e
	}), r;
}
async function l(e) {
	matchMedia("(prefers-reduced-motion: reduce)").matches || typeof document.startViewTransition != "function" ? await e() : await document.startViewTransition(e).finished.catch(() => {});
}
// dist/appearance.js
var u = "bk-palette", d = "bk-text-scale", f = "bk-appearance-change", p = "neutral", m = (e, t) => {
	try {
		t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
	} catch {}
}, h = (e) => {
	try {
		return localStorage.getItem(e);
	} catch {
		return null;
	}
}, g = (e) => window.dispatchEvent(new CustomEvent(f, { detail: e })), _ = (t) => typeof t == "string" && t in e, v = (e) => {
	if (!e) return null;
	if (_(e)) return e;
	try {
		let t = JSON.parse(e);
		return t && typeof t == "object" ? t : null;
	} catch {
		return null;
	}
};
function y() {
	return p;
}
function b(e, { persist: n = !0, storageKey: r = u, root: i = document.documentElement } = {}) {
	p = e, t(e === "neutral" ? {} : e, i), n && m(r, e === "neutral" ? null : typeof e == "string" ? e : JSON.stringify(e)), g({ palette: e });
}
function x(e = document.documentElement) {
	let t = parseFloat(e.style.getPropertyValue("--bk-text-scale"));
	return Number.isFinite(t) && t > 0 ? t : 1;
}
function S(e, { persist: t = !0, storageKey: n = d, root: r = document.documentElement } = {}) {
	let i = Number.isFinite(e) && e > 0 ? e : 1;
	i === 1 ? r.style.removeProperty("--bk-text-scale") : r.style.setProperty("--bk-text-scale", String(i)), t && m(n, i === 1 ? null : String(i)), g({ textScale: i });
}
var C;
function w({ themeKey: e = n, paletteKey: t = u, textScaleKey: r = d, sync: i = !0 } = {}) {
	let a = h(e) ?? "system";
	return s(a === "light" || a === "dark" ? a : "system", {
		persist: !1,
		storageKey: e
	}), b(v(h(t)) ?? "neutral", {
		persist: !1,
		storageKey: t
	}), S(parseFloat(h(r) ?? "1"), {
		persist: !1,
		storageKey: r
	}), C && window.removeEventListener("storage", C), C = void 0, i && (C = (n) => {
		n.storageArea === localStorage && (n.key === e ? s(n.newValue === "light" || n.newValue === "dark" ? n.newValue : "system", {
			persist: !1,
			storageKey: e
		}) : n.key === t ? b(v(n.newValue) ?? "neutral", {
			persist: !1,
			storageKey: t
		}) : n.key === r && S(parseFloat(n.newValue ?? "1"), {
			persist: !1,
			storageKey: r
		}));
	}, window.addEventListener("storage", C)), {
		theme: a === "light" || a === "dark" ? a : "system",
		palette: y(),
		textScale: x()
	};
}
export { x as a, S as c, l as d, a as f, s as h, y as i, r as l, o as m, u as n, w as o, c as p, d as r, b as s, f as t, n as u };
