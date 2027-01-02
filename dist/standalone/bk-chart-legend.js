import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/guard-a55MLq9A.js";
import { I as e, X as i, _ as n, at as r, c, lt as l, nt as o, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { a, t as u } from "./chunks/common-DByvcmBg.js";
import { _ as d } from "./chunks/state-C5jUTwtS.js";
import { T as f } from "./chunks/look-DOEVNJBy.js";
import { t as m } from "./chunks/i18n-BTuH5lqA.js";
import { p } from "./chunks/frame-9hK1Azf2.js";
// dist/components/bk-chart-legend.js
c("en", "components/bk-chart-legend", {
	chartLegend: "Legend",
	chartLegendLast: "Show another series before you hide this one."
}), f();
var h = class extends i {
	static properties = {
		items: {
			attribute: !1,
			hasChanged: a
		},
		marker: {
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	i18n = new t(this);
	constructor() {
		super(), this.items = [], this.marker = "rect";
	}
	toggleItem(e) {
		let i = this.items[e];
		if (!i || i.pressed === void 0) return;
		let n = this.items.filter((e) => e.pressed === !0).length;
		if (i.pressed && n <= 1) return;
		let r = !i.pressed;
		this.items = this.items.map((i, n) => n === e ? {
			...i,
			pressed: r
		} : i), d(this, "change", {
			index: e,
			pressed: r
		});
	}
	static styles = [
		n,
		e,
		l`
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
		let e = this.i18n.locale, i = this.items.filter((e) => e.pressed === !0).length, n = this.items.some((e) => e.pressed !== void 0);
		return r`<ul part="list" aria-label=${this.label || m(e, "chartLegend")}>
      ${this.items.map((n, c) => {
			let l = r`${n.value ? r`<span class="value" part="value">${n.value}</span>` : o}<span class="label">${n.label}</span>`, s = r`<span class="sw ${n.pattern ?? ""} ${n.marker ?? ""}" part="swatch" aria-hidden="true" style=${u({ "--_bk-chart-c": p(n, c) })}></span>${n.caption ? r`<span class="text"><span class="name">${l}</span><span class="caption" part="caption">${n.caption}</span></span>` : l}`;
			if (n.pressed === void 0) return r`<li part="item" class=${n.caption ? "captioned" : ""}>${s}</li>`;
			let t = n.pressed && i <= 1;
			return r`<li part="item" class=${n.caption ? "captioned" : ""}><button type="button" class="entry interactive" part="toggle"
          aria-pressed=${n.pressed ? "true" : "false"} aria-disabled=${t ? "true" : o} aria-describedby=${t ? "last" : o}
          title=${t ? m(e, "chartLegendLast") : o} @click=${() => this.toggleItem(c)}>${s}</button></li>`;
		})}
    </ul>${n ? r`<span id="last" hidden>${m(e, "chartLegendLast")}</span>` : o}`;
	}
};
s("bk-chart-legend", h);
export { h as BkChartLegend };
