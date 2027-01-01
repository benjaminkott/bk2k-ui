import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/guard-D9sIvZbg.js";
import { F as e, K as s, Y as n, _ as r, c, ct as l, it as o, t, tt as i } from "./chunks/base-BmP-RTiA.js";
import { a, t as u } from "./chunks/common-CB91Ehn2.js";
import { _ as d } from "./chunks/state-C5jUTwtS.js";
import { T as f } from "./chunks/look-DOEVNJBy.js";
import { t as m } from "./chunks/i18n-mkIVIZ0d.js";
import { p } from "./chunks/frame-UCRlEW2H.js";
// dist/components/bk-chart-legend.js
c("en", "components/bk-chart-legend", {
	chartLegend: "Legend",
	chartLegendLast: "Show another series before you hide this one."
}), f();
var h = class extends n {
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
		let s = this.items[e];
		if (!s || s.pressed === void 0) return;
		let n = this.items.filter((e) => e.pressed === !0).length;
		if (s.pressed && n <= 1) return;
		let r = !s.pressed;
		this.items = this.items.map((s, n) => n === e ? {
			...s,
			pressed: r
		} : s), d(this, "change", {
			index: e,
			pressed: r
		});
	}
	static styles = [
		r,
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
		let e = this.i18n.locale, s = this.items.filter((e) => e.pressed === !0).length, n = this.items.some((e) => e.pressed !== void 0);
		return o`<ul part="list" aria-label=${this.label || m(e, "chartLegend")}>
      ${this.items.map((n, r) => {
			let c = o`${n.value ? o`<span class="value" part="value">${n.value}</span>` : i}<span class="label">${n.label}</span>`, l = o`<span class="sw ${n.pattern ?? ""} ${n.marker ?? ""}" part="swatch" aria-hidden="true" style=${u({ "--_bk-chart-c": p(n, r) })}></span>${n.caption ? o`<span class="text"><span class="name">${c}</span><span class="caption" part="caption">${n.caption}</span></span>` : c}`;
			if (n.pressed === void 0) return o`<li part="item" class=${n.caption ? "captioned" : ""}>${l}</li>`;
			let t = n.pressed && s <= 1;
			return o`<li part="item" class=${n.caption ? "captioned" : ""}><button type="button" class="entry interactive" part="toggle"
          aria-pressed=${n.pressed ? "true" : "false"} aria-disabled=${t ? "true" : i} aria-describedby=${t ? "last" : i}
          title=${t ? m(e, "chartLegendLast") : i} @click=${() => this.toggleItem(r)}>${l}</button></li>`;
		})}
    </ul>${n ? o`<span id="last" hidden>${m(e, "chartLegendLast")}</span>` : i}`;
	}
};
s("bk-chart-legend", h);
export { h as BkChartLegend };
