import { a as e, l as t, t as n, u as r } from "./lit-CWIsG8Ds.js";
import { c as i, o as a, t as o } from "./define-Ds9vvTxJ.js";
import { t as s } from "./styles-QDmRJ8kG.js";
import { t as c } from "./chart-tokens-DiEJowj9.js";
import { a as l, i as u, n as d, r as f, t as p } from "./oklch-BR-mTnMz.js";
// dist/internal/scope.js
var m = ":root, [data-theme], [data-bk-scope] {";
function h() {
	let e = i.indexOf(m);
	if (e < 0) return "";
	let t = 0;
	for (let n = e + 38 - 1; n < i.length; n++) if (i[n] === "{") t++;
	else if (i[n] === "}" && --t === 0) return i.slice(e, n + 1);
	return "";
}
var g = r(h().replace(m, ":host {")), _ = [
	"accent-light",
	"bg-light",
	"bg-dark",
	"ink-lightness",
	"tint",
	"current-tint",
	"gradient",
	"glow-strength"
], v = [
	"accent",
	"accent-2",
	"accent-3",
	"ink"
];
function y(e) {
	let t = {};
	for (let n of T) e[n] && (t[`--bk-${n}`] = e[n]);
	for (let n of _) e[n] && (t[`--bk-${n}`] = e[n]);
	return (e.ink || e["accent-2"]) && v.filter((t) => e[t]).forEach((n, r) => {
		t[`--bk-hue-${r + 1}`] = e[n], e.chart || (t[`--bk-chart-${r + 1}`] = `var(--bk-hue-${r + 1}-solid)`);
	}), e.chart?.slice(0, 8).forEach((e, n) => {
		t[`--bk-chart-${n + 1}`] = e;
	}), t;
}
var b = (e) => `#${e.slice(0, 3).map((e) => Math.round(Math.min(1, Math.max(0, e)) * 255).toString(16).padStart(2, "0")).join("")}`, x = (e) => e.slice(0, 3).every((e) => e >= -1e-4 && e <= 1.0001), S = {
	light: ["#ffffff", "#f9fafb"],
	dark: ["#18191d", "#0e0f12"]
};
function C(e, t, n) {
	let r = l(u(t)), i = r.l;
	for (let t = 0; t < 40; t++) {
		let t = r.c;
		for (; t > 0 && !x(f({
			l: i,
			c: t,
			h: e,
			alpha: 1
		}));) t -= .002;
		let a = f({
			l: i,
			c: Math.max(t, 0),
			h: e,
			alpha: 1
		});
		if (S[n].every((e) => p(a, u(e)) >= 3)) return b(a);
		i += n === "light" ? -.01 : .01;
	}
	return t;
}
function w(e) {
	let t = u(A(e));
	if (!t) return c.map((e) => `light-dark(${e.light}, ${e.dark})`);
	let { h: n } = l(t), [r, ...i] = c, a = [...i, r], o = (e) => l(u(e.light)).h, s = a.reduce((e, t) => d(o(t), n) < d(o(e), n) ? t : e);
	return [`light-dark(${C(n, r.light, "light")}, ${C(n, r.dark, "dark")})`, ...a.filter((e) => e !== s).map((e) => `light-dark(${e.light}, ${e.dark})`)];
}
var T = [
	...Object.keys(a),
	"accent-2",
	"accent-3",
	"attention",
	"canvas",
	"ink"
], E = (e, t = 3) => Number(e.toFixed(t)), D = (e, t, n) => Math.min(n, Math.max(t, e)), O = [
	"canvas",
	"ink",
	"accent",
	"accent-2",
	"accent-3"
];
function k(e) {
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
var A = (e) => k(e)?.[0] ?? e, j = (e) => k(e)?.[1] ?? e, M = (e, t) => t && t !== e ? `light-dark(${e}, ${t})` : e;
function N(e, t = {}, n = {}) {
	let r = {}, i = t.ink ?? (e.ink && z(e.ink) ? (({ c: e, h: t }) => `oklch(0.95 ${E(Math.min(e, .02))} ${E(t, 1)})`)(z(e.ink)) : void 0);
	for (let n of O) {
		let a = e[n];
		a ? r[n] = M(a, n === "ink" ? i : t[n]) : t[n] && n === "canvas" && (r[n] = M(`oklch(from ${t[n]} 0.98 0.005 h)`, t[n]));
	}
	let a = e.canvas ? z(e.canvas) : null, o = t.canvas ? z(t.canvas) : null;
	a && (r["bg-light"] = String(E(D(a.l, .93, .99))));
	let s = o ? E(D(o.l, .12, .2)) : .16;
	r["bg-dark"] = String(s), r["ink-lightness"] = String(E(s + .08));
	let c = e.ink && z(e.ink) || a || e.accent && z(e.accent) || null;
	return r.neutral = c ? `oklch(0.55 ${E(Math.min(c.c * .1, .008))} ${E(c.h, 1)})` : "oklch(0.55 0.01 260)", {
		...r,
		...n,
		accent: r.accent ?? n.accent ?? e.accent ?? "",
		neutral: n.neutral ?? r.neutral
	};
}
var P = {
	indigo: {
		label: "Indigo",
		description: "The default: indigo accent on zinc greys.",
		colors: {
			accent: a.accent,
			neutral: a.neutral
		}
	},
	neutral: {
		label: "Neutral",
		description: "Near-black accent on zinc greys: the primary fill is neutral.",
		colors: {
			accent: "oklch(0.205 0 0)",
			neutral: a.neutral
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
			chart: w("oklch(0.5 0.1 172)")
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
			chart: w("oklch(0.56 0.2 355)")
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
		colors: N({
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
		colors: N({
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
		colors: N({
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
		colors: N({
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
		colors: N({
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
function F(e, t = document.documentElement) {
	let n = Array.isArray(e) ? I(e) : typeof e == "string" ? P[e].colors : e;
	for (let e of T) {
		let r = n[e];
		r ? t.style.setProperty(`--bk-${e}`, r) : t.style.removeProperty(`--bk-${e}`);
	}
	let r = t !== t.ownerDocument.documentElement;
	for (let e of _) {
		let i = n[e] ?? (r && e === "accent-light" ? "0" : "");
		i ? t.style.setProperty(`--bk-${e}`, i) : t.style.removeProperty(`--bk-${e}`);
	}
	let i = y(n);
	for (let e = 1; e <= 8; e++) for (let n of [`--bk-hue-${e}`, `--bk-chart-${e}`]) i[n] ? t.style.setProperty(n, i[n]) : t.style.removeProperty(n);
	return t !== t.ownerDocument.documentElement && !t.hasAttribute("data-theme") && t.setAttribute("data-bk-scope", ""), n;
}
function I(e, t = []) {
	let n = (e) => e.map((e) => ({
		value: e,
		ok: z(e)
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
	return N(a, u, l[0].ok.l > .72 ? { "accent-light": "1" } : {});
}
var L = 15, R = .04;
function z(e) {
	let t = u(e);
	if (!t && typeof document < "u" && typeof CSS < "u" && CSS.supports("color", e)) {
		let n = document.createElement("canvas").getContext("2d");
		n && (n.fillStyle = e, t = u(String(n.fillStyle)));
	}
	return t ? l(t) : null;
}
function B(e, t = a, n = 15) {
	let r = z(A(e));
	if (!r || r.c < R) return [];
	let i = [];
	for (let e of [
		"success",
		"warning",
		"danger",
		"info",
		"attention"
	]) {
		let o = e === "attention" ? t.attention : t[e] ?? a[e];
		if (!o) continue;
		let s = z(A(o));
		if (!s || s.c < R) continue;
		let c = d(r.h, s.h);
		c < n && i.push({
			status: e,
			accentHue: Math.round(r.h),
			statusHue: Math.round(s.h),
			distance: Math.round(c),
			message: `Accent hue ${Math.round(r.h)}° is only ${Math.round(c)}° from ${e} (${Math.round(s.h)}°); keep at least ${n}° or change --bk-${e}.`
		});
	}
	return i;
}
// dist/components/bk-swatch-palette.js
var V = class extends n {
	static properties = {
		palette: { reflect: !0 },
		colors: { attribute: !1 }
	};
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	static styles = [
		g,
		s,
		t`
    :host { display: inline-block; inline-size: var(--bk-swatch-palette-width, var(--bk-space-16)); flex: none; }
    .page {
      display: grid; grid-template-columns: 1fr 2.5fr; gap: var(--bk-space-1); aspect-ratio: 4 / 3; padding: var(--bk-space-1);
      background: var(--bk-bg); border: var(--bk-border-width) solid var(--bk-line); border-radius: var(--bk-swatch-palette-radius, var(--bk-radius-sm));
    }
    .side { display: grid; align-content: start; gap: var(--bk-space-1); padding-block-start: var(--bk-space-1); }
    .side i { display: block; block-size: var(--bk-space-1); border-radius: var(--bk-radius-full); background: var(--bk-text-faint); }
    .side i:first-child { background: var(--bk-accent-solid); }
    .card {
      display: grid; align-content: start; gap: var(--bk-space-1); padding: var(--bk-space-1);
      background: var(--bk-surface); border: var(--bk-border-width) solid var(--bk-line); border-radius: var(--bk-radius-xs);
    }
    .card i { display: block; block-size: var(--bk-space-1); border-radius: var(--bk-radius-full); background: var(--bk-text-faint); }
    .card i.short { inline-size: 60%; }
    .row { display: flex; align-items: center; justify-content: space-between; margin-block-start: var(--bk-space-1); }
    .dot { inline-size: var(--bk-space-1-5); block-size: var(--bk-space-1-5); border-radius: var(--bk-radius-full); background: var(--bk-success-solid); }
    .btn { inline-size: 45%; block-size: var(--bk-space-2-5); border-radius: var(--bk-radius-xs); background: var(--bk-accent-fill); }
    @media (forced-colors: active) { .page, .card { border-color: CanvasText; } }
  `
	];
	willUpdate(e) {
		(e.has("palette") || e.has("colors")) && F(this.colors ?? (this.palette && P[this.palette] ? P[this.palette].colors : {}), this);
	}
	render() {
		return e`<div class="page"><div class="side"><i></i><i></i><i></i></div>
      <div class="card"><i></i><i class="short"></i><div class="row"><span class="dot"></span><span class="btn"></span></div></div></div>`;
	}
};
o("bk-swatch-palette", V);
export { j as a, I as c, N as d, w as i, y as l, L as n, B as o, F as r, A as s, V as t, P as u };
