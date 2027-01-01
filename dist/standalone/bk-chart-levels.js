import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { K as e, Y as s, _ as n, c, ct as i, it as f, ot as o, t, tt as r } from "./chunks/base-s3v2ML2a.js";
import { T as l } from "./chunks/look-DOEVNJBy.js";
import { t as u } from "./chunks/i18n-yWptGl5P.js";
import { t as d } from "./chunks/image-levels-DwoaLPbo.js";
import { a, t as p } from "./chunks/common-_JV9Pund.js";
// dist/components/bk-chart-levels.js
c("en", "components/bk-chart-levels", {
	chartHighlights: "Highlights",
	chartLevels: "Brightness of the picture, from dark to bright",
	chartShadows: "Shadows",
	chartTooBright: "{share} too bright",
	chartTooDark: "{share} too dark"
}), l();
var m = [
	"red",
	"green",
	"blue"
], h = .001, g = class extends s {
	static properties = {
		levels: {
			type: Object,
			hasChanged: a
		},
		label: {},
		compact: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new t(this);
	constructor() {
		super(), this.compact = !1;
	}
	static styles = [n, i`
    :host { display: block; min-inline-size: 0; --_bk-chart-levels-h: var(--bk-chart-levels-height, calc(2 * var(--bk-space-12))); --_bk-chart-levels-pad: var(--bk-space-1-5); --_bk-chart-levels-end: var(--bk-space-1); }
    :host([compact]) { --_bk-chart-levels-h: var(--bk-chart-levels-height, var(--bk-space-12)); --_bk-chart-levels-pad: var(--bk-space-1); --_bk-chart-levels-end: var(--bk-space-0); }
    /* Dark is left and bright is right, as on every camera: also in a page that reads from right to left. */
    .field { direction: ltr; display: flex; gap: var(--bk-space-0); block-size: var(--_bk-chart-levels-h); padding: var(--_bk-chart-levels-pad); background: var(--bk-chart-levels-bg, var(--bk-media-backdrop)); border-radius: var(--bk-chart-levels-radius, var(--bk-radius-sm)); }
    svg { flex: 1; min-inline-size: 0; block-size: 100%; display: block; isolation: isolate; }
    .line { stroke: var(--bk-chart-levels-grid, color-mix(in oklab, var(--bk-on-media) 14%, transparent)); vector-effect: non-scaling-stroke; }
    .channel { mix-blend-mode: plus-lighter; }
    .edge { fill: none; stroke-opacity: 0.75; vector-effect: non-scaling-stroke; }
    .red { --_bk-chart-levels-c: var(--bk-chart-channel-red); } .green { --_bk-chart-levels-c: var(--bk-chart-channel-green); } .blue { --_bk-chart-levels-c: var(--bk-chart-channel-blue); }
    .channel { fill: var(--_bk-chart-levels-c); }
    .edge { stroke: color-mix(in oklab, var(--_bk-chart-levels-c) 55%, var(--bk-on-media)); }
    .end { display: flex; align-items: end; gap: var(--bk-border-width); flex: none; }
    .bar { inline-size: var(--_bk-chart-levels-end); block-size: 100%; display: flex; align-items: end; background: color-mix(in oklab, var(--bk-on-media) 8%, transparent); }
    .bar i { inline-size: 100%; block-size: max(var(--bk-space-2), calc(var(--_bk-chart-levels-share) * 100%)); background: color-mix(in oklab, var(--_bk-chart-levels-c) 55%, var(--bk-on-media)); }
    .texts { direction: ltr; display: flex; flex-wrap: wrap; justify-content: space-between; column-gap: var(--bk-space-inline); margin-block-start: var(--bk-space-1); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-chart-levels-text, var(--bk-text-muted)); }
    .lost { color: var(--bk-chart-levels-lost, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    @media (forced-colors: active) { .field { forced-color-adjust: none; } }
  `];
	plot(e) {
		let s = m.map((s) => e[s].map((e, s, n) => ((n[s - 1] ?? e) + 2 * e + (n[s + 1] ?? e)) / 4)), n = Math.max(1e-9, ...s.flatMap((e) => e.length > 8 ? e.slice(2, -2) : e)), c = s.map((e) => e.map((s, c) => `${c ? "L" : "M"}${(c / Math.max(1, e.length - 1) * 100).toFixed(2)} ${(100 - Math.min(1, s / n) * 92).toFixed(2)}`).join(""));
		return f`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${[
			25,
			50,
			75
		].map((e) => o`<path class="line" d="M${e} 0V100"></path>`)}
      ${c.map((e, s) => e ? o`<path class="channel ${m[s]}" d="${e}L100 100H0Z"></path>` : r)}
      ${c.map((e, s) => e ? o`<path class="edge ${m[s]}" d=${e}></path>` : r)}</svg>`;
	}
	end(e = [
		0,
		0,
		0
	]) {
		return f`<span class="end" part="end">${m.map((s, n) => f`<span class="bar ${s}">${e[n] > h ? f`<i style=${p({ "--_bk-chart-levels-share": String(Math.min(1, e[n])) })}></i>` : r}</span>`)}</span>`;
	}
	render() {
		let e = this.levels ?? {
			red: [],
			green: [],
			blue: []
		}, s = this.i18n.locale, n = new Intl.NumberFormat(s, {
			style: "percent",
			maximumSignificantDigits: 2
		}), c = (e, c) => {
			let i = Math.max(0, ...e ?? []);
			return i > h ? u(s, c, { share: n.format(i) }) : "";
		}, i = c(e.low, "chartTooDark"), o = c(e.high, "chartTooBright"), t = u(s, "chartShadows"), l = u(s, "chartHighlights"), d = [
			this.label || u(s, "chartLevels"),
			i && `${t}: ${i}`,
			o && `${l}: ${o}`
		].filter(Boolean).join(". ");
		return f`<div class="field" part="field" role="img" aria-label=${d}>${this.end(e.low)}${this.plot(e)}${this.end(e.high)}</div>
      ${this.compact ? r : f`<div class="texts" part="texts" aria-hidden="true"><span class=${i ? "lost" : ""}>${t}${i ? ` ${i}` : ""}</span><span class=${o ? "lost" : ""}>${l}${o ? ` ${o}` : ""}</span></div>`}`;
	}
};
e("bk-chart-levels", g);
export { g as BkChartLevels, d as imageLevels };
