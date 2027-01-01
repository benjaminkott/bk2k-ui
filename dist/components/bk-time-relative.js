import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { formatDateTime, formatDuration, formatRelative, relativeParts, toDate } from "../format.js";
const SECOND = 1e3;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const instances = /* @__PURE__ */ new Set();
let timer;
let timerAt = Infinity;
let watchingVisibility = false;
function schedule() {
  let next = Infinity;
  for (const el of instances)
    next = Math.min(next, el.nextUpdate);
  if (timer !== void 0 && next >= timerAt)
    return;
  clearTimeout(timer);
  timer = void 0;
  timerAt = next;
  if (next === Infinity || globalThis.document?.hidden)
    return;
  timer = setTimeout(tick, Math.max(0, next - Date.now()));
}
function tick() {
  timer = void 0;
  timerAt = Infinity;
  const now = Date.now();
  for (const el of instances)
    if (el.nextUpdate <= now)
      el.refresh();
  schedule();
}
function onVisibility() {
  if (document.hidden) {
    clearTimeout(timer);
    timer = void 0;
    timerAt = Infinity;
    return;
  }
  for (const el of instances)
    el.refresh();
  schedule();
}
class BkTimeRelative extends BkElement {
  static properties = {
    datetime: { hasChanged: dataChanged },
    format: { reflect: true, useDefault: true },
    numeric: {},
    timeZone: { attribute: "time-zone" }
  };
  /**
   * The time of the next update of this instance (ms since the epoch). The shared timer of the module reads it.
   * @internal
   */
  nextUpdate = Infinity;
  i18n = new LocalizeController(this);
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
      timer = void 0;
      timerAt = Infinity;
    }
  }
  /** Re-renders with the current time. */
  refresh() {
    this.requestUpdate();
  }
  updated() {
    schedule();
  }
  /** How long the current text stays right. */
  interval(diff) {
    const abs = Math.abs(diff);
    if (this.format === "datetime")
      return Infinity;
    if (this.format === "duration")
      return abs < HOUR ? SECOND : abs < 24 * HOUR ? 15 * SECOND : HOUR;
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
    const zone = this.timeZone || void 0;
    const absolute = formatDateTime(d, { locale, dateStyle: "full", timeStyle: "long", timeZone: zone });
    const text = this.format === "datetime" ? formatDateTime(d, zone ? { locale, year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short", timeZone: zone } : { locale }) : this.format === "duration" ? formatDuration(diff, { locale }) : formatRelative(d, { locale, numeric: this.numeric, now });
    return html`<time part="time" datetime=${d.toISOString()} title=${absolute}>${text}</time>`;
  }
}
define("bk-time-relative", BkTimeRelative);
export {
  BkTimeRelative
};
//# sourceMappingURL=bk-time-relative.js.map
