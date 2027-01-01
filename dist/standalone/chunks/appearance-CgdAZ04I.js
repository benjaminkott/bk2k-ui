import { c as e, d, l, n, y as i } from "./look-DOEVNJBy.js";
// dist/appearance.js
var a = "bk-palette", o = "bk-text-scale", s = "bk-appearance-change", c = "neutral", r = (e, d) => {
	try {
		d === null ? localStorage.removeItem(e) : localStorage.setItem(e, d);
	} catch {}
}, u = (e) => {
	try {
		return localStorage.getItem(e);
	} catch {
		return null;
	}
}, t = (e) => window.dispatchEvent(new CustomEvent(s, { detail: e })), f = (e) => {
	if (!e) return null;
	if (typeof e == "string" && e in i) return e;
	try {
		let d = JSON.parse(e);
		return d && typeof d == "object" ? d : null;
	} catch {
		return null;
	}
};
function p() {
	return c;
}
function m(e, { persist: l = !0, storageKey: n = a, root: i = document.documentElement } = {}) {
	c = e, d(e === "neutral" ? {} : e, i), l && r(n, e === "neutral" ? null : typeof e == "string" ? e : JSON.stringify(e)), t({ palette: e });
}
function h(e = document.documentElement) {
	let d = parseFloat(e.style.getPropertyValue("--bk-text-scale"));
	return Number.isFinite(d) && d > 0 ? d : 1;
}
function g(e, { persist: d = !0, storageKey: l = o, root: n = document.documentElement } = {}) {
	let i = Number.isFinite(e) && e > 0 ? e : 1;
	i === 1 ? n.style.removeProperty("--bk-text-scale") : n.style.setProperty("--bk-text-scale", String(i)), d && r(l, i === 1 ? null : String(i)), t({ textScale: i });
}
var _;
function v({ themeKey: d = n, paletteKey: i = a, textScaleKey: s = o, sync: c = !0 } = {}) {
	let r = l(), t = u(d) ?? "system", v = r.length === 1 ? r[0] : t;
	return e(v === "light" || v === "dark" ? v : "system", {
		persist: !1,
		storageKey: d
	}), m(f(u(i)) ?? "neutral", {
		persist: !1,
		storageKey: i
	}), g(parseFloat(u(s) ?? "1"), {
		persist: !1,
		storageKey: s
	}), _ && window.removeEventListener("storage", _), _ = void 0, c && (_ = (n) => {
		if (n.storageArea === localStorage) {
			if (n.key === d) {
				if (l().length === 1) return;
				e(n.newValue === "light" || n.newValue === "dark" ? n.newValue : "system", {
					persist: !1,
					storageKey: d
				});
			} else n.key === i ? m(f(n.newValue) ?? "neutral", {
				persist: !1,
				storageKey: i
			}) : n.key === s && g(parseFloat(n.newValue ?? "1"), {
				persist: !1,
				storageKey: s
			});
		}
	}, window.addEventListener("storage", _)), {
		theme: v === "light" || v === "dark" ? v : "system",
		palette: p(),
		textScale: h()
	};
}
export { h as a, g as c, p as i, a as n, v as o, o as r, m as s, s as t };
