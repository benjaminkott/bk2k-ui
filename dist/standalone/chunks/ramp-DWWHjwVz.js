import { p as e, u as t } from "./define-D5nfJz_H.js";
import { t as n } from "./i18n-sSc56_Ui.js";
function r(e, t, n) {
	return n > t ? Math.max(0, Math.min(4, Math.floor((e - t) / (n - t) * 5))) : 4;
}
function i(e, r, i) {
	return t`<div class="ramp" part="ramp" aria-hidden="true"><span>${r}</span><span>${n(e, "chartLess")}</span>
    ${[
		0,
		1,
		2,
		3,
		4
	].map((e) => t`<span class="step" data-level=${e}></span>`)}<span>${n(e, "chartMore")}</span><span>${i}</span></div>`;
}
var a = e`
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
export { a as n, i as r, r as t };
