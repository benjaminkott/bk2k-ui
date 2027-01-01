import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/parts-Ck7O1K0a.js";
import { K as e, Y as o, _ as d, c, ct as u, it as l, t, tt as s, z as f } from "./chunks/base-BmP-RTiA.js";
import { a, i, n, r, t as p } from "./chunks/delta-Bvc381Zl.js";
// dist/i18n/parts/en/components/bk-delta.js
c("en", "components/bk-delta", {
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
});
// dist/components/bk-delta.js
var m = class extends o {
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
	i18n = new t(this);
	tierList = [];
	constructor() {
		super(), this.variant = "change", this.notation = "standard", this.inverted = !1, this.new = !1;
	}
	static styles = [
		d,
		f,
		u`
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
		e.has("tiers") && (this.tierList = (this.tiers ?? "").split(/[\s,]+/).map(Number).filter((e) => Number.isFinite(e) && e > 0).sort((e, o) => e - o));
	}
	mark(e) {
		return l`<span class="mark ${e}" part="mark"></span>`;
	}
	pair(e, o, d) {
		return l`<span aria-hidden="true" title=${d ?? s}>${e}</span><span class="sr-only">${o}</span>`;
	}
	renderChange() {
		let e = this.i18n.locale;
		if (this.new) return l`<span class="new" part="change">${this.i18n.t("deltaNew")}</span>`;
		let o = this.value;
		if (o == null || !Number.isFinite(o)) return s;
		let d = p(o), c = this.valueText || void 0;
		if (d === "flat") return this.pair(l`<span class="change flat" part="change">${c ?? "–"}</span>`, this.i18n.t("statFlat"));
		let u = a(o, this.notation === "compact"), t = u ? {
			notation: "compact",
			maximumFractionDigits: 1,
			...this.format
		} : this.format, f = c ?? r(e, o, this.format);
		if (this.variant === "count") return this.pair(l`<span class="change count" part="change">${c ?? r(e, o, t)}</span>`, f, u && !c ? f : void 0);
		let i = c ?? r(e, Math.abs(o), t, "never"), m = this.i18n.t(d === "up" ? "deltaUp" : "deltaDown", { value: c ?? r(e, Math.abs(o), this.format, "never") });
		return this.pair(l`<span class="change ${n(d, this.inverted)}" part="change">${this.mark(d)}${i}</span>`, m, u && !c ? f : void 0);
	}
	renderRank() {
		let e = this.i18n.locale, o = this.value;
		if (o == null || !Number.isFinite(o)) return s;
		let d = (o) => this.i18n.t("deltaRank", { rank: i(e, o, !1) }), c = { to: i(e, o, !1) }, u = this.tierList.findIndex((e) => o <= e), t = this.tierList.length ? u < 0 ? "tier-rest" : `tier-${Math.min(u, 2) + 1}` : "", f = l`<span class="to ${t}" part="to">${d(o)}</span>`, a = this.previous, r, m;
		if (this.new || a == null || !Number.isFinite(a)) r = l`${f}<span class="rank-new new">${this.i18n.t("deltaNew")}</span>`, m = this.i18n.t("deltaRankNew", c);
		else {
			let u = a - o, t = p(u), s = Math.abs(u);
			t === "flat" ? (r = l`${f}<span class="rank-move change flat" part="change">–</span>`, m = this.i18n.t("deltaRankSame", c)) : (r = l`<span class="from" part="from">${d(a)}</span><span class="arrow">→</span>${f}<span class="rank-move change ${n(t, !1)}" part="change">${this.mark(t)}${i(e, s, !1)}</span>`, m = this.i18n.t(t === "up" ? "deltaRankUp" : "deltaRankDown", {
				...c,
				from: i(e, a, !1),
				count: s
			}));
		}
		return u >= 0 && (m = this.i18n.t("deltaRankTier", {
			rank: m,
			tier: i(e, this.tierList[u], !1)
		})), this.pair(r, m);
	}
	render() {
		let e = this.variant === "rank" ? this.renderRank() : this.renderChange();
		return e === s ? s : l`${e}${this.label ? l`<span class="label" part="label">${this.label}</span>` : s}`;
	}
};
e("bk-delta", m);
export { m as BkDelta };
