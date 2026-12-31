import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { formatTimecode } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { roundToStep } from "../internal/sequence-time.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import type { BkToolbar } from "./bk-toolbar.js";
import "./bk-button.js";
import "./bk-toolbar.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/pause.js";
import "../icons/set/pause-fill.js";
import "../icons/set/play-arrow-fill.js";
import "../icons/set/skip-next.js";
import "../icons/set/skip-previous.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-transport.js";
import "#bk/i18n/parts/de/components/bk-transport.js";
import "#bk/i18n/parts/load/components/bk-transport.js";
// end of texts

/**
 * The playback buttons for a player that the app has: a film in an editor, a song with several tracks, an animation. It goes to
 * the start and to the end, one step back and forward, plays and pauses, and shows the time.
 *
 * ```html
 * <bk-transport duration="900" rate="30"></bk-transport>
 * ```
 *
 * ```js
 * transport.addEventListener("play", () => { player.play(); transport.playing = true; });
 * transport.addEventListener("pause", () => { player.pause(); transport.playing = false; });
 * transport.addEventListener("seeking", () => player.seek(transport.currentTime));
 * // In each frame while the app plays:
 * transport.currentTime = player.time;
 * ```
 *
 * - **Time**: a time is a number in the unit of the app, with `rate` units in one second. The default is seconds. With `rate="30"`
 *   the times are frames at 30 in a second. `step` is the distance of one step.
 * - **The app plays**: `play` and `pause` are requests. The element does not change `playing` itself.
 * - **The position belongs to the element**, as the value of a slider: a button changes `currentTime`, then `seeking` and `seeked`
 *   fire. The app can set `currentTime` in each frame: the element changes the text of the time without a render.
 * - **At an end** the buttons stay in place and in the tab order. A press that changes nothing fires no event. With a `duration`
 *   between two steps, the last step before it is the end.
 *
 * It has no seek bar. Put a `bk-input-slider` or a `bk-audio-waveform` beside it. For one sound file use `bk-audio-player`.
 *
 * i18n keys: `transport` (name without `label`), `transportStart`, `transportBack`, `play`, `pause`, `transportForward`,
 * `transportEnd`.
 *
 * @slot start - Controls before the buttons.
 * @slot end - Controls at the end of the row: the speed, a loop, the zoom.
 * @csspart controls - The row of the buttons (a `bk-toolbar`).
 * @csspart play - The button to play and to pause.
 * @csspart time - The time and the duration.
 * @cssprop --bk-transport-gap - Space between the slots, the buttons and the time (default --bk-space-cluster).
 * @cssprop --bk-transport-play-radius - Corner radius of the button to play (default --bk-radius-full).
 * @cssprop --bk-transport-time-color - Colour of the time (default --bk-text).
 * @cssprop --bk-transport-duration-color - Colour of the duration (default --bk-text-muted).
 * @cssprop --bk-transport-time-size - Text size of the time (default --bk-type-small).
 * @fires {Event} play - The user presses play. The app starts and sets `playing`. As on the native element, it does not bubble.
 * @fires {Event} pause - The user presses pause. The app stops and removes `playing`. It does not bubble.
 * @fires {Event} seeking - The user changes the position. Read `currentTime`. It does not bubble.
 * @fires {Event} seeked - The change of the position is complete. It does not bubble.
 *
 * @keyboard Tab - Enter the buttons at the one used last, and leave them.
 * @keyboard ←, → - Move to the previous or next button (wrapping). The arrows follow the writing direction.
 * @keyboard Home, End - Move to the first or last button.
 * @keyboard Space, Enter - Press the button. Enter repeats while the user holds it.
 * @a11y The buttons are a `toolbar` with one tab stop. Its name is `label`. The time is a `timer`: it is silent while the app plays. After a button changes the position, a screen reader hears the new time.
 * @tag bk-transport
 */
