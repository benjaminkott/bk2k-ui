import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/format-DEwvmPPd.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-DLf_4gxE.js";
import { c as a, l as o, t as s } from "./chunks/i18n-C25ICsGB.js";
import { C as c, t as l } from "./chunks/styles-R5Ao6OjN.js";
import { a as u, i as d, n as f, r as p, t as m } from "./chunks/delta-C3KtTv5o.js";
// dist/i18n/parts/load/components/bk-delta.js
o("en", "components/bk-delta", {
	deltaDown: "Down {value}",
	deltaNew: "New",
	deltaRank: "#{rank}",
	deltaRankDown: {
		one: "Rank {to}, down one place from rank {from}",
		other: "Rank {to}, down {count} places from rank {from}",
		by: "count"
	},
	deltaRankNew: "Rank {to}, new",
	deltaRankSame: "Rank {to}, no change",
	deltaRankTier: "{rank}, in the top {tier}",
	deltaRankUp: {
		one: "Rank {to}, up one place from rank {from}",
		other: "Rank {to}, up {count} places from rank {from}",
		by: "count"
	},
	deltaUp: "Up {value}",
	statFlat: "No change"
}), a("components/bk-delta", { de: () => import("./chunks/bk-delta-BLvpkXvW.js") });
// dist/components/bk-delta.js
var h = class extends n {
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
	i18n = new s(this);
	tierList = [];
	constructor() {
		super(), this.variant = "change", this.notation = "standard", this.inverted = !1, this.new = !1;
	}
	static styles = [
		l,
		c,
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
		let i = m(r), a = this.valueText || void 0;
		if (i === "flat") return this.pair(e`<span class="change flat" part="change">${a ?? "–"}</span>`, this.i18n.t("statFlat"));
		let o = u(r, this.notation === "compact"), s = o ? {
			notation: "compact",
			maximumFractionDigits: 1,
			...this.format
		} : this.format, c = a ?? p(n, r, this.format);
		if (this.variant === "count") return this.pair(e`<span class="change count" part="change">${a ?? p(n, r, s)}</span>`, c, o && !a ? c : void 0);
		let l = a ?? p(n, Math.abs(r), s, "never"), d = this.i18n.t(i === "up" ? "deltaUp" : "deltaDown", { value: a ?? p(n, Math.abs(r), this.format, "never") });
		return this.pair(e`<span class="change ${f(i, this.inverted)}" part="change">${this.mark(i)}${l}</span>`, d, o && !a ? c : void 0);
	}
	renderRank() {
		let n = this.i18n.locale, r = this.value;
		if (r == null || !Number.isFinite(r)) return t;
		let i = (e) => this.i18n.t("deltaRank", { rank: d(n, e, !1) }), a = { to: d(n, r, !1) }, o = this.tierList.findIndex((e) => r <= e), s = this.tierList.length ? o < 0 ? "tier-rest" : `tier-${Math.min(o, 2) + 1}` : "", c = e`<span class="to ${s}" part="to">${i(r)}</span>`, l = this.previous, u, p;
		if (this.new || l == null || !Number.isFinite(l)) u = e`${c}<span class="rank-new new">${this.i18n.t("deltaNew")}</span>`, p = this.i18n.t("deltaRankNew", a);
		else {
			let t = l - r, o = m(t), s = Math.abs(t);
			o === "flat" ? (u = e`${c}<span class="rank-move change flat" part="change">–</span>`, p = this.i18n.t("deltaRankSame", a)) : (u = e`<span class="from" part="from">${i(l)}</span><span class="arrow">→</span>${c}<span class="rank-move change ${f(o, !1)}" part="change">${this.mark(o)}${d(n, s, !1)}</span>`, p = this.i18n.t(o === "up" ? "deltaRankUp" : "deltaRankDown", {
				...a,
				from: d(n, l, !1),
				count: s
			}));
		}
		return o >= 0 && (p = this.i18n.t("deltaRankTier", {
			rank: p,
			tier: d(n, this.tierList[o], !1)
		})), this.pair(u, p);
	}
	render() {
		let n = this.variant === "rank" ? this.renderRank() : this.renderChange();
		return n === t ? t : e`${n}${this.label ? e`<span class="label" part="label">${this.label}</span>` : t}`;
	}
};
i("bk-delta", h);
export { h as BkDelta };
