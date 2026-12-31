import "./chunks/tokens-B-dk20vn.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/slider-gjDdT8px.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, n as t, t as s, u } from "./chunks/lit-CE6ENMV5.js";
import { c, i, t as o } from "./chunks/define-DhPnT8na.js";
import { n } from "./chunks/layout-C9YVmIWa.js";
import { t as a } from "./chunks/same-data-Cn9XjJGn.js";
import { c as v, t as f } from "./chunks/i18n-CZhU98gG.js";
import { n as d, r } from "./chunks/bk-audio-waveform-DunQQsvd.js";
import { t as y } from "./chunks/announcer-ChnNRclB.js";
import { r as m, t as h } from "./chunks/events-CslF_ewR.js";
import { n as g } from "./chunks/slots-C2tjcZWf.js";
import { t as _ } from "./chunks/styles-BzahBZEO.js";
import { l, p } from "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-audio-level.js";
import "./bk-button.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-kbd.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/mic-off-DJJeZmYx.js";
import "./chunks/stop-CkBF7AT2.js";
// dist/i18n/parts/en/components/bk-audio-recorder.js
v("en", "components/bk-audio-recorder", {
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
});
// dist/components/bk-audio-recorder.js
var b = class extends i {
	static shadowRootOptions = {
		...s.shadowRootOptions,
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
		peaks: {
			attribute: !1,
			hasChanged: a
		},
		marks: {
			attribute: !1,
			hasChanged: a
		},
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
	i18n = new f(this);
	slots = new g(this);
	clock = 0;
	since = 0;
	sizes = c(() => this.fit());
	watched = /* @__PURE__ */ new Set();
	cancelWidth = 0;
	cancelText = "";
	constructor() {
		super(), this.state = "idle", this.reason = "", this.countdown = 3, this.duration = 0, this.rate = 30, this.marks = [], this.label = "", this.disabled = !1, this.elapsed = 0, this.below = "", this.shortCancel = !1;
	}
	static styles = [_, u`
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
		super.connectedCallback(), this.hasUpdated && this.listen(), this.state === "recording" && this.hasUpdated && this.run(), this.hasUpdated && this.watch();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("keydown", this.onPageKey), clearInterval(this.clock), this.sizes.disconnect(), this.watched.clear();
	}
	listen() {
		document.removeEventListener("keydown", this.onPageKey), this.shortcut && this.isConnected && document.addEventListener("keydown", this.onPageKey);
	}
	watch = () => {
		if (!this.isConnected) return;
		let e = this.renderRoot, t = /* @__PURE__ */ new Set([...e.querySelectorAll(".stage, .before bk-button, bk-kbd"), ...this.actions]), s = !1;
		for (let e of this.watched) t.has(e) || (this.sizes.unobserve(e), s = !0);
		for (let e of t) this.watched.has(e) || this.sizes.observe(e);
		this.watched = t, s && n(() => (this.fit(), () => {}));
	};
	get actions() {
		return this.renderRoot.querySelector("slot[name=actions]")?.assignedElements({ flatten: !0 }) ?? [];
	}
	fit() {
		let e = this.renderRoot.querySelector(".footer");
		if (!e?.clientWidth) return;
		let t = parseFloat(getComputedStyle(e).gridTemplateColumns) + .5, s = parseFloat(getComputedStyle(this.renderRoot.querySelector(".actions")).columnGap) || 0, u = (e) => e?.getBoundingClientRect().width ?? 0, c = this.actions.map(u).filter((e) => e > 0), i = u(this.renderRoot.querySelector("bk-kbd")), o = [i, ...c].filter((e) => e > 0);
		this.below = i > t ? "all" : c.length && o.reduce((e, t) => e + t + s, -s) > t ? "actions" : "", this.shortCancel || (this.cancelWidth = u(this.renderRoot.querySelector(".before bk-button")) || this.cancelWidth), this.shortCancel = this.cancelWidth > t;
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
		this.watch(), e.has("shortcut") && this.listen(), e.has("state") && (this.state === "recording" && this.wave?.clear(), !this.live && this.meter && (this.meter.level = void 0, this.zone = void 0, this.halo(0)), e.get("state") !== void 0 && y([this.text(), this.reasonText()].filter(Boolean).join(". "), { source: this }));
	}
	get live() {
		return this.state === "countdown" || this.state === "recording";
	}
	get waits() {
		return this.state === "starting" || this.state === "checking";
	}
	toggle() {
		this.disabled || this.waits || (this.state === "recording" ? h(this, "stop") : this.state === "countdown" ? this.cancel() : h(this, "start"));
	}
	cancel() {
		this.live && m(this, "cancel");
	}
	onKeydown(e) {
		e.key === "Escape" && !e.defaultPrevented && this.live && (e.preventDefault(), this.cancel());
	}
	onPageKey = (e) => {
		if (!this.shortcut || e.repeat || e.defaultPrevented || l(e) || !p(e, this.shortcut)) return;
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
		let s = (e) => this.i18n.t(e), u = this.state, c = u === "recording", i = u === "accepted" ? "check-circle" : u === "rejected" ? "error" : u === "refused" ? "mic-off" : "", o = u === "recorded", n = this.duration > 0 ? Math.min(this.elapsed, this.duration) : this.elapsed, a = o ? n > 0 ? r(this.i18n.locale, n) : "" : c ? this.duration > 0 ? d(this.i18n.locale, n, this.duration) : r(this.i18n.locale, n) : "", v = this.reasonText(), f = o || u === "accepted" || u === "rejected", y = s(c ? "recordStop" : u === "countdown" ? "cancel" : o || u === "rejected" || u === "refused" ? "recordAgain" : "recordStart"), m = c && this.zone === "quiet" && this.elapsed > 1 ? s("audioQuiet") : c && this.zone === "loud" ? s("audioLoud") : "";
		return e`<div class="recorder" role="group" aria-label=${this.label || s("recorder")} @keydown=${this.onKeydown}>
      ${this.take === void 0 ? t : e`<div class="take">${this.takeText()}</div>`}
      <div class="prompt" part="prompt" ?hidden=${!this.slots.has()}><slot></slot></div>
      <div class="stage" part="stage">
        <bk-audio-waveform size="lg" ?live=${!(f && this.peaks)} .duration=${this.duration} .rate=${this.rate} .peaks=${f ? this.peaks : void 0} .marks=${f ? this.marks : []}></bk-audio-waveform>
        ${u === "countdown" ? e`<span class="count" aria-hidden="true">${this.countdown}</span>` : t}
      </div>
      <div class="result">
        <div class="status ${u}" part="status">
          ${c ? e`<span class="point"></span>` : i ? e`<bk-icon size="sm" name=${i}></bk-icon>` : t}
          <span>${this.text()}</span>${a ? e`<span class="time">${a}</span>` : t}
        </div>
        <div class="details"><span class="room" aria-hidden="true">${s("recordRefusedHint")}</span><div class="detail ${c ? "" : "still"}" part="result">
          <bk-audio-level compact size="sm" .low=${this.low} .high=${this.high} .label=${s("audioLevel")}></bk-audio-level>
          <span class="reason">${m || v}</span>
        </div></div>
      </div>
      <div class="footer ${this.below && `below-${this.below}`}" part="footer">
        <div class="before">${c ? e`<bk-button variant="ghost" icon=${this.shortCancel ? "close" : t} label=${this.shortCancel ? s("cancel") : t} @click=${this.cancel}>${this.shortCancel ? t : s("cancel")}</bk-button>` : t}</div>
        <div class="main"><bk-button variant="solid" tone=${c ? "danger" : u === "countdown" || o ? "neutral" : "accent"} icon=${c ? "stop" : u === "countdown" ? "close" : "mic"}
          label=${y} ?loading=${this.waits} ?disabled=${this.disabled} @click=${this.toggle}></bk-button></div>
        <div class="after">${this.shortcut ? e`<bk-kbd keys=${this.shortcut}></bk-kbd>` : t}<div class="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions" @slotchange=${this.watch}></slot></div></div>
      </div>
    </div>`;
	}
};
o("bk-audio-recorder", b);
export { b as BkAudioRecorder };
