import { adoptTokens, tokensCss } from "../tokens.js";
const CHART_PALETTE = [
  { slot: 1, hue: "blue", light: "#396ed6", dark: "#4e83e7" },
  { slot: 2, hue: "orange", light: "#eb6834", dark: "#d95926" },
  { slot: 3, hue: "aqua", light: "#00a470", dark: "#199e70" },
  { slot: 4, hue: "ochre", light: "#c08204", dark: "#c98500" },
  { slot: 5, hue: "magenta", light: "#d86d96", dark: "#d55181" },
  { slot: 6, hue: "green", light: "#008300", dark: "#008300" },
  { slot: 7, hue: "violet", light: "#6250d6", dark: "#9085e9" },
  { slot: 8, hue: "red", light: "#e34948", dark: "#e66767" }
];
const CHART_PALETTE_VALIDATION = [
  { mode: "light", surface: "--bk-surface", hex: "#ffffff", band: "PASS \xB7 all 8 inside L 0.43\u20130.77", chroma: "PASS \xB7 all 8 \u2265 0.1", cvd: "PASS \xB7 worst adjacent ochre\u2194aqua \u0394E 9.0 (protan)", normal: "PASS \xB7 worst adjacent magenta\u2194ochre \u0394E 17.5", contrast: "PASS \xB7 all 8 \u2265 3:1" },
  { mode: "light", surface: "--bk-bg", hex: "#f9fafb", band: "PASS \xB7 all 8 inside L 0.43\u20130.77", chroma: "PASS \xB7 all 8 \u2265 0.1", cvd: "PASS \xB7 worst adjacent ochre\u2194aqua \u0394E 9.0 (protan)", normal: "PASS \xB7 worst adjacent magenta\u2194ochre \u0394E 17.5", contrast: "PASS \xB7 all 8 \u2265 3:1" },
  { mode: "dark", surface: "--bk-surface", hex: "#18191d", band: "PASS \xB7 all 8 inside L 0.48\u20130.67", chroma: "PASS \xB7 all 8 \u2265 0.1", cvd: "PASS \xB7 worst adjacent ochre\u2194aqua \u0394E 8.4 (protan)", normal: "PASS \xB7 worst adjacent magenta\u2194ochre \u0394E 19.3", contrast: "PASS \xB7 all 8 \u2265 3:1" },
  { mode: "dark", surface: "--bk-bg", hex: "#0e0f12", band: "PASS \xB7 all 8 inside L 0.48\u20130.67", chroma: "PASS \xB7 all 8 \u2265 0.1", cvd: "PASS \xB7 worst adjacent ochre\u2194aqua \u0394E 8.4 (protan)", normal: "PASS \xB7 worst adjacent magenta\u2194ochre \u0394E 19.3", contrast: "PASS \xB7 all 8 \u2265 3:1" }
];
const CHART_SLOTS = CHART_PALETTE.length;
const slotColor = (index) => index >= 0 && index < CHART_SLOTS ? `var(--bk-chart-${index + 1})` : "var(--bk-chart-other)";
const categorical = CHART_PALETTE.map((p) => `    --bk-chart-${p.slot}: light-dark(${p.light}, ${p.dark});`).join("\n");
const SEQ = [[0.9, 0.34, 0.35], [0.78, 0.46, 0.6], [0.66, 0.58, 0.85], [0.54, 0.7, 1], [0.42, 0.82, 0.9]];
const sequential = SEQ.map(([l, d, k], i) => `    --bk-chart-seq-${i + 1}: light-dark(oklch(from var(--bk-accent) ${l} min(calc(c * ${k}), 0.17) h), oklch(from var(--bk-accent) ${d} min(calc(c * ${k}), 0.15) h));`).join("\n");
const chartTokensCss = String.raw`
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
${categorical}
    --bk-chart-other: light-dark(oklch(from var(--_bk-neutral) 0.72 calc(c * 0.6) h), oklch(from var(--_bk-neutral) 0.5 calc(c * 0.6) h));
${sequential}
    --bk-chart-div-neg: var(--bk-chart-2);
    --bk-chart-div-mid: light-dark(oklch(from var(--_bk-neutral) 0.92 calc(c * 0.3) h), oklch(from var(--_bk-neutral) 0.36 calc(c * 0.5) h));
    --bk-chart-div-pos: var(--bk-chart-1);
    --bk-chart-channel-red: #a5190a;
    --bk-chart-channel-green: #147d0f;
    --bk-chart-channel-blue: #1437b4;
    --bk-chart-grid: var(--bk-line);
    --bk-chart-axis: var(--bk-line-mid);
    --bk-chart-reference: var(--bk-text-muted);
    --bk-chart-label: var(--bk-text-muted);
    --bk-chart-value: var(--bk-text);
  }
}
`;
let chartSheet;
function adoptChartTokens(doc = globalThis.document) {
  if (!doc?.head || typeof CSSStyleSheet === "undefined")
    return;
  if (tokensCss.includes("--bk-chart-1:") || doc.querySelector("link[data-bk-tokens], [data-bk-chart-tokens]"))
    return;
  if (chartSheet && doc.adoptedStyleSheets.includes(chartSheet))
    return;
  adoptTokens(doc);
  if (!chartSheet && doc.defaultView?.getComputedStyle(doc.documentElement).getPropertyValue("--bk-chart-1").trim())
    return;
  if (!chartSheet) {
    chartSheet = new CSSStyleSheet();
    chartSheet.replaceSync(chartTokensCss);
  }
  doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, chartSheet];
}
export {
  CHART_PALETTE,
  CHART_PALETTE_VALIDATION,
  CHART_SLOTS,
  adoptChartTokens,
  chartTokensCss,
  slotColor
};
//# sourceMappingURL=chart-tokens.js.map
