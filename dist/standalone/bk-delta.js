import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-DkVeu7e9.js";
import { t as a } from "./chunks/i18n-DFfGgd3d.js";
import { t as o, x as s } from "./chunks/styles-CaeyhYDA.js";
import { a as c, i as l, n as u, r as d, t as f } from "./chunks/delta-C3KtTv5o.js";
// dist/components/bk-delta.js
var p = class extends n {
	static properties = {
		value: { type: Number },
		valueText: { attribute: "value-text" },
		previous: { type: Number },
		variant: {
			reflect: !0,
			useDefault: !0
		},
		notation: {
			reflect: !0,
			useDefault: !0
		},
		format: { type: Object },
		inverted: {
			type: Boolean,
			reflect: !0
		},
		new: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		tiers: {}
	};
	i18n = new a(this);
	tierList = [];
	constructor() {
		super(), this.variant = "change", this.notation = "standard", this.inverted = !1, this.new = !1;
	}
	static styles = [
		o,
		s,
		r`
    :host { display: inline; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .change, .new { font-weight: var(--bk-delta-weight, var(--bk-weight-medium)); }
    .good { color: var(--bk-delta-good, var(--bk-success-text)); }
    .bad { color: var(--bk-delta-bad, var(--bk-danger-text)); }
    .flat { color: var(--bk-delta-flat, var(--bk-text-muted)); }
    .new { color: var(--bk-delta-new, var(--bk-attention-text)); }
    .count { color: var(--bk-delta-count, var(--bk-text)); }
    .mark {
      --_bk-delta-mark: var(--bk-delta-mark-size, 0.625em);
      --_bk-delta-mark-h: round(calc(var(--_bk-delta-mark) * 0.8), 1px);
      /* The mark stands in the middle of the figures: half the rest of the cap height under it. */
      display: inline-block; vertical-align: round(calc((1cap - var(--_bk-delta-mark-h)) / 2), 1px);
      inline-size: round(var(--_bk-delta-mark), 2px); block-size: var(--_bk-delta-mark-h);
      margin-inline-end: var(--bk-delta-gap, var(--bk-space-1));
      background: currentColor; clip-path: polygon(50% 0, 100% 100%, 0 100%);
    }
    .mark.down { clip-path: polygon(0 0, 100% 0, 50% 100%); }
    .label, .rank-move, .rank-new { margin-inline-start: var(--bk-delta-gap, var(--bk-space-1)); }
    .label { color: var(--bk-delta-label-color, var(--bk-text-muted)); white-space: normal; }
    .from { color: var(--bk-delta-from-color, var(--bk-text-muted)); }
    .arrow { display: inline-block; margin-inline: var(--bk-delta-gap, var(--bk-space-1)); color: var(--bk-delta-from-color, var(--bk-text-muted)); }
    :host(:dir(rtl)) .arrow { transform: scaleX(-1); }
    .to { font-weight: var(--bk-delta-weight, var(--bk-weight-medium)); }
    .tier-1 { color: var(--bk-delta-tier-1, var(--bk-accent-text)); }
    .tier-2 { color: var(--bk-delta-tier-2, var(--bk-info-text)); }
    .tier-3 { color: var(--bk-delta-tier-3, var(--bk-text)); }
    .tier-rest { color: var(--bk-delta-tier-rest, var(--bk-text-muted)); }
    @media (forced-colors: active) {
      .mark { forced-color-adjust: none; background: CanvasText; }
    }
  `
	];
	willUpdate(e) {
		e.has("tiers") && (this.tierList = (this.tiers ?? "").split(/[\s,]+/).map(Number).filter((e) => Number.isFinite(e) && e > 0).sort((e, t) => e - t));
	}
	mark(t) {
		return e`<span class="mark ${t}" part="mark"></span>`;
	}
	pair(n, r, i) {
		return e`<span aria-hidden="true" title=${i ?? t}>${n}</span><span class="sr-only">${r}</span>`;
	}
	renderChange() {
		let n = this.i18n.locale;
		if (this.new) return e`<span class="new" part="change">${this.i18n.t("deltaNew")}</span>`;
		let r = this.value;
		if (r == null || !Number.isFinite(r)) return t;
		let i = f(r), a = this.valueText || void 0;
		if (i === "flat") return this.pair(e`<span class="change flat" part="change">${a ?? "–"}</span>`, this.i18n.t("statFlat"));
		let o = c(r, this.notation === "compact"), s = o ? {
			notation: "compact",
			maximumFractionDigits: 1,
			...this.format
		} : this.format, l = a ?? d(n, r, this.format);
		if (this.variant === "count") return this.pair(e`<span class="change count" part="change">${a ?? d(n, r, s)}</span>`, l, o && !a ? l : void 0);
		let p = a ?? d(n, Math.abs(r), s, "never"), m = this.i18n.t(i === "up" ? "deltaUp" : "deltaDown", { value: a ?? d(n, Math.abs(r), this.format, "never") });
		return this.pair(e`<span class="change ${u(i, this.inverted)}" part="change">${this.mark(i)}${p}</span>`, m, o && !a ? l : void 0);
	}
	renderRank() {
		let n = this.i18n.locale, r = this.value;
		if (r == null || !Number.isFinite(r)) return t;
		let i = (e) => this.i18n.t("deltaRank", { rank: l(n, e, !1) }), a = { to: l(n, r, !1) }, o = this.tierList.findIndex((e) => r <= e), s = this.tierList.length ? o < 0 ? "tier-rest" : `tier-${Math.min(o, 2) + 1}` : "", c = e`<span class="to ${s}" part="to">${i(r)}</span>`, d = this.previous, p, m;
		if (this.new || d == null || !Number.isFinite(d)) p = e`${c}<span class="rank-new new">${this.i18n.t("deltaNew")}</span>`, m = this.i18n.t("deltaRankNew", a);
		else {
			let t = d - r, o = f(t), s = Math.abs(t);
			o === "flat" ? (p = e`${c}<span class="rank-move change flat" part="change">–</span>`, m = this.i18n.t("deltaRankSame", a)) : (p = e`<span class="from" part="from">${i(d)}</span><span class="arrow">→</span>${c}<span class="rank-move change ${u(o, !1)}" part="change">${this.mark(o)}${l(n, s, !1)}</span>`, m = this.i18n.t(o === "up" ? "deltaRankUp" : "deltaRankDown", {
				...a,
				from: l(n, d, !1),
				count: s
			}));
		}
		return o >= 0 && (m = this.i18n.t("deltaRankTier", {
			rank: m,
			tier: l(n, this.tierList[o], !1)
		})), this.pair(p, m);
	}
	render() {
		let n = this.variant === "rank" ? this.renderRank() : this.renderChange();
		return n === t ? t : e`${n}${this.label ? e`<span class="label" part="label">${this.label}</span>` : t}`;
	}
};
i("bk-delta", p);
export { p as BkDelta };
