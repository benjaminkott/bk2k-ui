import { a as e, u as t } from "./lit-D8x-qXgH.js";
import { t as n } from "./i18n-C2GcPR5E.js";
import { c as r, l as i } from "./i18n-D71puL-b.js";
// dist/i18n/parts/load/charts/ramp.js
i("en", "charts/ramp", {
	chartLess: "Less",
	chartMore: "More"
}), r("charts/ramp", { de: () => import("./ramp-B9MBOE2Q.js") });
function a(e, t, n) {
	return n > t ? Math.max(0, Math.min(4, Math.floor((e - t) / (n - t) * 5))) : 4;
}
function o(t, r, i) {
	return e`<div class="ramp" part="ramp" aria-hidden="true"><span>${r}</span><span>${n(t, "chartLess")}</span>
    ${[
		0,
		1,
		2,
		3,
		4
	].map((t) => e`<span class="step" data-level=${t}></span>`)}<span>${n(t, "chartMore")}</span><span>${i}</span></div>`;
}
var s = t`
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
export { s as n, o as r, a as t };
