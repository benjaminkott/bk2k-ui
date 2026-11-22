import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base, controlIcon, interactive } from "../internal/styles.js";
import "./bk-icon.js";

/** Detail of the `select` event: the page the user asks for (1-based). */
export type PaginationSelectDetail = { page: number };

type Item = { key: string; page?: number };

const formats = new Map<string, Intl.NumberFormat>();
const numberFormat = (locale: string) => {
  let f = formats.get(locale);
  if (!f) formats.set(locale, (f = new Intl.NumberFormat(locale)));
  return f;
};

/**
 * Page navigation for a list or a table that shows one page at a time.
 *
 * ```html
 * <bk-pagination page="2" total="312" page-size="20" show-summary></bk-pagination>
 * <bk-pagination page="4" pages="12" href="?page={page}"></bk-pagination>
 * ```
 *
 * - **Pages**: `page` is the current page (1-based). The number of pages comes from `pages`, else
 *   from `total` (items) and `page-size` (default 10).
 * - **Buttons**: previous, next, the first and the last page, and `siblings` pages on each side of
 *   the current one (default 1). Gaps show an ellipsis. The number of buttons stays the same from
 *   page to page, so the buttons under the pointer do not move. The current page has
 *   `aria-current="page"`.
 * - **Links**: with `href` (a template such as `?page={page}`) every page is a real `<a>`.
 *   Without it the pages are buttons.
 * - **Choosing** a page fires a cancelable `select` (`detail.page`). Unless cancelled, `page`
 *   becomes that page and `change` fires; a link then navigates. Cancel it to route links
 *   in the app.
 * - `show-summary` adds the range of items before the buttons, for example "21–40 of 312"
 *   (needs `total`). Numbers are formatted with `Intl` in the element's language.
 * - The previous/next buttons at the first/last page stay focusable with `aria-disabled`, so the
 *   keyboard focus never drops to the page.
 * - With one page there is nothing to choose: only the summary shows (or nothing without it).
 * - **Narrow places**: the buttons stay in one row. While the row has no room for them, the
 *   compact form shows instead: previous and next as icons, and "Page 5 of 12" between them. The
 *   full form comes back when it fits again.
 *
 * Content without a surface: put it in a card footer or a `<bk-bar>` beside other controls.
 *
 * i18n keys: `pagination` (name of the landmark), `previousPage`, `nextPage`, `pageNumber`,
 * `pageOf` (the compact form), `paginationSummary`, `paginationEmpty`.
 *
 * @tag bk-pagination
 * @csspart nav - The `<nav>` landmark.
 * @csspart summary - The range of items (with `show-summary`).
 * @csspart list - The list of buttons.
 * @csspart item - Each page button or link, and the previous/next buttons.
 * @csspart ellipsis - A gap between page numbers.
 * @csspart status - The current page of the compact form ("Page 5 of 12").
 * @cssprop --bk-pagination-fg - Text colour of the buttons (default --bk-text).
 * @cssprop --bk-pagination-item-size - Height and minimum width of a button (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-pagination-item-pad - Inline padding of a button (default --bk-space-2).
 * @cssprop --bk-pagination-font-size - Font size of the buttons (default from `size`: --bk-text-sm|md|lg).
 * @cssprop --bk-pagination-weight - Font weight of the buttons (default --bk-control-weight, else --bk-weight-medium).
 * @cssprop --bk-pagination-radius - Corner radius of a button (default --bk-radius-control, else --bk-radius-md).
 * @cssprop --bk-pagination-gap - Space between the buttons (default --bk-space-1).
 * @cssprop --bk-pagination-hover - Button background on hover (default --bk-hover).
 * @cssprop --bk-pagination-current-bg - Background of the current page (default --bk-accent-soft).
 * @cssprop --bk-pagination-current-fg - Text colour of the current page (default --bk-accent-text).
 * @cssprop --bk-pagination-ellipsis-fg - Colour of the ellipsis (default --bk-text-muted).
 * @cssprop --bk-pagination-status-fg - Colour of the current page in the compact form (default --bk-text-muted).
 * @cssprop --bk-pagination-summary-fg - Colour of the summary (default --bk-text-muted).
 * @cssprop --bk-pagination-summary-size - Font size of the summary (default --bk-text-sm).
 * @cssprop --bk-pagination-summary-gap - Space between the summary and the buttons (default --bk-space-3).
 * @fires select - A page was chosen; `detail.page`. Bubbles, composed, cancelable: `preventDefault()` keeps `page` and stops the link.
 * @fires change - `page` changed by a choice.
 */
export class BkPagination extends LitElement {
  static properties = {
    page: { type: Number, reflect: true },
    total: { type: Number },
    pageSize: { type: Number, attribute: "page-size" },
    pages: { type: Number },
    siblings: { type: Number },
    href: {},
    size: { reflect: true },
    label: {},
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    showSummary: { type: Boolean, reflect: true, attribute: "show-summary" },
    compact: { state: true },
  };

