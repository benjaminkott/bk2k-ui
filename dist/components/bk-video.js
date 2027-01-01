import { LitElement, css, html, isServer, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { formatDuration } from "../format.js";
import { LoadingController } from "../internal/loading.js";
import { lightDom } from "../internal/server.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/closed-caption.js";
import "../icons/set/closed-caption-fill.js";
import "../icons/set/error.js";
import "../icons/set/fullscreen.js";
import "../icons/set/fullscreen-exit.js";
import "../icons/set/pause.js";
import "../icons/set/pause-fill.js";
import "../icons/set/play-arrow-fill.js";
import "../icons/set/volume-off.js";
import "../icons/set/volume-up.js";
import "#bk/i18n/parts/en/components/bk-video.js";
import "#bk/i18n/parts/de/components/bk-video.js";
const STEP = 5;
const IDLE_MS = 2500;
const MEDIA_EVENTS = ["play", "pause", "playing", "waiting", "canplay", "timeupdate", "durationchange", "loadedmetadata", "progress", "volumechange", "ended", "error", "seeking", "seeked"];
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
class BkVideo extends BkElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    src: {},
    poster: {},
    ratio: { reflect: true },
    label: {},
    ambient: { type: Boolean, reflect: true },
    paused: { state: true },
    started: { state: true },
    current: { state: true },
    duration: { state: true },
    loadedTo: { state: true },
    muted: { state: true },
    captions: { state: true },
    cue: { state: true },
    hasCaptions: { state: true },
    fullscreen: { state: true },
    canFullscreen: { state: true },
    idle: { state: true },
    failed: { state: true }
  };
  i18n = new LocalizeController(this);
  loader = new LoadingController(this);
  bound = null;
  idleTimer = 0;
  seekingPointer = null;
  onMedia = () => this.sync();
  onTracks = () => this.syncTracks();
  onCue = () => this.syncCue();
  onFullscreen = () => {
    this.fullscreen = !isServer && document.fullscreenElement === this;
  };
  constructor() {
    super();
    this.src = "";
    this.poster = "";
    this.ambient = false;
    this.paused = true;
    this.started = false;
    this.current = 0;
    this.duration = 0;
    this.loadedTo = 0;
    this.muted = false;
    this.captions = false;
    this.cue = "";
    this.hasCaptions = false;
    this.fullscreen = false;
    this.canFullscreen = false;
    this.idle = false;
    this.failed = false;
  }
  /** The `<video>`: the one in the slot, else the one made from `src`. */
  get media() {
    const own = lightDom(this)?.querySelector(":scope > video");
    return own ?? this.renderRoot?.querySelector("video") ?? null;
  }
  /** Starts the video, as `HTMLMediaElement.play()`. */
  play() {
    return this.media?.play() ?? Promise.resolve();
  }
  /** Pauses the video, as `HTMLMediaElement.pause()`. */
  pause() {
    this.media?.pause();
  }
  connectedCallback() {
    super.connectedCallback();
    if (isServer)
      return;
    this.canFullscreen = !!document.fullscreenEnabled;
    document.addEventListener("fullscreenchange", this.onFullscreen);
    if (this.hasUpdated)
      this.bind();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("fullscreenchange", this.onFullscreen);
    clearTimeout(this.idleTimer);
    this.unbind();
  }
  firstUpdated() {
    this.bind();
  }
  updated(changed) {
    if (changed.has("src") && changed.get("src") !== void 0)
      this.bind();
  }
  /** Follows the current `<video>`: listens to its events and turns off its native controls. */
  bind() {
    const video = this.media;
    if (video === this.bound)
      return;
    this.unbind();
    this.bound = video;
    if (!video)
      return;
    video.controls = false;
    video.playsInline = true;
    for (const type of MEDIA_EVENTS)
      video.addEventListener(type, this.onMedia);
    video.textTracks.addEventListener("addtrack", this.onTracks);
    video.textTracks.addEventListener("change", this.onTracks);
    if (this.ambient && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.autoplay = false;
      video.pause();
    }
    this.syncTracks();
    this.sync();
  }
  unbind() {
    const video = this.bound;
    if (!video)
      return;
    for (const type of MEDIA_EVENTS)
      video.removeEventListener(type, this.onMedia);
    video.textTracks.removeEventListener("addtrack", this.onTracks);
    video.textTracks.removeEventListener("change", this.onTracks);
    for (const track of this.captionTracks(video))
      track.removeEventListener("cuechange", this.onCue);
    this.bound = null;
  }
  /** Reads the state of the video. */
  sync() {
    const v = this.bound;
    if (!v)
      return;
    this.paused = v.paused;
    if (!v.paused || v.currentTime > 0)
      this.started = true;
    this.current = v.currentTime;
    this.duration = Number.isFinite(v.duration) ? v.duration : 0;
    this.loadedTo = v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0;
    this.muted = v.muted || v.volume === 0;
    this.failed = !!v.error;
    this.loader.set(!v.paused && v.readyState < HTMLMediaElement.HAVE_FUTURE_DATA && !v.error);
    if (v.paused)
      this.wake();
  }
  captionTracks(video) {
    return [...video.textTracks].filter((t) => t.kind === "captions" || t.kind === "subtitles");
  }
  /** The element writes the captions itself: a shown track becomes `hidden`, and its cues show in `captions`. */
  syncTracks() {
    const v = this.bound;
    if (!v)
      return;
    const tracks = this.captionTracks(v);
    this.hasCaptions = tracks.length > 0;
    for (const t of tracks) {
      t.removeEventListener("cuechange", this.onCue);
      if (t.mode === "showing")
        t.mode = "hidden";
    }
    const active = tracks.find((t) => t.mode === "hidden");
    active?.addEventListener("cuechange", this.onCue);
    this.captions = !!active;
    this.syncCue();
  }
  syncCue() {
    const track = this.bound ? this.captionTracks(this.bound).find((t) => t.mode === "hidden") : void 0;
    const cues = track?.activeCues ? [...track.activeCues] : [];
    this.cue = cues.map((c) => c.text.replace(/<[^>]+>/g, "")).join("\n");
  }
  toggle() {
    const v = this.bound;
    if (!v)
      return;
    if (v.paused || v.ended)
      void v.play().catch(() => {
      });
    else
      v.pause();
  }
  toggleMute() {
    const v = this.bound;
    if (!v)
      return;
    v.muted = !this.muted;
    if (!v.muted && v.volume === 0)
      v.volume = 1;
  }
  toggleCaptions() {
    const v = this.bound;
    if (!v)
      return;
    const tracks = this.captionTracks(v);
    if (this.captions) {
      for (const t of tracks)
        t.mode = "disabled";
    } else {
      const lang = this.i18n.locale.toLowerCase().split("-")[0];
      const pick = tracks.find((t) => t.language.toLowerCase().split("-")[0] === lang) ?? tracks[0];
      for (const t of tracks)
        t.mode = t === pick ? "hidden" : "disabled";
    }
    this.syncTracks();
  }
  async toggleFullscreen() {
    if (isServer)
      return;
    if (document.fullscreenElement === this)
      await document.exitFullscreen().catch(() => {
      });
    else
      await this.requestFullscreen().catch(() => {
      });
  }
  seekTo(seconds) {
    const v = this.bound;
    if (!v || !this.duration)
      return;
    v.currentTime = clamp(seconds, 0, this.duration);
    this.current = v.currentTime;
  }
  get rtl() {
    return getComputedStyle(this).direction === "rtl";
  }
  /** The controls show; while the video plays they hide again after a moment without a pointer move. */
  wake() {
    this.idle = false;
    clearTimeout(this.idleTimer);
    if (this.bound && !this.bound.paused)
      this.idleTimer = window.setTimeout(() => this.idle = true, IDLE_MS);
  }
  onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey)
      return;
    const onButton = e.composedPath()[0]?.localName === "button";
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const forward = this.rtl ? "ArrowLeft" : "ArrowRight";
    const back = this.rtl ? "ArrowRight" : "ArrowLeft";
    if (key === "k" || key === " " && !onButton)
      this.toggle();
    else if (key === "m" && !this.ambient)
      this.toggleMute();
    else if (key === "c" && this.hasCaptions && !this.ambient)
      this.toggleCaptions();
    else if (key === "f" && this.canFullscreen && !this.ambient)
      void this.toggleFullscreen();
    else if (key === forward && !this.ambient)
      this.seekTo(this.current + STEP);
    else if (key === back && !this.ambient)
      this.seekTo(this.current - STEP);
    else
      return;
    e.preventDefault();
    this.wake();
  }
  onSeekKey(e) {
    const forward = this.rtl ? "ArrowLeft" : "ArrowRight";
    const back = this.rtl ? "ArrowRight" : "ArrowLeft";
    const page = this.duration / 10;
    const to = {
      [forward]: this.current + STEP,
      [back]: this.current - STEP,
      ArrowUp: this.current + STEP,
      ArrowDown: this.current - STEP,
      PageUp: this.current + page,
      PageDown: this.current - page,
      Home: 0,
      End: this.duration
    };
    if (!(e.key in to))
      return;
    e.preventDefault();
    e.stopPropagation();
    this.seekTo(to[e.key]);
    this.wake();
  }
  seekFromPointer(e) {
    const track = e.currentTarget.getBoundingClientRect();
    const x = this.rtl ? track.right - e.clientX : e.clientX - track.left;
    this.seekTo(clamp(x / track.width, 0, 1) * this.duration);
  }
  onSeekDown(e) {
    if (e.button !== 0)
      return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    this.seekingPointer = e.pointerId;
    this.seekFromPointer(e);
  }
  onSeekMove(e) {
    if (this.seekingPointer === e.pointerId)
      this.seekFromPointer(e);
  }
  onSeekUp(e) {
    if (this.seekingPointer !== e.pointerId)
      return;
    this.seekingPointer = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  }
  onFrameClick(e) {
    const target = e.composedPath()[0];
    if (target.localName === "video" || target.classList?.contains("frame"))
      this.toggle();
  }
  async startFromPoster() {
    const hadFocus = this.shadowRoot?.activeElement?.classList.contains("start");
    this.started = true;
    this.toggle();
    if (hadFocus) {
      await this.updateComplete;
      const button = this.renderRoot.querySelector(".bar .toggle");
      await button?.updateComplete;
      button?.focus();
    }
  }
  /** "1:05", "1:02:05": minutes and seconds in the digits of the locale. */
  clock(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    const locale = this.i18n.locale;
    const n = new Intl.NumberFormat(locale, { useGrouping: false });
    const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    return h ? `${n.format(h)}:${two.format(m)}:${two.format(sec)}` : `${n.format(m)}:${two.format(sec)}`;
  }
  static styles = [base, css`
    :host {
      display: block; min-inline-size: 0;
      --_bk-video-radius: var(--bk-video-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      --_bk-video-inset: var(--bk-video-inset, var(--bk-space-2));
      --_bk-video-pad: var(--bk-video-padding, var(--bk-space-1));
      --_bk-video-fg: var(--bk-video-fg, var(--bk-on-media));
      --_bk-video-control-bg: var(--bk-video-control-bg, var(--bk-media-control-bg));
    }
    .player { position: relative; }
    .frame {
      position: relative; overflow: hidden; aspect-ratio: var(--_bk-video-ratio, var(--bk-video-ratio, auto));
      border-radius: var(--_bk-video-radius); background: var(--bk-video-bg, var(--bk-media-backdrop));
    }
    video, ::slotted(video) { display: block; inline-size: 100%; block-size: auto; max-inline-size: 100%; }
    :host([ratio]) video, :host([ratio]) ::slotted(video) { block-size: 100%; object-fit: cover; }
    :host(:fullscreen) .frame { aspect-ratio: auto; block-size: 100vh; border-radius: 0; }
    :host(:fullscreen) video, :host(:fullscreen) ::slotted(video) { block-size: 100%; object-fit: contain; }

    .controls-scheme { color-scheme: var(--bk-video-color-scheme, dark); color: var(--_bk-video-fg); }
    .round {
      --bk-button-ghost-bg: var(--_bk-video-control-bg);
      --bk-button-neutral-text: var(--_bk-video-fg);
      --bk-button-radius: var(--bk-radius-full);
      border-radius: var(--bk-radius-full); backdrop-filter: var(--bk-glass);
    }
    .start { position: absolute; inset: 0; margin: auto; inline-size: fit-content; block-size: fit-content; }
    .start { --bk-button-height-lg: calc(var(--bk-control-lg) * 1.5); --bk-control-icon-lg: calc(var(--bk-icon-lg) * 1.5); }
    .corner { position: absolute; inset-inline-end: var(--_bk-video-inset); inset-block-end: var(--_bk-video-inset); }

    .bar {
      position: absolute; inset-inline: var(--_bk-video-inset); inset-block-end: var(--_bk-video-inset);
      display: flex; align-items: center; gap: var(--bk-video-gap, var(--bk-space-1)); padding: var(--_bk-video-pad);
      border-radius: max(var(--bk-radius-sm), calc(var(--_bk-video-radius) - var(--_bk-video-inset)));
      background: var(--_bk-video-control-bg); backdrop-filter: var(--bk-glass);
      transition: opacity var(--bk-duration) var(--bk-ease);
      --bk-button-neutral-text: var(--_bk-video-fg);
      --bk-button-radius: max(var(--bk-radius-xs, 0px), calc(var(--_bk-video-radius) - var(--_bk-video-inset) - var(--_bk-video-pad)));
    }
    .player.idle:not(:focus-within) .bar { opacity: 0; }
    .player.idle:not(:focus-within) .frame { cursor: none; }
    .time { flex: none; font-size: var(--bk-type-small); font-variant-numeric: tabular-nums; color: var(--bk-video-muted, var(--bk-on-media-muted)); padding-inline: var(--bk-space-1); }

    .seek {
      flex: 1; min-inline-size: var(--bk-space-12); position: relative; block-size: var(--bk-target-min);
      display: flex; align-items: center; cursor: pointer; touch-action: none; border-radius: var(--bk-radius-full);
      --_bk-video-track: var(--bk-video-track-size, var(--bk-space-1));
      --_bk-video-thumb: var(--bk-video-thumb-size, var(--bk-space-3));
    }
    .seek:focus { outline: none; }
    .seek:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .track {
      position: relative; inline-size: 100%; block-size: var(--_bk-video-track); border-radius: var(--bk-radius-full); overflow: hidden;
      background: var(--bk-video-track, color-mix(in oklch, var(--_bk-video-fg) 24%, transparent));
    }
    .loaded, .played { position: absolute; inset-block: 0; inset-inline-start: 0; }
    .loaded { inline-size: var(--_bk-video-loaded); background: var(--bk-video-buffered, color-mix(in oklch, var(--_bk-video-fg) 40%, transparent)); }
    .played { inline-size: var(--_bk-video-played); background: var(--bk-video-progress, var(--_bk-video-fg)); }
    .thumb {
      position: absolute; inset-inline-start: var(--_bk-video-played); inline-size: var(--_bk-video-thumb); block-size: var(--_bk-video-thumb);
      translate: -50% 0; border-radius: var(--bk-radius-full); background: var(--bk-video-progress, var(--_bk-video-fg)); pointer-events: none;
    }
    :host(:dir(rtl)) .thumb { translate: 50% 0; }

    .cue {
      position: absolute; inset-inline: var(--_bk-video-inset); inset-block-end: var(--_bk-video-inset); margin-inline: auto;
      inline-size: fit-content; max-inline-size: calc(100% - 2 * var(--_bk-video-inset)); text-align: center; white-space: pre-line;
      padding: var(--bk-space-0) var(--bk-space-2); border-radius: var(--bk-radius-sm);
      background: var(--bk-video-caption-bg, var(--bk-media-backdrop)); color: var(--bk-video-caption-fg, var(--bk-on-media));
      font-size: var(--bk-video-caption-size, var(--bk-type-body)); line-height: var(--bk-line-height-tight);
      transition: translate var(--bk-duration) var(--bk-ease);
    }
    /* Above the bar while the bar shows. */
    .player:not(.ambient):is(:not(.idle), :focus-within) .cue { translate: 0 calc(-1 * (var(--bk-target-min) + 2 * var(--_bk-video-pad) + var(--_bk-video-inset))); }

    .spinner { position: absolute; inset: 0; margin: auto; inline-size: fit-content; block-size: fit-content; color: var(--_bk-video-fg); }
    .error {
      position: absolute; inset: 0; margin: auto; inline-size: fit-content; block-size: fit-content; display: flex; align-items: center; gap: var(--bk-space-2);
      padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--bk-radius-full); background: var(--_bk-video-control-bg); font-size: var(--bk-type-small);
    }
    @media (prefers-reduced-motion: reduce) { .bar, .cue { transition: none; } }
    @media (forced-colors: active) {
      .frame { border: var(--bk-border-width) solid CanvasText; }
      .bar, .cue, .error { border: var(--bk-border-width) solid CanvasText; }
      .played, .thumb { background: Highlight; }
      .track { background: GrayText; }
    }
  `];
  renderControls() {
    const locale = this.i18n.locale;
    const pct = (v) => `${this.duration ? clamp(v / this.duration * 100, 0, 100) : 0}%`;
    const spoken = (s) => formatDuration(Math.floor(s) * 1e3, { locale, style: "long", units: 3 });
    return html`<div class="bar controls-scheme" part="controls">
      <bk-button class="toggle" variant="ghost" size="sm" icon=${this.paused ? "play-arrow-fill" : "pause-fill"}
        label=${this.paused ? this.i18n.t("play") : this.i18n.t("pause")} @click=${this.toggle}></bk-button>
      <span class="time" part="time" aria-hidden="true">${this.clock(this.current)}</span>
      <div class="seek" part="seek" role="slider" data-bk-uses-space tabindex="0" aria-label=${this.i18n.t("videoSeek")}
        aria-valuemin="0" aria-valuemax=${Math.round(this.duration)} aria-valuenow=${Math.round(this.current)}
        aria-valuetext=${this.i18n.t("videoTime", { current: spoken(this.current), duration: spoken(this.duration) })}
        style=${styleMap({ "--_bk-video-played": pct(this.current), "--_bk-video-loaded": pct(this.loadedTo) })}
        @keydown=${this.onSeekKey} @pointerdown=${this.onSeekDown} @pointermove=${this.onSeekMove} @pointerup=${this.onSeekUp} @pointercancel=${this.onSeekUp}>
        <span class="track"><span class="loaded"></span><span class="played"></span></span><span class="thumb"></span>
      </div>
      <span class="time" part="time" aria-hidden="true">${this.clock(this.duration)}</span>
      <bk-button class="mute" variant="ghost" size="sm" icon=${this.muted ? "volume-off" : "volume-up"} label=${this.i18n.t("mute")}
        .pressed=${this.muted} @click=${this.toggleMute}></bk-button>
      ${this.hasCaptions ? html`<bk-button class="cc" variant="ghost" size="sm" icon=${this.captions ? "closed-caption-fill" : "closed-caption"}
        label=${this.i18n.t("captions")} .pressed=${this.captions} @click=${this.toggleCaptions}></bk-button>` : nothing}
      ${this.canFullscreen ? html`<bk-button class="fs" variant="ghost" size="sm" icon=${this.fullscreen ? "fullscreen-exit" : "fullscreen"}
        label=${this.fullscreen ? this.i18n.t("exitFullscreen") : this.i18n.t("fullscreen")} @click=${this.toggleFullscreen}></bk-button>` : nothing}
    </div>`;
  }
  render() {
    const classes = ["player", this.idle && !this.paused ? "idle" : "", this.ambient ? "ambient" : ""].filter(Boolean).join(" ");
    return html`<div class=${classes} part="base" role="group" aria-label=${this.label || this.i18n.t("video")}
        @keydown=${this.onKey} @pointermove=${this.wake} @focusin=${this.wake}>
      <div class="frame" part="frame" style=${styleMap({ "--_bk-video-ratio": this.ratio || void 0 })} @click=${this.onFrameClick}>
        ${this.src ? html`<video part="video" src=${this.src} poster=${this.poster || nothing} preload="metadata" playsinline></video>` : html`<slot @slotchange=${() => this.bind()}></slot>`}
        ${this.cue && !this.ambient ? html`<div class="cue" part="captions" aria-hidden="true">${this.cue}</div>` : nothing}
        ${this.loader.visible ? html`<bk-spinner class="spinner" size="lg"></bk-spinner>` : nothing}
        ${this.failed ? html`<p class="error controls-scheme" role="alert"><bk-icon name="error"></bk-icon>${this.i18n.t("videoError")}</p>` : nothing}
        ${!this.ambient && !this.started && !this.failed ? html`<bk-button class="start round controls-scheme" part="play" variant="ghost" size="lg" icon="play-arrow-fill" label=${this.i18n.t("play")}
              @click=${this.startFromPoster}></bk-button>` : nothing}
      </div>
      ${this.ambient ? html`<bk-button class="corner round controls-scheme" part="play" variant="ghost" icon=${this.paused ? "play-arrow-fill" : "pause-fill"}
            label=${this.paused ? this.i18n.t("play") : this.i18n.t("pause")} @click=${this.toggle}></bk-button>` : this.started && !this.failed ? this.renderControls() : nothing}
    </div>`;
  }
}
define("bk-video", BkVideo);
export {
  BkVideo
};
//# sourceMappingURL=bk-video.js.map
