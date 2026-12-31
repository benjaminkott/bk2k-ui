import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { announce } from "../internal/announcer.js";
import { emitDetail } from "../internal/events.js";
import { numberFormat } from "../internal/intl.js";
import { base } from "../internal/styles.js";
import { LoadMoreController, type LoadMoreDetail } from "../internal/virtual.js";
import { LocalizeController } from "../i18n.js";
export type { LoadMoreDetail } from "../internal/virtual.js";
import "./bk-button.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/refresh.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-load-more.js";
import "#bk/i18n/parts/de/components/bk-load-more.js";
// end of texts

/**
 * The end of a list or a grid that loads in parts: how much is there, how much there is, and the button that loads the next part.
 * Put it after the content, in the same container.
 *
 * ```html
 * <bk-grid>…</bk-grid>
 * <bk-load-more count="48" total="120"></bk-load-more>
 * ```
 *
 * - The app listens to `loadmore`, sets `loading`, appends the entries and sets the new `count`. Then it removes `loading`.
 * - `auto` loads the next part when the end comes into view. The button stays: it is the way for the keyboard, and it works when the
 *   page is too short to scroll. Do not use `auto` on a page whose footer the user needs.
 * - Without `total` the element shows no numbers. Set `complete` when there is nothing more.
 * - `error` says why the last part did not come. The button then tries again, and `auto` waits for the user.
 * - At the end it says that all entries are there. The button goes.
 *
 * `bk-table`, `bk-tree` and `bk-listbox` load more by themselves. For pages with numbers use `<bk-pagination>`.
 *
 * i18n keys: `loadMore`, `loadMoreCount`, `loadMoreAll`, `loadMoreRetry`.
 *
 * @tag bk-load-more
 * @csspart base - The box around the button and the text.
 * @csspart text - The text with the numbers.
 * @csspart button - The button.
 * @cssprop --bk-load-more-line - Colour of the line beside the button (default --bk-line).
 * @cssprop --bk-load-more-gap - Space between the parts (default --bk-space-1-5).
 * @cssprop --bk-load-more-padding - Space above and below (default --bk-space-4).
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the user presses the button, or when the end comes into view with `auto`. Cancelable: with `auto`, cancel it when nothing can load now.
 * @a11y The button has its text as the name. While a part loads, the button is busy and keeps the focus. The element announces the new numbers, the end and an error politely. When the button goes, the focus moves to the text.
 */
export class BkLoadMore extends BkElement {
  static properties = {
    count: { type: Number },
    total: { type: Number },
    loading: { type: Boolean, reflect: true },
    complete: { type: Boolean, reflect: true },
    auto: { type: Boolean, reflect: true },
    error: {},
    label: {},
  };

  /** How many entries are loaded. */
  declare count: number;
  /** How many entries there are. Without it, set `complete` at the end. */
  declare total: number | undefined;
  /** The next part loads now. */
  declare loading: boolean;
  /** Nothing more to load. With `total` the element knows it by itself. */
  declare complete: boolean;
  /** Loads the next part when the end comes into view. */
  declare auto: boolean;
  /** Why the last part did not load. */
  declare error: string | undefined;
  /** Text of the button (default: i18n `loadMore`). */
  declare label: string | undefined;

  private i18n = new LocalizeController(this);
  /** The button had the focus before the update that takes it away. */
  private held = false;

  constructor() {
    super();
    this.count = 0;
    this.loading = false;
    this.complete = false;
    this.auto = false;
    new LoadMoreController(this, {
      sentinel: () => (this.auto && !this.atEnd && !this.error ? this.renderRoot.querySelector(".end") : null),
      loading: () => this.loading,
      count: () => this.count,
    });
  }

  static styles = [base, css`
    :host { display: block; }
    .box { display: grid; justify-items: center; gap: var(--bk-load-more-gap, var(--bk-space-1-5)); padding-block: var(--bk-load-more-padding, var(--bk-space-4)); text-align: center; }
    /* The line ends the content. The button, or the text at the end, sits on it. */
    .row { inline-size: 100%; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--bk-space-3); min-block-size: var(--bk-control-sm); }
    .row::before, .row::after { content: ""; border-block-start: var(--bk-border-width) solid var(--bk-load-more-line, var(--bk-line)); }
    .text { font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); color: var(--bk-text-muted); font-variant-numeric: tabular-nums; }
    .text.error { color: var(--bk-danger-text); }
    .text:focus { outline: none; }
  `];

  private get atEnd() { return this.complete || (this.total !== undefined && this.count >= this.total); }

  private get text() {
    const n = numberFormat(this.i18n.locale, {});
    if (this.error) return this.error;
    if (this.atEnd) return this.i18n.t("loadMoreAll", { count: this.count, total: n.format(this.count) });
    return this.total === undefined ? "" : this.i18n.t("loadMoreCount", { count: n.format(this.count), total: n.format(this.total) });
  }

  protected willUpdate() {
    this.held = this.hasUpdated && this.atEnd && !!this.renderRoot.querySelector("bk-button:focus-within");
  }

  protected updated(changed: PropertyValues<this>) {
    if (this.held) this.renderRoot.querySelector<HTMLElement>(".text")?.focus({ preventScroll: true });
    // The first numbers are a part of the page. A later one is news.
    if (changed.get("count") !== undefined || (changed.has("error") && this.error)) { if (this.text) announce(this.text); }
  }

  private more = () => {
    if (!this.loading) emitDetail<LoadMoreDetail>(this, "loadmore", { count: this.count }, true);
  };

  render() {
    const end = this.atEnd, text = this.text;
    const line = text ? html`<div class="text ${this.error ? "error" : ""}" part="text" tabindex="-1">${text}</div>` : nothing;
    return html`<div class="box" part="base">
      <div class="end" aria-hidden="true"></div>
      <div class="row">${end ? line : html`<bk-button part="button" variant="outline" size="sm" icon=${this.error ? "refresh" : nothing} ?loading=${this.loading} @click=${this.more}>${this.error ? this.i18n.t("loadMoreRetry") : this.label || this.i18n.t("loadMore")}</bk-button>`}</div>
      ${end ? nothing : line}
    </div>`;
  }
}

define("bk-load-more", BkLoadMore);

declare global {
  interface HTMLElementTagNameMap { "bk-load-more": BkLoadMore; }
}
