import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-D0Kf98Cj.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/style-map-BMvn17E7.js";
import { t as a } from "./chunks/define-CBhrubD1.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BcvrIcOe.js";
import { t as l, v as u } from "./chunks/styles-DzVYD2W_.js";
import { n as d } from "./chunks/events-CslF_ewR.js";
import { r as f } from "./chunks/chart-tokens-gl4IRf_m.js";
import { t as p } from "./chunks/i18n-BoL_HsaT.js";
import { p as m } from "./chunks/frame-j-aTIre0.js";
// dist/components/bk-chart-legend.js
s("en", "components/bk-chart-legend", {
	chartLegend: "Legend",
	chartLegendLast: "Show another series before you hide this one."
}), o("components/bk-chart-legend", { de: () => import("./chunks/bk-chart-legend-BxHw3wnj.js") }), f();
var h = class extends n {
	static properties = {
		items: { attribute: !1 },
		marker: {
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	i18n = new c(this);
	constructor() {
		super(), this.items = [], this.marker = "rect";
	}
	toggleItem(e) {
		let t = this.items[e];
		if (!t || t.pressed === void 0) return;
		let n = this.items.filter((e) => e.pressed === !0).length;
		if (t.pressed && n <= 1) return;
		let r = !t.pressed;
		this.items = this.items.map((t, n) => n === e ? {
			...t,
			pressed: r
		} : t), d(this, "change", {
			index: e,
			pressed: r
		});
	}
	static styles = [
		l,
		u,
		r`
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
		let n = this.i18n.locale, r = this.items.filter((e) => e.pressed === !0).length, a = this.items.some((e) => e.pressed !== void 0);
		return e`<ul part="list" aria-label=${this.label || p(n, "chartLegend")}>
      ${this.items.map((a, o) => {
			let s = e`${a.value ? e`<span class="value" part="value">${a.value}</span>` : t}<span class="label">${a.label}</span>`, c = e`<span class="sw ${a.pattern ?? ""} ${a.marker ?? ""}" part="swatch" aria-hidden="true" style=${i({ "--_bk-chart-c": m(a, o) })}></span>${a.caption ? e`<span class="text"><span class="name">${s}</span><span class="caption" part="caption">${a.caption}</span></span>` : s}`;
			if (a.pressed === void 0) return e`<li part="item" class=${a.caption ? "captioned" : ""}>${c}</li>`;
			let l = a.pressed && r <= 1;
			return e`<li part="item" class=${a.caption ? "captioned" : ""}><button type="button" class="entry interactive" part="toggle"
          aria-pressed=${a.pressed ? "true" : "false"} aria-disabled=${l ? "true" : t} aria-describedby=${l ? "last" : t}
          title=${l ? p(n, "chartLegendLast") : t} @click=${() => this.toggleItem(o)}>${c}</button></li>`;
		})}
    </ul>${a ? e`<span id="last" hidden>${p(n, "chartLegendLast")}</span>` : t}`;
	}
};
a("bk-chart-legend", h);
export { h as BkChartLegend };
