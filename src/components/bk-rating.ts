import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { registerSolidStar, starLayers, starShape, starStyles } from "../internal/stars.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/star.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-rating.js";
import "#bk/i18n/parts/de/components/bk-rating.js";
import "#bk/i18n/parts/load/components/bk-rating.js";
// end of texts

/**
 * A rating to read: a row of stars that shows a value, for example the average of the reviews in a row of proof
 * points. It is a display, not a field: it has no label and no form value, and it cannot receive focus.
 *
 * ```html
 * <span slot="proof"><bk-rating value="4.8" size="sm"></bk-rating>4.8 from 9,400 reviews</span>
 * ```
 *
 * The stars show the exact value: 4.8 fills the fifth star to 80 percent. The element is inline with the
 * text around it. Write the number in the text beside it when the reader needs the number.
 *
 * To let the user choose a rating, use `<bk-input-rating>`.
 *
 * i18n key: `ratedOf` (the accessible name, "Rated {value} out of {max}"); `label` replaces it on one instance.
 *
 * @csspart stars - The row of stars (`role="img"`).
 * @csspart star - One star.
 * @cssprop --bk-rating-size - Size of a star (default from `size`: --bk-icon-sm, --bk-icon-md, --bk-icon-lg).
 * @cssprop --bk-rating-gap - Space between the stars (default --bk-space-0).
 * @cssprop --bk-rating-empty - Colour of an empty star (default --bk-line-mid).
 * @cssprop --bk-rating-fill - Colour of the filled part (default --bk-warning-solid).
 *
 * @tag bk-rating
 * @a11y The stars are one image. Its name says the value in words ("Rated 4.8 out of 5"). The element cannot receive focus.
 */
export class BkRating extends BkElement {
  static properties = {
    value: { type: Number },
    max: { type: Number },
    icon: {},
    label: {},
    size: { reflect: true, useDefault: true },
  };

  /** The value to show, from 0 to `max`. Fractions fill a part of a star. */
  declare value: number;
  /** Number of stars (default 5). */
  declare max: number;
  /** Registry icon of the star (default `star`). The element draws `<icon>-filled` when it is registered. */
  declare icon: string;
  /** The accessible name, instead of the i18n text "Rated {value} out of {max}". */
  declare label: string | undefined;
  /** `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";

  private readonly i18n = new LocalizeController(this);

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

  private get cap() { return Math.max(1, Math.floor(this.max) || 5); }

  /** The value inside 0 and `max`. */
  private get shown() {
    return Number.isFinite(this.value) ? Math.min(this.cap, Math.max(0, this.value)) : 0;
  }

  render() {
    const cap = this.cap;
    const value = this.shown;
    const format = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 2 });
    const name = this.label || this.i18n.t("ratedOf", { value: format.format(value), max: format.format(cap) });
    const shape = starShape(this.icon);
    return html`<span class="stars" part="stars" role="img" aria-label=${name}>${Array.from({ length: cap }, (_, k) =>
      html`<span class="star" part="star">${starLayers(shape, Math.max(0, Math.min(1, value - k)))}</span>`)}</span>`;
  }
}

define("bk-rating", BkRating);

declare global {
  interface HTMLElementTagNameMap { "bk-rating": BkRating; }
}
