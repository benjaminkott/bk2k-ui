import { LitElement, css, html, isServer, nothing, type PropertyValues } from "lit";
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
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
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
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-video.js";
import "#bk/i18n/parts/de/components/bk-video.js";
import "#bk/i18n/parts/load/components/bk-video.js";
// end of texts

/** Seconds that an arrow key moves the position. */
const STEP = 5;
/** Milliseconds without a pointer move before the controls of a playing video hide. */
const IDLE_MS = 2500;

const MEDIA_EVENTS = ["play", "pause", "playing", "waiting", "canplay", "timeupdate", "durationchange", "loadedmetadata", "progress", "volumechange", "ended", "error", "seeking", "seeked"];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * A video with controls that look the same in every browser: play and pause, a position slider, the
 * time, mute, captions and full screen. For a product video, a talk, a video in an article or a
 * background video in a hero.
 *
 * ```html
 * <bk-video ratio="16/9">
 *   <video src="/tour.webm" poster="/tour.jpg" preload="metadata">
 *     <track kind="captions" src="/tour.en.vtt" srclang="en" label="English">
 *   </video>
 * </bk-video>
 * ```
 *
 * - Put a `<video>` with its sources and tracks in the default slot. For a plain file, `src` and
 *   `poster` are enough. The element turns off the native controls of the video.
 * - `ratio` sets the aspect ratio (`16/9`). The video covers the box. Without `ratio` the video keeps its own ratio.
 * - Before the first play a large play button is over the poster. A click on the picture plays or pauses.
 * - While the video plays, the controls hide after a moment without a pointer move. They show
 *   again on a pointer move and while a control has the focus.
 * - The captions button shows when the video has a `captions` or `subtitles` track. The element
 *   draws the captions itself, above the controls, so the controls never cover them. It prefers
 *   the track in the language of the page.
 * - `ambient` is for a background video (`<video autoplay muted loop playsinline>`): no controls,
 *   only a pause button in the corner, so the user can stop the motion. With reduced motion the
 *   video does not start on its own.
 * - Listen to the events of your `<video>` (`play`, `ended`, `timeupdate`) for app logic.
 *
 * It is content, not a container: it has no border, shadow or padding. The controls are dark in both themes
 * (`--bk-media-*`), as in `bk-image-viewer`.
 *
 * i18n keys: `video` (name of the player), `play`, `pause`, `videoSeek`, `videoTime`, `mute`,
 * `captions`, `fullscreen`, `exitFullscreen`, `videoError`.
 *
 * @slot - The `<video>`, with its `<source>` and `<track>` elements. Leave it empty with `src`.
 * @csspart base - The player.
 * @csspart frame - The box of the picture.
 * @csspart video - The `<video>` that the element makes from `src`.
 * @csspart play - The large play button over the poster, and the pause button of `ambient`.
 * @csspart controls - The bar of the controls.
 * @csspart seek - The position slider.
 * @csspart time - The current time and the duration.
 * @csspart captions - The caption text.
 * @cssprop --bk-video-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-video-bg - Background behind the picture (default --bk-media-backdrop).
 * @cssprop --bk-video-ratio - Aspect ratio when `ratio` is not set (default auto: the ratio of the video).
 * @cssprop --bk-video-color-scheme - Colour scheme of the controls; global tokens resolve in it (default dark).
 * @cssprop --bk-video-fg - Text and icon colour of the controls (default --bk-on-media).
 * @cssprop --bk-video-muted - Colour of the time (default --bk-on-media-muted).
 * @cssprop --bk-video-control-bg - Background of the bar and of the round buttons (default --bk-media-control-bg).
 * @cssprop --bk-video-inset - Space between the edge of the picture and the bar (default --bk-space-2).
 * @cssprop --bk-video-padding - Space between the edge of the bar and its controls (default --bk-space-1).
 * @cssprop --bk-video-gap - Space between the controls of the bar (default --bk-space-1).
 * @cssprop --bk-video-track - Colour of the track of the position slider (default --bk-media-line, else a translucent fg).
 * @cssprop --bk-video-buffered - Colour of the loaded part of the track (default a translucent fg).
 * @cssprop --bk-video-progress - Colour of the played part and of the thumb (default --bk-on-media).
 * @cssprop --bk-video-track-size - Thickness of the track (default --bk-space-1).
 * @cssprop --bk-video-thumb-size - Size of the thumb (default --bk-space-3).
 * @cssprop --bk-video-caption-bg - Background of the caption text (default --bk-media-backdrop).
 * @cssprop --bk-video-caption-fg - Colour of the caption text (default --bk-on-media).
 * @cssprop --bk-video-caption-size - Size of the caption text (default --bk-type-body).
 *
 * @keyboard Space, K - Play or pause (Space on a button presses the button).
 * @keyboard ←, → - On the slider and in the player: 5 seconds back or forward (they follow the writing direction).
 * @keyboard ↓, ↑ - On the slider: 5 seconds back or forward.
 * @keyboard PageDown, PageUp - On the slider: a tenth of the video back or forward.
 * @keyboard Home, End - On the slider: the start or the end.
 * @keyboard M - Mute or unmute.
 * @keyboard C - Show or hide the captions.
 * @keyboard F - Full screen on or off.
 * @a11y The player is a `group` named by `label` (else "Video"). Every control is a button with a name; mute and captions are toggle buttons (`aria-pressed`). The position is a `slider` whose value text shows the time ("1 minute, 5 seconds of 3 minutes"). The controls stay visible while one has the focus. `ambient` has a pause button (WCAG 2.2.2) and respects reduced motion.
 * @tag bk-video
 */
