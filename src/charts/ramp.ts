/**
 * The sequential ramp of heatmaps: five steps of the accent hue (--bk-chart-seq-1 … 5), a legend
 * ("Less … More"), and the forced-colours form (one ink, the step shown by opacity).
 */
import { css, html, type TemplateResult } from "lit";
import { chartT } from "./i18n.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/charts/ramp.js";
import "#bk/i18n/parts/de/charts/ramp.js";
import "#bk/i18n/parts/load/charts/ramp.js";
// end of texts

export const RAMP_LEVELS = 5;

/** The step 0–4 of `v` between `min` and `max` (equal width steps). */
export function rampLevel(v: number, min: number, max: number): number {
  if (!(max > min)) return RAMP_LEVELS - 1;
  return Math.max(0, Math.min(RAMP_LEVELS - 1, Math.floor(((v - min) / (max - min)) * RAMP_LEVELS)));
}

/** The legend of a ramp: the lowest value, "Less", the five steps, "More", the highest value. */
export function renderRamp(locale: string, min: string, max: string): TemplateResult {
  return html`<div class="ramp" part="ramp" aria-hidden="true"><span>${min}</span><span>${chartT(locale, "chartLess")}</span>
    ${[0, 1, 2, 3, 4].map((l) => html`<span class="step" data-level=${l}></span>`)}<span>${chartT(locale, "chartMore")}</span><span>${max}</span></div>`;
}

/** Styles for the cells (`[data-level]` on any SVG shape) and the legend. */
export const rampStyles = css`
  .ramp { display: flex; align-items: center; gap: var(--bk-space-1-5); font-size: var(--bk-chart-label-size); color: var(--bk-chart-label); font-variant-numeric: tabular-nums; }
  .ramp .step { width: var(--bk-space-3); height: var(--bk-space-3); border-radius: var(--bk-chart-cell-radius, var(--bk-radius-xs)); }
  .cell { stroke: none; }
  .cell.empty { fill: none; stroke: var(--bk-chart-grid); stroke-width: 1; }
  .cell[data-level="0"], .step[data-level="0"] { fill: var(--bk-chart-seq-1); background: var(--bk-chart-seq-1); }
  .cell[data-level="1"], .step[data-level="1"] { fill: var(--bk-chart-seq-2); background: var(--bk-chart-seq-2); }
  .cell[data-level="2"], .step[data-level="2"] { fill: var(--bk-chart-seq-3); background: var(--bk-chart-seq-3); }
  .cell[data-level="3"], .step[data-level="3"] { fill: var(--bk-chart-seq-4); background: var(--bk-chart-seq-4); }
  .cell[data-level="4"], .step[data-level="4"] { fill: var(--bk-chart-seq-5); background: var(--bk-chart-seq-5); }
  @media (forced-colors: active) {
    .cell[data-level], .step[data-level] { fill: CanvasText; background: CanvasText; }
    .cell.empty { stroke: GrayText; }
    [data-level="0"] { opacity: 0.2; } [data-level="1"] { opacity: 0.4; } [data-level="2"] { opacity: 0.6; }
    [data-level="3"] { opacity: 0.8; } [data-level="4"] { opacity: 1; }
  }
`;
