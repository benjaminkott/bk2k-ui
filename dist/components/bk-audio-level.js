import { LitElement, css, html, isServer, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-audio-level.js";
import "#bk/i18n/parts/de/components/bk-audio-level.js";
import "#bk/i18n/parts/load/components/bk-audio-level.js";
const RISE = 35, FALL = 260;
const CALM = 500;
class BkAudioLevel extends LitElement {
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
    zone: { state: true }
  };
  i18n = new LocalizeController(this);
  now;
  peak;
  peakAt = 0;
  frame = 0;
  timer = 0;
  painted = 0;
  /** What the bar and the line of the peak show now, in percent. They follow the values. */
  bar = 0;
  top = 0;
  drawn = false;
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
  get level() {
    return this.now;
  }
  set level(value) {
    const next = typeof value === "number" && Number.isFinite(value) ? value : void 0;
    this.now = next;
    if (next === void 0) {
      this.peak = void 0;
      clearTimeout(this.timer);
      this.timer = 0;
    } else if (this.peak === void 0 || next >= this.peak)
      this.keep(next);
    this.setZone();
    this.schedule();
  }
  /** Keeps a new peak. One timer waits for its end: a later peak only moves the time. */
  keep(value) {
    this.peak = value;
    this.peakAt = isServer ? 0 : performance.now();
    if (isServer || this.timer)
      return;
    const wait = (ms) => {
      this.timer = window.setTimeout(end, ms);
    };
    const end = () => {
      this.timer = 0;
      const rest = this.hold - (performance.now() - this.peakAt);
      if (rest > 0) {
        wait(rest);
        return;
      }
      if (this.now === void 0)
        return;
      const falls = this.now !== this.peak;
      this.peak = this.now;
      this.peakAt = performance.now();
      this.setZone();
      this.schedule();
      if (falls)
        wait(this.hold);
    };
    wait(this.hold);
  }
  setZone() {
    const p = this.peak;
    const zone = p === void 0 ? void 0 : this.high !== void 0 && p >= this.high ? "loud" : this.low !== void 0 && p < this.low ? "quiet" : "good";
    if (zone !== this.zone)
      this.zone = zone;
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.frame)
      cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.frame = this.timer = 0;
  }
  willUpdate(changed) {
    if (changed.has("low") || changed.has("high"))
      this.setZone();
  }
  updated() {
    if (!this.drawn) {
      this.drawn = true;
      this.bar = this.share(this.now);
      this.top = this.share(this.peak);
      this.paint();
    } else
      this.schedule();
  }
  schedule() {
    if (this.frame || isServer || !this.isConnected || !this.drawn)
      return;
    this.frame = requestAnimationFrame((time) => {
      this.frame = 0;
      const past = time - this.painted;
      const bar = this.share(this.now), top = this.share(this.peak);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        if (past < CALM) {
          this.schedule();
          return;
        }
        this.bar = this.top = top;
      } else {
        const ms = past > 100 ? 16 : past;
        const follow = (from, to) => {
          const next = from + (to - from) * (1 - Math.exp(-ms / (to > from ? RISE : FALL)));
          return Math.abs(next - to) < 0.2 ? to : next;
        };
        this.bar = follow(this.bar, bar);
        this.top = Math.max(this.bar, top > this.top ? top : follow(this.top, top));
        if (this.bar !== bar || this.top !== Math.max(bar, top))
          this.schedule();
      }
      this.painted = time;
      this.paint();
    });
  }
  share(value) {
    return value === void 0 || !(this.max > this.min) ? 0 : Math.min(1, Math.max(0, (value - this.min) / (this.max - this.min))) * 100;
  }
  paint() {
    const track = this.renderRoot?.querySelector(".track");
    track?.style.setProperty("--_bk-audio-level-p", `${this.bar}%`);
    track?.style.setProperty("--_bk-audio-level-top", `${this.top}%`);
  }
  render() {
    const text = this.zone ? this.i18n.t(this.zone === "quiet" ? "audioQuiet" : this.zone === "loud" ? "audioLoud" : "audioGood") : "";
    const limited = this.low !== void 0 || this.high !== void 0;
    return html`${this.compact || !this.label && !limited ? nothing : html`<div class="head" aria-hidden="true">
        <span class="label">${this.label}</span>${limited ? html`<span class="zone ${this.zone ?? ""}" part="zone">${text}</span>` : nothing}
      </div>`}
      <div class="track ${this.zone ?? ""}" part="track" role="meter" aria-label=${this.label || this.i18n.t("audioLevel")}
        aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuenow=${Math.min(this.max, Math.max(this.min, this.peak ?? this.min))} aria-valuetext=${limited && text ? text : nothing}>
        <div class="lines"><div class="fill" part="fill"></div></div>
        ${[this.low, this.high].map((v) => v === void 0 ? nothing : html`<span class="limit" style=${styleMap({ "--_bk-audio-level-at": `${this.share(v)}%` })}></span>`)}
        ${this.zone ? html`<span class="peak" part="peak"></span>` : nothing}
      </div>`;
  }
}
define("bk-audio-level", BkAudioLevel);
export {
  BkAudioLevel
};
//# sourceMappingURL=bk-audio-level.js.map