export class BkVideo extends BkElement {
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
    failed: { state: true },
  };

  /** Address of the video, for a plain file. For sources and tracks, put a `<video>` in the slot. */
  declare src: string;
  /** Picture before the first play (with `src`). */
  declare poster: string;
  /** Aspect ratio of the box, as in CSS (`16/9`). Unset: the ratio of the video. */
  declare ratio: string | undefined;
  /** Name of the player for assistive technology (default "Video"). */
  declare label: string | undefined;
  /** A background video: no controls, only a pause button. Reduced motion stops it from starting on its own. */
  declare ambient: boolean;
  private declare paused: boolean;
  private declare started: boolean;
  private declare current: number;
  private declare duration: number;
  private declare loadedTo: number;
  private declare muted: boolean;
  private declare captions: boolean;
  private declare cue: string;
  private declare hasCaptions: boolean;
  private declare fullscreen: boolean;
  private declare canFullscreen: boolean;
  private declare idle: boolean;
  private declare failed: boolean;

  private i18n = new LocalizeController(this);
  private loader = new LoadingController(this);
  private bound: HTMLVideoElement | null = null;
  private idleTimer = 0;
  private seekingPointer: number | null = null;
  private readonly onMedia = () => this.sync();
  private readonly onTracks = () => this.syncTracks();
  private readonly onCue = () => this.syncCue();
  private readonly onFullscreen = () => { this.fullscreen = !isServer && document.fullscreenElement === this; };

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
  get media(): HTMLVideoElement | null {
    const own = lightDom(this)?.querySelector<HTMLVideoElement>(":scope > video");
    return own ?? this.renderRoot?.querySelector<HTMLVideoElement>("video") ?? null;
  }

  /** Starts the video, as `HTMLMediaElement.play()`. */
  play(): Promise<void> {
    return this.media?.play() ?? Promise.resolve();
  }

  /** Pauses the video, as `HTMLMediaElement.pause()`. */
  pause() {
    this.media?.pause();
  }

  connectedCallback() {
    super.connectedCallback();
    if (isServer) return;
    this.canFullscreen = !!document.fullscreenEnabled;
    document.addEventListener("fullscreenchange", this.onFullscreen);
    if (this.hasUpdated) this.bind();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("fullscreenchange", this.onFullscreen);
    clearTimeout(this.idleTimer);
    this.unbind();
  }

  protected firstUpdated() {
    this.bind();
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("src") && changed.get("src") !== undefined) this.bind();
  }

  /** Follows the current `<video>`: listens to its events and turns off its native controls. */
  private bind() {
    const video = this.media;
    if (video === this.bound) return;
    this.unbind();
    this.bound = video;
    if (!video) return;
    video.controls = false;
    video.playsInline = true;
    for (const type of MEDIA_EVENTS) video.addEventListener(type, this.onMedia);
    video.textTracks.addEventListener("addtrack", this.onTracks);
    video.textTracks.addEventListener("change", this.onTracks);
    if (this.ambient && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.autoplay = false;
      video.pause();
    }
    this.syncTracks();
    this.sync();
  }

  private unbind() {
    const video = this.bound;
    if (!video) return;
    for (const type of MEDIA_EVENTS) video.removeEventListener(type, this.onMedia);
    video.textTracks.removeEventListener("addtrack", this.onTracks);
    video.textTracks.removeEventListener("change", this.onTracks);
    for (const track of this.captionTracks(video)) track.removeEventListener("cuechange", this.onCue);
    this.bound = null;
  }

  /** Reads the state of the video. */
  private sync() {
    const v = this.bound;
    if (!v) return;
    this.paused = v.paused;
    if (!v.paused || v.currentTime > 0) this.started = true;
    this.current = v.currentTime;
    this.duration = Number.isFinite(v.duration) ? v.duration : 0;
    this.loadedTo = v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0;
    this.muted = v.muted || v.volume === 0;
    this.failed = !!v.error;
    this.loader.set(!v.paused && v.readyState < HTMLMediaElement.HAVE_FUTURE_DATA && !v.error);
    if (v.paused) this.wake();
  }

  private captionTracks(video: HTMLVideoElement) {
    return [...video.textTracks].filter((t) => t.kind === "captions" || t.kind === "subtitles");
  }

  /** The element writes the captions itself: a shown track becomes `hidden`, and its cues show in `captions`. */
  private syncTracks() {
    const v = this.bound;
    if (!v) return;
    const tracks = this.captionTracks(v);
    this.hasCaptions = tracks.length > 0;
    // A track is on while it is "hidden": the browser loads its cues, the element shows them.
    for (const t of tracks) {
      t.removeEventListener("cuechange", this.onCue);
      if (t.mode === "showing") t.mode = "hidden";
    }
    const active = tracks.find((t) => t.mode === "hidden");
    active?.addEventListener("cuechange", this.onCue);
    this.captions = !!active;
    this.syncCue();
  }

  private syncCue() {
    const track = this.bound ? this.captionTracks(this.bound).find((t) => t.mode === "hidden") : undefined;
    const cues = track?.activeCues ? [...track.activeCues] as VTTCue[] : [];
    this.cue = cues.map((c) => c.text.replace(/<[^>]+>/g, "")).join("\n");
  }

  private toggle() {
    const v = this.bound;
    if (!v) return;
    if (v.paused || v.ended) void v.play().catch(() => {});
    else v.pause();
  }

  private toggleMute() {
    const v = this.bound;
    if (!v) return;
    v.muted = !this.muted;
    if (!v.muted && v.volume === 0) v.volume = 1;
  }

  private toggleCaptions() {
    const v = this.bound;
    if (!v) return;
    const tracks = this.captionTracks(v);
    if (this.captions) {
      for (const t of tracks) t.mode = "disabled";
    } else {
      const lang = this.i18n.locale.toLowerCase().split("-")[0];
      const pick = tracks.find((t) => t.language.toLowerCase().split("-")[0] === lang) ?? tracks[0];
      for (const t of tracks) t.mode = t === pick ? "hidden" : "disabled";
    }
    this.syncTracks();
  }

  private async toggleFullscreen() {
    if (isServer) return;
    if (document.fullscreenElement === this) await document.exitFullscreen().catch(() => {});
    else await this.requestFullscreen().catch(() => {});
  }

  private seekTo(seconds: number) {
    const v = this.bound;
    if (!v || !this.duration) return;
    v.currentTime = clamp(seconds, 0, this.duration);
    this.current = v.currentTime;
  }

  private get rtl() {
    return getComputedStyle(this).direction === "rtl";
  }

  /** The controls show; while the video plays they hide again after a moment without a pointer move. */
  private wake() {
    this.idle = false;
    clearTimeout(this.idleTimer);
    if (this.bound && !this.bound.paused) this.idleTimer = window.setTimeout(() => (this.idle = true), IDLE_MS);
  }

  private onKey(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const onButton = (e.composedPath()[0] as Element | undefined)?.localName === "button";
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const forward = this.rtl ? "ArrowLeft" : "ArrowRight";
    const back = this.rtl ? "ArrowRight" : "ArrowLeft";
    if (key === "k" || (key === " " && !onButton)) this.toggle();
    else if (key === "m" && !this.ambient) this.toggleMute();
    else if (key === "c" && this.hasCaptions && !this.ambient) this.toggleCaptions();
    else if (key === "f" && this.canFullscreen && !this.ambient) void this.toggleFullscreen();
    else if (key === forward && !this.ambient) this.seekTo(this.current + STEP);
    else if (key === back && !this.ambient) this.seekTo(this.current - STEP);
    else return;
    e.preventDefault();
    this.wake();
  }

  private onSeekKey(e: KeyboardEvent) {
    const forward = this.rtl ? "ArrowLeft" : "ArrowRight";
    const back = this.rtl ? "ArrowRight" : "ArrowLeft";
    const page = this.duration / 10;
    const to: Record<string, number> = {
      [forward]: this.current + STEP, [back]: this.current - STEP, ArrowUp: this.current + STEP, ArrowDown: this.current - STEP,
      PageUp: this.current + page, PageDown: this.current - page, Home: 0, End: this.duration,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    e.stopPropagation();
    this.seekTo(to[e.key]);
    this.wake();
  }

  private seekFromPointer(e: PointerEvent) {
    const track = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = this.rtl ? track.right - e.clientX : e.clientX - track.left;
    this.seekTo((clamp(x / track.width, 0, 1)) * this.duration);
  }

  private onSeekDown(e: PointerEvent) {
    if (e.button !== 0) return;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    this.seekingPointer = e.pointerId;
    this.seekFromPointer(e);
  }

  private onSeekMove(e: PointerEvent) {
    if (this.seekingPointer === e.pointerId) this.seekFromPointer(e);
  }

  private onSeekUp(e: PointerEvent) {
    if (this.seekingPointer !== e.pointerId) return;
    this.seekingPointer = null;
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  }

  private onFrameClick(e: MouseEvent) {
    // A click on the picture plays or pauses; the buttons over it handle their own clicks.
    const target = e.composedPath()[0] as Element;
    if (target.localName === "video" || target.classList?.contains("frame")) this.toggle();
  }

  private async startFromPoster() {
    const hadFocus = this.shadowRoot?.activeElement?.classList.contains("start");
    // The bar replaces the large button at once, so the focus has a place to go.
    this.started = true;
    this.toggle();
    if (hadFocus) {
      await this.updateComplete;
      const button = this.renderRoot.querySelector<HTMLElement & { updateComplete?: Promise<unknown> }>(".bar .toggle");
      await button?.updateComplete; // a new button takes the focus only once it has rendered
      button?.focus();
    }
  }

  /** "1:05", "1:02:05": minutes and seconds in the digits of the locale. */
  private clock(seconds: number) {
    const s = Math.max(0, Math.floor(seconds));
    const locale = this.i18n.locale;
    const n = new Intl.NumberFormat(locale, { useGrouping: false });
    const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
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
    :host([ratio]) :is(video, ::slotted(video)) { block-size: 100%; object-fit: cover; }
    :host(:fullscreen) .frame { aspect-ratio: auto; block-size: 100vh; border-radius: 0; }
    :host(:fullscreen) :is(video, ::slotted(video)) { block-size: 100%; object-fit: contain; }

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

  private renderControls() {
    const locale = this.i18n.locale;
    const pct = (v: number) => `${this.duration ? clamp((v / this.duration) * 100, 0, 100) : 0}%`;
    const spoken = (s: number) => formatDuration(Math.floor(s) * 1000, { locale, style: "long", units: 3 });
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
      <div class="frame" part="frame" style=${styleMap({ "--_bk-video-ratio": this.ratio || undefined })} @click=${this.onFrameClick}>
        ${this.src
          ? html`<video part="video" src=${this.src} poster=${this.poster || nothing} preload="metadata" playsinline></video>`
          : html`<slot @slotchange=${() => this.bind()}></slot>`}
        ${this.cue && !this.ambient ? html`<div class="cue" part="captions" aria-hidden="true">${this.cue}</div>` : nothing}
        ${this.loader.visible ? html`<bk-spinner class="spinner" size="lg"></bk-spinner>` : nothing}
        ${this.failed ? html`<p class="error controls-scheme" role="alert"><bk-icon name="error"></bk-icon>${this.i18n.t("videoError")}</p>` : nothing}
        ${!this.ambient && !this.started && !this.failed
          ? html`<bk-button class="start round controls-scheme" part="play" variant="ghost" size="lg" icon="play-arrow-fill" label=${this.i18n.t("play")}
              @click=${this.startFromPoster}></bk-button>`
          : nothing}
      </div>
      ${this.ambient
        ? html`<bk-button class="corner round controls-scheme" part="play" variant="ghost" icon=${this.paused ? "play-arrow-fill" : "pause-fill"}
            label=${this.paused ? this.i18n.t("play") : this.i18n.t("pause")} @click=${this.toggle}></bk-button>`
        : this.started && !this.failed ? this.renderControls() : nothing}
    </div>`;
  }
}

define("bk-video", BkVideo);

declare global {
  interface HTMLElementTagNameMap { "bk-video": BkVideo; }
}
