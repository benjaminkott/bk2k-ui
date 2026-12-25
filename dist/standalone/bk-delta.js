import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as d } from "./chunks/define-bCbYtSG7.js";
import { c, l, t as s } from "./chunks/i18n-D3y5_9G0.js";
import { C as e, t as o } from "./chunks/styles-X0gPQvC3.js";
import { a as p, i, n as f, r, t as m } from "./chunks/delta-Bv5xCJ9e.js";
// dist/i18n/parts/load/components/bk-delta.js
l("en", "components/bk-delta", {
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
}), c("components/bk-delta", { de: () => import("./chunks/bk-delta-CRiRmshO.js") });
// dist/components/bk-delta.js
var h = class extends t {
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
		o,
		e,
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
	pair(t, u, d) {
		return a`<span aria-hidden="true" title=${d ?? n}>${t}</span><span class="sr-only">${u}</span>`;
	}
	renderChange() {
		let t = this.i18n.locale;
		if (this.new) return a`<span class="new" part="change">${this.i18n.t("deltaNew")}</span>`;
		let u = this.value;
		if (u == null || !Number.isFinite(u)) return n;
		let d = m(u), c = this.valueText || void 0;
		if (d === "flat") return this.pair(a`<span class="change flat" part="change">${c ?? "–"}</span>`, this.i18n.t("statFlat"));
		let l = p(u, this.notation === "compact"), s = l ? {
			notation: "compact",
			maximumFractionDigits: 1,
			...this.format
		} : this.format, e = c ?? r(t, u, this.format);
		if (this.variant === "count") return this.pair(a`<span class="change count" part="change">${c ?? r(t, u, s)}</span>`, e, l && !c ? e : void 0);
		let o = c ?? r(t, Math.abs(u), s, "never"), i = this.i18n.t(d === "up" ? "deltaUp" : "deltaDown", { value: c ?? r(t, Math.abs(u), this.format, "never") });
		return this.pair(a`<span class="change ${f(d, this.inverted)}" part="change">${this.mark(d)}${o}</span>`, i, l && !c ? e : void 0);
	}
	renderRank() {
		let t = this.i18n.locale, u = this.value;
		if (u == null || !Number.isFinite(u)) return n;
		let d = (a) => this.i18n.t("deltaRank", { rank: i(t, a, !1) }), c = { to: i(t, u, !1) }, l = this.tierList.findIndex((a) => u <= a), s = this.tierList.length ? l < 0 ? "tier-rest" : `tier-${Math.min(l, 2) + 1}` : "", e = a`<span class="to ${s}" part="to">${d(u)}</span>`, o = this.previous, p, r;
		if (this.new || o == null || !Number.isFinite(o)) p = a`${e}<span class="rank-new new">${this.i18n.t("deltaNew")}</span>`, r = this.i18n.t("deltaRankNew", c);
		else {
			let n = o - u, l = m(n), s = Math.abs(n);
			l === "flat" ? (p = a`${e}<span class="rank-move change flat" part="change">–</span>`, r = this.i18n.t("deltaRankSame", c)) : (p = a`<span class="from" part="from">${d(o)}</span><span class="arrow">→</span>${e}<span class="rank-move change ${f(l, !1)}" part="change">${this.mark(l)}${i(t, s, !1)}</span>`, r = this.i18n.t(l === "up" ? "deltaRankUp" : "deltaRankDown", {
				...c,
				from: i(t, o, !1),
				count: s
			}));
		}
		return l >= 0 && (r = this.i18n.t("deltaRankTier", {
			rank: r,
			tier: i(t, this.tierList[l], !1)
		})), this.pair(p, r);
	}
	render() {
		let t = this.variant === "rank" ? this.renderRank() : this.renderChange();
		return t === n ? n : a`${t}${this.label ? a`<span class="label" part="label">${this.label}</span>` : n}`;
	}
};
d("bk-delta", h);
export { h as BkDelta };
