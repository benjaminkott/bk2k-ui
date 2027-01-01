import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/guard-V6dIYZkP.js";
import { K as e, Y as t, _ as n, c, ct as d, it as p, t as o, tt as s } from "./chunks/base-DaKMC_vQ.js";
import { t as m } from "./chunks/common-B4VP6NqQ.js";
import { T as l } from "./chunks/look-DOEVNJBy.js";
import { t as u } from "./chunks/i18n-Ca-uj8Cl.js";
import { i } from "./chunks/format-BlQTdxzQ.js";
import { C as f } from "./chunks/parts-BT-EPJbj.js";
import { a } from "./chunks/scale-OaxuIBya.js";
import { r, t as h } from "./chunks/frame-CgOQlodY.js";
// dist/components/bk-chart-bullet.js
c("en", "components/bk-chart-bullet", {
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
}), l();
function g(e, t, n, c = 0) {
	return !n || !Number.isFinite(e) || !Number.isFinite(t) || e === t || t !== 0 && Math.abs((e - t) / t) <= Math.max(0, c) ? "neutral" : e > t == (n === "higher") ? "better" : "worse";
}
var _ = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, v = class extends t {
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
	chart = new h(this);
	scale = [0, 1];
	constructor() {
		super(), this.neutral = 0;
	}
	static styles = [
		n,
		...r,
		d`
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
			].map(_).filter((e) => e !== void 0), t = a(Math.min(0, ...e), Math.max(0, ...e) * 1.05), n = _(this.min) ?? t.min, c = _(this.max) ?? (_(this.min) === void 0 ? t.max : Math.max(t.max, n + 1));
			this.scale = [n, c > n ? c : n + 1];
		}
	}
	pos(e) {
		let [t, n] = this.scale;
		return ((e) => Math.min(1, Math.max(0, e)))((e - t) / (n - t));
	}
	fmt(e) {
		let t = i(this.i18n.locale, e, this.valueFormat);
		return this.unit && e !== void 0 ? u(this.i18n.locale, "chartValueUnit", {
			value: t,
			unit: this.unit
		}) : t;
	}
	deviation() {
		let e = _(this.value), t = _(this.reference);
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
		}) : f(this.i18n.locale, {
			style: "percent",
			maximumFractionDigits: 0,
			signDisplay: n
		}).format(t.share);
	}
	get verdict() {
		let e = _(this.value), t = _(this.reference);
		return e === void 0 || t === void 0 ? "neutral" : g(e, t, this.better, _(this.neutral) ?? 0);
	}
	referenceName() {
		return this.referenceLabel || u(this.i18n.locale, "chartReference");
	}
	bandName() {
		return this.bandLabel || u(this.i18n.locale, "chartBulletBand");
	}
	hasBand() {
		return _(this.bandFrom) !== void 0 && _(this.bandTo) !== void 0;
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = this.label || this.getAttribute("aria-label") || u(e, "chartValue"), n = this.fmt(_(this.value)), c = this.deviation();
		if (!c) return u(e, "chartBulletSummaryValue", {
			label: t,
			value: n
		});
		let d = this.deviationText(!1), p = c.diff > 0 ? u(e, "chartBulletAbove", { deviation: d }) : c.diff < 0 ? u(e, "chartBulletBelow", { deviation: d }) : u(e, "chartBulletEqual"), o = {
			label: t,
			value: n,
			reference: this.referenceName(),
			target: this.fmt(_(this.reference)),
			deviation: p
		};
		if (!this.hasBand()) return u(e, "chartBulletSummary", o);
		let [s, m] = [_(this.bandFrom), _(this.bandTo)].sort((e, t) => e - t);
		return u(e, "chartBulletSummaryBand", {
			...o,
			band: this.bandName(),
			from: this.fmt(s),
			to: this.fmt(m)
		});
	}
	showTip(e) {
		let t = this.i18n.locale, n = _(this.value), c = _(this.reference), d = this.chart.width, p = n ?? c ?? 0, o = (getComputedStyle(e).direction === "rtl" ? 1 - this.pos(p) : this.pos(p)) * d, s = [{
			label: u(t, "chartValue"),
			value: this.fmt(n),
			color: "var(--_bk-chart-bullet-c)",
			marker: "rect"
		}];
		if (c !== void 0 && s.push({
			label: this.referenceName(),
			value: this.fmt(c),
			color: "var(--bk-chart-bullet-marker, var(--bk-chart-value))",
			marker: "line"
		}), this.hasBand()) {
			let [e, n] = [_(this.bandFrom), _(this.bandTo)].sort((e, t) => e - t);
			s.push({
				label: this.bandName(),
				value: u(t, "chartBulletRange", {
					from: this.fmt(e),
					to: this.fmt(n)
				}),
				color: "var(--bk-chart-bullet-band, var(--bk-line-mid))",
				marker: "rect"
			});
		}
		this.deviation() && s.push({
			label: u(t, "chartBulletDeviation"),
			value: this.deviationText(!0)
		}), this.chart.showTooltip({
			title: this.label || u(t, "chartValue"),
			rows: s,
			x: o,
			y: 0
		});
	}
	render() {
		let e = _(this.value), t = _(this.reference), n = this.verdict, c = (e) => `${(e * 100).toFixed(4)}%`, [d, o] = this.scale, l = this.pos(Math.min(o, Math.max(d, 0))), u = s;
		if (e !== void 0) {
			let t = this.pos(e), n = Math.min(l, t), d = Math.abs(t - l);
			u = p`<span class="bar ${t >= l ? "up" : "down"}" part="bar"
        style=${m({
				"inset-inline-start": `round(${c(n)}, 1px)`,
				width: `round(${c(d)}, 1px)`
			})}></span>`;
		}
		let f = s;
		if (this.hasBand()) {
			let [e, t] = [this.pos(_(this.bandFrom)), this.pos(_(this.bandTo))].sort((e, t) => e - t);
			f = p`<span class="band" part="band" style=${m({
				"inset-inline-start": `round(${c(e)}, 1px)`,
				width: `round(${c(t - e)}, 1px)`
			})}></span>`;
		}
		let a = t === void 0 ? s : p`<span class="marker" part="marker" style=${m({ "inset-inline-start": `clamp(0px, round(calc(${c(this.pos(t))} - var(--_bk-chart-bullet-w) / 2), 1px), calc(100% - var(--_bk-chart-bullet-w)))` })}></span>`, r = e === void 0 ? "–" : i(this.i18n.locale, e, this.valueFormat);
		return p`<div class="row ${n}">
      <span class="label" part="label" aria-hidden="true" title=${this.label || s}>${this.label ?? ""}</span>
      <div class="plot" part="plot" role="img" tabindex="0" aria-label=${this.summaryText()}
        @pointerenter=${(e) => this.showTip(e.currentTarget)}
        @pointerleave=${(e) => {
			e.currentTarget.matches(":focus") || this.chart.hideTooltip();
		}}
        @focus=${(e) => this.showTip(e.currentTarget)}
        @blur=${() => this.chart.hideTooltip()}>${f}${u}${a}</div>
      <span class="value" part="value" aria-hidden="true">${r}${this.unit && e !== void 0 ? p` <span class="unit">${this.unit}</span>` : s}</span>
      <span class="deviation" part="deviation" aria-hidden="true">${this.deviationText(!0)}</span>
      ${this.chart.renderTooltip()}
    </div>`;
	}
};
e("bk-chart-bullet", v);
export { v as BkChartBullet, g as bulletVerdict };
