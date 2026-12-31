import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { DATE_ONLY } from "../internal/intl.js";
import { base } from "../internal/styles.js";
import { formatDateTime, toDate } from "../format.js";
class BkTime extends BkElement {
  static properties = {
    datetime: {},
    dateStyle: { attribute: "date-style" },
    timeStyle: { attribute: "time-style" },
    timeZone: { attribute: "time-zone" },
    zoned: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.zoned = false;
  }
  static styles = [base, css`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
  /** The text, the tooltip and the machine-readable date; undefined when the element cannot format them. */
  formatted() {
    const { datetime } = this;
    const d = toDate(datetime);
    if (!d)
      return void 0;
    const locale = this.i18n.locale;
    const dateStyle = this.dateStyle || void 0;
    const timeStyle = this.timeStyle || void 0;
    try {
      if (typeof datetime === "string" && DATE_ONLY.test(datetime))
        return {
          iso: datetime,
          title: formatDateTime(d, { locale, dateStyle: "full", timeZone: "UTC" }),
          text: formatDateTime(d, { locale, dateStyle: dateStyle ?? "medium", timeZone: "UTC" })
        };
      const timeZone = this.timeZone || void 0;
      const named = timeStyle === "long" || timeStyle === "full";
      return {
        iso: d.toISOString(),
        title: formatDateTime(d, { locale, dateStyle: "full", timeStyle: "long", timeZone }),
        text: formatDateTime(d, {
          locale,
          timeZone,
          ...dateStyle || timeStyle ? { dateStyle, timeStyle } : { dateStyle: "medium", timeStyle: "short" },
          timeZoneName: this.zoned && !named ? "short" : void 0
        })
      };
    } catch {
      return void 0;
    }
  }
  render() {
    const f = this.formatted();
    return f ? html`<time part="time" dir="auto" datetime=${f.iso} title=${f.title}>${f.text}</time>` : html`<slot></slot>`;
  }
}
define("bk-time", BkTime);
export {
  BkTime
};
//# sourceMappingURL=bk-time.js.map
