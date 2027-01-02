import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { X as e, _ as r, at as n, c, lt as i, nt as f, q as o, st as s, t } from "./chunks/base-BHYrK8c5.js";
import { T as l } from "./chunks/look-DOEVNJBy.js";
import { t as u } from "./chunks/i18n-BTuH5lqA.js";
import { t as d } from "./chunks/image-levels-DwoaLPbo.js";
import { a, t as p } from "./chunks/common-DByvcmBg.js";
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
], h = .001, g = class extends e {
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
	static styles = [r, i`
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
		let r = m.map((r) => e[r].map((e, r, n) => ((n[r - 1] ?? e) + 2 * e + (n[r + 1] ?? e)) / 4)), c = Math.max(1e-9, ...r.flatMap((e) => e.length > 8 ? e.slice(2, -2) : e)), i = r.map((e) => e.map((r, n) => `${n ? "L" : "M"}${(n / Math.max(1, e.length - 1) * 100).toFixed(2)} ${(100 - Math.min(1, r / c) * 92).toFixed(2)}`).join(""));
		return n`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${[
			25,
			50,
			75
		].map((e) => s`<path class="line" d="M${e} 0V100"></path>`)}
      ${i.map((e, r) => e ? s`<path class="channel ${m[r]}" d="${e}L100 100H0Z"></path>` : f)}
      ${i.map((e, r) => e ? s`<path class="edge ${m[r]}" d=${e}></path>` : f)}</svg>`;
	}
	end(e = [
		0,
		0,
		0
	]) {
		return n`<span class="end" part="end">${m.map((r, c) => n`<span class="bar ${r}">${e[c] > h ? n`<i style=${p({ "--_bk-chart-levels-share": String(Math.min(1, e[c])) })}></i>` : f}</span>`)}</span>`;
	}
	render() {
		let e = this.levels ?? {
			red: [],
			green: [],
			blue: []
		}, r = this.i18n.locale, c = new Intl.NumberFormat(r, {
			style: "percent",
			maximumSignificantDigits: 2
		}), i = (e, n) => {
			let i = Math.max(0, ...e ?? []);
			return i > h ? u(r, n, { share: c.format(i) }) : "";
		}, o = i(e.low, "chartTooDark"), s = i(e.high, "chartTooBright"), t = u(r, "chartShadows"), l = u(r, "chartHighlights"), d = [
			this.label || u(r, "chartLevels"),
			o && `${t}: ${o}`,
			s && `${l}: ${s}`
		].filter(Boolean).join(". ");
		return n`<div class="field" part="field" role="img" aria-label=${d}>${this.end(e.low)}${this.plot(e)}${this.end(e.high)}</div>
      ${this.compact ? f : n`<div class="texts" part="texts" aria-hidden="true"><span class=${o ? "lost" : ""}>${t}${o ? ` ${o}` : ""}</span><span class=${s ? "lost" : ""}>${l}${s ? ` ${s}` : ""}</span></div>`}`;
	}
};
o("bk-chart-levels", g);
export { g as BkChartLevels, d as imageLevels };
