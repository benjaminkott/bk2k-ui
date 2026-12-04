import { n as e } from "./tokens-CLnA93G0.js";
import { t } from "./chart-tokens-J44ZIERt.js";
import { a as n, i as r, n as i, r as a, t as o } from "./oklch-BR-mTnMz.js";
// dist/palettes.js
var s = [
	"accent-light",
	"bg-light",
	"bg-dark",
	"ink-lightness",
	"tint",
	"current-tint",
	"gradient",
	"glow-strength"
], c = [
	"accent",
	"accent-2",
	"accent-3",
	"ink"
];
function l(e) {
	let t = {};
	for (let n of h) e[n] && (t[`--bk-${n}`] = e[n]);
	for (let n of s) e[n] && (t[`--bk-${n}`] = e[n]);
	return (e.ink || e["accent-2"]) && c.filter((t) => e[t]).forEach((n, r) => {
		t[`--bk-hue-${r + 1}`] = e[n], e.chart || (t[`--bk-chart-${r + 1}`] = `var(--bk-hue-${r + 1}-solid)`);
	}), e.chart?.slice(0, 8).forEach((e, n) => {
		t[`--bk-chart-${n + 1}`] = e;
	}), t;
}
var u = (e) => `#${e.slice(0, 3).map((e) => Math.round(Math.min(1, Math.max(0, e)) * 255).toString(16).padStart(2, "0")).join("")}`, d = (e) => e.slice(0, 3).every((e) => e >= -1e-4 && e <= 1.0001), f = {
	light: ["#ffffff", "#f9fafb"],
	dark: ["#18191d", "#0e0f12"]
};
function p(e, t, i) {
	let s = n(r(t)), c = s.l;
	for (let t = 0; t < 40; t++) {
		let t = s.c;
		for (; t > 0 && !d(a({
			l: c,
			c: t,
			h: e,
			alpha: 1
		}));) t -= .002;
		let n = a({
			l: c,
			c: Math.max(t, 0),
			h: e,
			alpha: 1
		});
		if (f[i].every((e) => o(n, r(e)) >= 3)) return u(n);
		c += i === "light" ? -.01 : .01;
	}
	return t;
}
function m(e) {
	let a = r(b(e));
	if (!a) return t.map((e) => `light-dark(${e.light}, ${e.dark})`);
	let { h: o } = n(a), [s, ...c] = t, l = [...c, s], u = (e) => n(r(e.light)).h, d = l.reduce((e, t) => i(u(t), o) < i(u(e), o) ? t : e);
	return [`light-dark(${p(o, s.light, "light")}, ${p(o, s.dark, "dark")})`, ...l.filter((e) => e !== d).map((e) => `light-dark(${e.light}, ${e.dark})`)];
}
var h = [
	...Object.keys(e),
	"accent-2",
	"accent-3",
	"attention",
	"canvas",
	"ink"
], g = (e, t = 3) => Number(e.toFixed(t)), _ = (e, t, n) => Math.min(n, Math.max(t, e)), v = [
	"canvas",
	"ink",
	"accent",
	"accent-2",
	"accent-3"
];
function y(e) {
	let t = /^\s*light-dark\((.*)\)\s*$/s.exec(e);
	if (!t) return null;
	let n = 0;
	for (let e = 0; e < t[1].length; e++) {
		let r = t[1][e];
		if (r === "(") n++;
		else if (r === ")") n--;
		else if (r === "," && n === 0) return [t[1].slice(0, e).trim(), t[1].slice(e + 1).trim()];
	}
	return null;
}
var b = (e) => y(e)?.[0] ?? e, x = (e) => y(e)?.[1] ?? e, S = (e, t) => t && t !== e ? `light-dark(${e}, ${t})` : e;
function C(e, t = {}, n = {}) {
	let r = {}, i = t.ink ?? (e.ink && k(e.ink) ? (({ c: e, h: t }) => `oklch(0.95 ${g(Math.min(e, .02))} ${g(t, 1)})`)(k(e.ink)) : void 0);
	for (let n of v) {
		let a = e[n];
		a ? r[n] = S(a, n === "ink" ? i : t[n]) : t[n] && n === "canvas" && (r[n] = S(`oklch(from ${t[n]} 0.98 0.005 h)`, t[n]));
	}
	let a = e.canvas ? k(e.canvas) : null, o = t.canvas ? k(t.canvas) : null;
	a && (r["bg-light"] = String(g(_(a.l, .93, .99))));
	let s = o ? g(_(o.l, .12, .2)) : .16;
	r["bg-dark"] = String(s), r["ink-lightness"] = String(g(s + .08));
	let c = e.ink && k(e.ink) || a || e.accent && k(e.accent) || null;
	return r.neutral = c ? `oklch(0.55 ${g(Math.min(c.c * .1, .008))} ${g(c.h, 1)})` : "oklch(0.55 0.01 260)", {
		...r,
		...n,
		accent: r.accent ?? n.accent ?? e.accent ?? "",
		neutral: n.neutral ?? r.neutral
	};
}
var w = {
	indigo: {
		label: "Indigo",
		description: "The default: indigo accent on zinc greys.",
		colors: {
			accent: e.accent,
			neutral: e.neutral
		}
	},
	neutral: {
		label: "Neutral",
		description: "Near-black accent on zinc greys: the primary fill is neutral.",
		colors: {
			accent: "oklch(0.205 0 0)",
			neutral: e.neutral
		}
	},
	ocean: {
		label: "Ocean",
		description: "Deep sea blue-green on cool slate.",
		colors: {
			accent: "oklch(0.55 0.12 205)",
			"accent-2": "oklch(0.55 0.14 250)",
			neutral: "oklch(0.55 0.02 230)"
		}
	},
	forest: {
		label: "Forest",
		description: "Pine green on mossy greys; success shifts towards lime to stay apart.",
		colors: {
			accent: "oklch(0.5 0.1 172)",
			neutral: "oklch(0.55 0.015 160)",
			success: "oklch(0.6 0.16 135)",
			chart: m("oklch(0.5 0.1 172)")
		}
	},
	sunset: {
		label: "Sunset",
		description: "Warm orange on sand.",
		colors: {
			accent: "oklch(0.64 0.19 47)",
			"accent-2": "oklch(0.6 0.22 10)",
			neutral: "oklch(0.55 0.02 60)"
		}
	},
	grape: {
		label: "Grape",
		description: "Violet on lilac-tinted greys.",
		colors: {
			accent: "oklch(0.52 0.22 300)",
			"accent-2": "oklch(0.58 0.22 340)",
			neutral: "oklch(0.55 0.025 300)"
		}
	},
	rose: {
		label: "Rose",
		description: "Raspberry pink on dusky mauve.",
		colors: {
			accent: "oklch(0.56 0.2 355)",
			neutral: "oklch(0.55 0.018 350)",
			chart: m("oklch(0.56 0.2 355)")
		}
	},
	graphite: {
		label: "Graphite",
		description: "Pure greys with an ink accent. No tint, no colour.",
		colors: {
			accent: "oklch(0.3 0 0)",
			neutral: "oklch(0.55 0 0)"
		}
	},
	olive: {
		label: "Olive",
		description: "Olive and burnt orange on cream, dark moss as ink; in dark a deep moss page with warm white text.",
		colors: C({
			canvas: "#fefae0",
			ink: "#283618",
			accent: "#606c38",
			"accent-2": "#bc6c25",
			"accent-3": "#dda15e"
		}, {
			canvas: "#151811",
			ink: "#eeede4",
			accent: "#8a9a5b",
			"accent-2": "#dd8a3e",
			"accent-3": "#e3b072"
		})
	},
	"fiery-ocean": {
		label: "Fiery Ocean",
		description: "Signal red and deep navy on warm cream, a dark red and a light steel blue; in dark a deep navy page.",
		colors: C({
			canvas: "#fdf0d5",
			ink: "#003049",
			accent: "#c1121f",
			"accent-2": "#669bbc",
			"accent-3": "#780000"
		}, {
			canvas: "#0b1a26",
			ink: "#edf1f5",
			accent: "#e5383b",
			"accent-2": "#8ab8d6",
			"accent-3": "#c1121f"
		}, { danger: "oklch(0.55 0.21 355)" })
	},
	"summer-fields": {
		label: "Summer Fields",
		description: "Pale sage, straw and cream, a light caramel accent with dark text, vivid soft tints; in dark a calm warm grey.",
		colors: C({
			canvas: "#fefae0",
			ink: "#3a3a28",
			accent: "#d4a373",
			"accent-2": "#ccd5ae",
			"accent-3": "#e9edc9"
		}, {
			canvas: "#161614",
			ink: "#f0eee6",
			accent: "#d4a373",
			"accent-2": "#a3b18a",
			"accent-3": "#ccd5ae"
		}, {
			"accent-light": "1",
			warning: "oklch(0.82 0.16 98)",
			tint: "1",
			"current-tint": "1"
		})
	},
	harbour: {
		label: "Harbour",
		description: "Harbour blue and petrol, warm taupe and a stone-grey canvas, an accent tint on the current item; in dark a deep petrol page.",
		colors: C({
			canvas: "#ece7e3",
			ink: "#204b57",
			accent: "#1a7abf",
			"accent-2": "#8d7471",
			"accent-3": "#125e8a"
		}, {
			canvas: "#0e1a1f",
			ink: "#e6eef0",
			accent: "#3d9be0",
			"accent-2": "#b39a96",
			"accent-3": "#4a8fbf"
		}, {
			info: "oklch(0.6 0.11 190)",
			"current-tint": "1"
		})
	},
	signal: {
		label: "Signal",
		description: "A loud red and a rose on dusk greys, a near-black navy as ink, a red-to-rose gradient with a glow; in dark a blue-black page.",
		colors: C({
			ink: "#1c1f33",
			accent: "#ff220c",
			"accent-2": "#d33e43",
			"accent-3": "#9b7874"
		}, {
			canvas: "#12131c",
			ink: "#eceef5",
			accent: "#ff4433",
			"accent-2": "#e0575b",
			"accent-3": "#b89490"
		}, {
			danger: "oklch(0.55 0.21 355)",
			gradient: "1",
			"glow-strength": "0.6"
		})
	}
};
function T(e, t = document.documentElement) {
	let n = Array.isArray(e) ? E(e) : typeof e == "string" ? w[e].colors : e;
	for (let e of h) {
		let r = n[e];
		r ? t.style.setProperty(`--bk-${e}`, r) : t.style.removeProperty(`--bk-${e}`);
	}
	let r = t !== t.ownerDocument.documentElement;
	for (let e of s) {
		let i = n[e] ?? (r && e === "accent-light" ? "0" : "");
		i ? t.style.setProperty(`--bk-${e}`, i) : t.style.removeProperty(`--bk-${e}`);
	}
	let i = l(n);
	for (let e = 1; e <= 8; e++) for (let n of [`--bk-hue-${e}`, `--bk-chart-${e}`]) i[n] ? t.style.setProperty(n, i[n]) : t.style.removeProperty(n);
	return t !== t.ownerDocument.documentElement && !t.hasAttribute("data-theme") && t.setAttribute("data-bk-scope", ""), n;
}
function E(e, t = []) {
	let n = (e) => e.map((e) => ({
		value: e,
		ok: k(e)
	})).filter((e) => !!e.ok), r = n(e);
	if (!r.length) return {};
	let i = [...r].sort((e, t) => e.ok.l - t.ok.l), a = {}, o = r.length > 1 && i[i.length - 1].ok.l >= .9 ? i[i.length - 1] : void 0, s = r.length > 1 && i[0].ok.l <= .42 ? i[0] : void 0;
	o && (a.canvas = o.value), s && (a.ink = s.value);
	let c = r.filter((e) => e !== o && e !== s).sort((e, t) => t.ok.c - e.ok.c), l = c.length ? c : [s ?? o ?? r[0]];
	[
		"accent",
		"accent-2",
		"accent-3"
	].forEach((e, t) => {
		l[t] && (a[e] = l[t].value);
	});
	let u = {}, d = n(t);
	if (d.length) {
		let e = [...d].sort((e, t) => e.ok.l - t.ok.l), t = e[0].ok.l <= .3 ? e[0] : void 0, n = e.length > 1 && e[e.length - 1].ok.l >= .85 ? e[e.length - 1] : void 0;
		t && (u.canvas = t.value), n && (u.ink = n.value), d.filter((e) => e !== t && e !== n).sort((e, t) => t.ok.c - e.ok.c).forEach((e, t) => {
			t < 3 && (u[[
				"accent",
				"accent-2",
				"accent-3"
			][t]] = e.value);
		});
	}
	return C(a, u, l[0].ok.l > .72 ? { "accent-light": "1" } : {});
}
var D = 15, O = .04;
function k(e) {
	let t = r(e);
	if (!t && typeof document < "u" && typeof CSS < "u" && CSS.supports("color", e)) {
		let n = document.createElement("canvas").getContext("2d");
		n && (n.fillStyle = e, t = r(String(n.fillStyle)));
	}
	return t ? n(t) : null;
}
function A(t, n = e, r = 15) {
	let a = k(b(t));
	if (!a || a.c < O) return [];
	let o = [];
	for (let t of [
		"success",
		"warning",
		"danger",
		"info",
		"attention"
	]) {
		let s = t === "attention" ? n.attention : n[t] ?? e[t];
		if (!s) continue;
		let c = k(b(s));
		if (!c || c.c < O) continue;
		let l = i(a.h, c.h);
		l < r && o.push({
			status: t,
			accentHue: Math.round(a.h),
			statusHue: Math.round(c.h),
			distance: Math.round(l),
			message: `Accent hue ${Math.round(a.h)}° is only ${Math.round(l)}° from ${t} (${Math.round(c.h)}°); keep at least ${r}° or change --bk-${t}.`
		});
	}
	return o;
}
export { A as a, l as c, x as i, w as l, T as n, b as o, m as r, E as s, D as t, C as u };
