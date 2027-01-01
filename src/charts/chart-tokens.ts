/**
 * Chart tokens: colours and mark specs shared by every chart component (bk-chart-bar,
 * bk-chart-line, bk-chart-sparkline, bk-chart-histogram, bk-chart-stacked-bar, bk-chart-donut, bk-chart-funnel, bk-stat,
 * bk-chart-legend).
 *
 * It stays in its own module until the maintainers merge it into tokens.ts; every chart module calls
 * adoptChartTokens(), which adopts the block as a constructed sheet after the global tokens (same @layer,
 * so the CSS of the app still wins). The function skips a page that links tokens.css.
 *
 * Method (dataviz references): colour does one job per chart.
 *   single       --bk-chart-single              the one series of a single-series chart: the app's
 *                                               accent, so a chart carries the app's colour
 *   categorical  --bk-chart-1 … --bk-chart-8   identity, assigned in this fixed order, never cycled
 *   sequential   --bk-chart-seq-1 … -5          magnitude, one hue (the accent), light → dark;
 *                                               the anchor flips in dark (more = lighter)
 *   diverging    --bk-chart-div-neg/-mid/-pos   polarity, two opposite hues + a neutral midpoint
 *   status       the global success/warning/danger tokens, reserved for meaning, never a series
 *
 * The categorical slots are the reference palette's eight hue families, slot 1 turned to the
 * default accent hue (262°) and every light step snapped darker until it clears 3:1 on
 * --bk-surface and --bk-bg. The dataviz six-checks validator checked both modes
 * (validate_palette.js, adjacent pairs) on --bk-surface and --bk-bg; results in
 * CHART_PALETTE_VALIDATION and the "Foundations/Chart colours" story. Re-run the validator when
 * overriding these with brand colours.
 */
import { adoptTokens, tokensCss } from "../tokens.js";

/** The categorical palette, light and dark steps per slot (validated hex values). */
export const CHART_PALETTE = [
  { slot: 1, hue: "blue", light: "#396ed6", dark: "#4e83e7" },
  { slot: 2, hue: "orange", light: "#eb6834", dark: "#d95926" },
  { slot: 3, hue: "aqua", light: "#00a470", dark: "#199e70" },
  { slot: 4, hue: "ochre", light: "#c08204", dark: "#c98500" },
  { slot: 5, hue: "magenta", light: "#d86d96", dark: "#d55181" },
  { slot: 6, hue: "green", light: "#008300", dark: "#008300" },
  { slot: 7, hue: "violet", light: "#6250d6", dark: "#9085e9" },
  { slot: 8, hue: "red", light: "#e34948", dark: "#e66767" },
] as const;

/** Output of validate_palette.js for CHART_PALETTE (adjacent pairs), per mode and surface. */
export const CHART_PALETTE_VALIDATION = [
  { mode: "light", surface: "--bk-surface", hex: "#ffffff", band: "PASS · all 8 inside L 0.43–0.77", chroma: "PASS · all 8 ≥ 0.1", cvd: "PASS · worst adjacent ochre↔aqua ΔE 9.0 (protan)", normal: "PASS · worst adjacent magenta↔ochre ΔE 17.5", contrast: "PASS · all 8 ≥ 3:1" },
  { mode: "light", surface: "--bk-bg", hex: "#f9fafb", band: "PASS · all 8 inside L 0.43–0.77", chroma: "PASS · all 8 ≥ 0.1", cvd: "PASS · worst adjacent ochre↔aqua ΔE 9.0 (protan)", normal: "PASS · worst adjacent magenta↔ochre ΔE 17.5", contrast: "PASS · all 8 ≥ 3:1" },
  { mode: "dark", surface: "--bk-surface", hex: "#18191d", band: "PASS · all 8 inside L 0.48–0.67", chroma: "PASS · all 8 ≥ 0.1", cvd: "PASS · worst adjacent ochre↔aqua ΔE 8.4 (protan)", normal: "PASS · worst adjacent magenta↔ochre ΔE 19.3", contrast: "PASS · all 8 ≥ 3:1" },
  { mode: "dark", surface: "--bk-bg", hex: "#0e0f12", band: "PASS · all 8 inside L 0.48–0.67", chroma: "PASS · all 8 ≥ 0.1", cvd: "PASS · worst adjacent ochre↔aqua ΔE 8.4 (protan)", normal: "PASS · worst adjacent magenta↔ochre ΔE 19.3", contrast: "PASS · all 8 ≥ 3:1" },
] as const;

/** Number of categorical slots. The chart draws series past it in --bk-chart-other: fold them into "Other". */
export const CHART_SLOTS = CHART_PALETTE.length;

