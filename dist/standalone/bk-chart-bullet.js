import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/style-map-BMvn17E7.js";
import { t as a } from "./chunks/define-CzVPD4Zi.js";
import { t as o } from "./chunks/i18n-CVGeNNBO.js";
import { t as s } from "./chunks/styles-DwSR-9a3.js";
import { r as c } from "./chunks/chart-tokens-D1Exf7BW.js";
import { t as l } from "./chunks/i18n-CuefFgPb.js";
import { a as u, o as d } from "./chunks/format-DEwvmPPd.js";
import { a as f } from "./chunks/scale-BcW5wHaU.js";
import { r as p, t as m } from "./chunks/frame-BdYjkNBQ.js";
// dist/components/bk-chart-bullet.js
c();
function h(e, t, n, r = 0) {
	return !n || !Number.isFinite(e) || !Number.isFinite(t) || e === t || t !== 0 && Math.abs((e - t) / t) <= Math.max(0, r) ? "neutral" : e > t == (n === "higher") ? "better" : "worse";
}
var g = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, _ = (e) => Math.min(1, Math.max(0, e)), v = class extends n {
	static properties = {
		label: {},
		value: { type: Number },
		reference: { type: Number },
		referenceLabel: { attribute: "reference-label" },
		bandFrom: {
			attribute: "band-from",
			type: Number
		},
		bandTo: {
			attribute: "band-to",
			type: Number
		},
		bandLabel: { attribute: "band-label" },
		min: { type: Number },
		max: { type: Number },
		better: { reflect: !0 },
		neutral: { type: Number },
		unit: {},
		valueFormat: {
			attribute: "value-format",
			type: Object
		},
		summary: {}
	};
	i18n = new o(this);
	chart = new m(this);
	scale = [0, 1];
	constructor() {
		super(), this.neutral = 0;
	}
	static styles = [
		s,
		...p,
		r`
    :host {
      display: grid; align-items: center; min-width: 0;
      grid-template-columns: minmax(0, var(--bk-chart-bullet-label-width, var(--bk-measure-min))) minmax(0, 1fr)
        minmax(var(--bk-chart-bullet-value-width, 7ch), max-content) minmax(var(--bk-chart-bullet-deviation-width, 7ch), max-content);
      column-gap: var(--bk-chart-bullet-gap, var(--bk-space-3));
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
      --_bk-chart-bullet-c: var(--bk-chart-bullet-bar, var(--bk-chart-single));
      --_bk-chart-bullet-t: var(--bk-chart-bullet-deviation-color, var(--bk-text-muted));
    }
    .better { --_bk-chart-bullet-c: var(--bk-chart-bullet-better, var(--bk-success-solid)); --_bk-chart-bullet-t: var(--bk-chart-bullet-better-text, var(--bk-success-text)); }
    .worse { --_bk-chart-bullet-c: var(--bk-chart-bullet-worse, var(--bk-danger-solid)); --_bk-chart-bullet-t: var(--bk-chart-bullet-worse-text, var(--bk-danger-text)); }
    .row { display: contents; }
    .label {
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      color: var(--bk-chart-bullet-label-color, var(--bk-text));
    }
    .plot {
      position: relative; height: var(--bk-chart-bullet-height, var(--bk-chart-bar-max));
      background: var(--bk-chart-bullet-track, var(--bk-track));
      border-radius: var(--bk-chart-bullet-track-radius, var(--bk-radius-xs));
      outline: none;
    }
    .plot:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .band, .bar, .marker { position: absolute; }
    .band { inset-block: 0; background: var(--bk-chart-bullet-band, var(--bk-line-mid)); }
    .bar {
      --_bk-chart-bullet-h: var(--bk-chart-bullet-bar-height, var(--bk-chart-segment-thin));
      height: var(--_bk-chart-bullet-h);
      inset-block-start: round(calc((100% - var(--_bk-chart-bullet-h)) / 2), 1px);
      background: var(--_bk-chart-bullet-c);
    }
    .bar.up { border-start-end-radius: var(--bk-chart-bullet-bar-radius, var(--bk-chart-bar-radius)); border-end-end-radius: var(--bk-chart-bullet-bar-radius, var(--bk-chart-bar-radius)); }
    .bar.down { border-start-start-radius: var(--bk-chart-bullet-bar-radius, var(--bk-chart-bar-radius)); border-end-start-radius: var(--bk-chart-bullet-bar-radius, var(--bk-chart-bar-radius)); }
    .marker {
      --_bk-chart-bullet-w: var(--bk-chart-bullet-marker-width, var(--bk-chart-line-width));
      inset-block: 0; width: var(--_bk-chart-bullet-w);
      background: var(--bk-chart-bullet-marker, var(--bk-chart-value));
    }
    .value, .deviation { text-align: end; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .value { font-weight: var(--bk-weight-semibold); color: var(--bk-chart-bullet-value-color, var(--bk-chart-value)); }
    .unit { font-weight: var(--bk-weight-regular); color: var(--bk-text-muted); }
    .deviation { font-size: var(--bk-type-small); color: var(--_bk-chart-bullet-t); }
    @media (forced-colors: active) {
      .plot { background: Canvas; border: var(--bk-border-width) solid CanvasText; }
      .band { background: GrayText; }
      .bar { background: CanvasText; }
      .marker { background: Highlight; }
      .deviation { color: CanvasText; }
    }
  `
	];
	willUpdate(e) {
		if ([
			"value",
			"reference",
			"bandFrom",
			"bandTo",
			"min",
			"max"
		].some((t) => e.has(t))) {
			let e = [
				this.value,
				this.reference,
				this.bandFrom,
				this.bandTo
			].map(g).filter((e) => e !== void 0), t = f(Math.min(0, ...e), Math.max(0, ...e) * 1.05), n = g(this.min) ?? t.min, r = g(this.max) ?? (g(this.min) === void 0 ? t.max : Math.max(t.max, n + 1));
			this.scale = [n, r > n ? r : n + 1];
		}
	}
	pos(e) {
		let [t, n] = this.scale;
		return _((e - t) / (n - t));
	}
	fmt(e) {
		let t = u(this.i18n.locale, e, this.valueFormat);
		return this.unit && e !== void 0 ? l(this.i18n.locale, "chartValueUnit", {
			value: t,
			unit: this.unit
		}) : t;
	}
	deviation() {
		let e = g(this.value), t = g(this.reference);
		if (e !== void 0 && t !== void 0) return t === 0 ? { diff: e - t } : {
			share: (e - t) / Math.abs(t),
			diff: e - t
		};
	}
	deviationText(e) {
		let t = this.deviation();
		if (!t) return "";
		let n = e ? "exceptZero" : "never";
		return t.share === void 0 ? u(this.i18n.locale, t.diff, {
			...this.valueFormat,
			signDisplay: n
		}) : d(this.i18n.locale, {
			style: "percent",
			maximumFractionDigits: 0,
			signDisplay: n
		}).format(t.share);
	}
	get verdict() {
		let e = g(this.value), t = g(this.reference);
		return e === void 0 || t === void 0 ? "neutral" : h(e, t, this.better, g(this.neutral) ?? 0);
	}
	referenceName() {
		return this.referenceLabel || l(this.i18n.locale, "chartReference");
	}
	bandName() {
		return this.bandLabel || l(this.i18n.locale, "chartBulletBand");
	}
	hasBand() {
		return g(this.bandFrom) !== void 0 && g(this.bandTo) !== void 0;
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = this.label || this.getAttribute("aria-label") || l(e, "chartValue"), n = this.fmt(g(this.value)), r = this.deviation();
		if (!r) return l(e, "chartBulletSummaryValue", {
			label: t,
			value: n
		});
		let i = this.deviationText(!1), a = r.diff > 0 ? l(e, "chartBulletAbove", { deviation: i }) : r.diff < 0 ? l(e, "chartBulletBelow", { deviation: i }) : l(e, "chartBulletEqual"), o = {
			label: t,
			value: n,
			reference: this.referenceName(),
			target: this.fmt(g(this.reference)),
			deviation: a
		};
		if (!this.hasBand()) return l(e, "chartBulletSummary", o);
		let [s, c] = [g(this.bandFrom), g(this.bandTo)].sort((e, t) => e - t);
		return l(e, "chartBulletSummaryBand", {
			...o,
			band: this.bandName(),
			from: this.fmt(s),
			to: this.fmt(c)
		});
	}
	showTip(e) {
		let t = this.i18n.locale, n = g(this.value), r = g(this.reference), i = this.chart.width, a = n ?? r ?? 0, o = (getComputedStyle(e).direction === "rtl" ? 1 - this.pos(a) : this.pos(a)) * i, s = [{
			label: l(t, "chartValue"),
			value: this.fmt(n),
			color: "var(--_bk-chart-bullet-c)",
			marker: "rect"
		}];
		if (r !== void 0 && s.push({
			label: this.referenceName(),
			value: this.fmt(r),
			color: "var(--bk-chart-bullet-marker, var(--bk-chart-value))",
			marker: "line"
		}), this.hasBand()) {
			let [e, n] = [g(this.bandFrom), g(this.bandTo)].sort((e, t) => e - t);
			s.push({
				label: this.bandName(),
				value: l(t, "chartBulletRange", {
					from: this.fmt(e),
					to: this.fmt(n)
				}),
				color: "var(--bk-chart-bullet-band, var(--bk-line-mid))",
				marker: "rect"
			});
		}
		this.deviation() && s.push({
			label: l(t, "chartBulletDeviation"),
			value: this.deviationText(!0)
		}), this.chart.showTooltip({
			title: this.label || l(t, "chartValue"),
			rows: s,
			x: o,
			y: 0
		});
	}
	render() {
		let n = g(this.value), r = g(this.reference), a = this.verdict, o = (e) => `${(e * 100).toFixed(4)}%`, [s, c] = this.scale, l = this.pos(Math.min(c, Math.max(s, 0))), d = t;
		if (n !== void 0) {
			let t = this.pos(n), r = Math.min(l, t), a = Math.abs(t - l);
			d = e`<span class="bar ${t >= l ? "up" : "down"}" part="bar"
        style=${i({
				"inset-inline-start": `round(${o(r)}, 1px)`,
				width: `round(${o(a)}, 1px)`
			})}></span>`;
		}
		let f = t;
		if (this.hasBand()) {
			let [t, n] = [this.pos(g(this.bandFrom)), this.pos(g(this.bandTo))].sort((e, t) => e - t);
			f = e`<span class="band" part="band" style=${i({
				"inset-inline-start": `round(${o(t)}, 1px)`,
				width: `round(${o(n - t)}, 1px)`
			})}></span>`;
		}
		let p = r === void 0 ? t : e`<span class="marker" part="marker" style=${i({ "inset-inline-start": `clamp(0px, round(calc(${o(this.pos(r))} - var(--_bk-chart-bullet-w) / 2), 1px), calc(100% - var(--_bk-chart-bullet-w)))` })}></span>`, m = n === void 0 ? "–" : u(this.i18n.locale, n, this.valueFormat);
		return e`<div class="row ${a}">
      <span class="label" part="label" aria-hidden="true" title=${this.label || t}>${this.label ?? ""}</span>
      <div class="plot" part="plot" role="img" tabindex="0" aria-label=${this.summaryText()}
        @pointerenter=${(e) => this.showTip(e.currentTarget)}
        @pointerleave=${(e) => {
			e.currentTarget.matches(":focus") || this.chart.hideTooltip();
		}}
        @focus=${(e) => this.showTip(e.currentTarget)}
        @blur=${() => this.chart.hideTooltip()}>${f}${d}${p}</div>
      <span class="value" part="value" aria-hidden="true">${m}${this.unit && n !== void 0 ? e` <span class="unit">${this.unit}</span>` : t}</span>
      <span class="deviation" part="deviation" aria-hidden="true">${this.deviationText(!0)}</span>
      ${this.chart.renderTooltip()}
    </div>`;
	}
};
a("bk-chart-bullet", v);
export { v as BkChartBullet, h as bulletVerdict };
