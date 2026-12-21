import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/slider-30weLVeM.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-BTiSxoP0.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./bk-tooltip.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { o as i, t as a } from "./chunks/define-C0eNrWwq.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BSqUlzdX.js";
import { n as l, r as u } from "./chunks/bk-audio-waveform-DmbYmlHP.js";
import { t as d } from "./chunks/announcer-6tMlCOq1.js";
import { r as f, t as p } from "./chunks/events-CslF_ewR.js";
import { t as m } from "./chunks/slots-BtFY2vtW.js";
import { t as h } from "./chunks/styles-QZza-cKi.js";
import { l as g, p as _ } from "./chunks/shortcuts-CnYSErhI.js";
import "./bk-audio-level.js";
import "./bk-button.js";
import "./chunks/bk-icon-4P29r_Z8.js";
import "./bk-kbd.js";
import "./chunks/check-circle-DYcaKS5n.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/mic-CoFJ15Dj.js";
import "./chunks/mic-off-Dxu2IEos.js";
import "./chunks/stop-DxSykbZq.js";
// dist/i18n/parts/load/components/bk-audio-recorder.js
s("en", "components/bk-audio-recorder", {
	audioLevel: "Level",
	audioLoud: "Too loud",
	audioQuiet: "Too quiet",
	cancel: "Cancel",
	close: "Close",
	details: "Details",
	recordAccepted: "Accepted",
	recordAgain: "Record again",
	recordChecking: "Checking…",
	recordOn: "Recording",
	recordReady: "Ready",
	recordRecorded: "Recorded",
	recordRefused: "No access to the microphone",
	recordRefusedHint: "Allow the microphone for this page in the settings of the browser. Then record again.",
	recordRejected: "Not accepted",
	recordSoon: "Get ready",
	recordStart: "Record",
	recordStarting: "Waiting for the microphone…",
	recordStop: "Stop",
	recordTake: "Take {take}",
	recordTakeOf: "Take {take} of {takes}",
	recorder: "Recorder"
}), o("components/bk-audio-recorder", { de: () => import("./chunks/bk-audio-recorder-qEbpqPNO.js") });
// dist/components/bk-audio-recorder.js
var v = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		state: {
			reflect: !0,
			useDefault: !0
		},
		reason: {},
		countdown: { type: Number },
		take: { type: Number },
		takes: { type: Number },
		duration: { type: Number },
		rate: { type: Number },
		low: { type: Number },
		high: { type: Number },
		peaks: { attribute: !1 },
		marks: { attribute: !1 },
		label: {},
		shortcut: {},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		elapsed: { state: !0 },
		zone: { state: !0 },
		below: { state: !0 },
		shortCancel: { state: !0 }
	};
	i18n = new c(this);
	slots = new m(this);
	clock = 0;
	since = 0;
	sizes = i(() => this.fit());
	watched = /* @__PURE__ */ new Set();
	cancelWidth = 0;
	cancelText = "";
	constructor() {
		super(), this.state = "idle", this.reason = "", this.countdown = 3, this.duration = 0, this.rate = 30, this.marks = [], this.label = "", this.disabled = !1, this.elapsed = 0, this.below = "", this.shortCancel = !1;
	}
	static styles = [h, r`
    :host { display: block; }
    .recorder { display: grid; gap: var(--bk-audio-recorder-gap, var(--bk-space-flow)); }
    .recorder { justify-items: center; text-align: center; }
    .prompt { font-size: var(--bk-audio-recorder-prompt-size, var(--bk-text-2xl)); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); line-height: var(--bk-line-height-heading); text-wrap: balance; }
    .take, .reason { font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); color: var(--bk-text-muted); }
    .reason { text-wrap: balance; }
    .take { font-variant-numeric: tabular-nums; }
    .stage { position: relative; inline-size: 100%; display: grid; gap: var(--bk-space-2); }
    .count { position: absolute; inset: 0; display: grid; place-items: center; font-size: var(--bk-audio-recorder-countdown-size, var(--bk-space-12)); line-height: 1; font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); font-variant-numeric: tabular-nums; }
    .stage:has(.count) bk-audio-waveform { visibility: hidden; }
    .still bk-audio-level { display: none; }
    /* Under the state there is one area for the level while it records, and for the reason after that. So no state moves the button. */
    .result { display: grid; gap: var(--bk-space-2); justify-items: center; inline-size: 100%; }
    /* The longest text of the library for this area has its room in each state, also where it needs a third line. */
    .details { inline-size: 100%; display: grid; }
    .details > * { grid-area: 1 / 1; min-inline-size: 0; }
    .room { visibility: hidden; font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); text-wrap: balance; }
    .detail { inline-size: 100%; display: grid; gap: var(--bk-space-1); align-content: start; justify-items: center; min-block-size: 2lh; font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); color: var(--bk-text-muted); }
    .detail bk-audio-level { inline-size: 100%; max-inline-size: var(--bk-width-2xs); }
    .status { display: flex; align-items: center; gap: var(--bk-space-1-5); min-block-size: 1lh; font-size: var(--bk-type-body); line-height: var(--bk-line-height-body); font-weight: var(--bk-weight-medium); }
    .status bk-icon { flex: none; }
    .time { font-variant-numeric: tabular-nums; font-weight: var(--bk-weight-regular); color: var(--bk-text-muted); white-space: nowrap; }
    .point { flex: none; inline-size: var(--bk-space-2); block-size: var(--bk-space-2); border-radius: var(--bk-radius-full); background: var(--bk-audio-recorder-live, var(--bk-danger-solid)); }
    .accepted bk-icon { color: var(--bk-success-text); }
    .rejected bk-icon, .refused bk-icon { color: var(--bk-danger-text); }
    /* The button of the recording is in the middle, whatever is beside it. */
    .footer { inline-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: var(--bk-space-4); }
    .before { justify-self: end; }
    .after { justify-self: start; display: flex; align-items: center; gap: var(--bk-space-cluster); }
    .after > bk-kbd, .after ::slotted(*) { flex: none; }
    .actions { display: flex; align-items: center; gap: var(--bk-space-cluster); }
    .actions[hidden] { display: none; }
    /* No room beside the button: the actions get a line of their own, and a long key too. */
    .footer:is(.below-actions, .below-all) { row-gap: var(--bk-space-2); }
    :is(.below-actions, .below-all) .after { display: contents; }
    :is(.below-actions, .below-all) .actions { grid-column: 1 / -1; justify-self: center; max-inline-size: 100%; flex-wrap: wrap; justify-content: center; }
    :is(.below-actions, .below-all) .actions ::slotted(*) { max-inline-size: 100%; }
    .below-actions bk-kbd { justify-self: start; }
    .below-all bk-kbd { grid-column: 1 / -1; justify-self: center; }
    .main { --_bk-audio-recorder-s: var(--bk-audio-recorder-button-size, var(--bk-space-16)); position: relative; display: grid; margin: var(--bk-space-3); }
    .main::before {
      content: ""; position: absolute; inset: 0; border-radius: var(--bk-radius-full); background: var(--bk-audio-recorder-live, var(--bk-danger-solid)); opacity: 0.18;
      scale: calc(1 + 0.45 * var(--_bk-audio-recorder-l, 0)); transition: scale var(--bk-duration-slow) var(--bk-ease-enter);
    }
    .main bk-button { --bk-button-height-md: var(--_bk-audio-recorder-s); --bk-button-radius: var(--bk-radius-full); --bk-button-icon-size: var(--bk-icon-xl); }
    @media (prefers-reduced-motion: reduce) { .main::before { scale: 1; } }
    @media (forced-colors: active) { .point { background: Highlight; } }
  `];
	push(...e) {
		if (!e.length) return;
		this.state === "recording" && this.wave?.push(...e);
		let t = this.meter;
		t && (t.level = Math.min(1, Math.max(...e.map((e) => Math.abs(e) || 0))), this.zone = t.zone, this.halo(this.live ? t.level : 0));
	}
	get samples() {
		return this.wave?.samples ?? [];
	}
	halo(e) {
		this.renderRoot?.querySelector(".main")?.style.setProperty("--_bk-audio-recorder-l", String(e));
	}
	get wave() {
		return this.renderRoot?.querySelector("bk-audio-waveform") ?? null;
	}
	get meter() {
		return this.renderRoot?.querySelector("bk-audio-level") ?? null;
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("keydown", this.onPageKey), this.state === "recording" && this.hasUpdated && this.run(), this.hasUpdated && this.watch();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("keydown", this.onPageKey), clearInterval(this.clock), this.sizes.disconnect(), this.watched.clear();
	}
	watch = () => {
		if (!this.isConnected) return;
		let e = this.renderRoot, t = /* @__PURE__ */ new Set([...e.querySelectorAll(".stage, .before bk-button, bk-kbd"), ...this.actions]), n = !1;
		for (let e of this.watched) t.has(e) || (this.sizes.unobserve(e), n = !0);
		for (let e of t) this.watched.has(e) || this.sizes.observe(e);
		this.watched = t, n && this.fit();
	};
	get actions() {
		return this.renderRoot.querySelector("slot[name=actions]")?.assignedElements({ flatten: !0 }) ?? [];
	}
	fit() {
		let e = this.renderRoot.querySelector(".footer");
		if (!e?.clientWidth) return;
		let t = parseFloat(getComputedStyle(e).gridTemplateColumns) + .5, n = parseFloat(getComputedStyle(this.renderRoot.querySelector(".actions")).columnGap) || 0, r = (e) => e?.getBoundingClientRect().width ?? 0, i = this.actions.map(r).filter((e) => e > 0), a = r(this.renderRoot.querySelector("bk-kbd")), o = [a, ...i].filter((e) => e > 0);
		this.below = a > t ? "all" : i.length && o.reduce((e, t) => e + t + n, -n) > t ? "actions" : "", this.shortCancel || (this.cancelWidth = r(this.renderRoot.querySelector(".before bk-button")) || this.cancelWidth), this.shortCancel = this.cancelWidth > t;
	}
	run() {
		clearInterval(this.clock), this.clock = window.setInterval(() => {
			this.elapsed = (performance.now() - this.since) / 1e3;
		}, 100);
	}
	willUpdate(e) {
		let t = this.i18n.t("cancel");
		t !== this.cancelText && (this.cancelText = t, this.cancelWidth = 0, this.shortCancel = !1), (e.has("state") || !this.hasUpdated) && (clearInterval(this.clock), e.get("state") === "recording" && (this.elapsed = (performance.now() - this.since) / 1e3), this.state === "recording" && (this.elapsed = 0, this.since = performance.now(), this.run()));
	}
	updated(e) {
		this.watch(), e.has("state") && (this.state === "recording" && this.wave?.clear(), !this.live && this.meter && (this.meter.level = void 0, this.zone = void 0, this.halo(0)), e.get("state") !== void 0 && d([this.text(), this.reasonText()].filter(Boolean).join(". "), { source: this }));
	}
	get live() {
		return this.state === "countdown" || this.state === "recording";
	}
	get waits() {
		return this.state === "starting" || this.state === "checking";
	}
	toggle() {
		this.disabled || this.waits || (this.state === "recording" ? p(this, "stop") : this.state === "countdown" ? this.cancel() : p(this, "start"));
	}
	cancel() {
		this.live && f(this, "cancel");
	}
	onKeydown(e) {
		e.key === "Escape" && !e.defaultPrevented && this.live && (e.preventDefault(), this.cancel());
	}
	onPageKey = (e) => {
		if (!this.shortcut || e.repeat || e.defaultPrevented || g(e) || !_(e, this.shortcut)) return;
		let t = e.composedPath()[0];
		(e.key !== " " && e.key !== "Enter" || !t?.matches?.("button, a[href], summary, [role=button], [role=switch], [role=checkbox]")) && (e.preventDefault(), this.toggle());
	};
	text() {
		return this.i18n.t({
			idle: "recordReady",
			starting: "recordStarting",
			refused: "recordRefused",
			countdown: "recordSoon",
			recording: "recordOn",
			recorded: "recordRecorded",
			checking: "recordChecking",
			accepted: "recordAccepted",
			rejected: "recordRejected"
		}[this.state]);
	}
	reasonText() {
		return this.state === "refused" ? this.reason || this.i18n.t("recordRefusedHint") : this.state === "recorded" || this.state === "accepted" || this.state === "rejected" ? this.reason : "";
	}
	takeText() {
		if (this.take === void 0) return "";
		let e = String(this.take);
		return this.takes ? this.i18n.t("recordTakeOf", {
			take: e,
			takes: String(this.takes)
		}) : this.i18n.t("recordTake", { take: e });
	}
	render() {
		let n = (e) => this.i18n.t(e), r = this.state, i = r === "recording", a = r === "accepted" ? "check-circle" : r === "rejected" ? "error" : r === "refused" ? "mic-off" : "", o = r === "recorded", s = this.duration > 0 ? Math.min(this.elapsed, this.duration) : this.elapsed, c = o ? s > 0 ? u(this.i18n.locale, s) : "" : i ? this.duration > 0 ? l(this.i18n.locale, s, this.duration) : u(this.i18n.locale, s) : "", d = this.reasonText(), f = o || r === "accepted" || r === "rejected", p = n(i ? "recordStop" : r === "countdown" ? "cancel" : o || r === "rejected" || r === "refused" ? "recordAgain" : "recordStart"), m = i && this.zone === "quiet" && this.elapsed > 1 ? n("audioQuiet") : i && this.zone === "loud" ? n("audioLoud") : "";
		return e`<div class="recorder" role="group" aria-label=${this.label || n("recorder")} @keydown=${this.onKeydown}>
      ${this.take === void 0 ? t : e`<div class="take">${this.takeText()}</div>`}
      <div class="prompt" part="prompt" ?hidden=${!this.slots.has()}><slot></slot></div>
      <div class="stage" part="stage">
        <bk-audio-waveform size="lg" ?live=${!(f && this.peaks)} .duration=${this.duration} .rate=${this.rate} .peaks=${f ? this.peaks : void 0} .marks=${f ? this.marks : []}></bk-audio-waveform>
        ${r === "countdown" ? e`<span class="count" aria-hidden="true">${this.countdown}</span>` : t}
      </div>
      <div class="result">
        <div class="status ${r}" part="status">
          ${i ? e`<span class="point"></span>` : a ? e`<bk-icon size="sm" name=${a}></bk-icon>` : t}
          <span>${this.text()}</span>${c ? e`<span class="time">${c}</span>` : t}
        </div>
        <div class="details"><span class="room" aria-hidden="true">${n("recordRefusedHint")}</span><div class="detail ${i ? "" : "still"}" part="result">
          <bk-audio-level compact size="sm" .low=${this.low} .high=${this.high} .label=${n("audioLevel")}></bk-audio-level>
          <span class="reason">${m || d}</span>
        </div></div>
      </div>
      <div class="footer ${this.below && `below-${this.below}`}" part="footer">
        <div class="before">${i ? e`<bk-button variant="ghost" icon=${this.shortCancel ? "close" : t} label=${this.shortCancel ? n("cancel") : t} @click=${this.cancel}>${this.shortCancel ? t : n("cancel")}</bk-button>` : t}</div>
        <div class="main"><bk-button variant="solid" tone=${i ? "danger" : r === "countdown" || o ? "neutral" : "accent"} icon=${i ? "stop" : r === "countdown" ? "close" : "mic"}
          label=${p} ?loading=${this.waits} ?disabled=${this.disabled} @click=${this.toggle}></bk-button></div>
        <div class="after">${this.shortcut ? e`<bk-kbd keys=${this.shortcut}></bk-kbd>` : t}<div class="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions" @slotchange=${this.watch}></slot></div></div>
      </div>
    </div>`;
	}
};
a("bk-audio-recorder", v);
export { v as BkAudioRecorder };
