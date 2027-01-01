import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { announce } from "../internal/announcer.js";
import { emitDetail } from "../internal/events.js";
import { numberFormat } from "../internal/intl.js";
import { base } from "../internal/styles.js";
import { LoadMoreController } from "../internal/virtual.js";
import { LocalizeController } from "../i18n.js";
import "./bk-button.js";
import "../icons/set/refresh.js";
import "#bk/i18n/parts/en/components/bk-load-more.js";
import "#bk/i18n/parts/de/components/bk-load-more.js";
class BkLoadMore extends BkElement {
  static properties = {
    count: { type: Number },
    total: { type: Number },
    loading: { type: Boolean, reflect: true },
    complete: { type: Boolean, reflect: true },
    auto: { type: Boolean, reflect: true },
    error: {},
    label: {}
  };
  i18n = new LocalizeController(this);
  /** The button had the focus before the update that takes it away. */
  held = false;
  constructor() {
    super();
    this.count = 0;
    this.loading = false;
    this.complete = false;
    this.auto = false;
    new LoadMoreController(this, {
      sentinel: () => this.auto && !this.atEnd && !this.error ? this.renderRoot.querySelector(".end") : null,
      loading: () => this.loading,
      count: () => this.count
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
  get atEnd() {
    return this.complete || this.total !== void 0 && this.count >= this.total;
  }
  get text() {
    const n = numberFormat(this.i18n.locale, {});
    if (this.error)
      return this.error;
    if (this.atEnd)
      return this.i18n.t("loadMoreAll", { count: this.count, total: n.format(this.count) });
    return this.total === void 0 ? "" : this.i18n.t("loadMoreCount", { count: n.format(this.count), total: n.format(this.total) });
  }
  willUpdate() {
    this.held = this.hasUpdated && this.atEnd && !!this.renderRoot.querySelector("bk-button:focus-within");
  }
  updated(changed) {
    if (this.held)
      this.renderRoot.querySelector(".text")?.focus({ preventScroll: true });
    if (changed.get("count") !== void 0 || changed.has("error") && this.error) {
      if (this.text)
        announce(this.text);
    }
  }
  more = () => {
    if (!this.loading)
      emitDetail(this, "loadmore", { count: this.count }, true);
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
export {
  BkLoadMore
};
//# sourceMappingURL=bk-load-more.js.map
