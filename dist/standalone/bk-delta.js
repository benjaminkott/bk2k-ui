import "./chunks/tokens-B-dk20vn.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { c, t as o } from "./chunks/i18n-CZhU98gG.js";
import { C as s, t as e } from "./chunks/styles-BzahBZEO.js";
import { a as l, i as f, n as d, r, t as p } from "./chunks/delta-Bv5xCJ9e.js";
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
var m = class extends i {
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
	i18n = new o(this);
	tierList = [];
	constructor() {
		super(), this.variant = "change", this.notation = "standard", this.inverted = !1, this.new = !1;
	}
	static styles = [
		e,
		s,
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
	willUpdate(a) {
		a.has("tiers") && (this.tierList = (this.tiers ?? "").split(/[\s,]+/).map(Number).filter((a) => Number.isFinite(a) && a > 0).sort((a, n) => a - n));
	}
	mark(n) {
		return a`<span class="mark ${n}" part="mark"></span>`;
	}
	pair(u, i, t) {
		return a`<span aria-hidden="true" title=${t ?? n}>${u}</span><span class="sr-only">${i}</span>`;
	}
	renderChange() {
		let u = this.i18n.locale;
		if (this.new) return a`<span class="new" part="change">${this.i18n.t("deltaNew")}</span>`;
		let i = this.value;
		if (i == null || !Number.isFinite(i)) return n;
		let t = p(i), c = this.valueText || void 0;
		if (t === "flat") return this.pair(a`<span class="change flat" part="change">${c ?? "–"}</span>`, this.i18n.t("statFlat"));
		let o = l(i, this.notation === "compact"), s = o ? {
			notation: "compact",
			maximumFractionDigits: 1,
			...this.format
		} : this.format, e = c ?? r(u, i, this.format);
		if (this.variant === "count") return this.pair(a`<span class="change count" part="change">${c ?? r(u, i, s)}</span>`, e, o && !c ? e : void 0);
		let f = c ?? r(u, Math.abs(i), s, "never"), m = this.i18n.t(t === "up" ? "deltaUp" : "deltaDown", { value: c ?? r(u, Math.abs(i), this.format, "never") });
		return this.pair(a`<span class="change ${d(t, this.inverted)}" part="change">${this.mark(t)}${f}</span>`, m, o && !c ? e : void 0);
	}
	renderRank() {
		let u = this.i18n.locale, i = this.value;
		if (i == null || !Number.isFinite(i)) return n;
		let t = (a) => this.i18n.t("deltaRank", { rank: f(u, a, !1) }), c = { to: f(u, i, !1) }, o = this.tierList.findIndex((a) => i <= a), s = this.tierList.length ? o < 0 ? "tier-rest" : `tier-${Math.min(o, 2) + 1}` : "", e = a`<span class="to ${s}" part="to">${t(i)}</span>`, l = this.previous, r, m;
		if (this.new || l == null || !Number.isFinite(l)) r = a`${e}<span class="rank-new new">${this.i18n.t("deltaNew")}</span>`, m = this.i18n.t("deltaRankNew", c);
		else {
			let n = l - i, o = p(n), s = Math.abs(n);
			o === "flat" ? (r = a`${e}<span class="rank-move change flat" part="change">–</span>`, m = this.i18n.t("deltaRankSame", c)) : (r = a`<span class="from" part="from">${t(l)}</span><span class="arrow">→</span>${e}<span class="rank-move change ${d(o, !1)}" part="change">${this.mark(o)}${f(u, s, !1)}</span>`, m = this.i18n.t(o === "up" ? "deltaRankUp" : "deltaRankDown", {
				...c,
				from: f(u, l, !1),
				count: s
			}));
		}
		return o >= 0 && (m = this.i18n.t("deltaRankTier", {
			rank: m,
			tier: f(u, this.tierList[o], !1)
		})), this.pair(r, m);
	}
	render() {
		let u = this.variant === "rank" ? this.renderRank() : this.renderChange();
		return u === n ? n : a`${u}${this.label ? a`<span class="label" part="label">${this.label}</span>` : n}`;
	}
};
t("bk-delta", m);
export { m as BkDelta };
