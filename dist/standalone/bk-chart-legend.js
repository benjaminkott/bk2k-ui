import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/style-map-Fcud7uZw.js";
import { t as a } from "./chunks/define-WVebaTDP.js";
import { t as o } from "./chunks/i18n-CHlNIJFG.js";
import { t as s } from "./chunks/styles-QDmRJ8kG.js";
import { r as c } from "./chunks/chart-tokens-J44ZIERt.js";
import { t as l } from "./chunks/i18n-Csf_c5bL.js";
import { d as u } from "./chunks/frame-DqTJxzo5.js";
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
      display: flex; flex-wrap: wrap; align-items: start; gap: var(--bk-chart-legend-gap, var(--bk-space-1) var(--bk-space-4));
      margin: 0; padding: 0; list-style: none;
      font-size: var(--bk-chart-legend-size, var(--bk-text-xs)); color: var(--bk-chart-legend-color, var(--bk-text-muted));
      line-height: var(--bk-line-height-tight);
    }
    li { display: inline-flex; align-items: center; gap: var(--bk-space-1-5); min-width: 0; }
    .sw { flex: none; display: inline-block; background: var(--_bk-chart-c); width: var(--bk-chart-legend-swatch, var(--bk-space-3)); height: var(--bk-space-2-5); border-radius: var(--bk-space-0); }
    .value { color: var(--bk-chart-legend-value-color, var(--bk-text)); font-variant-numeric: tabular-nums; font-weight: var(--bk-weight-medium); }
    /* An entry with a caption: two lines, the swatch on the middle of the first line. */
    li.captioned { align-items: start; }
    li.captioned .sw { margin-block-start: round(calc((var(--bk-line-height-tight) - var(--bk-space-2-5)) / 2), 1px); }
    .text { display: flex; flex-direction: column; min-width: 0; }
    .name { display: flex; gap: var(--bk-space-1-5); }
    .caption { color: var(--bk-chart-legend-caption-color, var(--bk-text-faint)); }
    .sw.hatched { background: repeating-linear-gradient(135deg, var(--_bk-chart-c) 0 2px, transparent 2px 4px); }
    .sw.outlined { background: transparent; box-shadow: inset 0 0 0 1px var(--_bk-chart-c); }
    .sw.dashed { background: repeating-linear-gradient(90deg, var(--_bk-chart-c) 0 3px, transparent 3px 5px); }
    :host([marker="line"]) .sw { height: var(--bk-chart-line-width); border-radius: var(--bk-radius-full); }
    :host([marker="dot"]) .sw { width: var(--bk-chart-marker-size); height: var(--bk-chart-marker-size); border-radius: var(--bk-radius-full); }
    @media (forced-colors: active) { .sw { background: CanvasText; } }
  `];
	render() {
		return e`<ul part="list" aria-label=${this.label || l(this.i18n.locale, "chartLegend")}>
      ${this.items.map((t, r) => {
			let a = e`${t.value ? e`<span class="value" part="value">${t.value}</span>` : n}${t.label}`;
			return e`<li part="item" class=${t.caption ? "captioned" : ""}><span class="sw ${t.pattern ?? ""}" part="swatch" aria-hidden="true" style=${i({ "--_bk-chart-c": u(t, r) })}></span>${t.caption ? e`<span class="text"><span class="name">${a}</span><span class="caption" part="caption">${t.caption}</span></span>` : a}</li>`;
		})}
    </ul>`;
	}
};
a("bk-chart-legend", d);
export { d as BkChartLegend };
