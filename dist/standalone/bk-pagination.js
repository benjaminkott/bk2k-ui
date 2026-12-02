import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/if-defined-BC5fIZRc.js";
import { t as o } from "./chunks/repeat-BYCV8B00.js";
import { t as s } from "./chunks/announcer-haFcvqbe.js";
import { n as c, t as l } from "./chunks/events-DQ4e9cPN.js";
import { t as u } from "./chunks/i18n-CzvfUhTl.js";
import { g as d, i as f, t as p } from "./chunks/styles-D8KtnTo9.js";
import "./chunks/bk-icon-sjDnBMdf.js";
// dist/components/bk-pagination.js
var m = /* @__PURE__ */ new Map(), h = (e) => {
	let t = m.get(e);
	return t || m.set(e, t = new Intl.NumberFormat(e)), t;
}, g = class extends e {
	static properties = {
		page: {
			type: Number,
			reflect: !0
		},
		total: { type: Number },
		pageSize: {
			type: Number,
			attribute: "page-size"
		},
		pages: { type: Number },
		siblings: { type: Number },
		href: {},
		size: { reflect: !0 },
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
	i18n = new u(this);
	internals = this.attachInternals();
	fit = new ResizeObserver(() => this.measure());
	watched = [];
	constructor() {
		super(), this.page = 1, this.pageSize = 10, this.siblings = 1, this.size = "md", this.showSummary = !1, this.form = "full";
	}
	static styles = [
		p,
		f,
		d,
		t`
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
		if (!c(this, "select", { page: t }, !0)) {
			e.preventDefault();
			return;
		}
		this.page = t, l(this, "change");
		let n = h(this.i18n.locale);
		s(this.i18n.t("pageOf", {
			page: n.format(t),
			pages: n.format(this.pageCount)
		}));
	}
	control(e, t, n, r, o = !1) {
		let s = e < 1 || e > this.pageCount, c = (t) => this.choose(t, e), l = o ? "page" : void 0;
		return this.href ? s ? i`<a part="item" class="item interactive ${t}" role="link" aria-disabled="true" aria-label=${a(r)}>${n}</a>` : i`<a part="item" class="item interactive ${t}" href=${this.url(e)} aria-current=${a(l)}
            aria-label=${a(r)} @click=${c}>${n}</a>` : i`<button part="item" type="button" class="item interactive ${t}" aria-disabled=${a(s ? "true" : void 0)}
      aria-current=${a(l)} aria-label=${a(r)} @click=${c}>${n}</button>`;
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
		let e = h(this.i18n.locale), t = Math.max(0, this.total);
		if (t === 0) return this.i18n.t("paginationEmpty");
		let n = (this.current - 1) * this.pageSize + 1, r = Math.min(this.current * this.pageSize, t);
		return this.i18n.t("paginationSummary", {
			from: e.format(n),
			to: e.format(r),
			total: e.format(t)
		});
	}
	renderFull(e, t, r = !1) {
		let a = this.current, s = h(this.i18n.locale), c = this.previousLabel || this.i18n.t("previousPage"), l = this.nextLabel || this.i18n.t("nextPage");
		return i`<div class="row">
      ${e ? i`<span class="summary" part="summary">${e}</span>` : n}
      ${t ? n : i`<ul part="list" class=${r ? "icons" : ""}>
        <li>${r ? this.control(a - 1, "previous", i`<bk-icon name="chevron-left"></bk-icon>`, c) : this.control(a - 1, "previous", i`<bk-icon name="chevron-left"></bk-icon>${c}`)}</li>
        ${o(this.items, (e) => e.key, (e) => e.page == null ? i`<li aria-hidden="true"><span part="ellipsis" class="ellipsis">…</span></li>` : i`<li>${this.control(e.page, "number", s.format(e.page), this.i18n.t("pageNumber", { page: s.format(e.page) }), e.page === a)}</li>`)}
        <li>${r ? this.control(a + 1, "next", i`<bk-icon name="chevron-right"></bk-icon>`, l) : this.control(a + 1, "next", i`${l}<bk-icon name="chevron-right"></bk-icon>`)}</li>
      </ul>`}
    </div>`;
	}
	renderCompact(e) {
		let t = this.current, r = h(this.i18n.locale);
		return i`<div class="row">
      ${e ? i`<span class="summary" part="summary">${e}</span>` : n}
      <ul part="list" class="compact">
        <li>${this.control(t - 1, "previous", i`<bk-icon name="chevron-left"></bk-icon>`, this.previousLabel || this.i18n.t("previousPage"))}</li>
        <li><span class="status" part="status" aria-current="page">${this.i18n.t("pageOf", {
			page: r.format(t),
			pages: r.format(this.pageCount)
		})}</span></li>
        <li>${this.control(t + 1, "next", i`<bk-icon name="chevron-right"></bk-icon>`, this.nextLabel || this.i18n.t("nextPage"))}</li>
      </ul>
    </div>`;
	}
	render() {
		let e = this.showSummary ? this.summary : "", t = this.pageCount <= 1;
		if (t && !e) return n;
		let r = t ? "full" : this.form, a = r === "compact" ? this.renderCompact(e) : this.renderFull(e, t, r === "icons"), o = r === "compact" ? this.renderFull(e, t, !0) : r === "icons" ? this.renderFull(e, t) : null;
		return i`<nav part="nav" aria-label=${this.label || this.i18n.t("pagination")}>
      ${a}
      ${o ? i`<div class="probe" inert>${o}</div>` : n}
    </nav>`;
	}
};
r("bk-pagination", g);
export { g as BkPagination };
