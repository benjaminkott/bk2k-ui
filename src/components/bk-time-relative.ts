import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { formatDateTime, formatDuration, formatRelative, relativeParts, toDate, type DateInput } from "../format.js";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

// One timer for every instance on the page: it fires when the soonest instance needs a new
// text, updates only the instances that are due, and sleeps while the page is hidden.
const instances = new Set<BkTimeRelative>();
let timer: ReturnType<typeof setTimeout> | undefined;
let timerAt = Infinity;
let watchingVisibility = false;

function schedule() {
  let next = Infinity;
  for (const el of instances) next = Math.min(next, el.nextUpdate);
  if (timer !== undefined && next >= timerAt) return;
  clearTimeout(timer);
  timer = undefined;
  timerAt = next;
  if (next === Infinity || globalThis.document?.hidden) return;
  timer = setTimeout(tick, Math.max(0, next - Date.now()));
}

function tick() {
  timer = undefined;
  timerAt = Infinity;
  const now = Date.now();
  for (const el of instances) if (el.nextUpdate <= now) el.refresh();
  schedule();
}

function onVisibility() {
  if (document.hidden) {
    clearTimeout(timer);
    timer = undefined;
    timerAt = Infinity;
    return;
  }
  for (const el of instances) el.refresh();
  schedule();
}

/**
 * A date that updates itself: "3 minutes ago", "in 2 days", "yesterday", in the locale the
 * element renders in (closest `lang`). Hover shows the absolute date and time with the zone.
 *
 * ```html
 * <bk-time-relative datetime="2026-11-01T09:30:00Z"></bk-time-relative>
 * <bk-time-relative datetime=${startedAt} format="duration"></bk-time-relative>  "4 min, 12 sec"
 * ```
 *
 * The element renders a `<time datetime>`. All instances share one timer. It runs only when some text
 * changes (every second near "now", then every few seconds, minutes or hours) and pauses
 * while the page is hidden. Content in the default slot shows while `datetime` is missing or invalid.
 *
 * `time-zone` (an IANA zone such as `Europe/Berlin`) shows the absolute date and time (the tooltip and
 * `format="datetime"`) in that zone, with its name ("CET"). A relative text does not depend on a zone.
 *
 * `bk-time` shows an absolute date or time in other formats: only the date, only the time, with seconds, with the zone.
 *
 * `src/format.ts` has the same formatting as pure functions (`formatRelative`,
 * `formatDuration`, `formatDateTime`).
 *
 * @slot - Fallback text for a missing or invalid date.
 * @csspart time - The `<time>` element.
 *
 * @tag bk-time-relative
 */
export class BkTimeRelative extends BkElement {
  static properties = {
    datetime: { hasChanged: dataChanged },
    format: { reflect: true, useDefault: true },
    numeric: {},
    timeZone: { attribute: "time-zone" },
  };

  /** The date: an ISO string (attribute), or a Date / epoch ms (property). */
  declare datetime: DateInput | undefined;
  /** `relative` (default): "3 minutes ago"; `duration`: time elapsed since (or left until) it, "4 min, 12 sec"; `datetime`: the absolute date and time. */
  declare format: "relative" | "duration" | "datetime";
  /** `auto` (default): "yesterday", "now"; `always`: "1 day ago". */
  declare numeric: "auto" | "always";
  /** IANA time zone of the absolute date and time (`Europe/Berlin`, `UTC`). Default: the zone of the browser. */
  declare timeZone: string | undefined;

  /**
   * The time of the next update of this instance (ms since the epoch). The shared timer of the module reads it.
   * @internal
   */
  nextUpdate = Infinity;

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.format = "relative";
    this.numeric = "auto";
  }

  static styles = [base, css`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];

  connectedCallback() {
    super.connectedCallback();
    instances.add(this);
    this.refresh();
    if (!watchingVisibility && globalThis.document) {
      watchingVisibility = true;
      document.addEventListener("visibilitychange", onVisibility);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    instances.delete(this);
    this.nextUpdate = Infinity;
    if (!instances.size) {
      clearTimeout(timer);
      timer = undefined;
      timerAt = Infinity;
    }
  }

  /** Re-renders with the current time. */
  refresh() {
    this.requestUpdate();
  }

  protected updated() {
    schedule();
  }

  /** How long the current text stays right. */
  private interval(diff: number) {
    const abs = Math.abs(diff);
    if (this.format === "datetime") return Infinity;
    if (this.format === "duration") return abs < HOUR ? SECOND : abs < 24 * HOUR ? 15 * SECOND : HOUR;
    const { unit } = relativeParts(diff);
    return unit === "second" ? SECOND : unit === "minute" ? 10 * SECOND : unit === "hour" ? MINUTE : HOUR;
  }

  render() {
    const d = toDate(this.datetime);
    if (!d) {
      this.nextUpdate = Infinity;
      return html`<slot></slot>`;
    }
    const locale = this.i18n.locale;
    const now = Date.now();
    const diff = d.getTime() - now;
    this.nextUpdate = now + this.interval(diff);
    const zone = this.timeZone || undefined;
    const absolute = formatDateTime(d, { locale, dateStyle: "full", timeStyle: "long", timeZone: zone });
    const text = this.format === "datetime"
      ? formatDateTime(d, zone ? { locale, year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short", timeZone: zone } : { locale })
      : this.format === "duration" ? formatDuration(diff, { locale })
      : formatRelative(d, { locale, numeric: this.numeric, now });
    return html`<time part="time" datetime=${d.toISOString()} title=${absolute}>${text}</time>`;
  }
}

define("bk-time-relative", BkTimeRelative);

declare global {
  interface HTMLElementTagNameMap { "bk-time-relative": BkTimeRelative; }
}
