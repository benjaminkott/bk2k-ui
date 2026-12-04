import { g as e, l as t, p as n, t as r, u as i } from "./chunks/define-ck1XlDEh.js";
import { t as a } from "./chunks/style-map-dkkcAZAy.js";
import { t as o } from "./chunks/i18n-CW5us3ys.js";
import { t as s } from "./chunks/styles-BeN4emrq.js";
import { r as c } from "./chunks/chart-tokens-DnVDEkn3.js";
import { t as l } from "./chunks/i18n-BLqfVLu5.js";
import { d as u } from "./chunks/frame-Bb9KYrnT.js";
// dist/components/bk-chart-legend.js
c();
var d = class extends t {
	static properties = {
		items: { attribute: !1 },
		marker: { reflect: !0 },
		label: {}
	};
	i18n = new o(this);
	constructor() {
		super(), this.items = [], this.marker = "rect";
	}
	static styles = [s, e`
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
		return n`<ul part="list" aria-label=${this.label || l(this.i18n.locale, "chartLegend")}>
      ${this.items.map((e, t) => n`<li part="item"><span class="sw ${e.pattern ?? ""}" part="swatch" aria-hidden="true" style=${a({ "--_bk-chart-c": u(e, t) })}></span>${e.value ? n`<span class="value" part="value">${e.value}</span>` : i}${e.label}</li>`)}
    </ul>`;
	}
};
r("bk-chart-legend", d);
export { d as BkChartLegend };
