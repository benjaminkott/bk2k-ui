import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/define-CPJ_o_GO.js";
import { t as a } from "./chunks/i18n-CEhOMRwM.js";
import { t as o, x as s } from "./chunks/styles-Bz8F79EW.js";
import { a as c, i as l, n as u, r as d, t as f } from "./chunks/delta-C3KtTv5o.js";
// dist/components/bk-delta.js
var p = class extends r {
	static properties = {
		value: { type: Number },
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
		t`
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
	pair(t, r, i) {
		return e`<span aria-hidden="true" title=${i ?? n}>${t}</span><span class="sr-only">${r}</span>`;
	}
	renderChange() {
		let t = this.i18n.locale;
		if (this.new) return e`<span class="new" part="change">${this.i18n.t("deltaNew")}</span>`;
		let r = this.value;
		if (r == null || !Number.isFinite(r)) return n;
		let i = f(r);
		if (i === "flat") return this.pair(e`<span class="change flat" part="change">–</span>`, this.i18n.t("statFlat"));
		let a = c(r, this.notation === "compact"), o = a ? {
			notation: "compact",
			maximumFractionDigits: 1,
			...this.format
		} : this.format, s = d(t, r, this.format);
		if (this.variant === "count") return this.pair(e`<span class="change count" part="change">${d(t, r, o)}</span>`, s, a ? s : void 0);
		let l = d(t, Math.abs(r), o, "never"), p = this.i18n.t(i === "up" ? "deltaUp" : "deltaDown", { value: d(t, Math.abs(r), this.format, "never") });
		return this.pair(e`<span class="change ${u(i, this.inverted)}" part="change">${this.mark(i)}${l}</span>`, p, a ? s : void 0);
	}
	renderRank() {
		let t = this.i18n.locale, r = this.value;
		if (r == null || !Number.isFinite(r)) return n;
		let i = (e) => this.i18n.t("deltaRank", { rank: l(t, e, !1) }), a = { to: l(t, r, !1) }, o = this.tierList.findIndex((e) => r <= e), s = this.tierList.length ? o < 0 ? "tier-rest" : `tier-${Math.min(o, 2) + 1}` : "", c = e`<span class="to ${s}" part="to">${i(r)}</span>`, d = this.previous, p, m;
		if (this.new || d == null || !Number.isFinite(d)) p = e`${c}<span class="rank-new new">${this.i18n.t("deltaNew")}</span>`, m = this.i18n.t("deltaRankNew", a);
		else {
			let n = d - r, o = f(n), s = Math.abs(n);
			o === "flat" ? (p = e`${c}<span class="rank-move change flat" part="change">–</span>`, m = this.i18n.t("deltaRankSame", a)) : (p = e`<span class="from" part="from">${i(d)}</span><span class="arrow">→</span>${c}<span class="rank-move change ${u(o, !1)}" part="change">${this.mark(o)}${l(t, s, !1)}</span>`, m = this.i18n.t(o === "up" ? "deltaRankUp" : "deltaRankDown", {
				...a,
				from: l(t, d, !1),
				count: s
			}));
		}
		return o >= 0 && (m = this.i18n.t("deltaRankTier", {
			rank: m,
			tier: l(t, this.tierList[o], !1)
		})), this.pair(p, m);
	}
	render() {
		let t = this.variant === "rank" ? this.renderRank() : this.renderChange();
		return t === n ? n : e`${t}${this.label ? e`<span class="label" part="label">${this.label}</span>` : n}`;
	}
};
i("bk-delta", p);
export { p as BkDelta };
