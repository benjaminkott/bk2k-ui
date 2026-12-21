import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/slider-30weLVeM.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-4P29r_Z8.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-CnYSErhI.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/define-C0eNrWwq.js";
import { c as a, l as o, t as s } from "./chunks/i18n-BSqUlzdX.js";
import { n as c, r as l } from "./chunks/bk-audio-waveform-DmbYmlHP.js";
import { t as u } from "./chunks/loading-D_ZNj2WS.js";
import { t as d } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/pause-BSRvKif9.js";
import "./chunks/pause-fill-uF8Jad7q.js";
import "./chunks/play-arrow-fill-BOqJdpPj.js";
// dist/i18n/parts/load/components/bk-audio-player.js
o("en", "components/bk-audio-player", {
	audio: "Audio",
	audioError: "Cannot play the sound.",
	pause: "Pause",
	play: "Play",
	playMedia: "Play: {label}"
}), a("components/bk-audio-player", { de: () => import("./chunks/bk-audio-player-BzmLaB32.js") });
// dist/components/bk-audio-player.js
var f, p = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		src: {},
		label: {},
		peaks: { attribute: !1 },
		marks: { attribute: !1 },
		duration: { type: Number },
		loading: {
			type: Boolean,
			reflect: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		paused: { state: !0 },
		failed: { state: !0 },
		length: { state: !0 },
		clock: { state: !0 }
	};
	i18n = new s(this);
	loader = new u(this);
	audio;
	frame = 0;
	at = 0;
	constructor() {
		super(), this.src = "", this.label = "", this.marks = [], this.duration = 0, this.loading = !1, this.size = "md", this.setPaused(!0), this.failed = !1, this.length = 0, this.clock = "";
	}
	static styles = [d, r`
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
	get currentTime() {
		return this.audio?.currentTime ?? this.at;
	}
	set currentTime(e) {
		this.at = Math.max(0, Number(e) || 0), this.audio && (this.audio.currentTime = this.at), this.show(this.at);
	}
	async play() {
		if (!this.src) return;
		let e = this.load();
		f !== this && f?.pause(), f = this, this.failed = !1, e.error && e.load(), this.loader.set(!0);
		try {
			await e.play();
		} catch (t) {
			if (t.name !== "AbortError" && e === this.audio && (this.loader.set(!1), f === this && (f = void 0), this.setPaused(!0), t.name === "NotAllowedError")) throw t;
		}
	}
	pause() {
		this.audio?.pause();
	}
	setPaused(e) {
		this.paused = e;
	}
	load() {
		if (this.audio) return this.audio;
		let e = this.audio = new Audio();
		e.preload = "metadata";
		let t = (t, n) => e.addEventListener(t, () => {
			e === this.audio && n();
		});
		return t("play", () => {
			this.setPaused(!1), this.tick(), this.tell("play");
		}), t("playing", () => this.loader.set(!1)), t("waiting", () => this.loader.set(!e.paused)), t("pause", () => {
			this.loader.set(!1), this.setPaused(!0), this.at = e.currentTime, f === this && (f = void 0), this.tell("pause");
		}), t("ended", () => {
			this.at = e.currentTime = 0, this.show(0), this.tell("ended");
		}), t("durationchange", () => {
			this.length = Number.isFinite(e.duration) ? e.duration : 0;
		}), t("seeked", () => {
			e.paused && this.show(e.currentTime);
		}), t("error", () => {
			this.loader.set(!1), this.setPaused(!0), this.failed = !0, f === this && (f = void 0), this.tell("error");
		}), e.src = this.src, this.at && (e.currentTime = this.at), e;
	}
	unload() {
		let e = this.audio;
		this.audio = void 0, e && (e.pause(), e.removeAttribute("src"), e.load()), f === this && (f = void 0), this.frame && cancelAnimationFrame(this.frame), this.frame = 0, this.loader.set(!1);
	}
	tell(e) {
		this.dispatchEvent(new Event(e));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.at = this.currentTime, this.unload(), this.setPaused(!0);
	}
	willUpdate(e) {
		e.has("src") && this.hasUpdated && (this.unload(), this.at = 0, this.length = 0, this.failed = !1, this.setPaused(!0)), this.clock = this.text(this.currentTime);
	}
	updated(e) {
		(e.has("length") || e.has("duration") || e.has("src")) && this.show(this.currentTime);
	}
	get total() {
		return this.length || this.duration || 0;
	}
	text(e) {
		let t = this.total;
		return t > 0 ? c(this.i18n.locale, Math.min(e, t), t) : e > 0 ? l(this.i18n.locale, e) : "";
	}
	get wave() {
		return this.renderRoot?.querySelector("bk-audio-waveform") ?? null;
	}
	show(e) {
		let t = this.wave;
		t && (t.currentTime = e);
		let n = this.text(e);
		n !== this.clock && (this.clock = n);
	}
	tick() {
		if (this.frame) return;
		let e = () => {
			this.frame = 0;
			let t = this.audio;
			t && !t.paused && (this.wave?.seeking || this.show(t.currentTime), this.frame = requestAnimationFrame(e));
		};
		this.frame = requestAnimationFrame(e);
	}
	toggle() {
		this.paused ? this.play().catch(() => {}) : this.pause();
	}
	onSeek(e) {
		e.stopPropagation(), this.currentTime = e.target.currentTime;
	}
	render() {
		let n = this.i18n, r = this.total, i = this.paused ? this.label ? n.t("playMedia", { label: this.label }) : n.t("play") : n.t("pause"), a = r > 0 ? c(n.locale, r, r) : "";
		return e`<div class="player ${this.marks?.length ? "marked" : ""}" role="group" aria-label=${this.label || n.t("audio")}>
      <bk-button part="button" variant=${this.paused ? "soft" : "solid"} tone=${this.paused ? "neutral" : "accent"} size=${this.size} icon=${this.paused ? "play-arrow-fill" : "pause-fill"} label=${i} ?loading=${this.loader.visible} ?disabled=${!this.src} @click=${this.toggle}></bk-button>
      ${this.failed ? e`<span class="error" role="alert">${n.t("audioError")}</span>` : e`<bk-audio-waveform part="waveform" size=${this.size} seekable label=${this.label} .peaks=${this.peaks} .marks=${this.marks} .duration=${r} ?loading=${this.loading}
            @input=${this.onSeek} @change=${(e) => e.stopPropagation()}></bk-audio-waveform>
          ${this.clock ? e`<span class="time" part="time" aria-hidden="true" ><span>${this.clock}</span><span class="widest">${a}</span></span>` : t}`}
    </div>`;
	}
};
i("bk-audio-player", p);
export { p as BkAudioPlayer };
