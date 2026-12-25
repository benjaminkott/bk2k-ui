import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-yUStV4Ic.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { t as f } from "./chunks/style-map-BYZZXTL2.js";
import { t as p } from "./chunks/define-bCbYtSG7.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { t as s } from "./chunks/styles-X0gPQvC3.js";
import { r } from "./chunks/chart-tokens-Ddj4-nHh.js";
import { t as d } from "./chunks/i18n-DjerCMi3.js";
import { i } from "./chunks/format-Z9fhsxPC.js";
import { a } from "./chunks/intl-B_XMJ9rF.js";
import { a as m } from "./chunks/scale-OaxuIBya.js";
import { r as h, t as g } from "./chunks/frame-nWrFOboP.js";
// dist/components/bk-chart-bullet.js
l("en", "components/bk-chart-bullet", {
	chartBulletAbove: "{deviation} above",
	chartBulletBand: "Typical range",
	chartBulletBelow: "{deviation} below",
	chartBulletDeviation: "Deviation",
	chartBulletEqual: "the same",
	chartBulletRange: "{from} to {to}",
	chartBulletSummary: "{label} {value}, {reference} {target}, {deviation}",
	chartBulletSummaryBand: "{label} {value}, {reference} {target}, {deviation}. {band}: {from} to {to}",
	chartBulletSummaryValue: "{label} {value}",
	chartReference: "Reference",
	chartValue: "Value",
	chartValueUnit: "{value} {unit}"
}), c("components/bk-chart-bullet", { de: () => import("./chunks/bk-chart-bullet-lXqdZLz8.js") }), r();
function _(e, t, n, u = 0) {
	return !n || !Number.isFinite(e) || !Number.isFinite(t) || e === t || t !== 0 && Math.abs((e - t) / t) <= Math.max(0, u) ? "neutral" : e > t == (n === "higher") ? "better" : "worse";
}
var v = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, y = class extends n {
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
	chart = new g(this);
	scale = [0, 1];
	constructor() {
		super(), this.neutral = 0;
	}
	static styles = [
		s,
		...h,
		u`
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
			].map(v).filter((e) => e !== void 0), t = m(Math.min(0, ...e), Math.max(0, ...e) * 1.05), n = v(this.min) ?? t.min, u = v(this.max) ?? (v(this.min) === void 0 ? t.max : Math.max(t.max, n + 1));
			this.scale = [n, u > n ? u : n + 1];
		}
	}
	pos(e) {
		let [t, n] = this.scale;
		return ((e) => Math.min(1, Math.max(0, e)))((e - t) / (n - t));
	}
	fmt(e) {
		let t = i(this.i18n.locale, e, this.valueFormat);
		return this.unit && e !== void 0 ? d(this.i18n.locale, "chartValueUnit", {
			value: t,
			unit: this.unit
		}) : t;
	}
	deviation() {
		let e = v(this.value), t = v(this.reference);
		if (e !== void 0 && t !== void 0) return t === 0 ? { diff: e - t } : {
			share: (e - t) / Math.abs(t),
			diff: e - t
		};
	}
	deviationText(e) {
		let t = this.deviation();
		if (!t) return "";
		let n = e ? "exceptZero" : "never";
		return t.share === void 0 ? i(this.i18n.locale, t.diff, {
			...this.valueFormat,
			signDisplay: n
		}) : a(this.i18n.locale, {
			style: "percent",
			maximumFractionDigits: 0,
			signDisplay: n
		}).format(t.share);
	}
	get verdict() {
		let e = v(this.value), t = v(this.reference);
		return e === void 0 || t === void 0 ? "neutral" : _(e, t, this.better, v(this.neutral) ?? 0);
	}
	referenceName() {
		return this.referenceLabel || d(this.i18n.locale, "chartReference");
	}
	bandName() {
		return this.bandLabel || d(this.i18n.locale, "chartBulletBand");
	}
	hasBand() {
		return v(this.bandFrom) !== void 0 && v(this.bandTo) !== void 0;
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = this.label || this.getAttribute("aria-label") || d(e, "chartValue"), n = this.fmt(v(this.value)), u = this.deviation();
		if (!u) return d(e, "chartBulletSummaryValue", {
			label: t,
			value: n
		});
		let f = this.deviationText(!1), p = u.diff > 0 ? d(e, "chartBulletAbove", { deviation: f }) : u.diff < 0 ? d(e, "chartBulletBelow", { deviation: f }) : d(e, "chartBulletEqual"), c = {
			label: t,
			value: n,
			reference: this.referenceName(),
			target: this.fmt(v(this.reference)),
			deviation: p
		};
		if (!this.hasBand()) return d(e, "chartBulletSummary", c);
		let [l, o] = [v(this.bandFrom), v(this.bandTo)].sort((e, t) => e - t);
		return d(e, "chartBulletSummaryBand", {
			...c,
			band: this.bandName(),
			from: this.fmt(l),
			to: this.fmt(o)
		});
	}
	showTip(e) {
		let t = this.i18n.locale, n = v(this.value), u = v(this.reference), f = this.chart.width, p = n ?? u ?? 0, c = (getComputedStyle(e).direction === "rtl" ? 1 - this.pos(p) : this.pos(p)) * f, l = [{
			label: d(t, "chartValue"),
			value: this.fmt(n),
			color: "var(--_bk-chart-bullet-c)",
			marker: "rect"
		}];
		if (u !== void 0 && l.push({
			label: this.referenceName(),
			value: this.fmt(u),
			color: "var(--bk-chart-bullet-marker, var(--bk-chart-value))",
			marker: "line"
		}), this.hasBand()) {
			let [e, n] = [v(this.bandFrom), v(this.bandTo)].sort((e, t) => e - t);
			l.push({
				label: this.bandName(),
				value: d(t, "chartBulletRange", {
					from: this.fmt(e),
					to: this.fmt(n)
				}),
				color: "var(--bk-chart-bullet-band, var(--bk-line-mid))",
				marker: "rect"
			});
		}
		this.deviation() && l.push({
			label: d(t, "chartBulletDeviation"),
			value: this.deviationText(!0)
		}), this.chart.showTooltip({
			title: this.label || d(t, "chartValue"),
			rows: l,
			x: c,
			y: 0
		});
	}
	render() {
		let n = v(this.value), u = v(this.reference), p = this.verdict, c = (e) => `${(e * 100).toFixed(4)}%`, [l, o] = this.scale, s = this.pos(Math.min(o, Math.max(l, 0))), r = t;
		if (n !== void 0) {
			let t = this.pos(n), u = Math.min(s, t), p = Math.abs(t - s);
			r = e`<span class="bar ${t >= s ? "up" : "down"}" part="bar"
        style=${f({
				"inset-inline-start": `round(${c(u)}, 1px)`,
				width: `round(${c(p)}, 1px)`
			})}></span>`;
		}
		let d = t;
		if (this.hasBand()) {
			let [t, n] = [this.pos(v(this.bandFrom)), this.pos(v(this.bandTo))].sort((e, t) => e - t);
			d = e`<span class="band" part="band" style=${f({
				"inset-inline-start": `round(${c(t)}, 1px)`,
				width: `round(${c(n - t)}, 1px)`
			})}></span>`;
		}
		let a = u === void 0 ? t : e`<span class="marker" part="marker" style=${f({ "inset-inline-start": `clamp(0px, round(calc(${c(this.pos(u))} - var(--_bk-chart-bullet-w) / 2), 1px), calc(100% - var(--_bk-chart-bullet-w)))` })}></span>`, m = n === void 0 ? "–" : i(this.i18n.locale, n, this.valueFormat);
		return e`<div class="row ${p}">
      <span class="label" part="label" aria-hidden="true" title=${this.label || t}>${this.label ?? ""}</span>
      <div class="plot" part="plot" role="img" tabindex="0" aria-label=${this.summaryText()}
        @pointerenter=${(e) => this.showTip(e.currentTarget)}
        @pointerleave=${(e) => {
			e.currentTarget.matches(":focus") || this.chart.hideTooltip();
		}}
        @focus=${(e) => this.showTip(e.currentTarget)}
        @blur=${() => this.chart.hideTooltip()}>${d}${r}${a}</div>
      <span class="value" part="value" aria-hidden="true">${m}${this.unit && n !== void 0 ? e` <span class="unit">${this.unit}</span>` : t}</span>
      <span class="deviation" part="deviation" aria-hidden="true">${this.deviationText(!0)}</span>
      ${this.chart.renderTooltip()}
    </div>`;
	}
};
p("bk-chart-bullet", y);
export { y as BkChartBullet, _ as bulletVerdict };
