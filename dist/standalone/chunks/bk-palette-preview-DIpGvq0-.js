import { a as e, f as t, i as n, l as r, p as i, r as a, t as o } from "./define-DuHOzgPA.js";
import { t as s } from "./styles-DGcyDZbc.js";
import { n as c, r as l, t as u } from "./oklch-ltQaeBG-.js";
// dist/internal/scope.js
var d = ":root, [data-theme], [data-bk-scope] {";
function f() {
	let e = n.indexOf(d);
	if (e < 0) return "";
	let t = 0;
	for (let r = e + 38 - 1; r < n.length; r++) if (n[r] === "{") t++;
	else if (n[r] === "}" && --t === 0) return n.slice(e, r + 1);
	return "";
}
var p = i(f().replace(d, ":host {")), m = [
	...Object.keys(a),
	"accent-2",
	"attention"
], h = {
	neutral: {
		label: "Neutral",
		description: "The default: near-black accent on zinc greys.",
		colors: {
			accent: a.accent,
			neutral: a.neutral
		}
	},
	indigo: {
		label: "Indigo",
		description: "Indigo accent on cool, barely tinted greys.",
		colors: {
			accent: "oklch(0.55 0.2 264)",
			neutral: "oklch(0.55 0.012 264)"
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
	}
};
function g(e, t = document.documentElement) {
	let n = typeof e == "string" ? h[e].colors : e;
	for (let e of m) {
		let r = n[e];
		r ? t.style.setProperty(`--bk-${e}`, r) : t.style.removeProperty(`--bk-${e}`);
	}
	let r = n["accent-light"] ?? (t === t.ownerDocument.documentElement ? "" : "0");
	return r ? t.style.setProperty("--bk-accent-light", r) : t.style.removeProperty("--bk-accent-light"), t !== t.ownerDocument.documentElement && !t.hasAttribute("data-theme") && t.setAttribute("data-bk-scope", ""), n;
}
var _ = 15, v = .04;
function y(e) {
	let t = c(e);
	if (!t && typeof document < "u") {
		let n = document.createElement("canvas").getContext("2d");
		n && (n.fillStyle = e, t = c(String(n.fillStyle)));
	}
	return t ? l(t) : null;
}
function b(e, t = a, n = 15) {
	let r = y(e);
	if (!r || r.c < v) return [];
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
		let s = y(o);
		if (!s || s.c < v) continue;
		let c = u(r.h, s.h);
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
// dist/components/bk-palette-preview.js
var x = class extends e {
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
		t`
    :host { display: inline-block; inline-size: var(--bk-palette-preview-width, var(--bk-space-16)); flex: none; }
    .page {
      display: grid; grid-template-columns: 1fr 2.5fr; gap: var(--bk-space-1); aspect-ratio: 4 / 3; padding: var(--bk-space-1);
      background: var(--bk-bg); border: var(--bk-border-width) solid var(--bk-line); border-radius: var(--bk-palette-preview-radius, var(--bk-radius-sm));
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
		(e.has("palette") || e.has("colors")) && g(this.colors ?? (this.palette && h[this.palette] ? h[this.palette].colors : {}), this);
	}
	render() {
		return r`<div class="page"><div class="side"><i></i><i></i><i></i></div>
      <div class="card"><i></i><i class="short"></i><div class="row"><span class="dot"></span><span class="btn"></span></div></div></div>`;
	}
};
o("bk-palette-preview", x);
export { h as a, b as i, _ as n, g as r, x as t };
