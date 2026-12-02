import { a as e, m as t, o as n, p as r, r as i, t as a, u as o } from "./define-D5nfJz_H.js";
import { t as s } from "./styles-D8KtnTo9.js";
import { n as c, r as l, t as u } from "./oklch-ltQaeBG-.js";
// dist/internal/scope.js
var d = ":root, [data-theme], [data-bk-scope] {";
function f() {
	let t = e.indexOf(d);
	if (t < 0) return "";
	let n = 0;
	for (let r = t + 38 - 1; r < e.length; r++) if (e[r] === "{") n++;
	else if (e[r] === "}" && --n === 0) return e.slice(t, r + 1);
	return "";
}
var p = t(f().replace(d, ":host {")), m = [
	"accent-light",
	"bg-light",
	"bg-dark",
	"ink-lightness",
	"tint",
	"current-tint",
	"gradient",
	"glow-strength"
], h = [
	"accent",
	"accent-2",
	"accent-3",
	"ink"
];
function g(e) {
	let t = {};
	for (let n of _) e[n] && (t[`--bk-${n}`] = e[n]);
	for (let n of m) e[n] && (t[`--bk-${n}`] = e[n]);
	return (e.ink || e["accent-2"]) && h.filter((t) => e[t]).forEach((n, r) => {
		t[`--bk-hue-${r + 1}`] = e[n], t[`--bk-chart-${r + 1}`] = `var(--bk-hue-${r + 1}-solid)`;
	}), t;
}
var _ = [
	...Object.keys(i),
	"accent-2",
	"accent-3",
	"attention",
	"canvas",
	"ink"
], v = (e, t = 3) => Number(e.toFixed(t)), y = (e, t, n) => Math.min(n, Math.max(t, e)), b = [
	"canvas",
	"ink",
	"accent",
	"accent-2",
	"accent-3"
];
function x(e) {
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
var S = (e) => x(e)?.[0] ?? e, C = (e) => x(e)?.[1] ?? e, w = (e, t) => t && t !== e ? `light-dark(${e}, ${t})` : e;
function T(e, t = {}, n = {}) {
	let r = {}, i = t.ink ?? (e.ink && j(e.ink) ? (({ c: e, h: t }) => `oklch(0.95 ${v(Math.min(e, .02))} ${v(t, 1)})`)(j(e.ink)) : void 0);
	for (let n of b) {
		let a = e[n];
		a ? r[n] = w(a, n === "ink" ? i : t[n]) : t[n] && n === "canvas" && (r[n] = w(`oklch(from ${t[n]} 0.98 0.005 h)`, t[n]));
	}
	let a = e.canvas ? j(e.canvas) : null, o = t.canvas ? j(t.canvas) : null;
	a && (r["bg-light"] = String(v(y(a.l, .93, .99))));
	let s = o ? v(y(o.l, .12, .2)) : .16;
	r["bg-dark"] = String(s), r["ink-lightness"] = String(v(s + .08));
	let c = e.ink && j(e.ink) || a || e.accent && j(e.accent) || null;
	return r.neutral = c ? `oklch(0.55 ${v(Math.min(c.c * .1, .008))} ${v(c.h, 1)})` : "oklch(0.55 0.01 260)", {
		...r,
		...n,
		accent: r.accent ?? n.accent ?? e.accent ?? "",
		neutral: n.neutral ?? r.neutral
	};
}
var E = {
	indigo: {
		label: "Indigo",
		description: "The default: indigo accent on zinc greys.",
		colors: {
			accent: i.accent,
			neutral: i.neutral
		}
	},
	neutral: {
		label: "Neutral",
		description: "Near-black accent on zinc greys: the primary fill is neutral.",
		colors: {
			accent: "oklch(0.205 0 0)",
			neutral: i.neutral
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
			success: "oklch(0.6 0.16 135)"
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
			neutral: "oklch(0.55 0.018 350)"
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
		colors: T({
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
		colors: T({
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
		colors: T({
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
		colors: T({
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
		colors: T({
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
function D(e, t = document.documentElement) {
	let n = Array.isArray(e) ? O(e) : typeof e == "string" ? E[e].colors : e;
	for (let e of _) {
		let r = n[e];
		r ? t.style.setProperty(`--bk-${e}`, r) : t.style.removeProperty(`--bk-${e}`);
	}
	let r = t !== t.ownerDocument.documentElement;
	for (let e of m) {
		let i = n[e] ?? (r && e === "accent-light" ? "0" : "");
		i ? t.style.setProperty(`--bk-${e}`, i) : t.style.removeProperty(`--bk-${e}`);
	}
	let i = g(n);
	for (let e = 1; e <= 8; e++) for (let n of [`--bk-hue-${e}`, `--bk-chart-${e}`]) i[n] ? t.style.setProperty(n, i[n]) : t.style.removeProperty(n);
	return t !== t.ownerDocument.documentElement && !t.hasAttribute("data-theme") && t.setAttribute("data-bk-scope", ""), n;
}
function O(e, t = []) {
	let n = (e) => e.map((e) => ({
		value: e,
		ok: j(e)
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
	return T(a, u, l[0].ok.l > .72 ? { "accent-light": "1" } : {});
}
var k = 15, A = .04;
function j(e) {
	let t = c(e);
	if (!t && typeof document < "u" && typeof CSS < "u" && CSS.supports("color", e)) {
		let n = document.createElement("canvas").getContext("2d");
		n && (n.fillStyle = e, t = c(String(n.fillStyle)));
	}
	return t ? l(t) : null;
}
function M(e, t = i, n = 15) {
	let r = j(S(e));
	if (!r || r.c < A) return [];
	let a = [];
	for (let e of [
		"success",
		"warning",
		"danger",
		"info",
		"attention"
	]) {
		let o = e === "attention" ? t.attention : t[e] ?? i[e];
		if (!o) continue;
		let s = j(S(o));
		if (!s || s.c < A) continue;
		let c = u(r.h, s.h);
		c < n && a.push({
			status: e,
			accentHue: Math.round(r.h),
			statusHue: Math.round(s.h),
			distance: Math.round(c),
			message: `Accent hue ${Math.round(r.h)}° is only ${Math.round(c)}° from ${e} (${Math.round(s.h)}°); keep at least ${n}° or change --bk-${e}.`
		});
	}
	return a;
}
// dist/components/bk-swatch-palette.js
var N = class extends n {
	static properties = {
		palette: { reflect: !0 },
		colors: { attribute: !1 }
	};
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	static styles = [
		p,
		s,
		r`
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
		(e.has("palette") || e.has("colors")) && D(this.colors ?? (this.palette && E[this.palette] ? E[this.palette].colors : {}), this);
	}
	render() {
		return o`<div class="page"><div class="side"><i></i><i></i><i></i></div>
      <div class="card"><i></i><i class="short"></i><div class="row"><span class="dot"></span><span class="btn"></span></div></div></div>`;
	}
};
a("bk-swatch-palette", N);
export { M as a, g as c, C as i, E as l, k as n, S as o, D as r, O as s, N as t, T as u };
