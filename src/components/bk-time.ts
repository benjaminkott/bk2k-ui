import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { DATE_ONLY } from "../internal/intl.js";
import { base } from "../internal/styles.js";
import { formatDateTime, toDate, type DateInput } from "../format.js";

/**
 * An absolute date, a time, or both, in the zone of the browser and in the locale the element renders in (closest
 * `lang`). A server writes the time in UTC, and each reader sees the local time. Hover shows the full date and time
 * with the zone.
 *
 * ```html
 * <bk-time datetime="2026-12-16T12:48:08Z"></bk-time>                       "16 Dec 2026, 13:48"
 * <bk-time datetime="2026-12-16T12:48:08Z" date-style="long"></bk-time>     "16 December 2026"
 * <bk-time datetime="2026-12-16T12:48:08Z" time-style="medium"></bk-time>   "13:48:08"
 * <bk-time datetime="2026-12-16T12:48:08Z" zoned></bk-time>                 "16 Dec 2026, 13:48 CET"
 * ```
 *
 * `date-style` and `time-style` are the styles of `Intl.DateTimeFormat`. With only one of them, the element shows only
 * the date or only the time. Without both, it shows a medium date and a short time.
 *
 * A value without a time (`2026-12-16`) is a calendar day. The element shows this day in every zone, without a time
 * and without a zone: `time-style`, `time-zone` and `zoned` do not apply. A date-time needs `Z` or an offset
 * (`+01:00`). Without one, the browser reads it as its own local time.
 *
 * The element renders a `<time datetime>` with its own writing direction. Content in the default slot shows while
 * `datetime` is missing or invalid, and for an unknown zone or style. Put the UTC text of the server there.
 *
 * `bk-time-relative` writes "3 minutes ago". `formatDateTime` in `src/format.ts` is the same formatting as a function.
 *
 * @slot - Fallback text for a missing or invalid date, zone or style.
 * @csspart time - The `<time>` element.
 *
 * @tag bk-time
 */
export class BkTime extends BkElement {
  static properties = {
    datetime: {},
    dateStyle: { attribute: "date-style" },
    timeStyle: { attribute: "time-style" },
    timeZone: { attribute: "time-zone" },
    zoned: { type: Boolean, reflect: true },
  };

  /** The date: an ISO string (attribute), or a Date / epoch ms (property). A string without a time is a calendar day. */
  declare datetime: DateInput | undefined;
  /** The date in the style of `Intl`: `short` "16/12/2026", `medium` "16 Dec 2026", `long` "16 December 2026", `full` with the weekday. */
  declare dateStyle: "short" | "medium" | "long" | "full" | undefined;
  /** The time in the style of `Intl`: `short` "13:48", `medium` "13:48:08", `long` "13:48:08 CET", `full` with the long name of the zone. */
  declare timeStyle: "short" | "medium" | "long" | "full" | undefined;
  /** IANA time zone (`Europe/Berlin`, `UTC`). Default: the zone of the browser. */
  declare timeZone: string | undefined;
  /** Shows the short name of the zone after the time ("CET", "GMT+1"). */
  declare zoned: boolean;

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.zoned = false;
  }

  static styles = [base, css`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];

  /** The text, the tooltip and the machine-readable date; undefined when the element cannot format them. */
  private formatted() {
    const { datetime } = this;
    const d = toDate(datetime);
    if (!d) return undefined;
    const locale = this.i18n.locale;
    const dateStyle = this.dateStyle || undefined;
    const timeStyle = this.timeStyle || undefined;
    try {
      if (typeof datetime === "string" && DATE_ONLY.test(datetime)) return {
        iso: datetime,
        title: formatDateTime(d, { locale, dateStyle: "full", timeZone: "UTC" }),
        text: formatDateTime(d, { locale, dateStyle: dateStyle ?? "medium", timeZone: "UTC" }),
      };
      const timeZone = this.timeZone || undefined;
      // The styles "long" and "full" of the time contain the zone.
      const named = timeStyle === "long" || timeStyle === "full";
      return {
        iso: d.toISOString(),
        title: formatDateTime(d, { locale, dateStyle: "full", timeStyle: "long", timeZone }),
        text: formatDateTime(d, {
          locale, timeZone,
          ...(dateStyle || timeStyle ? { dateStyle, timeStyle } : { dateStyle: "medium", timeStyle: "short" }),
          timeZoneName: this.zoned && !named ? "short" : undefined,
        }),
      };
    } catch {
      return undefined; // Intl throws for an unknown zone or style
    }
  }

  render() {
    const f = this.formatted();
    return f ? html`<time part="time" dir="auto" datetime=${f.iso} title=${f.title}>${f.text}</time>` : html`<slot></slot>`;
  }
}

define("bk-time", BkTime);

declare global {
  interface HTMLElementTagNameMap { "bk-time": BkTime; }
}
