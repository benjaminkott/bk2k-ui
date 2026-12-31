import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { formatDuration, toDate, type DateInput } from "../format.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-time-countdown.js";
import "#bk/i18n/parts/de/components/bk-time-countdown.js";
import "#bk/i18n/parts/load/components/bk-time-countdown.js";
// end of texts

/** The seconds left at which a countdown says so, once each (a screen reader never reads a tick). */
const ANNOUNCE_AT = [60, 10];
/** The last stretch that shows as `urgent`. */
const URGENT = 60;

/**
 * Time that runs down to a moment (`to`) or up from one (`from`): a session that ends, an offer that closes, a code
 * that expires, a job that runs.
 *
 * ```html
 * <p>The code expires in <bk-time-countdown to="2026-11-28T12:05:00Z"></bk-time-countdown></p>
 * <bk-time-countdown from="2026-11-28T12:00:00Z" format="text"></bk-time-countdown>
 * ```
 *
 * It renders a `<time>` element with the duration. The component hides the ticking digits from assistive technology, and no live
 * region speaks every second. The element has the remaining time as text for a screen reader that reads it. A
 * countdown announces "1 minute left" and "10 seconds left" once each, and `timerEnded` at the end, politely.
 * `silent` turns that off, for many countdowns on one page. It reads the clock on every tick, so it does not drift.
 * It pauses while the tab is hidden and shows the right time when the tab is visible again. `end` fires once at zero.
 *
 * `urgent` (a state attribute) marks the last minute of a countdown, for a different colour.
 *
 * i18n keys: `timerLeft`, `timerEnded`.
 *
 * @csspart time - The `<time>` element.
 * @cssprop --bk-time-countdown-fg - Text colour (default the text around it).
 * @cssprop --bk-time-countdown-font-size - Size (default the text around it).
 * @cssprop --bk-time-countdown-urgent-fg - Colour in the last minute (default --bk-warning-text).
 * @fires {Event} end - Fires once when the countdown reaches zero. Bubbles.
 *
 * @tag bk-time-countdown
 */
export class BkTimeCountdown extends BkElement {
  static properties = {
    to: { hasChanged: dataChanged },
    from: {},
    format: { reflect: true, useDefault: true },
    silent: { type: Boolean, reflect: true },
    urgent: { type: Boolean, reflect: true },
  };

  /** The moment to count down to: an ISO string (attribute), or a Date / epoch ms (property). */
  declare to: DateInput | undefined;
  /** The moment to count up from. Use `to` or `from`. */
  declare from: DateInput | undefined;
  /** `clock` (default): `04:12`, `1:04:12`. `text`: "4 min, 12 sec". */
  declare format: "clock" | "text";
  /** No announcements at 1 minute, 10 seconds and the end. */
  declare silent: boolean;
  /** The last minute of a countdown (state, set by the element). */
  declare urgent: boolean;

  private i18n = new LocalizeController(this);
  private timer = 0;
  private ended = false;
  private said = new Set<number>();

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

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("to") || changed.has("from")) {
      // A new moment starts over: it can end and announce again.
      this.ended = false;
      this.said.clear();
    }
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("to") || changed.has("from")) this.tick();
  }

  private onVisibility = () => {
    clearTimeout(this.timer);
    if (!document.hidden) this.tick();
  };

  /** Milliseconds to show: what is left until `to`, or what has passed since `from`. */
  private get ms() {
    const to = toDate(this.to);
    if (to) return Math.max(0, to.getTime() - Date.now());
    const from = toDate(this.from);
    return from ? Math.max(0, Date.now() - from.getTime()) : 0;
  }

  /** Shows the time now and runs again at the next full second. Checks the end and the announcement steps. */
  private tick() {
    clearTimeout(this.timer);
    this.requestUpdate();
    const to = toDate(this.to);
    if (to && !document.hidden) {
      const left = Math.ceil(this.ms / 1000);
      const urgent = left > 0 && left <= URGENT;
      if (urgent !== this.urgent) this.urgent = urgent;
      if (left === 0) {
        if (!this.ended) {
          this.ended = true;
          if (!this.silent) announce(this.i18n.t("timerEnded"));
          emit(this, "end");
        }
      } else {
        // Each step speaks once, when the countdown crosses it. A step that passed long ago (a hidden tab, a late start) stays quiet.
        for (const step of ANNOUNCE_AT) {
          if (left > step || this.said.has(step)) continue;
          this.said.add(step);
          if (left >= step - 2 && !this.silent) announce(this.i18n.t("timerLeft", { time: formatDuration(left * 1000, { locale: this.i18n.locale }) }));
        }
      }
    } else if (!to && this.urgent) this.urgent = false;
    if (document.hidden || (to && this.ended)) return;
    const ms = this.ms;
    // The next full second of the shown time: a countdown rounds up, a count up shows whole seconds.
    const wait = to ? (ms % 1000 || 1000) : 1000 - (ms % 1000);
    this.timer = window.setTimeout(() => this.tick(), wait + 5);
  }

  private clock(seconds: number) {
    const two = new Intl.NumberFormat(this.i18n.locale, { minimumIntegerDigits: 2, useGrouping: false });
    const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = seconds % 60;
    return h ? `${new Intl.NumberFormat(this.i18n.locale, { useGrouping: false }).format(h)}:${two.format(m)}:${two.format(s)}` : `${two.format(m)}:${two.format(s)}`;
  }

  render() {
    const counting = !!toDate(this.to);
    // A countdown shows the seconds that are left, rounded up; a count up shows the seconds that have passed.
    const seconds = counting ? Math.ceil(this.ms / 1000) : Math.floor(this.ms / 1000);
    const iso = `PT${Math.floor(seconds / 3600) ? `${Math.floor(seconds / 3600)}H` : ""}${Math.floor((seconds % 3600) / 60) ? `${Math.floor((seconds % 3600) / 60)}M` : ""}${seconds % 60 || !seconds ? `${seconds % 60}S` : ""}`;
    const text = formatDuration(seconds * 1000, { locale: this.i18n.locale });
    return this.format === "text"
      ? html`<time part="time" datetime=${iso}>${text}</time>`
      : html`<time part="time" datetime=${iso}><span aria-hidden="true">${this.clock(seconds)}</span><span class="sr-only">${text}</span></time>`;
  }
}

define("bk-time-countdown", BkTimeCountdown);

declare global {
  interface HTMLElementTagNameMap { "bk-time-countdown": BkTimeCountdown; }
}
