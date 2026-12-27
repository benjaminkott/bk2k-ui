import { LitElement, css, html, nothing } from "lit";
import { formatTimecode } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { roundToStep } from "../internal/sequence-time.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-toolbar.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/pause.js";
import "../icons/set/pause-fill.js";
import "../icons/set/play-arrow-fill.js";
import "../icons/set/skip-next.js";
import "../icons/set/skip-previous.js";
import "#bk/i18n/parts/en/components/bk-transport.js";
import "#bk/i18n/parts/de/components/bk-transport.js";
import "#bk/i18n/parts/load/components/bk-transport.js";
class BkTransport extends LitElement {
  static properties = {
    playing: { type: Boolean, reflect: true },
    currentTime: { type: Number, attribute: "current-time", noAccessor: true },
    duration: { type: Number },
    rate: { type: Number },
    step: { type: Number },
    disabled: { type: Boolean, reflect: true },
    format: { attribute: false },
    label: {}
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  time = 0;
  constructor() {
    super();
    this.playing = false;
    this.duration = 0;
    this.rate = 1;
    this.step = void 0;
    this.disabled = false;
    this.format = void 0;
    this.label = "";
  }
  static styles = [base, css`
    :host { display: block; }
    .transport { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-transport-gap, var(--bk-space-cluster)); }
    bk-toolbar { flex: none; }
    .play { --bk-button-radius: var(--bk-transport-play-radius, var(--bk-radius-full)); }
    /* The time runs with the writing direction, so the start is on its first side. */
    :host(:dir(rtl)) .mirrored { scale: -1 1; }
    .time { flex: none; display: flex; gap: var(--bk-space-1); font-size: var(--bk-transport-time-size, var(--bk-type-small)); line-height: var(--bk-line-height-tight); font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--bk-transport-time-color, var(--bk-text)); }
    /* The position keeps the width of the duration, so nothing moves while the app plays. */
    .now { display: grid; text-align: end; }
    .now > * { grid-area: 1 / 1; }
    .widest { visibility: hidden; }
    .duration { color: var(--bk-transport-duration-color, var(--bk-text-muted)); }
    .slot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-transport-gap, var(--bk-space-cluster)); min-inline-size: 0; }
    .slot[hidden] { display: none; }
    .slot.end { flex: 1 1 auto; justify-content: end; }
  `];
  /** The position in units. The app can set it in each frame: the element changes the text without a render. */
  get currentTime() {
    return this.time;
  }
  set currentTime(value) {
    const next = Number.isFinite(value) ? Math.max(0, value) : 0;
    if (next === this.time)
      return;
    this.time = next;
    this.show();
  }
  /** Focuses the button used last, or the first one. */
  focus(options) {
    this.renderRoot?.querySelector("bk-toolbar")?.focus(options);
  }
  text(time) {
    return this.format ? this.format(time) : formatTimecode(time, { rate: this.rate, locale: this.i18n.locale });
  }
  /** Writes the position into the text node that Lit made. */
  show() {
    const node = [...this.renderRoot?.querySelector(".value")?.childNodes ?? []].find((n) => n.nodeType === 3);
    if (!node)
      return;
    const text = this.text(this.time);
    if (node.data !== text)
      node.data = text;
  }
  updated() {
    this.show();
  }
  get unit() {
    return this.step && this.step > 0 ? this.step : this.rate > 1 ? 1 : 0.01;
  }
  /** The last step that is not after the duration. */
  get last() {
    const end = roundToStep(this.duration, this.unit);
    return Math.max(0, end > this.duration ? roundToStep(end - this.unit, this.unit) : end);
  }
  stepBy(direction) {
    const next = Math.min(this.last, Math.max(0, roundToStep(this.time + direction * this.unit, this.unit)));
    if (direction * (next - this.time) > 0)
      this.seek(next);
  }
  seek(time) {
    if (time === this.time)
      return;
    this.currentTime = time;
    this.tell("seeking");
    this.tell("seeked");
    announce(this.text(this.time), { source: this });
  }
  renderTime() {
    const duration = this.duration > 0 ? this.text(this.duration) : "";
    return html`<span class="time" part="time" role="timer" dir="ltr">
      <span class="now"><span class="value">${this.text(this.time)}</span><span class="widest" aria-hidden="true">${duration}</span></span>
      ${duration ? html`<span class="duration">/ ${duration}</span>` : nothing}
    </span>`;
  }
  /** As the native media events: not for the parents. */
  tell(type) {
    this.dispatchEvent(new Event(type));
  }
  render() {
    const t = this.i18n;
    const s = this.slots;
    const button = (icon, label, press) => html`<bk-button class="mirrored" variant="ghost" icon=${icon} label=${label} ?disabled=${this.disabled} @click=${press}></bk-button>`;
    return html`<div class="transport">
      <div class="slot" ?hidden=${!s.has("start")}><slot name="start"></slot></div>
      <bk-toolbar part="controls" label=${this.label || t.t("transport")}>
        ${button("skip-previous", t.t("transportStart"), () => this.seek(0))}
        ${button("chevron-left", t.t("transportBack"), () => this.stepBy(-1))}
        <bk-button class="play" part="play" variant=${this.playing ? "solid" : "soft"} tone=${this.playing ? "accent" : "neutral"} icon=${this.playing ? "pause-fill" : "play-arrow-fill"}
          label=${this.playing ? t.t("pause") : t.t("play")} ?disabled=${this.disabled} @click=${() => this.tell(this.playing ? "pause" : "play")}></bk-button>
        ${button("chevron-right", t.t("transportForward"), () => this.stepBy(1))}
        ${button("skip-next", t.t("transportEnd"), () => this.seek(this.last))}
      </bk-toolbar>
      ${this.renderTime()}
      <div class="slot end" ?hidden=${!s.has("end")}><slot name="end"></slot></div>
    </div>`;
  }
}
define("bk-transport", BkTransport);
export {
  BkTransport
};
//# sourceMappingURL=bk-transport.js.map