  /** The current page, 1-based. */
  declare page: number;
  /** Number of items; with `page-size` it gives the number of pages and the summary. */
  declare total: number | undefined;
  /** Items per page (default 10). */
  declare pageSize: number;
  /** Number of pages; wins over `total` / `page-size`. */
  declare pages: number | undefined;
  /** Pages shown on each side of the current one (default 1). */
  declare siblings: number;
  /** Link template, e.g. `?page={page}`: renders links instead of buttons. */
  declare href: string | undefined;
  /** Height: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Name of the navigation landmark (default i18n `pagination`). */
  declare label: string | undefined;
  /** Text of the previous button (default i18n `previousPage`). */
  declare previousLabel: string | undefined;
  /** Text of the next button (default i18n `nextPage`). */
  declare nextLabel: string | undefined;
  /** Shows the range of items, e.g. "21–40 of 312" (needs `total`). */
  declare showSummary: boolean;
  /** The row has no room for the page buttons: the compact form shows. */
  private declare compact: boolean;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  /** Watches the room of the row and the width that the full form needs. */
  private fit = new ResizeObserver(() => this.measure());
  private watched: Element[] = [];

  constructor() {
    super();
    this.page = 1;
    this.pageSize = 10;
    this.siblings = 1;
    this.size = "md";
    this.showSummary = false;
    this.compact = false;
  }

  static styles = [base, controlIcon, interactive, css`
    :host {
      display: block; min-inline-size: 0;
      color: var(--bk-pagination-fg, var(--bk-text));
      --_h: var(--bk-pagination-item-size, var(--bk-control-md));
      --_fs: var(--bk-pagination-font-size, var(--bk-text-md));
    }
    :host([size="sm"]) {
      --_h: var(--bk-pagination-item-size, var(--bk-control-sm));
      --_fs: var(--bk-pagination-font-size, var(--bk-text-sm));
    }
    :host([size="lg"]) {
      --_h: var(--bk-pagination-item-size, var(--bk-control-lg));
      --_fs: var(--bk-pagination-font-size, var(--bk-text-lg));
    }
    /* One row. The full form does not wrap: its width says if it fits. The compact form may wrap its summary. */
    .row { display: flex; align-items: center; gap: var(--bk-pagination-summary-gap, var(--bk-space-3)); }
    :host(:state(compact)) nav > .row { flex-wrap: wrap; }
    /* The compact form keeps the full form at hand, out of view: it holds the width the row needs, so a
       pagination that is as wide as its content can grow back. */
    .probe { block-size: 0; overflow: clip; visibility: hidden; }
    .probe > .row { inline-size: max-content; }
    .status { padding-inline: var(--bk-space-1); color: var(--bk-pagination-status-fg, var(--bk-text-muted)); font-size: var(--_fs); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .compact .previous, .compact .next { padding: 0; }
    .summary {
      color: var(--bk-pagination-summary-fg, var(--bk-text-muted)); font-size: var(--bk-pagination-summary-size, var(--bk-text-sm));
      font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    ul { display: flex; align-items: center; gap: var(--bk-pagination-gap, var(--bk-space-1)); margin: 0; padding: 0; list-style: none; }
    li { display: flex; }
    .item, .ellipsis {
      display: inline-flex; align-items: center; justify-content: center; gap: var(--bk-space-1);
      min-inline-size: var(--_h); block-size: var(--_h); margin: 0;
      font: inherit; font-size: var(--_fs); line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .item {
      --_hover: var(--bk-pagination-hover, var(--bk-hover));
      padding: 0 var(--bk-pagination-item-pad, var(--bk-space-2));
      border: var(--bk-border-width) solid transparent;
      border-radius: var(--bk-pagination-radius, var(--bk-radius-control, var(--bk-radius-md)));
      background: none; color: inherit; text-decoration: none; user-select: none;
      font-weight: var(--bk-pagination-weight, var(--bk-control-weight, var(--bk-weight-medium)));
    }
    .item[aria-current="page"] {
      --_hover: var(--bk-pagination-current-bg, var(--bk-accent-soft));
      background: var(--bk-pagination-current-bg, var(--bk-accent-soft)); color: var(--bk-pagination-current-fg, var(--bk-accent-text));
    }
    /* The icon's glyph has inner space: the padding on its side gives that back. */
    .previous { padding-inline-start: var(--bk-space-1); }
    .next { padding-inline-end: var(--bk-space-1); }
    bk-icon { --bk-icon-size: var(--_icon); }
    :host(:dir(rtl)) bk-icon { scale: -1 1; }
    .ellipsis { color: var(--bk-pagination-ellipsis-fg, var(--bk-text-muted)); }
    @media (forced-colors: active) {
      .item[aria-current="page"] { border-color: Highlight; }
    }
  `];

  /** Number of pages (at least 1). */
  get pageCount() {
    if (this.pages && this.pages > 0) return Math.floor(this.pages);
    if (this.total != null && this.pageSize > 0) return Math.max(1, Math.ceil(this.total / this.pageSize));
    return 1;
  }

  /** `page`, kept inside 1…pageCount. */
  private get current() {
    return Math.min(Math.max(1, Math.floor(this.page) || 1), this.pageCount);
  }

