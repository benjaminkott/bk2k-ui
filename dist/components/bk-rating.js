import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { registerSolidStar, starLayers, starShape, starStyles } from "../internal/stars.js";
import "./bk-icon.js";
import "../icons/set/star.js";
import "#bk/i18n/parts/en/components/bk-rating.js";
import "#bk/i18n/parts/de/components/bk-rating.js";
import "#bk/i18n/parts/load/components/bk-rating.js";
class BkRating extends LitElement {
  static properties = {
    value: { type: Number },
    max: { type: Number },
    icon: {},
    label: {},
    size: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.value = 0;
    this.max = 5;
    this.icon = "star";
    this.size = "md";
    registerSolidStar();
  }
  static styles = [base, starStyles, css`
    :host {
      display: inline-flex; vertical-align: top;
      --_bk-rating-size: var(--bk-rating-size, var(--bk-icon-md));
      --_bk-stars-empty: var(--bk-rating-empty, var(--bk-line-mid));
      --_bk-stars-filled: var(--bk-rating-fill, var(--bk-warning-solid));
    }
    :host([size="sm"]) { --_bk-rating-size: var(--bk-rating-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_bk-rating-size: var(--bk-rating-size, var(--bk-icon-lg)); }
    .stars { display: inline-flex; gap: var(--bk-rating-gap, var(--bk-space-0)); }
    .star { display: grid; flex: none; inline-size: var(--_bk-rating-size); block-size: var(--_bk-rating-size); --bk-icon-size: var(--_bk-rating-size); }
  `];
  get cap() {
    return Math.max(1, Math.floor(this.max) || 5);
  }
  /** The value inside 0 and `max`. */
  get shown() {
    return Number.isFinite(this.value) ? Math.min(this.cap, Math.max(0, this.value)) : 0;
  }
  render() {
    const cap = this.cap;
    const value = this.shown;
    const format = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 2 });
    const name = this.label || this.i18n.t("ratedOf", { value: format.format(value), max: format.format(cap) });
    const shape = starShape(this.icon);
    return html`<span class="stars" part="stars" role="img" aria-label=${name}>${Array.from({ length: cap }, (_, k) => html`<span class="star" part="star">${starLayers(shape, Math.max(0, Math.min(1, value - k)))}</span>`)}</span>`;
  }
}
define("bk-rating", BkRating);
export {
  BkRating
};
//# sourceMappingURL=bk-rating.js.map
