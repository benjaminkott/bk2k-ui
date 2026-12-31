import "./chunks/tokens-B-dk20vn.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/slider-gjDdT8px.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, n as t, t as l, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-DGRS8iyw.js";
import { t as o } from "./chunks/same-data-Cn9XjJGn.js";
import { c, t as s } from "./chunks/i18n-B_REup1t.js";
import { n, r } from "./chunks/bk-audio-waveform-D30aYuwl.js";
import { t as d } from "./chunks/loading-DJ3qrupp.js";
import { t as f } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/pause-D6xjJll0.js";
import "./chunks/pause-fill-e67XrvZE.js";
import "./chunks/play-arrow-fill-2mYN1wc2.js";
// dist/i18n/parts/en/components/bk-audio-player.js
c("en", "components/bk-audio-player", {
	audio: "Audio",
	audioError: "Cannot play the sound.",
	pause: "Pause",
	play: "Play",
	playMedia: "Play: {label}"
});
// dist/components/bk-audio-player.js
var p, m = class extends i {
	static shadowRootOptions = {
		...l.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		src: {},
		label: {},
		peaks: {
			attribute: !1,
			hasChanged: o
		},
		marks: {
			attribute: !1,
			hasChanged: o
		},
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
	loader = new d(this);
	audio;
	frame = 0;
	at = 0;
	constructor() {
		super(), this.src = "", this.label = "", this.marks = [], this.duration = 0, this.loading = !1, this.size = "md", this.setPaused(!0), this.failed = !1, this.length = 0, this.clock = "";
	}
	static styles = [f, u`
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
		p !== this && p?.pause(), p = this, this.failed = !1, e.error && e.load(), this.loader.set(!0);
		try {
			await e.play();
		} catch (t) {
			if (t.name !== "AbortError" && e === this.audio && (this.loader.set(!1), p === this && (p = void 0), this.setPaused(!0), t.name === "NotAllowedError")) throw t;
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
		let t = (t, l) => e.addEventListener(t, () => {
			e === this.audio && l();
		});
		return t("play", () => {
			this.setPaused(!1), this.tick(), this.tell("play");
		}), t("playing", () => this.loader.set(!1)), t("waiting", () => this.loader.set(!e.paused)), t("pause", () => {
			this.loader.set(!1), this.setPaused(!0), this.at = e.currentTime, p === this && (p = void 0), this.tell("pause");
		}), t("ended", () => {
			this.at = e.currentTime = 0, this.show(0), this.tell("ended");
		}), t("durationchange", () => {
			this.length = Number.isFinite(e.duration) ? e.duration : 0;
		}), t("seeked", () => {
			e.paused && this.show(e.currentTime);
		}), t("error", () => {
			this.loader.set(!1), this.setPaused(!0), this.failed = !0, p === this && (p = void 0), this.tell("error");
		}), e.src = this.src, this.at && (e.currentTime = this.at), e;
	}
	unload() {
		let e = this.audio;
		this.audio = void 0, e && (e.pause(), e.removeAttribute("src"), e.load()), p === this && (p = void 0), this.frame && cancelAnimationFrame(this.frame), this.frame = 0, this.loader.set(!1);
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
		return t > 0 ? n(this.i18n.locale, Math.min(e, t), t) : e > 0 ? r(this.i18n.locale, e) : "";
	}
	get wave() {
		return this.renderRoot?.querySelector("bk-audio-waveform") ?? null;
	}
	show(e) {
		let t = this.wave;
		t && (t.currentTime = e);
		let l = this.text(e);
		l !== this.clock && (this.clock = l);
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
		let l = this.i18n, u = this.total, i = this.paused ? this.label ? l.t("playMedia", { label: this.label }) : l.t("play") : l.t("pause"), a = u > 0 ? n(l.locale, u, u) : "";
		return e`<div class="player ${this.marks?.length ? "marked" : ""}" role="group" aria-label=${this.label || l.t("audio")}>
      <bk-button part="button" variant=${this.paused ? "soft" : "solid"} tone=${this.paused ? "neutral" : "accent"} size=${this.size} icon=${this.paused ? "play-arrow-fill" : "pause-fill"} label=${i} ?loading=${this.loader.visible} ?disabled=${!this.src} @click=${this.toggle}></bk-button>
      ${this.failed ? e`<span class="error" role="alert">${l.t("audioError")}</span>` : e`<bk-audio-waveform part="waveform" size=${this.size} seekable label=${this.label} .peaks=${this.peaks} .marks=${this.marks} .duration=${u} ?loading=${this.loading}
            @input=${this.onSeek} @change=${(e) => e.stopPropagation()}></bk-audio-waveform>
          ${this.clock ? e`<span class="time" part="time" aria-hidden="true" ><span>${this.clock}</span><span class="widest">${a}</span></span>` : t}`}
    </div>`;
	}
};
a("bk-audio-player", m);
export { m as BkAudioPlayer };