  /** First, last, the window around the current page, and gaps; a constant count once pages exceed it. */
  private get items(): Item[] {
    const count = this.pageCount;
    const s = Math.max(0, Math.floor(this.siblings));
    const slots = 2 * s + 5;
    const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ key: String(from + i), page: from + i }));
    if (count <= slots) return range(1, count);
    const p = this.current;
    const first = { key: "1", page: 1 };
    const last = { key: String(count), page: count };
    if (p - s <= 3) return [...range(1, slots - 2), { key: "gap-end" }, last];
    if (p + s >= count - 2) return [first, { key: "gap-start" }, ...range(count - slots + 3, count)];
    return [first, { key: "gap-start" }, ...range(p - s, p + s), { key: "gap-end" }, last];
  }

  private url(page: number) {
    return this.href?.replaceAll("{page}", String(page));
  }

  private choose(e: MouseEvent, page: number) {
    // A modified click on a link opens a tab or window: leave it to the browser.
    if (this.href && (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;
    if (page < 1 || page > this.pageCount) {
      e.preventDefault();
      return;
    }
    if (page === this.current) return;
    if (!emitDetail<PaginationSelectDetail>(this, "select", { page }, true)) {
      e.preventDefault();
      return;
    }
    this.page = page;
    emit(this, "change");
  }

  private control(page: number, cls: string, content: TemplateResult | string, name?: string, current = false) {
    const disabled = page < 1 || page > this.pageCount;
    const click = (e: MouseEvent) => this.choose(e, page);
    const ariaCurrent = current ? "page" : undefined;
    if (this.href) {
      return disabled
        ? html`<a part="item" class="item interactive ${cls}" role="link" aria-disabled="true" aria-label=${ifDefined(name)}>${content}</a>`
        : html`<a part="item" class="item interactive ${cls}" href=${this.url(page)!} aria-current=${ifDefined(ariaCurrent)}
            aria-label=${ifDefined(name)} @click=${click}>${content}</a>`;
    }
    return html`<button part="item" type="button" class="item interactive ${cls}" aria-disabled=${ifDefined(disabled ? "true" : undefined)}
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

  protected updated() {
    // The width that the full form needs changes with its content: watch the row that holds it.
    const rows = [...this.renderRoot.querySelectorAll(".row")];
    if (rows.length === this.watched.length && rows.every((r, i) => r === this.watched[i])) return;
    for (const r of this.watched) this.fit.unobserve(r);
    for (const r of rows) this.fit.observe(r);
    this.watched = rows;
  }

  /** Compact while the full form is wider than the room of the element. */
  private measure() {
    const full = this.renderRoot.querySelector<HTMLElement>(this.compact ? ".probe > .row" : "nav > .row");
    if (!full) return;
    this.compact = full.scrollWidth > this.clientWidth + 0.5;
    this.internals.states[this.compact ? "add" : "delete"]("compact");
  }

  private get summary() {
    if (this.total == null) return "";
    const n = numberFormat(this.i18n.locale);
    const total = Math.max(0, this.total);
    if (total === 0) return this.i18n.t("paginationEmpty");
    const from = (this.current - 1) * this.pageSize + 1;
    const to = Math.min(this.current * this.pageSize, total);
    return this.i18n.t("paginationSummary", { from: n.format(from), to: n.format(to), total: n.format(total) });
  }

  /** The full form: previous, the pages, next. */
  private renderFull(summary: string, single: boolean) {
    const p = this.current;
    const n = numberFormat(this.i18n.locale);
    return html`<div class="row">
      ${summary ? html`<span class="summary" part="summary">${summary}</span>` : nothing}
      ${single ? nothing : html`<ul part="list">
        <li>${this.control(p - 1, "previous", html`<bk-icon name="chevron-left"></bk-icon>${this.previousLabel || this.i18n.t("previousPage")}`)}</li>
        ${repeat(this.items, (item) => item.key, (item) => item.page == null
          ? html`<li aria-hidden="true"><span part="ellipsis" class="ellipsis">…</span></li>`
          : html`<li>${this.control(item.page, "number", n.format(item.page), this.i18n.t("pageNumber", { page: n.format(item.page) }), item.page === p)}</li>`)}
        <li>${this.control(p + 1, "next", html`${this.nextLabel || this.i18n.t("nextPage")}<bk-icon name="chevron-right"></bk-icon>`)}</li>
      </ul>`}
    </div>`;
  }

  /** The compact form: previous and next as icons, the current page as text. */
  private renderCompact(summary: string) {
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
    if (single && !summary) return nothing;
    const compact = this.compact && !single;
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("pagination")}>
      ${compact ? this.renderCompact(summary) : this.renderFull(summary, single)}
      ${compact ? html`<div class="probe" inert>${this.renderFull(summary, single)}</div>` : nothing}
    </nav>`;
  }
}

define("bk-pagination", BkPagination);

declare global {
  interface HTMLElementTagNameMap { "bk-pagination": BkPagination; }
}
