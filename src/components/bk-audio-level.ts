import { css, html, isServer, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-audio-level.js";
import "#bk/i18n/parts/de/components/bk-audio-level.js";
import "#bk/i18n/parts/load/components/bk-audio-level.js";
// end of texts

/** Where the level is: under `low`, between the limits, or from `high` on. */
export type AudioZone = "quiet" | "good" | "loud";

/** Milliseconds in which the bar covers most of the way up and down: it rises at once and falls slowly, so it does not flicker. */
const RISE = 35, FALL = 260;
/** Milliseconds between two pictures with reduced motion. */
const CALM = 500;

/**
 * The loudness of a microphone while it listens. The bar follows each value, a line keeps the peak for a moment, and a
 * text says whether the sound is too quiet, good or too loud.
 *
 * ```html
 * <bk-audio-level label="Microphone" low="0.2" high="0.9"></bk-audio-level>
 * <script type="module">
 *   // For each frame of the sound: the element does not render for it.
 *   document.querySelector("bk-audio-level").level = 0.42;
 * </script>
 * ```
 *
 * - The app measures the level and sets `level` as often as it likes. The element paints at most once for each frame. The bar
 *   rises fast and falls slowly, so it stays calm also with values that jump.
 * - The scale is `min` to `max`, 0 to 1 by default. For decibels set `min="-60" max="0"` and the limits in decibels.
 * - `low` and `high` are the limits of the good range. The zone comes from the kept peak, so it does not change in the short
 *   pauses of speech. `hold` sets how long the peak stays.
 * - Without a level (`undefined`) the element shows an empty track and no text: nothing listens.
 * - `compact` shows only the bar, for a toolbar or a row.
 *
 * For a value that changes slowly (storage, a quota) use `bk-meter`.
 *
 * i18n keys: `audioLevel`, `audioQuiet`, `audioGood`, `audioLoud`.
 *
 * @csspart track - The track (role="meter").
 * @csspart fill - The bar of the level.
 * @csspart peak - The line of the peak.
 * @csspart zone - The text of the zone.
 * @cssprop --bk-audio-level-height - Height of the bar (default --bk-space-3; sm --bk-space-2, lg --bk-space-5).
 * @cssprop --bk-audio-level-bar - Width of one line of the bar (default three quarters of --bk-space-1, as in the waveform).
 * @cssprop --bk-audio-level-gap - Space between two lines of the bar (default --bk-space-0).
 * @cssprop --bk-audio-level-track - Colour of the track (default --bk-track).
 * @cssprop --bk-audio-level-quiet - Colour of the bar while it is too quiet (default --bk-text-muted).
 * @cssprop --bk-audio-level-good - Colour of the bar in the good range (default --bk-accent-solid).
 * @cssprop --bk-audio-level-loud - Colour of the bar while it is too loud (default --bk-danger-solid).
 * @cssprop --bk-audio-level-limit - Colour of the two limits (default --bk-line-strong).
 * @cssprop --bk-audio-level-label-color - Colour of the label (default --bk-text).
 * @a11y The track is a `meter` with a name. Its value text is the zone and changes only with the zone. It is not a live region, so it does not interrupt the speaker. The two limits on the track and the text show the zone without the colour. With reduced motion the bar shows the peak twice in a second.
 * @tag bk-audio-level
 */
export class BkAudioLevel extends BkElement {
  static properties = {
    level: { type: Number, noAccessor: true },
    min: { type: Number },
    max: { type: Number },
    low: { type: Number },
    high: { type: Number },
    hold: { type: Number },
    label: {},
    compact: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    zone: { state: true },
  };

  /** Low end of the scale (default 0). */
  declare min: number;
  /** High end of the scale (default 1). */
  declare max: number;
  /** Under this level the sound is too quiet. */
  declare low: number | undefined;
  /** From this level on the sound is too loud. */
  declare high: number | undefined;
  /** Milliseconds that the peak and the zone stay (default 1500). */
  declare hold: number;
  /** Visible label and accessible name. */
  declare label: string;
  /** Shows only the bar. The label is then the name for assistive technology. */
  declare compact: boolean;
  /** Thickness of the bar: `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** The zone of the kept peak, `undefined` without a level. */
  declare readonly zone: AudioZone | undefined;

  private i18n = new LocalizeController(this);
  private now: number | undefined;
  private peak: number | undefined;
  private peakAt = 0;
  private frame = 0;
  private timer = 0;
  private painted = 0;
  /** What the bar and the line of the peak show now, in percent. They follow the values. */
  private bar = 0;
  private top = 0;
  private drawn = false;

  constructor() {
    super();
    this.min = 0;
    this.max = 1;
    this.hold = 1500;
    this.label = "";
    this.compact = false;
    this.size = "md";
  }

  static styles = [base, css`
    :host { display: block; --_bk-audio-level-h: var(--bk-audio-level-height, var(--bk-space-3)); }
    :host([size="sm"]) { --_bk-audio-level-h: var(--bk-audio-level-height, var(--bk-space-2)); }
    :host([size="lg"]) { --_bk-audio-level-h: var(--bk-audio-level-height, var(--bk-space-5)); }
    .head { display: flex; justify-content: space-between; gap: var(--bk-space-inline); margin-block-end: var(--bk-space-1-5); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); min-block-size: 1lh; }
    .label { color: var(--bk-audio-level-label-color, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    .zone { color: var(--bk-text-muted); }
    .zone.loud { color: var(--bk-danger-text); }
    .track { position: relative; block-size: var(--_bk-audio-level-h); --_bk-audio-level-b: var(--bk-audio-level-bar, round(calc(var(--bk-space-1) * 0.75), 1px)); }
    /* The bar is a row of lines, as the waveform. */
    .lines {
      position: absolute; inset: 0; background: var(--bk-audio-level-track, var(--bk-track));
      mask: repeating-linear-gradient(to right, currentColor 0 var(--_bk-audio-level-b), transparent 0 calc(var(--_bk-audio-level-b) + var(--bk-audio-level-gap, var(--bk-space-0))));
    }
    .fill, .peak { --_bk-audio-level-c: var(--bk-audio-level-quiet, var(--bk-text-muted)); background: var(--_bk-audio-level-c); transition: background-color var(--bk-duration) var(--bk-ease); }
    .good :is(.fill, .peak) { --_bk-audio-level-c: var(--bk-audio-level-good, var(--bk-accent-solid)); }
    .loud :is(.fill, .peak) { --_bk-audio-level-c: var(--bk-audio-level-loud, var(--bk-danger-solid)); }
    /* The bar has its full width and is cut: a new level paints, and no layout runs. */
    .fill { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--_bk-audio-level-p, 0%)) 0 0); }
    :host(:dir(rtl)) .fill { clip-path: inset(0 0 0 calc(100% - var(--_bk-audio-level-p, 0%))); }
    .peak { position: absolute; inset-block: 0; inset-inline-start: clamp(0px, calc(var(--_bk-audio-level-top, 0%) - var(--_bk-audio-level-b)), 100%); inline-size: var(--_bk-audio-level-b); border-radius: var(--bk-radius-full); }
    .limit { position: absolute; inset-block: calc(-1 * var(--bk-space-0)); inset-inline-start: var(--_bk-audio-level-at); inline-size: var(--bk-border-width); background: var(--bk-audio-level-limit, var(--bk-line-strong)); }
    @media (forced-colors: active) { .lines { background: GrayText; } .fill, .peak { background: Highlight; } .limit { background: CanvasText; } }
  `];

  /** The level now, on the scale of `min` to `max`. The app can set it on each frame. `undefined`: nothing listens. */
  get level(): number | undefined { return this.now; }
  set level(value: number | undefined) {
    const next = typeof value === "number" && Number.isFinite(value) ? value : undefined;
    this.now = next;
    if (next === undefined) {
      this.peak = undefined;
      clearTimeout(this.timer);
      this.timer = 0;
    } else if (this.peak === undefined || next >= this.peak) this.keep(next);
    this.setZone();
    this.schedule();
  }

  /** Keeps a new peak. One timer waits for its end: a later peak only moves the time. */
  private keep(value: number) {
    this.peak = value;
    this.peakAt = isServer ? 0 : performance.now();
    if (isServer || this.timer) return;
    const wait = (ms: number) => { this.timer = window.setTimeout(end, ms); };
    const end = () => {
      this.timer = 0;
      const rest = this.hold - (performance.now() - this.peakAt);
      if (rest > 0) { wait(rest); return; }
      if (this.now === undefined) return;
      const falls = this.now !== this.peak;
      this.peak = this.now;
      this.peakAt = performance.now();
      this.setZone();
      this.schedule();
      if (falls) wait(this.hold);
    };
    wait(this.hold);
  }

  private setZone() {
    const p = this.peak;
    const zone: AudioZone | undefined = p === undefined ? undefined : this.high !== undefined && p >= this.high ? "loud" : this.low !== undefined && p < this.low ? "quiet" : "good";
    if (zone !== this.zone) (this as { zone: AudioZone | undefined }).zone = zone;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.frame) cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.frame = this.timer = 0;
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("low") || changed.has("high")) this.setZone();
  }

  protected updated() {
    // The first picture shows the value at once. Later the bar moves to it.
    if (!this.drawn) { this.drawn = true; this.bar = this.share(this.now); this.top = this.share(this.peak); this.paint(); }
    else this.schedule();
  }

  private schedule() {
    if (this.frame || isServer || !this.isConnected || !this.drawn) return;
    this.frame = requestAnimationFrame((time) => {
      this.frame = 0;
      const past = time - this.painted;
      const bar = this.share(this.now), top = this.share(this.peak);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        if (past < CALM) { this.schedule(); return; }
        this.bar = this.top = top;
      } else {
        // After a pause the first step is one frame long.
        const ms = past > 100 ? 16 : past;
        const follow = (from: number, to: number) => {
          const next = from + (to - from) * (1 - Math.exp(-ms / (to > from ? RISE : FALL)));
          return Math.abs(next - to) < 0.2 ? to : next;
        };
        this.bar = follow(this.bar, bar);
        this.top = Math.max(this.bar, top > this.top ? top : follow(this.top, top));
        if (this.bar !== bar || this.top !== Math.max(bar, top)) this.schedule();
      }
      this.painted = time;
      this.paint();
    });
  }

  private share(value: number | undefined) {
    return value === undefined || !(this.max > this.min) ? 0 : Math.min(1, Math.max(0, (value - this.min) / (this.max - this.min))) * 100;
  }

  private paint() {
    const track = this.renderRoot?.querySelector<HTMLElement>(".track");
    track?.style.setProperty("--_bk-audio-level-p", `${this.bar}%`);
    track?.style.setProperty("--_bk-audio-level-top", `${this.top}%`);
  }

  render() {
    const text = this.zone ? this.i18n.t(this.zone === "quiet" ? "audioQuiet" : this.zone === "loud" ? "audioLoud" : "audioGood") : "";
    const limited = this.low !== undefined || this.high !== undefined;
    // The number follows the zone, as the text does: a value for each frame says nothing to a screen reader.
    return html`${this.compact || (!this.label && !limited) ? nothing : html`<div class="head" aria-hidden="true">
        <span class="label">${this.label}</span>${limited ? html`<span class="zone ${this.zone ?? ""}" part="zone">${text}</span>` : nothing}
      </div>`}
      <div class="track ${this.zone ?? ""}" part="track" role="meter" aria-label=${this.label || this.i18n.t("audioLevel")}
        aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuenow=${Math.min(this.max, Math.max(this.min, this.peak ?? this.min))} aria-valuetext=${limited && text ? text : nothing}>
        <div class="lines"><div class="fill" part="fill"></div></div>
        ${[this.low, this.high].map((v) => v === undefined ? nothing : html`<span class="limit" style=${styleMap({ "--_bk-audio-level-at": `${this.share(v)}%` })}></span>`)}
        ${this.zone ? html`<span class="peak" part="peak"></span>` : nothing}
      </div>`;
  }
}

define("bk-audio-level", BkAudioLevel);

declare global {
  interface HTMLElementTagNameMap { "bk-audio-level": BkAudioLevel; }
}
