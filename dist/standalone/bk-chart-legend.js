import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/guard-Cd8hr6Ei.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as e } from "./chunks/same-data-Cn9XjJGn.js";
import { t as o } from "./chunks/style-map-BYZZXTL2.js";
import { c, t as s } from "./chunks/i18n-B_REup1t.js";
import { t as l, y as f } from "./chunks/styles-BzahBZEO.js";
import { n as d } from "./chunks/events-CslF_ewR.js";
import { r } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as m } from "./chunks/i18n-BoLYGHaZ.js";
import { p } from "./chunks/frame-BHZ1YTRe.js";
// dist/components/bk-chart-legend.js
c("en", "components/bk-chart-legend", {
	chartLegend: "Legend",
	chartLegendLast: "Show another series before you hide this one."
}), r();
var h = class extends i {
	static properties = {
		items: {
			attribute: !1,
			hasChanged: e
		},
		marker: {
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	i18n = new s(this);
	constructor() {
		super(), this.items = [], this.marker = "rect";
	}
	toggleItem(a) {
		let n = this.items[a];
		if (!n || n.pressed === void 0) return;
		let u = this.items.filter((a) => a.pressed === !0).length;
		if (n.pressed && u <= 1) return;
		let i = !n.pressed;
		this.items = this.items.map((n, u) => u === a ? {
			...n,
			pressed: i
		} : n), d(this, "change", {
			index: a,
			pressed: i
		});
	}
	static styles = [
		l,
		f,
		u`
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
    .sw.rect { width: var(--bk-chart-legend-swatch, var(--bk-space-3)); height: var(--bk-space-2-5); border-radius: var(--bk-space-0); }
    .sw.line { width: var(--bk-chart-legend-swatch, var(--bk-space-3)); height: var(--bk-chart-line-width); border-radius: var(--bk-radius-full); }
    .sw.dot { width: var(--bk-chart-marker-size); height: var(--bk-chart-marker-size); border-radius: var(--bk-radius-full); }
    /* A toggle entry: the text keeps its place, the tint of hover and press reaches past it; the hit area is at least --bk-target-min. */
    .entry {
      position: relative; display: inline-flex; align-items: center; gap: var(--bk-space-1-5); min-width: 0;
      font: inherit; color: inherit; text-align: start; background: none; border: 0;
      padding: var(--bk-space-0) var(--bk-space-1-5); margin: calc(-1 * var(--bk-space-0)) calc(-1 * var(--bk-space-1-5));
      border-radius: var(--bk-chart-legend-radius, var(--bk-radius-sm));
    }
    .entry::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .entry[aria-pressed="false"] .sw { background: var(--bk-chart-legend-off, var(--bk-line-mid)); }
    .entry[aria-pressed="false"] .label { text-decoration: line-through; }
    /* The last entry that is on stays as it is: it shows a series. */
    .entry[aria-disabled="true"] { opacity: 1; cursor: default; }
    @media (forced-colors: active) { .sw { background: CanvasText; } .entry[aria-pressed="false"] .sw { background: GrayText; } }
  `
	];
	render() {
		let u = this.i18n.locale, i = this.items.filter((a) => a.pressed === !0).length, t = this.items.some((a) => a.pressed !== void 0);
		return a`<ul part="list" aria-label=${this.label || m(u, "chartLegend")}>
      ${this.items.map((t, e) => {
			let c = a`${t.value ? a`<span class="value" part="value">${t.value}</span>` : n}<span class="label">${t.label}</span>`, s = a`<span class="sw ${t.pattern ?? ""} ${t.marker ?? ""}" part="swatch" aria-hidden="true" style=${o({ "--_bk-chart-c": p(t, e) })}></span>${t.caption ? a`<span class="text"><span class="name">${c}</span><span class="caption" part="caption">${t.caption}</span></span>` : c}`;
			if (t.pressed === void 0) return a`<li part="item" class=${t.caption ? "captioned" : ""}>${s}</li>`;
			let l = t.pressed && i <= 1;
			return a`<li part="item" class=${t.caption ? "captioned" : ""}><button type="button" class="entry interactive" part="toggle"
          aria-pressed=${t.pressed ? "true" : "false"} aria-disabled=${l ? "true" : n} aria-describedby=${l ? "last" : n}
          title=${l ? m(u, "chartLegendLast") : n} @click=${() => this.toggleItem(e)}>${s}</button></li>`;
		})}
    </ul>${t ? a`<span id="last" hidden>${m(u, "chartLegendLast")}</span>` : n}`;
	}
};
t("bk-chart-legend", h);
export { h as BkChartLegend };
