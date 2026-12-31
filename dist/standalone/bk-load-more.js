import "./chunks/tokens-B-dk20vn.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as e } from "./chunks/announcer-ChnNRclB.js";
import { n as o } from "./chunks/events-CslF_ewR.js";
import { a as s } from "./chunks/intl-B_XMJ9rF.js";
import { t as r } from "./chunks/styles-BzahBZEO.js";
import { t as l } from "./chunks/virtual-BPlQa2iS.js";
import { c, t as d } from "./chunks/i18n-CZhU98gG.js";
import "./bk-button.js";
import "./chunks/refresh-CyjxOvYe.js";
// dist/i18n/parts/en/components/bk-load-more.js
c("en", "components/bk-load-more", {
	loadMore: "Load more",
	loadMoreAll: {
		one: "The only entry is loaded",
		other: "All {total} entries are loaded"
	},
	loadMoreCount: "{count} of {total} loaded",
	loadMoreRetry: "Try again"
});
// dist/components/bk-load-more.js
var f = class extends i {
	static properties = {
		count: { type: Number },
		total: { type: Number },
		loading: {
			type: Boolean,
			reflect: !0
		},
		complete: {
			type: Boolean,
			reflect: !0
		},
		auto: {
			type: Boolean,
			reflect: !0
		},
		error: {},
		label: {}
	};
	i18n = new d(this);
	held = !1;
	constructor() {
		super(), this.count = 0, this.loading = !1, this.complete = !1, this.auto = !1, new l(this, {
			sentinel: () => this.auto && !this.atEnd && !this.error ? this.renderRoot.querySelector(".end") : null,
			loading: () => this.loading,
			count: () => this.count
		});
	}
	static styles = [r, u`
    :host { display: block; }
    .box { display: grid; justify-items: center; gap: var(--bk-load-more-gap, var(--bk-space-1-5)); padding-block: var(--bk-load-more-padding, var(--bk-space-4)); text-align: center; }
    /* The line ends the content. The button, or the text at the end, sits on it. */
    .row { inline-size: 100%; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--bk-space-3); min-block-size: var(--bk-control-sm); }
    .row::before, .row::after { content: ""; border-block-start: var(--bk-border-width) solid var(--bk-load-more-line, var(--bk-line)); }
    .text { font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); color: var(--bk-text-muted); font-variant-numeric: tabular-nums; }
    .text.error { color: var(--bk-danger-text); }
    .text:focus { outline: none; }
  `];
	get atEnd() {
		return this.complete || this.total !== void 0 && this.count >= this.total;
	}
	get text() {
		let a = s(this.i18n.locale, {});
		return this.error ? this.error : this.atEnd ? this.i18n.t("loadMoreAll", {
			count: this.count,
			total: a.format(this.count)
		}) : this.total === void 0 ? "" : this.i18n.t("loadMoreCount", {
			count: a.format(this.count),
			total: a.format(this.total)
		});
	}
	willUpdate() {
		this.held = this.hasUpdated && this.atEnd && !!this.renderRoot.querySelector("bk-button:focus-within");
	}
	updated(a) {
		this.held && this.renderRoot.querySelector(".text")?.focus({ preventScroll: !0 }), (a.get("count") !== void 0 || a.has("error") && this.error) && this.text && e(this.text);
	}
	more = () => {
		this.loading || o(this, "loadmore", { count: this.count }, !0);
	};
	render() {
		let u = this.atEnd, i = this.text, t = i ? a`<div class="text ${this.error ? "error" : ""}" part="text" tabindex="-1">${i}</div>` : n;
		return a`<div class="box" part="base">
      <div class="end" aria-hidden="true"></div>
      <div class="row">${u ? t : a`<bk-button part="button" variant="outline" size="sm" icon=${this.error ? "refresh" : n} ?loading=${this.loading} @click=${this.more}>${this.error ? this.i18n.t("loadMoreRetry") : this.label || this.i18n.t("loadMore")}</bk-button>`}</div>
      ${u ? n : t}
    </div>`;
	}
};
t("bk-load-more", f);
export { f as BkLoadMore };