/** The CSS colour of categorical slot `index` (0-based); past the eighth, the de-emphasis grey. */
export const slotColor = (index: number) => (index >= 0 && index < CHART_SLOTS ? `var(--bk-chart-${index + 1})` : "var(--bk-chart-other)");

const categorical = CHART_PALETTE.map((p) => `    --bk-chart-${p.slot}: light-dark(${p.light}, ${p.dark});`).join("\n");

/* Sequential steps from the accent hue: [light L, dark L, chroma factor]. */
const SEQ = [[0.9, 0.34, 0.35], [0.78, 0.46, 0.6], [0.66, 0.58, 0.85], [0.54, 0.7, 1], [0.42, 0.82, 0.9]];
const sequential = SEQ.map(([l, d, k], i) =>
  `    --bk-chart-seq-${i + 1}: light-dark(oklch(from var(--bk-accent) ${l} min(calc(c * ${k}), 0.17) h), oklch(from var(--bk-accent) ${d} min(calc(c * ${k}), 0.15) h));`).join("\n");

export const chartTokensCss = String.raw`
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
    --bk-chart-donut-size: 200px;      /* largest diameter of a donut or pie */
    --bk-chart-hero-size: calc(48 * var(--bk-text-px) * var(--bk-text-scale)); /* hero figure (bk-stat size="lg") */
    --bk-chart-label-size: var(--bk-text-xs);  /* axis ticks, direct labels */
  }

  :root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {
    /* Single series: no identity to tell apart, so the app's accent (the palette's colour) */
    --bk-chart-single: var(--bk-accent-solid);

    /* Categorical: identity, fixed order */
${categorical}

    /* De-emphasis ("Other", context series, sparkline trend) */
    --bk-chart-other: light-dark(oklch(from var(--_bk-neutral) 0.72 calc(c * 0.6) h), oklch(from var(--_bk-neutral) 0.5 calc(c * 0.6) h));

    /* Sequential: magnitude, one hue (the accent), light → dark; dark mode flips the anchor */
${sequential}

    /* Diverging: polarity. Warm and cool poles (the orange and blue slots) + neutral midpoint */
    --bk-chart-div-neg: var(--bk-chart-2);
    --bk-chart-div-mid: light-dark(oklch(from var(--_bk-neutral) 0.92 calc(c * 0.3) h), oklch(from var(--_bk-neutral) 0.36 calc(c * 0.5) h));
    --bk-chart-div-pos: var(--bk-chart-1);

    /* Colour channels (bk-chart-levels): light that adds up, so all three together are a light grey. Always on a dark field. */
    --bk-chart-channel-red: #a5190a;
    --bk-chart-channel-green: #147d0f;
    --bk-chart-channel-blue: #1437b4;

    /* Chart furniture: recessive hairlines, text in text tokens */
    --bk-chart-grid: var(--bk-line);
    --bk-chart-axis: var(--bk-line-mid);
    --bk-chart-reference: var(--bk-text-muted);
    --bk-chart-label: var(--bk-text-muted);
    --bk-chart-value: var(--bk-text);
    /* --bk-chart-surface (the surface a chart sits on) is not set here: a chart reads --bk-ground, the background of its card or panel. */
  }
}
`;

/** The constructed sheet of the chart tokens, one for all documents (created on the first call, never on a server). */
let chartSheet: CSSStyleSheet | undefined;

/**
 * Puts the chart tokens into the document once, as a constructed sheet in `adoptedStyleSheets`. A strict
 * Content Security Policy (`style-src 'self'`) blocks a `<style>` element, but not a constructed sheet.
 * The function adopts the global tokens first, so the layer `bk.tokens` stays the first layer of the page.
 * It adds nothing when the page links `tokens.css` (which holds the chart tokens) or already has them.
 * You can call it again. On a server (no document) it does nothing.
 */
export function adoptChartTokens(doc: Document | undefined = globalThis.document) {
  if (!doc?.head || typeof CSSStyleSheet === "undefined") return;
  // Already merged into the global tokens (tokens.ts), or a page that links dist/tokens.css or its own copy.
  if (tokensCss.includes("--bk-chart-1:") || doc.querySelector("link[data-bk-tokens], [data-bk-chart-tokens]")) return;
  if (chartSheet && doc.adoptedStyleSheets.includes(chartSheet)) return;
  adoptTokens(doc);
  // A bundler can put tokens.css into its own stylesheet without the attribute: the first chart colour shows it.
  if (!chartSheet && doc.defaultView?.getComputedStyle(doc.documentElement).getPropertyValue("--bk-chart-1").trim()) return;
  if (!chartSheet) {
    chartSheet = new CSSStyleSheet();
    chartSheet.replaceSync(chartTokensCss);
  }
  doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, chartSheet];
}
