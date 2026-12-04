import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/style-map-Fcud7uZw.js";
import { t as a } from "./chunks/define-Ds9vvTxJ.js";
import { t as o } from "./chunks/i18n-CHlNIJFG.js";
import { t as s } from "./chunks/styles-QDmRJ8kG.js";
import { r as c } from "./chunks/chart-tokens-DiEJowj9.js";
import { t as l } from "./chunks/i18n-Csf_c5bL.js";
import { d as u } from "./chunks/frame-Dw0-xrgS.js";
// dist/components/bk-chart-legend.js
c();
var d = class extends r {
	static properties = {
		items: { attribute: !1 },
		marker: { reflect: !0 },
		label: {}
	};
	i18n = new o(this);
	constructor() {
		super(), this.items = [], this.marker = "rect";
	}
	static styles = [s, t`
    :host { display: block; min-width: 0; }
    ul {
      display: flex; flex-wrap: wrap; gap: var(--bk-chart-legend-gap, var(--bk-space-1) var(--bk-space-4));
      margin: 0; padding: 0; list-style: none;
      font-size: var(--bk-chart-legend-size, var(--bk-text-xs)); color: var(--bk-chart-legend-color, var(--bk-text-muted));
      line-height: var(--bk-line-height-tight);
    }
    li { display: inline-flex; align-items: center; gap: var(--bk-space-1-5); min-width: 0; }
    .sw { flex: none; display: inline-block; background: var(--_bk-chart-c); width: var(--bk-chart-legend-swatch, var(--bk-space-3)); height: var(--bk-space-2-5); border-radius: var(--bk-space-0); }
    .value { color: var(--bk-chart-legend-value-color, var(--bk-text)); font-variant-numeric: tabular-nums; font-weight: var(--bk-weight-medium); }
    .sw.hatched { background: repeating-linear-gradient(135deg, var(--_bk-chart-c) 0 2px, transparent 2px 4px); }
    .sw.outlined { background: transparent; box-shadow: inset 0 0 0 1px var(--_bk-chart-c); }
    .sw.dashed { background: repeating-linear-gradient(90deg, var(--_bk-chart-c) 0 3px, transparent 3px 5px); }
    :host([marker="line"]) .sw { height: var(--bk-chart-line-width); border-radius: var(--bk-radius-full); }
    :host([marker="dot"]) .sw { width: var(--bk-chart-marker-size); height: var(--bk-chart-marker-size); border-radius: var(--bk-radius-full); }
    @media (forced-colors: active) { .sw { background: CanvasText; } }
  `];
	render() {
		return e`<ul part="list" aria-label=${this.label || l(this.i18n.locale, "chartLegend")}>
      ${this.items.map((t, r) => e`<li part="item"><span class="sw ${t.pattern ?? ""}" part="swatch" aria-hidden="true" style=${i({ "--_bk-chart-c": u(t, r) })}></span>${t.value ? e`<span class="value" part="value">${t.value}</span>` : n}${t.label}</li>`)}
    </ul>`;
	}
};
a("bk-chart-legend", d);
export { d as BkChartLegend };
