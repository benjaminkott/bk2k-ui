import { a, u as n } from "./lit-CE6ENMV5.js";
import { t } from "./i18n-DjerCMi3.js";
import { c as r, l as i } from "./i18n-D3y5_9G0.js";
// dist/i18n/parts/load/charts/ramp.js
i("en", "charts/ramp", {
	chartLess: "Less",
	chartMore: "More"
}), r("charts/ramp", { de: () => import("./ramp-C-7Dz8Mi.js") });
function e(a, n, t) {
	return t > n ? Math.max(0, Math.min(4, Math.floor((a - n) / (t - n) * 5))) : 4;
}
function o(n, r, i) {
	return a`<div class="ramp" part="ramp" aria-hidden="true"><span>${r}</span><span>${t(n, "chartLess")}</span>
    ${[
		0,
		1,
		2,
		3,
		4
	].map((n) => a`<span class="step" data-level=${n}></span>`)}<span>${t(n, "chartMore")}</span><span>${i}</span></div>`;
}
var s = n`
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
export { s as n, o as r, e as t };
