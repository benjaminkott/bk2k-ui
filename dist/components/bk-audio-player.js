import { LitElement, css, html, isServer, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { audioClock, audioLength } from "../internal/audio.js";
import { LoadingController } from "../internal/loading.js";
import { base } from "../internal/styles.js";
import "./bk-audio-waveform.js";
import "./bk-button.js";
import "../icons/set/error.js";
import "../icons/set/pause.js";
import "../icons/set/pause-fill.js";
import "../icons/set/play-arrow-fill.js";
import "#bk/i18n/parts/en/components/bk-audio-player.js";
import "#bk/i18n/parts/de/components/bk-audio-player.js";
let playing;
class BkAudioPlayer extends BkElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    src: {},
    label: {},
    peaks: { attribute: false, hasChanged: dataChanged },
    marks: { attribute: false, hasChanged: dataChanged },
    duration: { type: Number },
    loading: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    paused: { state: true },
    failed: { state: true },
    length: { state: true },
    clock: { state: true }
  };
  i18n = new LocalizeController(this);
  loader = new LoadingController(this);
  audio;
  frame = 0;
  at = 0;
  constructor() {
    super();
    this.src = "";
    this.label = "";
    this.marks = [];
    this.duration = 0;
    this.loading = false;
    this.size = "md";
    this.setPaused(true);
    this.failed = false;
    this.length = 0;
    this.clock = "";
  }
  static styles = [base, css`
    :host { display: block; }
    .player { display: flex; align-items: center; gap: var(--bk-audio-player-gap, var(--bk-space-inline)); }
    bk-button { flex: none; --bk-button-radius: var(--bk-audio-player-button-radius, var(--bk-radius-full)); }
    /* The line of the button and the bars is one, also when labels of marks are under the bars. */
    .marked { align-items: start; }
    bk-audio-waveform { flex: 1; min-inline-size: 0; }
    .time { flex: none; display: grid; align-items: center; min-block-size: var(--bk-control-md); text-align: end; font-size: var(--bk-audio-player-time-size, var(--bk-type-small)); font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--bk-audio-player-time-color, var(--bk-text-muted)); }
    :host([size="sm"]) .time { min-block-size: var(--bk-control-sm); }
    :host([size="lg"]) .time { min-block-size: var(--bk-control-lg); }
    :host([size="lg"]) .player:not(.marked) { align-items: center; }
    .time > * { grid-area: 1 / 1; }
    .widest { visibility: hidden; }
    .error { flex: 1; min-inline-size: 0; font-size: var(--bk-type-small); color: var(--bk-audio-player-error-color, var(--bk-danger-text)); }
  `];
  /** The position in seconds. */
  get currentTime() {
    return this.audio?.currentTime ?? this.at;
  }
  set currentTime(value) {
    this.at = Math.max(0, Number(value) || 0);
    if (this.audio)
      this.audio.currentTime = this.at;
    this.show(this.at);
  }
  /** Plays the sound, and pauses the player that plays now. */
  async play() {
    if (!this.src || isServer)
      return;
    const audio = this.load();
    if (playing !== this)
      playing?.pause();
    playing = this;
    this.failed = false;
    if (audio.error)
      audio.load();
    this.loader.set(true);
    try {
      await audio.play();
    } catch (e) {
      if (e.name !== "AbortError" && audio === this.audio) {
        this.loader.set(false);
        if (playing === this)
          playing = void 0;
        this.setPaused(true);
        if (e.name === "NotAllowedError")
          throw e;
      }
    }
  }
  /** Pauses the sound. */
  pause() {
    this.audio?.pause();
  }
  setPaused(value) {
    this.paused = value;
  }
  /** The native element, with the first use. */
  load() {
    if (this.audio)
      return this.audio;
    const audio = this.audio = new Audio();
    audio.preload = "metadata";
    const on = (type, fn) => audio.addEventListener(type, () => {
      if (audio === this.audio)
        fn();
    });
    on("play", () => {
      this.setPaused(false);
      this.tick();
      this.tell("play");
    });
    on("playing", () => this.loader.set(false));
    on("waiting", () => this.loader.set(!audio.paused));
    on("pause", () => {
      this.loader.set(false);
      this.setPaused(true);
      this.at = audio.currentTime;
      if (playing === this)
        playing = void 0;
      this.tell("pause");
    });
    on("ended", () => {
      this.at = audio.currentTime = 0;
      this.show(0);
      this.tell("ended");
    });
    on("durationchange", () => {
      this.length = Number.isFinite(audio.duration) ? audio.duration : 0;
    });
    on("seeked", () => {
      if (audio.paused)
        this.show(audio.currentTime);
    });
    on("error", () => {
      this.loader.set(false);
      this.setPaused(true);
      this.failed = true;
      if (playing === this)
        playing = void 0;
      this.tell("error");
    });
    audio.src = this.src;
    if (this.at)
      audio.currentTime = this.at;
    return audio;
  }
  unload() {
    const audio = this.audio;
    this.audio = void 0;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    if (playing === this)
      playing = void 0;
    if (this.frame)
      cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.loader.set(false);
  }
  /** As the native media events: not for the parents. */
  tell(type) {
    this.dispatchEvent(new Event(type));
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.at = this.currentTime;
    this.unload();
    this.setPaused(true);
  }
  willUpdate(changed) {
    if (changed.has("src") && this.hasUpdated) {
      this.unload();
      this.at = 0;
      this.length = 0;
      this.failed = false;
      this.setPaused(true);
    }
    this.clock = this.text(this.currentTime);
  }
  updated(changed) {
    if (changed.has("length") || changed.has("duration") || changed.has("src"))
      this.show(this.currentTime);
  }
  /** The length in use: that of the file, else `duration`. */
  get total() {
    return this.length || this.duration || 0;
  }
  text(time) {
    const total = this.total;
    return total > 0 ? audioClock(this.i18n.locale, Math.min(time, total), total) : time > 0 ? audioLength(this.i18n.locale, time) : "";
  }
  get wave() {
    return this.renderRoot?.querySelector("bk-audio-waveform") ?? null;
  }
  /** Moves the waveform. Only a new text of the time renders. */
  show(time) {
    const wave = this.wave;
    if (wave)
      wave.currentTime = time;
    const text = this.text(time);
    if (text !== this.clock)
      this.clock = text;
  }
  tick() {
    if (this.frame)
      return;
    const step = () => {
      this.frame = 0;
      const audio = this.audio;
      if (!audio || audio.paused)
        return;
      if (!this.wave?.seeking)
        this.show(audio.currentTime);
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
  toggle() {
    if (this.paused)
      void this.play().catch(() => {
      });
    else
      this.pause();
  }
  onSeek(e) {
    e.stopPropagation();
    this.currentTime = e.target.currentTime;
  }
  render() {
    const t = this.i18n;
    const total = this.total;
    const name = this.paused ? this.label ? t.t("playMedia", { label: this.label }) : t.t("play") : t.t("pause");
    const widest = total > 0 ? audioClock(t.locale, total, total) : "";
    return html`<div class="player ${this.marks?.length ? "marked" : ""}" role="group" aria-label=${this.label || t.t("audio")}>
      <bk-button part="button" variant=${this.paused ? "soft" : "solid"} tone=${this.paused ? "neutral" : "accent"} size=${this.size} icon=${this.paused ? "play-arrow-fill" : "pause-fill"} label=${name} ?loading=${this.loader.visible} ?disabled=${!this.src} @click=${this.toggle}></bk-button>
      ${this.failed ? html`<span class="error" role="alert">${t.t("audioError")}</span>` : html`<bk-audio-waveform part="waveform" size=${this.size} seekable label=${this.label} .peaks=${this.peaks} .marks=${this.marks} .duration=${total} ?loading=${this.loading}
            @input=${this.onSeek} @change=${(e) => e.stopPropagation()}></bk-audio-waveform>
          ${this.clock ? html`<span class="time" part="time" aria-hidden="true" ><span>${this.clock}</span><span class="widest">${widest}</span></span>` : nothing}`}
    </div>`;
  }
}
define("bk-audio-player", BkAudioPlayer);
export {
  BkAudioPlayer
};
//# sourceMappingURL=bk-audio-player.js.map