export class BkTransport extends BkElement {
  static properties = {
    playing: { type: Boolean, reflect: true },
    currentTime: { type: Number, attribute: "current-time", noAccessor: true },
    duration: { type: Number },
    rate: { type: Number },
    step: { type: Number },
    disabled: { type: Boolean, reflect: true },
    format: { attribute: false },
    label: {},
  };

  /** The app plays: the button in the middle pauses. */
  declare playing: boolean;
  /** Length in units. */
  declare duration: number;
  /** Units in one second: 1 (default) for seconds, 30 for frames at 30 in a second. */
  declare rate: number;
  /** Units of one step. Default: 1 with a `rate` above 1, else 0.01. */
  declare step: number | undefined;
  /** No button works, for example while the app loads. */
  declare disabled: boolean;
  /** Writes a time. Default: `formatTimecode()` with the `rate` and the language of the page. */
  declare format: ((time: number) => string) | undefined;
  /** Accessible name of the buttons (default: i18n `transport`). */
  declare label: string;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private time = 0;

  constructor() {
    super();
    this.playing = false;
    this.duration = 0;
    this.rate = 1;
    this.step = undefined;
    this.disabled = false;
    this.format = undefined;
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
  get currentTime() { return this.time; }
  set currentTime(value: number) {
    const next = Number.isFinite(value) ? Math.max(0, value) : 0;
    if (next === this.time) return;
    this.time = next;
    this.show();
  }

  /** Focuses the button used last, or the first one. */
  focus(options?: FocusOptions) {
    this.renderRoot?.querySelector<BkToolbar>("bk-toolbar")?.focus(options);
  }

  private text(time: number) {
    return this.format ? this.format(time) : formatTimecode(time, { rate: this.rate, locale: this.i18n.locale });
  }

  /** Writes the position into the text node that Lit made. */
  private show() {
    const node = [...(this.renderRoot?.querySelector(".value")?.childNodes ?? [])].find((n) => n.nodeType === 3) as Text | undefined;
    if (!node) return;
    const text = this.text(this.time);
    if (node.data !== text) node.data = text;
  }

  protected updated() {
    // Lit compares with the text of its last render, not with the text that `currentTime` wrote.
    this.show();
  }

  private get unit() { return this.step && this.step > 0 ? this.step : this.rate > 1 ? 1 : 0.01; }

  /** The last step that is not after the duration. */
  private get last() {
    const end = roundToStep(this.duration, this.unit);
    return Math.max(0, end > this.duration ? roundToStep(end - this.unit, this.unit) : end);
  }

  private stepBy(direction: 1 | -1) {
    const next = Math.min(this.last, Math.max(0, roundToStep(this.time + direction * this.unit, this.unit)));
    // Between the last step and the duration, a step forward has no place to go.
    if (direction * (next - this.time) > 0) this.seek(next);
  }

  private seek(time: number) {
    if (time === this.time) return;
    this.currentTime = time;
    this.tell("seeking");
    this.tell("seeked");
    announce(this.text(this.time), { source: this });
  }

  private renderTime() {
    const duration = this.duration > 0 ? this.text(this.duration) : "";
    return html`<span class="time" part="time" role="timer" dir="ltr">
      <span class="now"><span class="value">${this.text(this.time)}</span><span class="widest" aria-hidden="true">${duration}</span></span>
      ${duration ? html`<span class="duration">/ ${duration}</span>` : nothing}
    </span>`;
  }

  /** As the native media events: not for the parents. */
  private tell(type: string) { this.dispatchEvent(new Event(type)); }

  render() {
    const t = this.i18n;
    const s = this.slots;
    const button = (icon: string, label: string, press: () => void) =>
      html`<bk-button class="mirrored" variant="ghost" icon=${icon} label=${label} ?disabled=${this.disabled} @click=${press}></bk-button>`;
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

declare global {
  interface HTMLElementTagNameMap { "bk-transport": BkTransport; }
}
