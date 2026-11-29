import { a as e } from "./define-DLAUWXzs.js";
import { a as t } from "./i18n-Da_0Hx4k.js";
// dist/charts/chart-tokens.js
var n = [
	{
		slot: 1,
		hue: "blue",
		light: "#396ed6",
		dark: "#4e83e7"
	},
	{
		slot: 2,
		hue: "orange",
		light: "#eb6834",
		dark: "#d95926"
	},
	{
		slot: 3,
		hue: "aqua",
		light: "#00a470",
		dark: "#199e70"
	},
	{
		slot: 4,
		hue: "ochre",
		light: "#c08204",
		dark: "#c98500"
	},
	{
		slot: 5,
		hue: "magenta",
		light: "#d86d96",
		dark: "#d55181"
	},
	{
		slot: 6,
		hue: "green",
		light: "#008300",
		dark: "#008300"
	},
	{
		slot: 7,
		hue: "violet",
		light: "#6250d6",
		dark: "#9085e9"
	},
	{
		slot: 8,
		hue: "red",
		light: "#e34948",
		dark: "#e66767"
	}
], r = n.length, i = (e) => e >= 0 && e < r ? `var(--bk-chart-${e + 1})` : "var(--bk-chart-other)", a = n.map((e) => `    --bk-chart-${e.slot}: light-dark(${e.light}, ${e.dark});`).join("\n"), o = [
	[
		.9,
		.34,
		.35
	],
	[
		.78,
		.46,
		.6
	],
	[
		.66,
		.58,
		.85
	],
	[
		.54,
		.7,
		1
	],
	[
		.42,
		.82,
		.9
	]
].map(([e, t, n], r) => `    --bk-chart-seq-${r + 1}: light-dark(oklch(from var(--bk-accent) ${e} min(calc(c * ${n}), 0.17) h), oklch(from var(--bk-accent) ${t} min(calc(c * ${n}), 0.15) h));`).join("\n"), s = String.raw`
@layer bk.tokens {
  :root {
    /*
     * Mark specs (dataviz "marks and anatomy"): thin bars with a rounded data end, 2px lines,
     * markers >= 8px with a 2px surface ring, a 2px surface gap between touching fills.
     */
    --bk-chart-bar-max: 24px;          /* bar / column thickness cap */
    --bk-chart-bar-radius: 4px;        /* rounded data end, square at the baseline */
    --bk-chart-line-width: 2px;
    --bk-chart-marker-size: 8px;       /* hover markers and end dots (diameter) */
    --bk-chart-ring: 2px;              /* surface ring around markers */
    --bk-chart-surface-gap: 2px;       /* gap between stacked segments and adjacent bars */
    --bk-chart-area-opacity: 0.1;      /* area wash under a line */
    --bk-chart-band-opacity: 0.12;     /* shaded band of a bk-chart-mark */
    --bk-chart-compare-opacity: 0.6;   /* dashed comparison series */
    --bk-chart-area-fill-opacity: 0.3; /* top of a single-series gradient fill (sparkline) */
    --bk-chart-bubble-max: 40px;       /* largest bubble diameter (scatter) */
    --bk-chart-hit-min: 24px;          /* minimum hover / focus target */
    --bk-chart-height: 240px;          /* plot height of vertical charts (axis band included) */
    --bk-chart-segment-tall: 28px;     /* tall segmented bar */
    --bk-chart-segment-thin: 8px;      /* thin segmented bar */
    --bk-chart-hero-size: calc(48px * var(--bk-text-scale)); /* hero figure (bk-stat size="lg") */
    --bk-chart-label-size: var(--bk-text-xs);  /* axis ticks, direct labels */
  }

  :root, [data-theme], [data-bk-scope] {
    /* Single series: no identity to tell apart, so the app's accent (the palette's colour) */
    --bk-chart-single: var(--bk-accent-solid);

    /* Categorical: identity, fixed order */
${a}

    /* De-emphasis ("Other", context series, sparkline trend) */
    --bk-chart-other: light-dark(oklch(from var(--bk-neutral) 0.72 calc(c * 0.6) h), oklch(from var(--bk-neutral) 0.5 calc(c * 0.6) h));

    /* Sequential: magnitude, one hue (the accent), light → dark; dark mode flips the anchor */
${o}

    /* Diverging: polarity. Warm and cool poles (the orange and blue slots) + neutral midpoint */
    --bk-chart-div-neg: var(--bk-chart-2);
    --bk-chart-div-mid: light-dark(oklch(from var(--bk-neutral) 0.92 calc(c * 0.3) h), oklch(from var(--bk-neutral) 0.36 calc(c * 0.5) h));
    --bk-chart-div-pos: var(--bk-chart-1);

    /* Chart furniture: recessive hairlines, text in text tokens */
    --bk-chart-grid: var(--bk-line);
    --bk-chart-axis: var(--bk-line-mid);
    --bk-chart-reference: var(--bk-text-muted);
    --bk-chart-label: var(--bk-text-muted);
    --bk-chart-value: var(--bk-text);
    /* The surface a chart sits on: colour of marker rings (gaps are empty space, so they need none) */
    --bk-chart-surface: var(--bk-layer-raised-bg);
  }
}
`;
function c(t = globalThis.document) {
	if (!t?.head || t.querySelector("[data-bk-chart-tokens]") || e.includes("--bk-chart-1:")) return;
	let n = t.createElement("style");
	n.setAttribute("data-bk-chart-tokens", ""), n.textContent = s;
	let r = t.querySelector("style[data-bk-tokens], link[data-bk-tokens]");
	r ? r.after(n) : t.head.prepend(n);
}
// dist/charts/i18n.js
function l(e, n, r = {}) {
	return t(e, n, r);
}
export { s as a, c as i, n, i as o, r, l as t };
