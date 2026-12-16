import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-B_UORkn_.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/slots-Bc0p0vp4.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-ChBus-ni.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/style-map-B97Ikipr.js";
import { i as a, t as o } from "./chunks/define-DqLHte68.js";
import { c as s, l as c, t as l } from "./chunks/i18n-DfLHF1bm.js";
import { a as u } from "./chunks/format-C0dVUgMG.js";
import { t as d } from "./chunks/loading-D_ZNj2WS.js";
import { t as f } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./chunks/bk-icon-DmrhPGwZ.js";
import "./bk-spinner.js";
import "./chunks/closed-caption-CnJInFtE.js";
import "./chunks/closed-caption-fill-PlMslC35.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/fullscreen-C3A4RuBF.js";
import "./chunks/fullscreen-exit-X3chiVdh.js";
import "./chunks/pause-BSRvKif9.js";
import "./chunks/pause-fill-uF8Jad7q.js";
import "./chunks/play-arrow-fill-BOqJdpPj.js";
import "./chunks/volume-off-DIhS32a_.js";
import "./chunks/volume-up-Cot2fBws.js";
// dist/i18n/parts/load/components/bk-video.js
c("en", "components/bk-video", {
	captions: "Captions",
	exitFullscreen: "Exit full screen",
	fullscreen: "Full screen",
	mute: "Mute",
	pause: "Pause",
	play: "Play",
	progress: "Progress",
	video: "Video",
	videoError: "Cannot play the video.",
	videoSeek: "Position",
	videoTime: "{current} of {duration}"
}), s("components/bk-video", { de: () => import("./chunks/bk-video-Bi60nUaw.js") });
// dist/components/bk-video.js
var p = 5, m = 2500, h = [
	"play",
	"pause",
	"playing",
	"waiting",
	"canplay",
	"timeupdate",
	"durationchange",
	"loadedmetadata",
	"progress",
	"volumechange",
	"ended",
	"error",
	"seeking",
	"seeked"
], g = (e, t, n) => Math.min(n, Math.max(t, e)), _ = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		src: {},
		poster: {},
		ratio: { reflect: !0 },
		label: {},
		ambient: {
			type: Boolean,
			reflect: !0
		},
		paused: { state: !0 },
		started: { state: !0 },
		current: { state: !0 },
		duration: { state: !0 },
		loadedTo: { state: !0 },
		muted: { state: !0 },
		captions: { state: !0 },
		cue: { state: !0 },
		hasCaptions: { state: !0 },
		fullscreen: { state: !0 },
		canFullscreen: { state: !0 },
		idle: { state: !0 },
		failed: { state: !0 }
	};
	i18n = new l(this);
	loader = new d(this);
	bound = null;
	idleTimer = 0;
	seekingPointer = null;
	onMedia = () => this.sync();
	onTracks = () => this.syncTracks();
	onCue = () => this.syncCue();
	onFullscreen = () => {
		this.fullscreen = document.fullscreenElement === this;
	};
	constructor() {
		super(), this.src = "", this.poster = "", this.ambient = !1, this.paused = !0, this.started = !1, this.current = 0, this.duration = 0, this.loadedTo = 0, this.muted = !1, this.captions = !1, this.cue = "", this.hasCaptions = !1, this.fullscreen = !1, this.canFullscreen = !1, this.idle = !1, this.failed = !1;
	}
	get media() {
		return a(this)?.querySelector(":scope > video") ?? this.renderRoot?.querySelector("video") ?? null;
	}
	play() {
		return this.media?.play() ?? Promise.resolve();
	}
	pause() {
		this.media?.pause();
	}
	connectedCallback() {
		super.connectedCallback(), this.canFullscreen = !!document.fullscreenEnabled, document.addEventListener("fullscreenchange", this.onFullscreen), this.hasUpdated && this.bind();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("fullscreenchange", this.onFullscreen), clearTimeout(this.idleTimer), this.unbind();
	}
	firstUpdated() {
		this.bind();
	}
	updated(e) {
		e.has("src") && e.get("src") !== void 0 && this.bind();
	}
	bind() {
		let e = this.media;
		if (e !== this.bound && (this.unbind(), this.bound = e, e)) {
			e.controls = !1, e.playsInline = !0;
			for (let t of h) e.addEventListener(t, this.onMedia);
			e.textTracks.addEventListener("addtrack", this.onTracks), e.textTracks.addEventListener("change", this.onTracks), this.ambient && matchMedia("(prefers-reduced-motion: reduce)").matches && (e.autoplay = !1, e.pause()), this.syncTracks(), this.sync();
		}
	}
	unbind() {
		let e = this.bound;
		if (e) {
			for (let t of h) e.removeEventListener(t, this.onMedia);
			e.textTracks.removeEventListener("addtrack", this.onTracks), e.textTracks.removeEventListener("change", this.onTracks);
			for (let t of this.captionTracks(e)) t.removeEventListener("cuechange", this.onCue);
			this.bound = null;
		}
	}
	sync() {
		let e = this.bound;
		e && (this.paused = e.paused, (!e.paused || e.currentTime > 0) && (this.started = !0), this.current = e.currentTime, this.duration = Number.isFinite(e.duration) ? e.duration : 0, this.loadedTo = e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0, this.muted = e.muted || e.volume === 0, this.failed = !!e.error, this.loader.set(!e.paused && e.readyState < HTMLMediaElement.HAVE_FUTURE_DATA && !e.error), e.paused && this.wake());
	}
	captionTracks(e) {
		return [...e.textTracks].filter((e) => e.kind === "captions" || e.kind === "subtitles");
	}
	syncTracks() {
		let e = this.bound;
		if (!e) return;
		let t = this.captionTracks(e);
		this.hasCaptions = t.length > 0;
		for (let e of t) e.removeEventListener("cuechange", this.onCue), e.mode === "showing" && (e.mode = "hidden");
		let n = t.find((e) => e.mode === "hidden");
		n?.addEventListener("cuechange", this.onCue), this.captions = !!n, this.syncCue();
	}
	syncCue() {
		let e = this.bound ? this.captionTracks(this.bound).find((e) => e.mode === "hidden") : void 0, t = e?.activeCues ? [...e.activeCues] : [];
		this.cue = t.map((e) => e.text.replace(/<[^>]+>/g, "")).join("\n");
	}
	toggle() {
		let e = this.bound;
		e && (e.paused || e.ended ? e.play().catch(() => {}) : e.pause());
	}
	toggleMute() {
		let e = this.bound;
		e && (e.muted = !this.muted, !e.muted && e.volume === 0 && (e.volume = 1));
	}
	toggleCaptions() {
		let e = this.bound;
		if (!e) return;
		let t = this.captionTracks(e);
		if (this.captions) for (let e of t) e.mode = "disabled";
		else {
			let e = this.i18n.locale.toLowerCase().split("-")[0], n = t.find((t) => t.language.toLowerCase().split("-")[0] === e) ?? t[0];
			for (let e of t) e.mode = e === n ? "hidden" : "disabled";
		}
		this.syncTracks();
	}
	async toggleFullscreen() {
		document.fullscreenElement === this ? await document.exitFullscreen().catch(() => {}) : await this.requestFullscreen().catch(() => {});
	}
	seekTo(e) {
		let t = this.bound;
		t && this.duration && (t.currentTime = g(e, 0, this.duration), this.current = t.currentTime);
	}
	get rtl() {
		return getComputedStyle(this).direction === "rtl";
	}
	wake() {
		this.idle = !1, clearTimeout(this.idleTimer), this.bound && !this.bound.paused && (this.idleTimer = window.setTimeout(() => this.idle = !0, m));
	}
	onKey(e) {
		if (e.altKey || e.ctrlKey || e.metaKey) return;
		let t = e.composedPath()[0]?.localName === "button", n = e.key.length === 1 ? e.key.toLowerCase() : e.key, r = this.rtl ? "ArrowLeft" : "ArrowRight", i = this.rtl ? "ArrowRight" : "ArrowLeft";
		if (n === "k" || n === " " && !t) this.toggle();
		else if (n === "m" && !this.ambient) this.toggleMute();
		else if (n === "c" && this.hasCaptions && !this.ambient) this.toggleCaptions();
		else if (n === "f" && this.canFullscreen && !this.ambient) this.toggleFullscreen();
		else if (n === r && !this.ambient) this.seekTo(this.current + p);
		else if (n === i && !this.ambient) this.seekTo(this.current - p);
		else return;
		e.preventDefault(), this.wake();
	}
	onSeekKey(e) {
		let t = this.rtl ? "ArrowLeft" : "ArrowRight", n = this.rtl ? "ArrowRight" : "ArrowLeft", r = this.duration / 10, i = {
			[t]: this.current + p,
			[n]: this.current - p,
			ArrowUp: this.current + p,
			ArrowDown: this.current - p,
			PageUp: this.current + r,
			PageDown: this.current - r,
			Home: 0,
			End: this.duration
		};
		e.key in i && (e.preventDefault(), e.stopPropagation(), this.seekTo(i[e.key]), this.wake());
	}
	seekFromPointer(e) {
		let t = e.currentTarget.getBoundingClientRect(), n = this.rtl ? t.right - e.clientX : e.clientX - t.left;
		this.seekTo(g(n / t.width, 0, 1) * this.duration);
	}
	onSeekDown(e) {
		e.button === 0 && (e.currentTarget.setPointerCapture(e.pointerId), this.seekingPointer = e.pointerId, this.seekFromPointer(e));
	}
	onSeekMove(e) {
		this.seekingPointer === e.pointerId && this.seekFromPointer(e);
	}
	onSeekUp(e) {
		this.seekingPointer === e.pointerId && (this.seekingPointer = null, e.currentTarget.releasePointerCapture(e.pointerId));
	}
	onFrameClick(e) {
		let t = e.composedPath()[0];
		(t.localName === "video" || t.classList?.contains("frame")) && this.toggle();
	}
	async startFromPoster() {
		let e = this.shadowRoot?.activeElement?.classList.contains("start");
		if (this.started = !0, this.toggle(), e) {
			await this.updateComplete;
			let e = this.renderRoot.querySelector(".bar .toggle");
			await e?.updateComplete, e?.focus();
		}
	}
	clock(e) {
		let t = Math.max(0, Math.floor(e)), n = this.i18n.locale, r = new Intl.NumberFormat(n, { useGrouping: !1 }), i = new Intl.NumberFormat(n, {
			minimumIntegerDigits: 2,
			useGrouping: !1
		}), a = Math.floor(t / 3600), o = Math.floor(t % 3600 / 60), s = t % 60;
		return a ? `${r.format(a)}:${i.format(o)}:${i.format(s)}` : `${r.format(o)}:${i.format(s)}`;
	}
	static styles = [f, r`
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
	renderControls() {
		let n = this.i18n.locale, r = (e) => `${this.duration ? g(e / this.duration * 100, 0, 100) : 0}%`, a = (e) => u(Math.floor(e) * 1e3, {
			locale: n,
			style: "long",
			units: 3
		});
		return e`<div class="bar controls-scheme" part="controls">
      <bk-button class="toggle" variant="ghost" size="sm" icon=${this.paused ? "play-arrow-fill" : "pause-fill"}
        label=${this.paused ? this.i18n.t("play") : this.i18n.t("pause")} @click=${this.toggle}></bk-button>
      <span class="time" part="time" aria-hidden="true">${this.clock(this.current)}</span>
      <div class="seek" part="seek" role="slider" tabindex="0" aria-label=${this.i18n.t("videoSeek")}
        aria-valuemin="0" aria-valuemax=${Math.round(this.duration)} aria-valuenow=${Math.round(this.current)}
        aria-valuetext=${this.i18n.t("videoTime", {
			current: a(this.current),
			duration: a(this.duration)
		})}
        style=${i({
			"--_bk-video-played": r(this.current),
			"--_bk-video-loaded": r(this.loadedTo)
		})}
        @keydown=${this.onSeekKey} @pointerdown=${this.onSeekDown} @pointermove=${this.onSeekMove} @pointerup=${this.onSeekUp} @pointercancel=${this.onSeekUp}>
        <span class="track"><span class="loaded"></span><span class="played"></span></span><span class="thumb"></span>
      </div>
      <span class="time" part="time" aria-hidden="true">${this.clock(this.duration)}</span>
      <bk-button class="mute" variant="ghost" size="sm" icon=${this.muted ? "volume-off" : "volume-up"} label=${this.i18n.t("mute")}
        .pressed=${this.muted} @click=${this.toggleMute}></bk-button>
      ${this.hasCaptions ? e`<bk-button class="cc" variant="ghost" size="sm" icon=${this.captions ? "closed-caption-fill" : "closed-caption"}
        label=${this.i18n.t("captions")} .pressed=${this.captions} @click=${this.toggleCaptions}></bk-button>` : t}
      ${this.canFullscreen ? e`<bk-button class="fs" variant="ghost" size="sm" icon=${this.fullscreen ? "fullscreen-exit" : "fullscreen"}
        label=${this.fullscreen ? this.i18n.t("exitFullscreen") : this.i18n.t("fullscreen")} @click=${this.toggleFullscreen}></bk-button>` : t}
    </div>`;
	}
	render() {
		let n = [
			"player",
			this.idle && !this.paused ? "idle" : "",
			this.ambient ? "ambient" : ""
		].filter(Boolean).join(" ");
		return e`<div class=${n} part="base" role="group" aria-label=${this.label || this.i18n.t("video")}
        @keydown=${this.onKey} @pointermove=${this.wake} @focusin=${this.wake}>
      <div class="frame" part="frame" style=${i({ "--_bk-video-ratio": this.ratio || void 0 })} @click=${this.onFrameClick}>
        ${this.src ? e`<video part="video" src=${this.src} poster=${this.poster || t} preload="metadata" playsinline></video>` : e`<slot @slotchange=${() => this.bind()}></slot>`}
        ${this.cue && !this.ambient ? e`<div class="cue" part="captions" aria-hidden="true">${this.cue}</div>` : t}
        ${this.loader.visible ? e`<bk-spinner class="spinner" size="lg"></bk-spinner>` : t}
        ${this.failed ? e`<p class="error controls-scheme" role="alert"><bk-icon name="error"></bk-icon>${this.i18n.t("videoError")}</p>` : t}
        ${!this.ambient && !this.started && !this.failed ? e`<bk-button class="start round controls-scheme" part="play" variant="ghost" size="lg" icon="play-arrow-fill" label=${this.i18n.t("play")}
              @click=${this.startFromPoster}></bk-button>` : t}
      </div>
      ${this.ambient ? e`<bk-button class="corner round controls-scheme" part="play" variant="ghost" icon=${this.paused ? "play-arrow-fill" : "pause-fill"}
            label=${this.paused ? this.i18n.t("play") : this.i18n.t("pause")} @click=${this.toggle}></bk-button>` : this.started && !this.failed ? this.renderControls() : t}
    </div>`;
	}
};
o("bk-video", _);
export { _ as BkVideo };
