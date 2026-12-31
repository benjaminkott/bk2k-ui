import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { shortens } from "../internal/delta.js";
import { base, srOnly } from "../internal/styles.js";
import { formatNumber } from "../format.js";

/** The number of an attribute. An empty attribute has no number (`Number("")` is 0). */
const toNumber = (value: string | null) => value === null || !value.trim() ? undefined : Number(value);

/**
 * A number, a percentage, an amount of money or a measure, in the locale the element renders in (closest `lang`).
 *
 * ```html
 * <bk-number value="12400"></bk-number>                           "12,400"
 * <bk-number value="0.463" percent digits="1"></bk-number>        "46.3%"
 * <bk-number value="19.9" currency="EUR"></bk-number>             "€19.90"
 * <bk-number value="12" unit="kilometer"></bk-number>             "12 km"
 * <bk-number value="12400" notation="compact"></bk-number>        "12.4K"
 * ```
 *
 * `percent` multiplies by 100: 0.46 is "46%". `currency` takes an ISO 4217 code, `unit` a unit of `Intl.NumberFormat`
 * (`kilometer`, `celsius`, `kilometer-per-hour`). Use one of the three. `digits` sets the number of decimals.
 *
 * `notation="compact"` shortens a number from 10,000. The exact number is the tooltip and the text for screen readers.
 *
 * The element renders a `<data value>` with its own writing direction. Content in the default slot shows while `value`
 * is missing or not a number, and for an unknown currency or unit.
 *
 * `bk-delta` shows a change, and `bk-stat` a figure with a label. `formatNumber` in `src/format.ts` is the same
 * formatting as a function.
 *
 * @slot - Fallback text for a missing or invalid number, currency or unit.
 * @csspart number - The `<data>` element.
 *
 * @tag bk-number
 * @a11y Screen readers announce the exact number, also with `notation="compact"`.
 */
export class BkNumber extends BkElement {
  static properties = {
    value: { converter: toNumber },
    percent: { type: Boolean, reflect: true },
    currency: {},
    unit: {},
    digits: { converter: toNumber },
    notation: { reflect: true, useDefault: true },
  };

  /** The number. */
  declare value: number | undefined;
  /** The number is a share: 0.46 shows "46%". */
  declare percent: boolean;
  /** Currency code (`EUR`, `USD`): the number is an amount of money. */
  declare currency: string | undefined;
  /** Unit of `Intl.NumberFormat` (`kilometer`, `celsius`, `kilometer-per-hour`): the number is a measure. */
  declare unit: string | undefined;
  /** The number of decimals (0 to 20). Default: as many as the number has, at most 3; a currency its own number, a percentage 0. */
  declare digits: number | undefined;
  /** `standard` (default) shows the full number; `compact` shortens from 10,000 (12.4K). */
  declare notation: "standard" | "compact";

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.percent = false;
    this.notation = "standard";
  }

  static styles = [base, srOnly, css`
    :host { display: inline; }
    data { font-variant-numeric: tabular-nums; }
  `];

  /** The exact text and the short one; undefined when the element cannot format the number. */
  private formatted() {
    const { value, digits } = this;
    if (value === undefined || value === null || !Number.isFinite(value)) return undefined;
    const locale = this.i18n.locale;
    const style: Intl.NumberFormatOptions = this.currency ? { style: "currency", currency: this.currency }
      : this.unit ? { style: "unit", unit: this.unit }
      : this.percent ? { style: "percent" } : {};
    const fixed = digits === undefined || digits === null ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits };
    try {
      return {
        exact: formatNumber(value, { locale, ...style, ...fixed }),
        short: !this.percent && shortens(value, this.notation === "compact")
          ? formatNumber(value, { locale, ...style, notation: "compact", maximumFractionDigits: 1, ...fixed }) : undefined,
      };
    } catch {
      return undefined; // Intl throws for an unknown currency or unit
    }
  }

  render() {
    const f = this.formatted();
    if (!f) return html`<slot></slot>`;
    return html`<data part="number" dir="auto" value=${String(this.value)} title=${f.short ? f.exact : nothing}>${f.short
      ? html`<span aria-hidden="true">${f.short}</span><span class="sr-only">${f.exact}</span>` : f.exact}</data>`;
  }
}

define("bk-number", BkNumber);

declare global {
  interface HTMLElementTagNameMap { "bk-number": BkNumber; }
}
