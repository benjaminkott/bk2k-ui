import { i, t } from "./tokens-B-dk20vn.js";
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
], r = n.length, e = (i) => i >= 0 && i < r ? `var(--bk-chart-${i + 1})` : "var(--bk-chart-other)", a = n.map((i) => `    --bk-chart-${i.slot}: light-dark(${i.light}, ${i.dark});`).join("\n"), o = [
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
].map(([i, t, n], r) => `    --bk-chart-seq-${r + 1}: light-dark(oklch(from var(--bk-accent) ${i} min(calc(c * ${n}), 0.17) h), oklch(from var(--bk-accent) ${t} min(calc(c * ${n}), 0.15) h));`).join("\n"), s = String.raw`
@layer bk.tokens {
  :root {
    --bk-chart-bar-max: 24px;
    --bk-chart-bar-radius: 4px;
    --bk-chart-line-width: 2px;
    --bk-chart-marker-size: 8px;
    --bk-chart-ring: 2px;
    --bk-chart-surface-gap: 2px;
    --bk-chart-area-opacity: 0.1;
    --bk-chart-band-opacity: 0.12;
    --bk-chart-compare-opacity: 0.6;
    --bk-chart-area-fill-opacity: 0.3;
    --bk-chart-bubble-max: 40px;
    --bk-chart-hit-min: 24px;
    --bk-chart-height: 240px;
    --bk-chart-segment-tall: 28px;
    --bk-chart-segment-thin: 8px;
    --bk-chart-donut-size: 200px;
    --bk-chart-hero-size: calc(48 * var(--bk-text-px) * var(--bk-text-scale));
    --bk-chart-label-size: var(--bk-text-xs);
  }
  :root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {
    --bk-chart-single: var(--bk-accent-solid);
${a}
    --bk-chart-other: light-dark(oklch(from var(--_bk-neutral) 0.72 calc(c * 0.6) h), oklch(from var(--_bk-neutral) 0.5 calc(c * 0.6) h));
${o}
    --bk-chart-div-neg: var(--bk-chart-2);
    --bk-chart-div-mid: light-dark(oklch(from var(--_bk-neutral) 0.92 calc(c * 0.3) h), oklch(from var(--_bk-neutral) 0.36 calc(c * 0.5) h));
    --bk-chart-div-pos: var(--bk-chart-1);
    --bk-chart-grid: var(--bk-line);
    --bk-chart-axis: var(--bk-line-mid);
    --bk-chart-reference: var(--bk-text-muted);
    --bk-chart-label: var(--bk-text-muted);
    --bk-chart-value: var(--bk-text);
  }
}
`, c;
function l(n = globalThis.document) {
	n?.head && typeof CSSStyleSheet < "u" && (i.includes("--bk-chart-1:") || n.querySelector("link[data-bk-tokens], [data-bk-chart-tokens]") || c && n.adoptedStyleSheets.includes(c) || (t(n), (c || !n.defaultView?.getComputedStyle(n.documentElement).getPropertyValue("--bk-chart-1").trim()) && (c || (c = new CSSStyleSheet()).replaceSync(s), n.adoptedStyleSheets = [...n.adoptedStyleSheets, c])));
}
export { e as a, s as i, r as n, l as r, n as t };
