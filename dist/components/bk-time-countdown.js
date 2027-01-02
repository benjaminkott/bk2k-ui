import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { formatDuration, toDate } from "../format.js";
import "#bk/i18n/parts/en/components/bk-time-countdown.js";
import "#bk/i18n/parts/de/components/bk-time-countdown.js";
const ANNOUNCE_AT = [60, 10];
const URGENT = 60;
class BkTimeCountdown extends BkElement {
  static properties = {
    to: { hasChanged: dataChanged },
    from: {},
    format: { reflect: true, useDefault: true },
    silent: { type: Boolean, reflect: true },
    urgent: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  timer = 0;
  ended = false;
  said = /* @__PURE__ */ new Set();
  constructor() {
    super();
    this.format = "clock";
    this.silent = false;
    this.urgent = false;
  }
  static styles = [base, srOnly, css`
    :host { display: inline; color: var(--bk-time-countdown-fg, inherit); font-size: var(--bk-time-countdown-font-size, inherit); font-variant-numeric: tabular-nums; }
    :host([urgent]) { color: var(--bk-time-countdown-urgent-fg, var(--bk-warning-text)); }
    @media (forced-colors: active) { :host([urgent]) { color: CanvasText; } }
  `];
  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisibility);
    this.tick();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.onVisibility);
    clearTimeout(this.timer);
  }
  willUpdate(changed) {
    if (changed.has("to") || changed.has("from")) {
      this.ended = false;
      this.said.clear();
    }
  }
  updated(changed) {
    if (changed.has("to") || changed.has("from"))
      this.tick();
  }
  onVisibility = () => {
    clearTimeout(this.timer);
    if (!document.hidden)
      this.tick();
  };
  /** Milliseconds to show: what is left until `to`, or what has passed since `from`. */
  get ms() {
    const to = toDate(this.to);
    if (to)
      return Math.max(0, to.getTime() - Date.now());
    const from = toDate(this.from);
    return from ? Math.max(0, Date.now() - from.getTime()) : 0;
  }
  /** Shows the time now and runs again at the next full second. Checks the end and the announcement steps. */
  tick() {
    clearTimeout(this.timer);
    this.requestUpdate();
    const to = toDate(this.to);
    if (to && !document.hidden) {
      const left = Math.ceil(this.ms / 1e3);
      const urgent = left > 0 && left <= URGENT;
      if (urgent !== this.urgent)
        this.urgent = urgent;
      if (left === 0) {
        if (!this.ended) {
          this.ended = true;
          if (!this.silent)
            announce(this.i18n.t("timerEnded"));
          emit(this, "end");
        }
      } else {
        for (const step of ANNOUNCE_AT) {
          if (left > step || this.said.has(step))
            continue;
          this.said.add(step);
          if (left >= step - 2 && !this.silent)
            announce(this.i18n.t("timerLeft", { time: formatDuration(left * 1e3, { locale: this.i18n.locale }) }));
        }
      }
    } else if (!to && this.urgent)
      this.urgent = false;
    if (document.hidden || to && this.ended)
      return;
    const ms = this.ms;
    const wait = to ? ms % 1e3 || 1e3 : 1e3 - ms % 1e3;
    this.timer = window.setTimeout(() => this.tick(), wait + 5);
  }
  clock(seconds) {
    const two = new Intl.NumberFormat(this.i18n.locale, { minimumIntegerDigits: 2, useGrouping: false });
    const h = Math.floor(seconds / 3600), m = Math.floor(seconds % 3600 / 60), s = seconds % 60;
    return h ? `${new Intl.NumberFormat(this.i18n.locale, { useGrouping: false }).format(h)}:${two.format(m)}:${two.format(s)}` : `${two.format(m)}:${two.format(s)}`;
  }
  render() {
    const counting = !!toDate(this.to);
    const seconds = counting ? Math.ceil(this.ms / 1e3) : Math.floor(this.ms / 1e3);
    const iso = `PT${Math.floor(seconds / 3600) ? `${Math.floor(seconds / 3600)}H` : ""}${Math.floor(seconds % 3600 / 60) ? `${Math.floor(seconds % 3600 / 60)}M` : ""}${seconds % 60 || !seconds ? `${seconds % 60}S` : ""}`;
    const text = formatDuration(seconds * 1e3, { locale: this.i18n.locale });
    return this.format === "text" ? html`<time part="time" datetime=${iso}>${text}</time>` : html`<time part="time" datetime=${iso}><span aria-hidden="true">${this.clock(seconds)}</span><span class="sr-only">${text}</span></time>`;
  }
}
define("bk-time-countdown", BkTimeCountdown);
export {
  BkTimeCountdown
};
//# sourceMappingURL=bk-time-countdown.js.map
