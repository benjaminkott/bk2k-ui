import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { announce } from "../internal/announcer.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base, controlIcon, interactive } from "../internal/styles.js";
import "./bk-icon.js";
import { resizeObserver } from "../internal/server.js";
import "../icons/set/add.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/delete.js";
import "#bk/i18n/parts/en/components/bk-pagination.js";
import "#bk/i18n/parts/de/components/bk-pagination.js";
import "#bk/i18n/parts/load/components/bk-pagination.js";
const formats = /* @__PURE__ */ new Map();
const numberFormat = (locale) => {
  let f = formats.get(locale);
  if (!f)
    formats.set(locale, f = new Intl.NumberFormat(locale));
  return f;
};
class BkPagination extends LitElement {
  static properties = {
    page: { type: Number, reflect: true, useDefault: true },
    total: { type: Number },
    pageSize: { type: Number, attribute: "page-size" },
    pages: { type: Number },
    siblings: { type: Number },
    href: {},
    size: { reflect: true, useDefault: true },
    label: {},
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    showSummary: { type: Boolean, reflect: true, attribute: "show-summary" },
    form: { state: true }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  /** Watches the room of the row and the width that the full form needs. */
  fit = resizeObserver(() => this.measure());
  watched = [];
  links = new LinkController(this);
  constructor() {
    super();
    this.page = 1;
    this.pageSize = 10;
    this.siblings = 1;
    this.size = "md";
    this.showSummary = false;
    this.form = "full";
  }
  static styles = [base, controlIcon, interactive, css`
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
  `];
  /** Number of pages (at least 1). */
  get pageCount() {
    if (this.pages && this.pages > 0)
      return Math.floor(this.pages);
    if (this.total != null && this.pageSize > 0)
      return Math.max(1, Math.ceil(this.total / this.pageSize));
    return 1;
  }
  /** `page`, kept inside 1…pageCount. */
  get current() {
    return Math.min(Math.max(1, Math.floor(this.page) || 1), this.pageCount);
  }
  /** First, last, the window around the current page, and gaps; a constant count once pages exceed it. */
  get items() {
    const count = this.pageCount;
    const s = Math.max(0, Math.floor(this.siblings));
    const slots = 2 * s + 5;
    const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ key: String(from + i), page: from + i }));
    if (count <= slots)
      return range(1, count);
    const p = this.current;
    const first = { key: "1", page: 1 };
    const last = { key: String(count), page: count };
    if (p - s <= 3)
      return [...range(1, slots - 2), { key: "gap-end" }, last];
    if (p + s >= count - 2)
      return [first, { key: "gap-start" }, ...range(count - slots + 3, count)];
    return [first, { key: "gap-start" }, ...range(p - s, p + s), { key: "gap-end" }, last];
  }
  url(page) {
    return this.href?.replaceAll("{page}", String(page));
  }
  choose(e, page) {
    if (this.href && (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey))
      return;
    if (page < 1 || page > this.pageCount) {
      e.preventDefault();
      return;
    }
    if (page === this.current)
      return;
    if (!emitDetail(this, "select", { page }, true)) {
      e.preventDefault();
      return;
    }
    this.page = page;
    emitDetail(this, "change", { page });
    const n = numberFormat(this.i18n.locale);
    announce(this.i18n.t("pageOf", { page: n.format(page), pages: n.format(this.pageCount) }));
  }
  control(page, cls, content, name, current = false) {
    const disabled = page < 1 || page > this.pageCount;
    const click = (e) => {
      this.choose(e, page);
      if (this.href)
        this.links.click(e);
    };
    const ariaCurrent = current ? "page" : void 0;
    if (this.href) {
      return disabled ? html`<a part="item" class="item interactive ${cls}" role="link" aria-disabled="true" aria-label=${ifDefined(name)}>${content}</a>` : html`<a part="item" class="item interactive ${cls}" href=${this.links.href(this.url(page))} aria-current=${ifDefined(ariaCurrent)}
            aria-label=${ifDefined(name)} @click=${click}>${content}</a>`;
    }
    return html`<button part="item" type="button" class="item interactive ${cls}" aria-disabled=${ifDefined(disabled ? "true" : void 0)}
      aria-current=${ifDefined(ariaCurrent)} aria-label=${ifDefined(name)} @click=${click}>${content}</button>`;
  }
  connectedCallback() {
    super.connectedCallback();
    this.fit.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.fit.disconnect();
    this.watched = [];
  }
  updated() {
    const rows = [...this.renderRoot.querySelectorAll(".row")];
    if (rows.length === this.watched.length && rows.every((r, i) => r === this.watched[i]))
      return;
    for (const r of this.watched)
      this.fit.unobserve(r);
    for (const r of rows)
      this.fit.observe(r);
    this.watched = rows;
  }
  /**
   * The largest form that fits: one step smaller while the shown row overflows, one step larger
   * while the next larger form (the probe out of view) fits. A change renders again, and the
   * observer measures the new rows, until the form is stable.
   */
  measure() {
    const shown = this.renderRoot.querySelector("nav > .row");
    if (!shown)
      return;
    const fits = (row) => !!row && row.scrollWidth <= this.clientWidth + 0.5;
    const probe = this.renderRoot.querySelector(".probe > .row");
    let form = this.form;
    if (!fits(shown))
      form = this.form === "full" ? "icons" : "compact";
    else if (probe && fits(probe))
      form = this.form === "compact" ? "icons" : "full";
    if (form === this.form)
      return;
    this.form = form;
    for (const f of ["icons", "compact"])
      this.internals.states[f === form ? "add" : "delete"](f);
  }
  get summary() {
    if (this.total == null)
      return "";
    const n = numberFormat(this.i18n.locale);
    const total = Math.max(0, this.total);
    if (total === 0)
      return this.i18n.t("paginationEmpty");
    const from = (this.current - 1) * this.pageSize + 1;
    const to = Math.min(this.current * this.pageSize, total);
    return this.i18n.t("paginationSummary", { from: n.format(from), to: n.format(to), total: n.format(total) });
  }
  /** The full form: previous, the pages, next. In the `icons` form previous and next show only their arrows. */
  renderFull(summary, single, icons = false) {
    const p = this.current;
    const n = numberFormat(this.i18n.locale);
    const previous = this.previousLabel || this.i18n.t("previousPage");
    const next = this.nextLabel || this.i18n.t("nextPage");
    return html`<div class="row">
      ${summary ? html`<span class="summary" part="summary">${summary}</span>` : nothing}
      ${single ? nothing : html`<ul part="list" class=${icons ? "icons" : ""}>
        <li>${icons ? this.control(p - 1, "previous", html`<bk-icon name="chevron-left"></bk-icon>`, previous) : this.control(p - 1, "previous", html`<bk-icon name="chevron-left"></bk-icon>${previous}`)}</li>
        ${repeat(this.items, (item) => item.key, (item) => item.page == null ? html`<li aria-hidden="true"><span part="ellipsis" class="ellipsis">…</span></li>` : html`<li>${this.control(item.page, "number", n.format(item.page), this.i18n.t("pageNumber", { page: n.format(item.page) }), item.page === p)}</li>`)}
        <li>${icons ? this.control(p + 1, "next", html`<bk-icon name="chevron-right"></bk-icon>`, next) : this.control(p + 1, "next", html`${next}<bk-icon name="chevron-right"></bk-icon>`)}</li>
      </ul>`}
    </div>`;
  }
  /** The compact form: previous and next as icons, the current page as text. */
  renderCompact(summary) {
    const p = this.current;
    const n = numberFormat(this.i18n.locale);
    return html`<div class="row">
      ${summary ? html`<span class="summary" part="summary">${summary}</span>` : nothing}
      <ul part="list" class="compact">
        <li>${this.control(p - 1, "previous", html`<bk-icon name="chevron-left"></bk-icon>`, this.previousLabel || this.i18n.t("previousPage"))}</li>
        <li><span class="status" part="status" aria-current="page">${this.i18n.t("pageOf", { page: n.format(p), pages: n.format(this.pageCount) })}</span></li>
        <li>${this.control(p + 1, "next", html`<bk-icon name="chevron-right"></bk-icon>`, this.nextLabel || this.i18n.t("nextPage"))}</li>
      </ul>
    </div>`;
  }
  render() {
    const summary = this.showSummary ? this.summary : "";
    const single = this.pageCount <= 1;
    if (single && !summary)
      return nothing;
    const form = single ? "full" : this.form;
    const shown = form === "compact" ? this.renderCompact(summary) : this.renderFull(summary, single, form === "icons");
    const probe = form === "compact" ? this.renderFull(summary, single, true) : form === "icons" ? this.renderFull(summary, single) : null;
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("pagination")}>
      ${shown}
      ${probe ? html`<div class="probe" inert>${probe}</div>` : nothing}
    </nav>`;
  }
}
define("bk-pagination", BkPagination);
export {
  BkPagination
};
//# sourceMappingURL=bk-pagination.js.map
