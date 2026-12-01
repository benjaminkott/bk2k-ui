import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { CHART_PALETTE, CHART_PALETTE_VALIDATION, adoptChartTokens } from "../charts/chart-tokens.js";
import "../components/bk-surface.js";
import "../components/bk-stack.js";
import "../components/bk-chart-bar.js";

adoptChartTokens();

const meta = {
  title: "Foundations/Chart Colours",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj;

const styles = html`<style>
  .cc { display: grid; gap: var(--bk-space-6); font-size: var(--bk-type-small); color: var(--bk-text); max-width: 960px; }
  .cc h2 { font-size: var(--bk-type-h3); margin: 0; }
  .cc p { margin: 0; color: var(--bk-text-muted); max-width: var(--bk-measure-prose); }
  .cc-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: var(--bk-space-3); }
  .cc-sw { display: grid; gap: var(--bk-space-1); }
  .cc-chip { height: 40px; border-radius: var(--bk-radius-sm); background: var(--_bk-chart-colours-c); }
  .cc-name { font-weight: var(--bk-weight-medium); }
  .cc-meta { color: var(--bk-text-muted); font-family: var(--bk-font-mono); font-size: var(--bk-text-xs); }
  .cc-ramp { display: flex; gap: var(--bk-space-0); }
  .cc-ramp > div { flex: 1; height: 32px; background: var(--_bk-chart-colours-c); }
  .cc-ramp > div:first-child { border-radius: var(--bk-radius-sm) 0 0 var(--bk-radius-sm); }
  .cc-ramp > div:last-child { border-radius: 0 var(--bk-radius-sm) var(--bk-radius-sm) 0; }
  .cc-modes { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: var(--bk-space-4); }
  .cc table { width: 100%; border-collapse: collapse; font-size: var(--bk-text-xs); }
  .cc th, .cc td { text-align: start; padding: var(--bk-space-1-5) var(--bk-space-2); border-bottom: 1px solid var(--bk-line); vertical-align: top; }
  .cc thead th { color: var(--bk-text-muted); font-weight: var(--bk-weight-medium); }
  .cc code { font-family: var(--bk-font-mono); font-size: var(--bk-text-xs); }
</style>`;

const swatches = () => html`<div class="cc-row">
  ${CHART_PALETTE.map((p) => html`<div class="cc-sw">
    <div class="cc-chip" style="--_bk-chart-colours-c: var(--bk-chart-${p.slot})"></div>
    <span class="cc-name">${p.slot} · ${p.hue}</span>
    <span class="cc-meta">--bk-chart-${p.slot}<br>${p.light} / ${p.dark}</span>
  </div>`)}
  <div class="cc-sw"><div class="cc-chip" style="--_bk-chart-colours-c: var(--bk-chart-other)"></div><span class="cc-name">other</span><span class="cc-meta">--bk-chart-other</span></div>
</div>`;

/** The categorical palette in both modes, on the raised surface. */
export const Categorical: Story = {
  render: () => html`${styles}<div class="cc">
    <bk-stack>
      <h2>Categorical</h2>
      <p>Identity: which series. Assigned in this fixed order and never cycled; a ninth series folds into
        "Other" (<code>--bk-chart-other</code>). A series keeps its slot when others are filtered out (pin it with <code>slot</code>).
        Slot 1 sits on the accent hue; status colours (success, warning, danger) are reserved for meaning and never used as a series.</p>
    </bk-stack>
    <div class="cc-modes">
      <bk-surface layer="raised" padding="4" data-theme="light"><bk-stack><strong>Light</strong>${swatches()}</bk-stack></bk-surface>
      <bk-surface layer="raised" padding="4" data-theme="dark"><bk-stack><strong>Dark</strong>${swatches()}</bk-stack></bk-surface>
    </div>
  </div>`,
};

const ramps = () => html`<bk-stack>
  <span class="cc-name">Sequential (accent hue)</span>
  <div class="cc-ramp">${[1, 2, 3, 4, 5].map((i) => html`<div style="--_bk-chart-colours-c: var(--bk-chart-seq-${i})"></div>`)}</div>
  <span class="cc-meta">--bk-chart-seq-1 … -5: more is darker in light, lighter in dark</span>
  <span class="cc-name">Diverging</span>
  <div class="cc-ramp">
    <div style="--_bk-chart-colours-c: var(--bk-chart-div-neg)"></div>
    <div style="--_bk-chart-colours-c: color-mix(in oklab, var(--bk-chart-div-neg) 50%, var(--bk-chart-div-mid))"></div>
    <div style="--_bk-chart-colours-c: var(--bk-chart-div-mid)"></div>
    <div style="--_bk-chart-colours-c: color-mix(in oklab, var(--bk-chart-div-pos) 50%, var(--bk-chart-div-mid))"></div>
    <div style="--_bk-chart-colours-c: var(--bk-chart-div-pos)"></div>
  </div>
  <span class="cc-meta">--bk-chart-div-neg · -mid (neutral grey) · -pos</span>
</bk-stack>`;

/** Sequential (magnitude, one hue) and diverging (polarity, two hues and a grey midpoint). */
export const SequentialAndDiverging: Story = {
  name: "Sequential and diverging",
  render: () => html`${styles}<div class="cc">
    <div class="cc-modes">
      <bk-surface layer="raised" padding="4" data-theme="light"><bk-stack><strong>Light</strong>${ramps()}</bk-stack></bk-surface>
      <bk-surface layer="raised" padding="4" data-theme="dark"><bk-stack><strong>Dark</strong>${ramps()}</bk-stack></bk-surface>
    </div>
  </div>`,
};

/** Output of the dataviz six-checks validator (validate_palette.js, adjacent pairs) for both modes on --bk-surface and --bk-bg. */
export const Validation: Story = {
  render: () => html`${styles}<div class="cc">
    <bk-stack>
      <h2>Validation</h2>
      <p>Checked with <code>validate_palette.js "&lt;8 hex&gt;" --mode light|dark --surface &lt;hex&gt;</code> against the default
        <code>--bk-surface</code> and <code>--bk-bg</code> of each mode. Every check passes, so no contrast relief is needed; the table
        view still ships with every chart. All-pairs (scatter, small multiples): the first three slots pass in both modes
        (worst CVD ΔE 9.4, normal-vision 25.0 light / 22.1 dark), so those forms cap at three series.
        Re-run the validator when overriding <code>--bk-chart-*</code> with brand colours.</p>
    </bk-stack>
    <bk-surface layer="raised" padding="4">
      <table>
        <thead><tr><th scope="col">Mode</th><th scope="col">Surface</th><th scope="col">Lightness band</th><th scope="col">Chroma floor</th>
          <th scope="col">CVD separation (≥ 8 target)</th><th scope="col">Normal vision (≥ 15)</th><th scope="col">Contrast (≥ 3:1)</th></tr></thead>
        <tbody>${CHART_PALETTE_VALIDATION.map((r) => html`<tr>
          <th scope="row">${r.mode}</th><td><code>${r.surface}</code><br><span class="cc-meta">${r.hex}</span></td>
          <td>${r.band}</td><td>${r.chroma}</td><td>${r.cvd}</td><td>${r.normal}</td><td>${r.contrast}</td>
        </tr>`)}</tbody>
      </table>
    </bk-surface>
  </div>`,
};

/** Chart furniture: hairline grid and axis one step off the surface, text in text tokens. */
export const Furniture: Story = {
  render: () => html`${styles}<div class="cc">
    <bk-stack>
      <h2>Furniture and mark specs</h2>
      <p><code>--bk-chart-grid</code> (--bk-line) and <code>--bk-chart-axis</code> (--bk-line-mid) are solid 1px hairlines.
        Labels use <code>--bk-chart-label</code> (--bk-text-muted), values <code>--bk-chart-value</code> (--bk-text), never the series colour.
        Mark specs: <code>--bk-chart-bar-max</code> 24px, <code>--bk-chart-bar-radius</code> 4px, <code>--bk-chart-line-width</code> 2px,
        <code>--bk-chart-marker-size</code> 8px with a <code>--bk-chart-ring</code> 2px surface ring, <code>--bk-chart-surface-gap</code> 2px,
        <code>--bk-chart-area-opacity</code> 0.1 (<code>--bk-chart-area-fill-opacity</code> 0.3 for a single-series gradient), <code>--bk-chart-hit-min</code> 24px.</p>
    </bk-stack>
    <bk-surface layer="raised" padding="4" class="demo-w-lg">
      <bk-chart-bar heading="All eight slots" x="s" mode="stacked" bare
        .data=${[{ s: "A", ...Object.fromEntries(CHART_PALETTE.map((p) => [`s${p.slot}`, 10 + p.slot])) }, { s: "B", ...Object.fromEntries(CHART_PALETTE.map((p) => [`s${p.slot}`, 20 - p.slot])) }]}
        .series=${CHART_PALETTE.map((p) => ({ key: `s${p.slot}`, label: `${p.slot} ${p.hue}` }))}></bk-chart-bar>
    </bk-surface>
  </div>`,
};
