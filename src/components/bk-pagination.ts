import { css, html, nothing, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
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
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/delete.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-pagination.js";
import "#bk/i18n/parts/de/components/bk-pagination.js";
import "#bk/i18n/parts/load/components/bk-pagination.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

/** Detail of the `select` event: the page the user asks for (1-based). */
export type PaginationSelectDetail = { page: number };
/** The detail of `change`: the page that is current now. */
export type PaginationChangeDetail = { page: number };

type Item = { key: string; page?: number };
/** How much room the row has: all buttons with text, the arrows without text, or the compact form. */
type Form = "full" | "icons" | "compact";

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
 * - **Choosing** a page fires a cancelable `select` (`detail.page`, the chosen page). If no
 *   listener cancels it, `page` becomes that page and `change` fires (`detail.page`, the new page).
 *   A link then navigates. Cancel `select` to route links in the app.
 * - `show-summary` adds the range of items, for example "21–40 of 312" (needs `total`). The summary is
 *   at the start and the buttons are at the end, across the width of the element. The element formats
 *   numbers with `Intl` in its language.
 * - The previous/next buttons at the first/last page stay focusable with `aria-disabled`, so the
 *   keyboard focus is not lost to the page.
 * - With one page there is nothing to choose: only the summary shows (or nothing without it).
 * - **Narrow places**: the buttons stay in one row. While the row is too narrow for them, it changes
 *   in two steps. First previous and next lose their text and show only their arrows (the text
 *   stays their name). Then the compact form shows: the arrows and "Page 5 of 12" between them.
 *   Each step reverses when the row is wide enough again.
 * - **Items per page** is not an option of this element: put a `<bk-select>` beside it in a
 *   `<bk-bar>` and set `page-size` in its `change`.
 *
 * Role: content without a surface. Put it in a card footer or a `<bk-bar>` beside other controls.
 *
 * After the user chooses a page, a polite live region announces "Page 3 of 12" (i18n `pageOf`).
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
 * @fires {CustomEvent<PaginationSelectDetail>} select - The user chooses a page; `detail.page`. Bubbles, composed, cancelable: `preventDefault()` leaves `page` unchanged and stops the link.
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @fires {CustomEvent<PaginationChangeDetail>} change - `page` changes after a choice; `detail.page` is the new page. Bubbles.
 * @a11y A `<nav>` landmark with a name (`label`, else "Pagination"). The current page has `aria-current="page"`. Previous and next stay focusable with `aria-disabled` on the first and the last page. A live region announces the new page after a choice.
 */
export class BkPagination extends BkElement {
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
    form: { state: true },
  };

  /** The current page, 1-based. */
  declare page: number;
  /** Number of items; with `page-size` it determines the number of pages and the summary. */
  declare total: number | undefined;
  /** Items per page (default 10). */
  declare pageSize: number;
  /** Number of pages; has priority over `total` / `page-size`. */
  declare pages: number | undefined;
  /** Pages shown on each side of the current one (default 1). */
  declare siblings: number;
  /** Link template, for example `?page={page}`: renders links instead of buttons. */
  declare href: string | undefined;
  /** Height: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Name of the navigation landmark (default i18n `pagination`). */
  declare label: string | undefined;
  /** Text of the previous button (default i18n `previousPage`). */
  declare previousLabel: string | undefined;
  /** Text of the next button (default i18n `nextPage`). */
  declare nextLabel: string | undefined;
  /** Shows the range of items, for example "21–40 of 312" (needs `total`). */
  declare showSummary: boolean;
  /** The form that fits the room of the row. */
  private declare form: Form;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  /** Watches the room of the row and the width that the full form needs. */
  private fit = resizeObserver(() => this.measure());
  private watched: Element[] = [];

  private links = new LinkController(this);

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
    emitDetail<PaginationChangeDetail>(this, "change", { page });
    const n = numberFormat(this.i18n.locale);
    announce(this.i18n.t("pageOf", { page: n.format(page), pages: n.format(this.pageCount) }));
  }

  private control(page: number, cls: string, content: TemplateResult | string, name?: string, current = false) {
    const disabled = page < 1 || page > this.pageCount;
    // The link fires `navigate` after `select`: a cancelled `select` stops the link, and then `navigate` does not fire.
    const click = (e: MouseEvent) => { this.choose(e, page); if (this.href) this.links.click(e); };
    const ariaCurrent = current ? "page" : undefined;
    if (this.href) {
      return disabled
        ? html`<a part="item" class="item interactive ${cls}" role="link" aria-disabled="true" aria-label=${ifDefined(name)}>${content}</a>`
        : html`<a part="item" class="item interactive ${cls}" href=${this.links.href(this.url(page)!)} aria-current=${ifDefined(ariaCurrent)}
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

  /**
   * The largest form that fits: one step smaller while the shown row overflows, one step larger
   * while the next larger form (the probe out of view) fits. A change renders again, and the
   * observer measures the new rows, until the form is stable.
   */
  private measure() {
    const shown = this.renderRoot.querySelector<HTMLElement>("nav > .row");
    if (!shown) return;
    const fits = (row: Element | null) => !!row && row.scrollWidth <= this.clientWidth + 0.5;
    const probe = this.renderRoot.querySelector(".probe > .row");
    let form = this.form;
    if (!fits(shown)) form = this.form === "full" ? "icons" : "compact";
    else if (probe && fits(probe)) form = this.form === "compact" ? "icons" : "full";
    if (form === this.form) return;
    this.form = form;
    for (const f of ["icons", "compact"] as const) this.internals.states[f === form ? "add" : "delete"](f);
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

  /** The full form: previous, the pages, next. In the `icons` form previous and next show only their arrows. */
  private renderFull(summary: string, single: boolean, icons = false) {
    const p = this.current;
    const n = numberFormat(this.i18n.locale);
    const previous = this.previousLabel || this.i18n.t("previousPage");
    const next = this.nextLabel || this.i18n.t("nextPage");
    return html`<div class="row">
      ${summary ? html`<span class="summary" part="summary">${summary}</span>` : nothing}
      ${single ? nothing : html`<ul part="list" class=${icons ? "icons" : ""}>
        <li>${icons
          ? this.control(p - 1, "previous", html`<bk-icon name="chevron-left"></bk-icon>`, previous)
          : this.control(p - 1, "previous", html`<bk-icon name="chevron-left"></bk-icon>${previous}`)}</li>
        ${repeat(this.items, (item) => item.key, (item) => item.page == null
          ? html`<li aria-hidden="true"><span part="ellipsis" class="ellipsis">…</span></li>`
          : html`<li>${this.control(item.page, "number", n.format(item.page), this.i18n.t("pageNumber", { page: n.format(item.page) }), item.page === p)}</li>`)}
        <li>${icons
          ? this.control(p + 1, "next", html`<bk-icon name="chevron-right"></bk-icon>`, next)
          : this.control(p + 1, "next", html`${next}<bk-icon name="chevron-right"></bk-icon>`)}</li>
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
    const form: Form = single ? "full" : this.form;
    const shown = form === "compact" ? this.renderCompact(summary) : this.renderFull(summary, single, form === "icons");
    // The next larger form, out of view: it says when there is room for it again.
    const probe = form === "compact" ? this.renderFull(summary, single, true) : form === "icons" ? this.renderFull(summary, single) : null;
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("pagination")}>
      ${shown}
      ${probe ? html`<div class="probe" inert>${probe}</div>` : nothing}
    </nav>`;
  }
}

define("bk-pagination", BkPagination);

declare global {
  interface HTMLElementTagNameMap { "bk-pagination": BkPagination; }
}
