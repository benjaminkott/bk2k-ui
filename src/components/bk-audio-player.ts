import { LitElement, css, html, isServer, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { audioClock, audioLength, type AudioPeak } from "../internal/audio.js";
import { LoadingController } from "../internal/loading.js";
import { base } from "../internal/styles.js";
import type { AudioMark, BkAudioWaveform } from "./bk-audio-waveform.js";
import "./bk-audio-waveform.js";
import "./bk-button.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/error.js";
import "../icons/set/pause.js";
import "../icons/set/pause-fill.js";
import "../icons/set/play-arrow-fill.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-audio-player.js";
import "#bk/i18n/parts/de/components/bk-audio-player.js";
import "#bk/i18n/parts/load/components/bk-audio-player.js";
// end of texts

/** The player that plays now. A player that starts pauses it. */
let playing: BkAudioPlayer | undefined;

/**
 * Plays a sound: a button, the waveform with the position, and the time. It has one line, for a row in a list of
 * recordings. Only one player of the page plays at the same time.
 *
 * ```html
 * <bk-audio-player src="/takes/3.wav" label="Take 3" duration="1.4"></bk-audio-player>
 * ```
 *
 * - `peaks` and `marks` go to the waveform (see `bk-audio-waveform`). Without peaks, the player shows a line of dots, and the
 *   user can still move the position. The player does not read the file for its picture: `audioPeaks()`
 *   (`@bk2k/ui/audio-peaks.js`) gives the `peaks` and the `duration` of a file.
 * - The file loads with the first play, so a list with many players loads nothing. Set `duration` to show the length before
 *   that. Some recordings of a browser name no length in the file: the player then uses `duration`.
 * - `play()`, `pause()` and `currentTime` work as on the native `<audio>`.
 *
 * For a long sound with a transcript, a native `<audio controls>` is also good. For a video use `bk-video`.
 *
 * i18n keys: `audio` (name without `label`), `playMedia`, `play`, `pause`, `audioError`.
 *
 * @csspart button - The button to play and to pause.
 * @csspart waveform - The waveform.
 * @csspart time - The time.
 * @cssprop --bk-audio-player-gap - Space between the button, the waveform and the time (default --bk-space-inline).
 * @cssprop --bk-audio-player-button-radius - Corner radius of the button (default --bk-radius-full).
 * @cssprop --bk-audio-player-time-color - Colour of the time (default --bk-text-muted).
 * @cssprop --bk-audio-player-time-size - Text size of the time (default --bk-type-small).
 * @cssprop --bk-audio-player-error-color - Colour of the error (default --bk-danger-text).
 * @fires {Event} play - The sound starts. As on the native element, it does not bubble.
 * @fires {Event} pause - The sound stops. It does not bubble.
 * @fires {Event} ended - The sound is at its end. It does not bubble.
 * @fires {Event} error - The browser cannot play the file. It does not bubble.
 *
 * @keyboard Space, Enter - On the button: play or pause.
 * @keyboard ←, → - On the waveform: a twentieth of the sound back or forward.
 * @keyboard Home, End - On the waveform: the start or the end.
 * @a11y A `group` with the name `label`. The button says what it does and to which sound ("Play: Take 3"). The waveform is a `slider` whose value text is the time.
 * @tag bk-audio-player
 */
export class BkAudioPlayer extends BkElement {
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
    clock: { state: true },
  };

  /** Address of the sound. */
  declare src: string;
  /** Name of the sound for assistive technology. */
  declare label: string;
  /** The loudness over the time, for the waveform. */
  declare peaks: ArrayLike<AudioPeak> | undefined;
  /** Marked parts of the sound, for the waveform. */
  declare marks: readonly AudioMark[];
  /** Length in seconds, for the time before the file loads. */
  declare duration: number;
  /** The app loads the peaks. */
  declare loading: boolean;
  /** Height: `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** True while the sound does not play. */
  declare readonly paused: boolean;
  private declare failed: boolean;
  /** The length that the file names. */
  private declare length: number;
  private declare clock: string;

  private i18n = new LocalizeController(this);
  private loader = new LoadingController(this);
  private audio: HTMLAudioElement | undefined;
  private frame = 0;
  private at = 0;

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
  get currentTime() { return this.audio?.currentTime ?? this.at; }
  set currentTime(value: number) {
    this.at = Math.max(0, Number(value) || 0);
    if (this.audio) this.audio.currentTime = this.at;
    this.show(this.at);
  }

  /** Plays the sound, and pauses the player that plays now. */
  async play(): Promise<void> {
    if (!this.src || isServer) return;
    const audio = this.load();
    if (playing !== this) playing?.pause();
    playing = this;
    this.failed = false;
    if (audio.error) audio.load();
    this.loader.set(true);
    try {
      await audio.play();
    } catch (e) {
      // A pause or another file during the start is not an error.
      if ((e as DOMException).name !== "AbortError" && audio === this.audio) {
        this.loader.set(false);
        if (playing === this) playing = undefined;
        this.setPaused(true);
        if ((e as DOMException).name === "NotAllowedError") throw e;
      }
    }
  }

  /** Pauses the sound. */
  pause() {
    this.audio?.pause();
  }

  private setPaused(value: boolean) { (this as { paused: boolean }).paused = value; }

  /** The native element, with the first use. */
  private load() {
    if (this.audio) return this.audio;
    const audio = (this.audio = new Audio());
    audio.preload = "metadata";
    const on = (type: string, fn: () => void) => audio.addEventListener(type, () => { if (audio === this.audio) fn(); });
    on("play", () => { this.setPaused(false); this.tick(); this.tell("play"); });
    on("playing", () => this.loader.set(false));
    on("waiting", () => this.loader.set(!audio.paused));
    on("pause", () => {
      this.loader.set(false);
      this.setPaused(true);
      this.at = audio.currentTime;
      if (playing === this) playing = undefined;
      this.tell("pause");
    });
    on("ended", () => { this.at = audio.currentTime = 0; this.show(0); this.tell("ended"); });
    on("durationchange", () => { this.length = Number.isFinite(audio.duration) ? audio.duration : 0; });
    on("seeked", () => { if (audio.paused) this.show(audio.currentTime); });
    on("error", () => { this.loader.set(false); this.setPaused(true); this.failed = true; if (playing === this) playing = undefined; this.tell("error"); });
    audio.src = this.src;
    if (this.at) audio.currentTime = this.at;
    return audio;
  }

  private unload() {
    const audio = this.audio;
    this.audio = undefined;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    if (playing === this) playing = undefined;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.loader.set(false);
  }

  /** As the native media events: not for the parents. */
  private tell(type: string) { this.dispatchEvent(new Event(type)); }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.at = this.currentTime;
    this.unload();
    this.setPaused(true);
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("src") && this.hasUpdated) {
      this.unload();
      this.at = 0;
      this.length = 0;
      this.failed = false;
      this.setPaused(true);
    }
    this.clock = this.text(this.currentTime);
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("length") || changed.has("duration") || changed.has("src")) this.show(this.currentTime);
  }

  /** The length in use: that of the file, else `duration`. */
  private get total() { return this.length || this.duration || 0; }

  private text(time: number) {
    const total = this.total;
    return total > 0 ? audioClock(this.i18n.locale, Math.min(time, total), total) : time > 0 ? audioLength(this.i18n.locale, time) : "";
  }

  private get wave() { return this.renderRoot?.querySelector<BkAudioWaveform>("bk-audio-waveform") ?? null; }

  /** Moves the waveform. Only a new text of the time renders. */
  private show(time: number) {
    const wave = this.wave;
    if (wave) wave.currentTime = time;
    const text = this.text(time);
    if (text !== this.clock) this.clock = text;
  }

  private tick() {
    if (this.frame) return;
    const step = () => {
      this.frame = 0;
      const audio = this.audio;
      if (!audio || audio.paused) return;
      if (!this.wave?.seeking) this.show(audio.currentTime);
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  private toggle() {
    if (this.paused) void this.play().catch(() => {});
    else this.pause();
  }

  private onSeek(e: Event) {
    e.stopPropagation();
    this.currentTime = (e.target as BkAudioWaveform).currentTime;
  }

  render() {
    const t = this.i18n;
    const total = this.total;
    const name = this.paused ? (this.label ? t.t("playMedia", { label: this.label }) : t.t("play")) : t.t("pause");
    // The time keeps the width of its longest text, so the waveform does not move.
    const widest = total > 0 ? audioClock(t.locale, total, total) : "";
    return html`<div class="player ${this.marks?.length ? "marked" : ""}" role="group" aria-label=${this.label || t.t("audio")}>
      <bk-button part="button" variant=${this.paused ? "soft" : "solid"} tone=${this.paused ? "neutral" : "accent"} size=${this.size} icon=${this.paused ? "play-arrow-fill" : "pause-fill"} label=${name} ?loading=${this.loader.visible} ?disabled=${!this.src} @click=${this.toggle}></bk-button>
      ${this.failed
        ? html`<span class="error" role="alert">${t.t("audioError")}</span>`
        : html`<bk-audio-waveform part="waveform" size=${this.size} seekable label=${this.label} .peaks=${this.peaks} .marks=${this.marks} .duration=${total} ?loading=${this.loading}
            @input=${this.onSeek} @change=${(e: Event) => e.stopPropagation()}></bk-audio-waveform>
          ${this.clock ? html`<span class="time" part="time" aria-hidden="true" ><span>${this.clock}</span><span class="widest">${widest}</span></span>` : nothing}`}
    </div>`;
  }
}

define("bk-audio-player", BkAudioPlayer);

declare global {
  interface HTMLElementTagNameMap { "bk-audio-player": BkAudioPlayer; }
}
