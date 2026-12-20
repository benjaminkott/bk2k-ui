import { LitElement, css, html, isServer, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { audioClock, audioLength } from "../internal/audio.js";
import { announce } from "../internal/announcer.js";
import { emit, emitLifecycle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import { isEditableEvent, matchesKeys } from "../shortcuts.js";
import "./bk-audio-level.js";
import "./bk-audio-waveform.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-kbd.js";
import "../icons/set/check-circle.js";
import "../icons/set/close.js";
import "../icons/set/error.js";
import "../icons/set/mic.js";
import "../icons/set/mic-off.js";
import "../icons/set/stop.js";
import "#bk/i18n/parts/en/components/bk-audio-recorder.js";
import "#bk/i18n/parts/de/components/bk-audio-recorder.js";
import "#bk/i18n/parts/load/components/bk-audio-recorder.js";
class BkAudioRecorder extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    state: { reflect: true, useDefault: true },
    reason: {},
    countdown: { type: Number },
    take: { type: Number },
    takes: { type: Number },
    duration: { type: Number },
    rate: { type: Number },
    low: { type: Number },
    high: { type: Number },
    peaks: { attribute: false },
    marks: { attribute: false },
    label: {},
    shortcut: {},
    disabled: { type: Boolean, reflect: true },
    elapsed: { state: true },
    zone: { state: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  clock = 0;
  since = 0;
  constructor() {
    super();
    this.state = "idle";
    this.reason = "";
    this.countdown = 3;
    this.duration = 0;
    this.rate = 30;
    this.marks = [];
    this.label = "";
    this.disabled = false;
    this.elapsed = 0;
  }
  static styles = [base, css`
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
    .after { justify-self: start; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    .main { --_bk-audio-recorder-s: var(--bk-audio-recorder-button-size, var(--bk-space-16)); position: relative; display: grid; margin: var(--bk-space-3); }
    .main::before {
      content: ""; position: absolute; inset: 0; border-radius: var(--bk-radius-full); background: var(--bk-audio-recorder-live, var(--bk-danger-solid)); opacity: 0.18;
      scale: calc(1 + 0.45 * var(--_bk-audio-recorder-l, 0)); transition: scale var(--bk-duration-slow) var(--bk-ease-enter);
    }
    .main bk-button { --bk-button-height-md: var(--_bk-audio-recorder-s); --bk-button-radius: var(--bk-radius-full); --bk-button-icon-size: var(--bk-icon-xl); }
    @media (prefers-reduced-motion: reduce) { .main::before { scale: 1; } }
    @media (forced-colors: active) { .point { background: Highlight; } }
  `];
  /** Adds the loudness now (0 to 1) to the picture and to the level. It does not render. */
  push(...levels) {
    if (!levels.length)
      return;
    if (this.state === "recording")
      this.wave?.push(...levels);
    const meter = this.meter;
    if (!meter)
      return;
    meter.level = Math.min(1, Math.max(...levels.map((v) => Math.abs(v) || 0)));
    this.zone = meter.zone;
    this.halo(this.live ? meter.level : 0);
  }
  /** The loudness of the last recording, for `peaks` of a `bk-audio-player`. */
  get samples() {
    return this.wave?.samples ?? [];
  }
  /** The halo of the button grows with the loudness, through a custom property. */
  halo(level) {
    this.renderRoot?.querySelector(".main")?.style.setProperty("--_bk-audio-recorder-l", String(level));
  }
  get wave() {
    return this.renderRoot?.querySelector("bk-audio-waveform") ?? null;
  }
  get meter() {
    return this.renderRoot?.querySelector("bk-audio-level") ?? null;
  }
  connectedCallback() {
    super.connectedCallback();
    if (!isServer)
      document.addEventListener("keydown", this.onPageKey);
    if (this.state === "recording" && this.hasUpdated)
      this.run();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this.onPageKey);
    clearInterval(this.clock);
  }
  run() {
    if (isServer)
      return;
    clearInterval(this.clock);
    this.clock = window.setInterval(() => {
      this.elapsed = (performance.now() - this.since) / 1e3;
    }, 100);
  }
  willUpdate(changed) {
    if (!changed.has("state") && this.hasUpdated)
      return;
    if (!isServer)
      clearInterval(this.clock);
    if (this.state !== "recording")
      return;
    this.elapsed = 0;
    if (!isServer)
      this.since = performance.now();
    this.run();
  }
  updated(changed) {
    if (!changed.has("state"))
      return;
    if (this.state === "recording")
      this.wave?.clear();
    if (!this.live && this.meter) {
      this.meter.level = void 0;
      this.zone = void 0;
      this.halo(0);
    }
    if (changed.get("state") !== void 0)
      announce([this.text(), this.reasonText()].filter(Boolean).join(". "), { source: this });
  }
  /** The states in which the sound runs, or starts soon. */
  get live() {
    return this.state === "countdown" || this.state === "recording";
  }
  get waits() {
    return this.state === "starting" || this.state === "checking";
  }
  toggle() {
    if (this.disabled || this.waits)
      return;
    if (this.state === "recording")
      emit(this, "stop");
    else if (this.state === "countdown")
      this.cancel();
    else
      emit(this, "start");
  }
  cancel() {
    if (this.live)
      emitLifecycle(this, "cancel");
  }
  onKeydown(e) {
    if (e.key !== "Escape" || e.defaultPrevented || !this.live)
      return;
    e.preventDefault();
    this.cancel();
  }
  onPageKey = (e) => {
    if (!this.shortcut || e.repeat || e.defaultPrevented || isEditableEvent(e) || !matchesKeys(e, this.shortcut))
      return;
    const target = e.composedPath()[0];
    if ((e.key === " " || e.key === "Enter") && target?.matches?.("button, a[href], summary, [role=button], [role=switch], [role=checkbox]"))
      return;
    e.preventDefault();
    this.toggle();
  };
  text() {
    const keys = { idle: "recordReady", starting: "recordStarting", refused: "recordRefused", countdown: "recordSoon", recording: "recordOn", checking: "recordChecking", accepted: "recordAccepted", rejected: "recordRejected" };
    return this.i18n.t(keys[this.state]);
  }
  reasonText() {
    if (this.state === "refused")
      return this.reason || this.i18n.t("recordRefusedHint");
    return this.state === "accepted" || this.state === "rejected" ? this.reason : "";
  }
  takeText() {
    if (this.take === void 0)
      return "";
    const take = String(this.take);
    return this.takes ? this.i18n.t("recordTakeOf", { take, takes: String(this.takes) }) : this.i18n.t("recordTake", { take });
  }
  render() {
    const t = (key) => this.i18n.t(key);
    const s = this.state;
    const records = s === "recording";
    const icon = s === "accepted" ? "check-circle" : s === "rejected" ? "error" : s === "refused" ? "mic-off" : "";
    const time = !records ? "" : this.duration > 0 ? audioClock(this.i18n.locale, Math.min(this.elapsed, this.duration), this.duration) : audioLength(this.i18n.locale, this.elapsed);
    const reason = this.reasonText();
    const done = s === "accepted" || s === "rejected";
    const action = records ? t("recordStop") : s === "countdown" ? t("cancel") : s === "rejected" || s === "refused" ? t("recordAgain") : t("recordStart");
    const hint = records && this.zone === "quiet" && this.elapsed > 1 ? t("audioQuiet") : records && this.zone === "loud" ? t("audioLoud") : "";
    return html`<div class="recorder" role="group" aria-label=${this.label || t("recorder")} @keydown=${this.onKeydown}>
      ${this.take === void 0 ? nothing : html`<div class="take">${this.takeText()}</div>`}
      <div class="prompt" part="prompt" ?hidden=${!this.slots.has()}><slot></slot></div>
      <div class="stage" part="stage">
        <bk-audio-waveform size="lg" ?live=${!(done && this.peaks)} .duration=${this.duration} .rate=${this.rate} .peaks=${done ? this.peaks : void 0} .marks=${done ? this.marks : []}></bk-audio-waveform>
        ${s === "countdown" ? html`<span class="count" aria-hidden="true">${this.countdown}</span>` : nothing}
      </div>
      <div class="result">
        <div class="status ${s}" part="status">
          ${records ? html`<span class="point"></span>` : icon ? html`<bk-icon size="sm" name=${icon}></bk-icon>` : nothing}
          <span>${this.text()}</span>${time ? html`<span class="time">${time}</span>` : nothing}
        </div>
        <div class="detail ${records ? "" : "still"}" part="result">
          <bk-audio-level compact size="sm" .low=${this.low} .high=${this.high} .label=${t("audioLevel")}></bk-audio-level>
          <span class="reason">${hint || reason}</span>
        </div>
      </div>
      <div class="footer" part="footer">
        <div class="before">${records ? html`<bk-button variant="ghost" @click=${this.cancel}>${t("cancel")}</bk-button>` : nothing}</div>
        <div class="main"><bk-button variant="solid" tone=${records ? "danger" : s === "countdown" ? "neutral" : "accent"} icon=${records ? "stop" : s === "countdown" ? "close" : "mic"}
          label=${action} ?loading=${this.waits} ?disabled=${this.disabled} @click=${this.toggle}></bk-button></div>
        <div class="after">${this.shortcut ? html`<bk-kbd keys=${this.shortcut}></bk-kbd>` : nothing}<slot name="actions" ?hidden=${!this.slots.has("actions")}></slot></div>
      </div>
    </div>`;
  }
}
define("bk-audio-recorder", BkAudioRecorder);
export {
  BkAudioRecorder
};
//# sourceMappingURL=bk-audio-recorder.js.map
