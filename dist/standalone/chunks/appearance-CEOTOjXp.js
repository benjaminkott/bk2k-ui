import "./tokens-oFJsUuMP.js";
import "./chart-tokens-CZqtr7kC.js";
import "./oklch-BR-mTnMz.js";
import { n as e, u as t } from "./palettes-BT2n0Wlm.js";
// dist/theme.js
var n = "bk-theme", r = "bk-theme-change", i = () => {
	s = !1;
}, a = (e) => e === "system" || e === "light" || e === "dark";
function o() {
	let e = (document.querySelector("meta[name=\"color-scheme\" i]")?.content ?? "").toLowerCase().split(/[\s,]+/), t = e.includes("light"), n = e.includes("dark");
	return t && !n ? ["light"] : n && !t ? ["dark"] : ["light", "dark"];
}
var s = !1;
function c(e = document.documentElement) {
	let t = e.dataset.theme;
	return t === "light" || t === "dark" ? t : "system";
}
function l(e = document.documentElement) {
	let t = o();
	if (t.length === 1) return t[0];
	let n = c(e);
	return n === "system" ? matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : n;
}
function u(e, { persist: t = !0, storageKey: i = n, root: a = document.documentElement } = {}) {
	let c = o();
	if (c.length === 1 && e !== c[0]) s || (s = !0, console.warn(`bk-ui: the app supports only the ${c[0]} scheme (meta color-scheme). setTheme("${e}") has no effect.`));
	else {
		if (e === "system" ? delete a.dataset.theme : a.dataset.theme = e, t) try {
			e === "system" ? localStorage.removeItem(i) : localStorage.setItem(i, e);
		} catch {}
		window.dispatchEvent(new CustomEvent(r, { detail: e }));
	}
}
function d(e = n) {
	let t = null;
	try {
		t = localStorage.getItem(e);
	} catch {}
	let r = o(), i = r.length === 1 ? r[0] : a(t) ? t : "system";
	return u(i, {
		persist: !1,
		storageKey: e
	}), i;
}
async function f(e) {
	matchMedia("(prefers-reduced-motion: reduce)").matches || typeof document.startViewTransition != "function" ? await e() : await document.startViewTransition(e).finished.catch(() => {});
}
// dist/appearance.js
var p = "bk-palette", m = "bk-text-scale", h = "bk-appearance-change", g = "neutral", _ = (e, t) => {
	try {
		t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
	} catch {}
}, v = (e) => {
	try {
		return localStorage.getItem(e);
	} catch {
		return null;
	}
}, y = (e) => window.dispatchEvent(new CustomEvent(h, { detail: e })), b = (e) => typeof e == "string" && e in t, x = (e) => {
	if (!e) return null;
	if (b(e)) return e;
	try {
		let t = JSON.parse(e);
		return t && typeof t == "object" ? t : null;
	} catch {
		return null;
	}
};
function S() {
	return g;
}
function C(t, { persist: n = !0, storageKey: r = p, root: i = document.documentElement } = {}) {
	g = t, e(t === "neutral" ? {} : t, i), n && _(r, t === "neutral" ? null : typeof t == "string" ? t : JSON.stringify(t)), y({ palette: t });
}
function w(e = document.documentElement) {
	let t = parseFloat(e.style.getPropertyValue("--bk-text-scale"));
	return Number.isFinite(t) && t > 0 ? t : 1;
}
function T(e, { persist: t = !0, storageKey: n = m, root: r = document.documentElement } = {}) {
	let i = Number.isFinite(e) && e > 0 ? e : 1;
	i === 1 ? r.style.removeProperty("--bk-text-scale") : r.style.setProperty("--bk-text-scale", String(i)), t && _(n, i === 1 ? null : String(i)), y({ textScale: i });
}
var E;
function D({ themeKey: e = n, paletteKey: t = p, textScaleKey: r = m, sync: i = !0 } = {}) {
	let a = o(), s = v(e) ?? "system", c = a.length === 1 ? a[0] : s;
	return u(c === "light" || c === "dark" ? c : "system", {
		persist: !1,
		storageKey: e
	}), C(x(v(t)) ?? "neutral", {
		persist: !1,
		storageKey: t
	}), T(parseFloat(v(r) ?? "1"), {
		persist: !1,
		storageKey: r
	}), E && window.removeEventListener("storage", E), E = void 0, i && (E = (n) => {
		if (n.storageArea === localStorage) {
			if (n.key === e) {
				if (o().length === 1) return;
				u(n.newValue === "light" || n.newValue === "dark" ? n.newValue : "system", {
					persist: !1,
					storageKey: e
				});
			} else n.key === t ? C(x(n.newValue) ?? "neutral", {
				persist: !1,
				storageKey: t
			}) : n.key === r && T(parseFloat(n.newValue ?? "1"), {
				persist: !1,
				storageKey: r
			});
		}
	}, window.addEventListener("storage", E)), {
		theme: c === "light" || c === "dark" ? c : "system",
		palette: S(),
		textScale: w()
	};
}
export { o as _, w as a, T as c, f as d, c as f, u as g, l as h, S as i, r as l, i as m, p as n, D as o, d as p, m as r, C as s, h as t, n as u };
