import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { shortens } from "../internal/delta.js";
import { base, srOnly } from "../internal/styles.js";
import { formatNumber } from "../format.js";
const toNumber = (value) => value === null || !value.trim() ? void 0 : Number(value);
class BkNumber extends BkElement {
  static properties = {
    value: { converter: toNumber },
    percent: { type: Boolean, reflect: true },
    currency: {},
    unit: {},
    digits: { converter: toNumber },
    notation: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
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
  formatted() {
    const { value, digits } = this;
    if (value === void 0 || value === null || !Number.isFinite(value))
      return void 0;
    const locale = this.i18n.locale;
    const style = this.currency ? { style: "currency", currency: this.currency } : this.unit ? { style: "unit", unit: this.unit } : this.percent ? { style: "percent" } : {};
    const fixed = digits === void 0 || digits === null ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits };
    try {
      return {
        exact: formatNumber(value, { locale, ...style, ...fixed }),
        short: !this.percent && shortens(value, this.notation === "compact") ? formatNumber(value, { locale, ...style, notation: "compact", maximumFractionDigits: 1, ...fixed }) : void 0
      };
    } catch {
      return void 0;
    }
  }
  render() {
    const f = this.formatted();
    if (!f)
      return html`<slot></slot>`;
    return html`<data part="number" dir="auto" value=${String(this.value)} title=${f.short ? f.exact : nothing}>${f.short ? html`<span aria-hidden="true">${f.short}</span><span class="sr-only">${f.exact}</span>` : f.exact}</data>`;
  }
}
define("bk-number", BkNumber);
export {
  BkNumber
};
//# sourceMappingURL=bk-number.js.map
