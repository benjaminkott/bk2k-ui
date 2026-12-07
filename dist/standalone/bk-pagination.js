import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { t as a } from "./chunks/repeat-Dxf3qZZl.js";
import { o, t as s } from "./chunks/define-Bn9pvQ8I.js";
import { t as c } from "./chunks/link-B4wBIz9J.js";
import { t as l } from "./chunks/announcer-6tMlCOq1.js";
import { n as u } from "./chunks/events-CslF_ewR.js";
import { c as d, l as f, t as p } from "./chunks/i18n-BcvrIcOe.js";
import { i as m, t as h, v as g } from "./chunks/styles-DasXxGNe.js";
import "./chunks/bk-icon-EHqYTWca.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/delete-5M9MAG9b.js";
// dist/i18n/parts/load/components/bk-pagination.js
f("en", "components/bk-pagination", {
	nextPage: "Next",
	pageNumber: "Page {page}",
	pageOf: "Page {page} of {pages}",
	pagination: "Pagination",
	paginationEmpty: "No items",
	paginationSummary: "{from}–{to} of {total}",
	previousPage: "Previous"
}), d("components/bk-pagination", { de: () => import("./chunks/bk-pagination-sTbKkd7A.js") });
// dist/components/bk-pagination.js
var _ = /* @__PURE__ */ new Map(), v = (e) => {
	let t = _.get(e);
	return t || _.set(e, t = new Intl.NumberFormat(e)), t;
}, y = class extends n {
	static properties = {
		page: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		total: { type: Number },
		pageSize: {
			type: Number,
			attribute: "page-size"
		},
		pages: { type: Number },
		siblings: { type: Number },
		href: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		previousLabel: { attribute: "previous-label" },
		nextLabel: { attribute: "next-label" },
		showSummary: {
			type: Boolean,
			reflect: !0,
			attribute: "show-summary"
		},
		form: { state: !0 }
	};
	i18n = new p(this);
	internals = this.attachInternals();
	fit = o(() => this.measure());
	watched = [];
	links = new c(this);
	constructor() {
		super(), this.page = 1, this.pageSize = 10, this.siblings = 1, this.size = "md", this.showSummary = !1, this.form = "full";
	}
	static styles = [
		h,
		m,
		g,
		r`
    :host {
      display: block; min-inline-size: 0;
      color: var(--bk-pagination-fg, var(--bk-text));
      --_bk-pagination-h: var(--bk-pagination-item-size, var(--bk-control-md));
      --_bk-pagination-fs: var(--bk-pagination-font-size, var(--bk-text-md));
    }
    :host([size="sm"]) {
      --_bk-pagination-h: var(--bk-pagination-item-size, var(--bk-control-sm));
      --_bk-pagination-fs: var(--bk-pagination-font-size, var(--bk-text-sm));
    }
    :host([size="lg"]) {
      --_bk-pagination-h: var(--bk-pagination-item-size, var(--bk-control-lg));
      --_bk-pagination-fs: var(--bk-pagination-font-size, var(--bk-text-lg));
    }
    /* One row. The full form does not wrap: its width says if it fits. The compact form can wrap its summary.
       The summary stands at the start, the buttons at the end. */
    .row { display: flex; align-items: center; justify-content: space-between; gap: var(--bk-pagination-summary-gap, var(--bk-space-3)); }
    :host(:state(compact)) nav > .row { flex-wrap: wrap; }
    /* A smaller form keeps the next larger form at hand, out of view: it holds the width that form needs,
       so a pagination that is as wide as its content can grow back. */
    .probe { block-size: 0; overflow: clip; visibility: hidden; }
    .probe > .row { inline-size: max-content; }
    .status { padding-inline: var(--bk-space-1); color: var(--bk-pagination-status-fg, var(--bk-text-muted)); font-size: var(--_bk-pagination-fs); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .compact .previous, .compact .next, .icons .previous, .icons .next { padding: 0; }
    .summary {
      color: var(--bk-pagination-summary-fg, var(--bk-text-muted)); font-size: var(--bk-pagination-summary-size, var(--bk-text-sm));
      font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    ul { display: flex; align-items: center; gap: var(--bk-pagination-gap, var(--bk-space-1)); margin: 0; padding: 0; list-style: none; }
    li { display: flex; }
    .item, .ellipsis {
      display: inline-flex; align-items: center; justify-content: center; gap: var(--bk-space-1);
      min-inline-size: var(--_bk-pagination-h); block-size: var(--_bk-pagination-h); margin: 0;
      font: inherit; font-size: var(--_bk-pagination-fs); line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .item {
      --_bk-interactive-hover: var(--bk-pagination-hover, var(--bk-hover));
      padding: 0 var(--bk-pagination-item-pad, var(--bk-space-2));
      border: var(--bk-border-width) solid transparent;
      border-radius: var(--bk-pagination-radius, var(--bk-radius-control, var(--bk-radius-md)));
      background: none; color: inherit; text-decoration: none; user-select: none;
      font-weight: var(--bk-pagination-weight, var(--bk-control-weight, var(--bk-weight-medium)));
    }
    .item[aria-current="page"] {
      --_bk-interactive-hover: var(--bk-pagination-current-bg, var(--bk-accent-soft));
      background: var(--bk-pagination-current-bg, var(--bk-accent-soft)); color: var(--bk-pagination-current-fg, var(--bk-accent-text));
    }
    /* The icon's glyph has inner space: the padding on its side gives that back. */
    .previous { padding-inline-start: var(--bk-space-1); }
    .next { padding-inline-end: var(--bk-space-1); }
    bk-icon { --bk-icon-size: var(--_bk-control-icon); }
    :host(:dir(rtl)) bk-icon { scale: -1 1; }
    .ellipsis { color: var(--bk-pagination-ellipsis-fg, var(--bk-text-muted)); }
    @media (forced-colors: active) {
      .item[aria-current="page"] { border-color: Highlight; }
    }
  `
	];
	get pageCount() {
		return this.pages && this.pages > 0 ? Math.floor(this.pages) : this.total != null && this.pageSize > 0 ? Math.max(1, Math.ceil(this.total / this.pageSize)) : 1;
	}
	get current() {
		return Math.min(Math.max(1, Math.floor(this.page) || 1), this.pageCount);
	}
	get items() {
		let e = this.pageCount, t = Math.max(0, Math.floor(this.siblings)), n = 2 * t + 5, r = (e, t) => Array.from({ length: t - e + 1 }, (t, n) => ({
			key: String(e + n),
			page: e + n
		}));
		if (e <= n) return r(1, e);
		let i = this.current, a = {
			key: "1",
			page: 1
		}, o = {
			key: String(e),
			page: e
		};
		return i - t <= 3 ? [
			...r(1, n - 2),
			{ key: "gap-end" },
			o
		] : i + t >= e - 2 ? [
			a,
			{ key: "gap-start" },
			...r(e - n + 3, e)
		] : [
			a,
			{ key: "gap-start" },
			...r(i - t, i + t),
			{ key: "gap-end" },
			o
		];
	}
	url(e) {
		return this.href?.replaceAll("{page}", String(e));
	}
	choose(e, t) {
		if (this.href && (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;
		if (t < 1 || t > this.pageCount) {
			e.preventDefault();
			return;
		}
		if (t === this.current) return;
		if (!u(this, "select", { page: t }, !0)) {
			e.preventDefault();
			return;
		}
		this.page = t, u(this, "change", { page: t });
		let n = v(this.i18n.locale);
		l(this.i18n.t("pageOf", {
			page: n.format(t),
			pages: n.format(this.pageCount)
		}));
	}
	control(t, n, r, a, o = !1) {
		let s = t < 1 || t > this.pageCount, c = (e) => {
			this.choose(e, t), this.href && this.links.click(e);
		}, l = o ? "page" : void 0;
		return this.href ? s ? e`<a part="item" class="item interactive ${n}" role="link" aria-disabled="true" aria-label=${i(a)}>${r}</a>` : e`<a part="item" class="item interactive ${n}" href=${this.links.href(this.url(t))} aria-current=${i(l)}
            aria-label=${i(a)} @click=${c}>${r}</a>` : e`<button part="item" type="button" class="item interactive ${n}" aria-disabled=${i(s ? "true" : void 0)}
      aria-current=${i(l)} aria-label=${i(a)} @click=${c}>${r}</button>`;
	}
	connectedCallback() {
		super.connectedCallback(), this.fit.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.fit.disconnect(), this.watched = [];
	}
	updated() {
		let e = [...this.renderRoot.querySelectorAll(".row")];
		if (!(e.length === this.watched.length && e.every((e, t) => e === this.watched[t]))) {
			for (let e of this.watched) this.fit.unobserve(e);
			for (let t of e) this.fit.observe(t);
			this.watched = e;
		}
	}
	measure() {
		let e = this.renderRoot.querySelector("nav > .row");
		if (!e) return;
		let t = (e) => !!e && e.scrollWidth <= this.clientWidth + .5, n = this.renderRoot.querySelector(".probe > .row"), r = this.form;
		if (t(e) ? n && t(n) && (r = this.form === "compact" ? "icons" : "full") : r = this.form === "full" ? "icons" : "compact", r !== this.form) {
			this.form = r;
			for (let e of ["icons", "compact"]) this.internals.states[e === r ? "add" : "delete"](e);
		}
	}
	get summary() {
		if (this.total == null) return "";
		let e = v(this.i18n.locale), t = Math.max(0, this.total);
		if (t === 0) return this.i18n.t("paginationEmpty");
		let n = (this.current - 1) * this.pageSize + 1, r = Math.min(this.current * this.pageSize, t);
		return this.i18n.t("paginationSummary", {
			from: e.format(n),
			to: e.format(r),
			total: e.format(t)
		});
	}
	renderFull(n, r, i = !1) {
		let o = this.current, s = v(this.i18n.locale), c = this.previousLabel || this.i18n.t("previousPage"), l = this.nextLabel || this.i18n.t("nextPage");
		return e`<div class="row">
      ${n ? e`<span class="summary" part="summary">${n}</span>` : t}
      ${r ? t : e`<ul part="list" class=${i ? "icons" : ""}>
        <li>${i ? this.control(o - 1, "previous", e`<bk-icon name="chevron-left"></bk-icon>`, c) : this.control(o - 1, "previous", e`<bk-icon name="chevron-left"></bk-icon>${c}`)}</li>
        ${a(this.items, (e) => e.key, (t) => t.page == null ? e`<li aria-hidden="true"><span part="ellipsis" class="ellipsis">…</span></li>` : e`<li>${this.control(t.page, "number", s.format(t.page), this.i18n.t("pageNumber", { page: s.format(t.page) }), t.page === o)}</li>`)}
        <li>${i ? this.control(o + 1, "next", e`<bk-icon name="chevron-right"></bk-icon>`, l) : this.control(o + 1, "next", e`${l}<bk-icon name="chevron-right"></bk-icon>`)}</li>
      </ul>`}
    </div>`;
	}
	renderCompact(n) {
		let r = this.current, i = v(this.i18n.locale);
		return e`<div class="row">
      ${n ? e`<span class="summary" part="summary">${n}</span>` : t}
      <ul part="list" class="compact">
        <li>${this.control(r - 1, "previous", e`<bk-icon name="chevron-left"></bk-icon>`, this.previousLabel || this.i18n.t("previousPage"))}</li>
        <li><span class="status" part="status" aria-current="page">${this.i18n.t("pageOf", {
			page: i.format(r),
			pages: i.format(this.pageCount)
		})}</span></li>
        <li>${this.control(r + 1, "next", e`<bk-icon name="chevron-right"></bk-icon>`, this.nextLabel || this.i18n.t("nextPage"))}</li>
      </ul>
    </div>`;
	}
	render() {
		let n = this.showSummary ? this.summary : "", r = this.pageCount <= 1;
		if (r && !n) return t;
		let i = r ? "full" : this.form, a = i === "compact" ? this.renderCompact(n) : this.renderFull(n, r, i === "icons"), o = i === "compact" ? this.renderFull(n, r, !0) : i === "icons" ? this.renderFull(n, r) : null;
		return e`<nav part="nav" aria-label=${this.label || this.i18n.t("pagination")}>
      ${a}
      ${o ? e`<div class="probe" inert>${o}</div>` : t}
    </nav>`;
	}
};
s("bk-pagination", y);
export { y as BkPagination };
