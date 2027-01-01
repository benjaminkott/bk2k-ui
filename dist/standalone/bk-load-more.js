import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Y as o, _ as n, c, ct as i, it as a, t, tt as s } from "./chunks/base-DaKMC_vQ.js";
import { _ as l, r } from "./chunks/state-C5jUTwtS.js";
import { C as u } from "./chunks/parts-QQiPdDw7.js";
import { t as d } from "./chunks/virtual-BNKPIAFv.js";
import "./chunks/common-YuB8hGS8.js";
import "./chunks/icons-shared-BTLH2kHh.js";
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
var f = class extends o {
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
	i18n = new t(this);
	held = !1;
	constructor() {
		super(), this.count = 0, this.loading = !1, this.complete = !1, this.auto = !1, new d(this, {
			sentinel: () => this.auto && !this.atEnd && !this.error ? this.renderRoot.querySelector(".end") : null,
			loading: () => this.loading,
			count: () => this.count
		});
	}
	static styles = [n, i`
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
		let e = u(this.i18n.locale, {});
		return this.error ? this.error : this.atEnd ? this.i18n.t("loadMoreAll", {
			count: this.count,
			total: e.format(this.count)
		}) : this.total === void 0 ? "" : this.i18n.t("loadMoreCount", {
			count: e.format(this.count),
			total: e.format(this.total)
		});
	}
	willUpdate() {
		this.held = this.hasUpdated && this.atEnd && !!this.renderRoot.querySelector("bk-button:focus-within");
	}
	updated(e) {
		this.held && this.renderRoot.querySelector(".text")?.focus({ preventScroll: !0 }), (e.get("count") !== void 0 || e.has("error") && this.error) && this.text && r(this.text);
	}
	more = () => {
		this.loading || l(this, "loadmore", { count: this.count }, !0);
	};
	render() {
		let e = this.atEnd, o = this.text, n = o ? a`<div class="text ${this.error ? "error" : ""}" part="text" tabindex="-1">${o}</div>` : s;
		return a`<div class="box" part="base">
      <div class="end" aria-hidden="true"></div>
      <div class="row">${e ? n : a`<bk-button part="button" variant="outline" size="sm" icon=${this.error ? "refresh" : s} ?loading=${this.loading} @click=${this.more}>${this.error ? this.i18n.t("loadMoreRetry") : this.label || this.i18n.t("loadMore")}</bk-button>`}</div>
      ${e ? s : n}
    </div>`;
	}
};
e("bk-load-more", f);
export { f as BkLoadMore };
