import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-yUStV4Ic.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/style-map-BYZZXTL2.js";
import { t as e } from "./chunks/define-C1_30Ewy.js";
import { c, l, t as o } from "./chunks/i18n-PfFKELlG.js";
import { t as s, y as f } from "./chunks/styles-BFPFCrrC.js";
import { n as d } from "./chunks/events-CslF_ewR.js";
import { r } from "./chunks/chart-tokens-Ddj4-nHh.js";
import { t as m } from "./chunks/i18n-BwRPzBYY.js";
import { p } from "./chunks/frame-Byi_xgvN.js";
// dist/components/bk-chart-legend.js
l("en", "components/bk-chart-legend", {
	chartLegend: "Legend",
	chartLegendLast: "Show another series before you hide this one."
}), c("components/bk-chart-legend", { de: () => import("./chunks/bk-chart-legend-DktNgmcQ.js") }), r();
var h = class extends t {
	static properties = {
		items: { attribute: !1 },
		marker: {
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	i18n = new o(this);
	constructor() {
		super(), this.items = [], this.marker = "rect";
	}
	toggleItem(a) {
		let n = this.items[a];
		if (!n || n.pressed === void 0) return;
		let t = this.items.filter((a) => a.pressed === !0).length;
		if (n.pressed && t <= 1) return;
		let u = !n.pressed;
		this.items = this.items.map((n, t) => t === a ? {
			...n,
			pressed: u
		} : n), d(this, "change", {
			index: a,
			pressed: u
		});
	}
	static styles = [
		s,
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
		let t = this.i18n.locale, u = this.items.filter((a) => a.pressed === !0).length, e = this.items.some((a) => a.pressed !== void 0);
		return a`<ul part="list" aria-label=${this.label || m(t, "chartLegend")}>
      ${this.items.map((e, c) => {
			let l = a`${e.value ? a`<span class="value" part="value">${e.value}</span>` : n}<span class="label">${e.label}</span>`, o = a`<span class="sw ${e.pattern ?? ""} ${e.marker ?? ""}" part="swatch" aria-hidden="true" style=${i({ "--_bk-chart-c": p(e, c) })}></span>${e.caption ? a`<span class="text"><span class="name">${l}</span><span class="caption" part="caption">${e.caption}</span></span>` : l}`;
			if (e.pressed === void 0) return a`<li part="item" class=${e.caption ? "captioned" : ""}>${o}</li>`;
			let s = e.pressed && u <= 1;
			return a`<li part="item" class=${e.caption ? "captioned" : ""}><button type="button" class="entry interactive" part="toggle"
          aria-pressed=${e.pressed ? "true" : "false"} aria-disabled=${s ? "true" : n} aria-describedby=${s ? "last" : n}
          title=${s ? m(t, "chartLegendLast") : n} @click=${() => this.toggleItem(c)}>${o}</button></li>`;
		})}
    </ul>${e ? a`<span id="last" hidden>${m(t, "chartLegendLast")}</span>` : n}`;
	}
};
e("bk-chart-legend", h);
export { h as BkChartLegend };
