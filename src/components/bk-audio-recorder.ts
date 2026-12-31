import { LitElement, css, html, isServer, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { readSoon } from "../internal/layout.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { audioClock, audioLength, type AudioPeak } from "../internal/audio.js";
import { announce } from "../internal/announcer.js";
import { emit, emitLifecycle } from "../internal/events.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import { isEditableEvent, matchesKeys } from "../shortcuts.js";
import type { AudioMark, BkAudioWaveform } from "./bk-audio-waveform.js";
import type { AudioZone, BkAudioLevel } from "./bk-audio-level.js";
import "./bk-audio-level.js";
import "./bk-audio-waveform.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-kbd.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check-circle.js";
import "../icons/set/close.js";
import "../icons/set/error.js";
import "../icons/set/mic.js";
import "../icons/set/mic-off.js";
import "../icons/set/stop.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-audio-recorder.js";
import "#bk/i18n/parts/de/components/bk-audio-recorder.js";
// end of texts

/** What the recorder does now. The app sets it. */
export type AudioRecorderState = "idle" | "starting" | "refused" | "countdown" | "recording" | "recorded" | "checking" | "accepted" | "rejected";

/**
 * The controls of a recording: what to say, the waveform, the level, and one button to start and to stop. It shows
 * each step from the question for the microphone to the result of a check.
 *
 * ```html
 * <bk-audio-recorder take="7" takes="20" duration="2" low="0.2" high="0.9" shortcut="Space">Say “Open the door”.</bk-audio-recorder>
 * <script type="module">
 *   const recorder = document.querySelector("bk-audio-recorder");
 *   recorder.addEventListener("start", () => { recorder.state = "recording"; });
 *   recorder.addEventListener("stop", () => { recorder.state = "checking"; });
 *   // For each value of the app, up to 60 times in a second:
 *   recorder.push(0.42);
 * </script>
 * ```
 *
 * - The element does not use the microphone: the sound can also come from a server. The app records, sets `state` and calls
 *   `push()` with the loudness (0 to 1). The element fires `start`, `stop` and `cancel`.
 * - The states: `idle`, `starting` (the app waits for the microphone), `refused` (no permission), `countdown` (with the number in
 *   `countdown`), `recording`, `recorded`, `checking`, `accepted` and `rejected`. `reason` says why, under the result.
 * - `recorded` is a take that the user decides about: it shows the length of the take, and the button records again. The app
 *   puts the button that keeps the take in the `actions` slot and a `bk-audio-player` with the take below the recorder. An
 *   app that checks or saves each take at once goes from `recording` to `checking`.
 * - A recording with a known length has `duration` (seconds) and `rate` (values in a second): the picture fills from the
 *   start. Without it, the picture moves.
 * - A series: `take` and `takes` show "Take 7 of 20". The app sets the next `take` and the state `countdown` to go on without a click.
 * - `shortcut` names a key that starts and stops from anywhere on the page, for example `Space`. Esc cancels while the focus
 *   is in the recorder.
 *
 * It is content without a surface: put it in a `bk-card` or on the page. The recorded takes are a list of `bk-audio-player`.
 *
 * i18n keys: `recorder`, `recordStart`, `recordAgain`, `recordStop`, `cancel`, `recordReady`, `recordStarting`, `recordRefused`,
 * `recordRefusedHint`, `recordSoon`, `recordOn`, `recordRecorded`, `recordChecking`, `recordAccepted`, `recordRejected`, `recordTake`, `recordTakeOf`.
 *
 * @slot - What the user says or does.
 * @slot actions - More buttons beside the button of the recording, for example to skip a take or to save a recorded one. Without enough room there, they are on a line of their own below it. A `bk-button` with `block` also wraps a label that is longer than this line.
 * @csspart prompt - The text of the default slot.
 * @csspart status - The line of the state.
 * @csspart stage - The area of the waveform and of the countdown.
 * @csspart result - The reason of the result.
 * @csspart footer - The row of the buttons, with the button of the recording in the middle.
 * @cssprop --bk-audio-recorder-gap - Space between the parts (default --bk-space-flow).
 * @cssprop --bk-audio-recorder-prompt-size - Text size of the prompt (default --bk-text-2xl).
 * @cssprop --bk-audio-recorder-countdown-size - Text size of the countdown (default --bk-space-12).
 * @cssprop --bk-audio-recorder-button-size - Diameter of the button of the recording (default --bk-space-16).
 * @cssprop --bk-audio-recorder-live - Colour of the point and of the halo while it records (default --bk-danger-solid).
 * @fires {Event} start - The user starts a recording.
 * @fires {Event} stop - The user ends the recording and keeps it.
 * @fires {Event} cancel - The user stops the countdown or the recording and does not keep it. It does not bubble.
 *
 * @keyboard Space, Enter - On the button: start or stop.
 * @keyboard Escape - While the countdown or the recording runs: cancel.
 * @a11y A `group` named by `label`. A change of the state is announced, the time and the level are not. The button keeps its place and the focus when it changes from start to stop. The point of the recording has a text beside it. The halo of the button does not move with reduced motion.
 * @tag bk-audio-recorder
 */
export class BkAudioRecorder extends BkElement {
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
    peaks: { attribute: false, hasChanged: dataChanged },
    marks: { attribute: false, hasChanged: dataChanged },
    label: {},
    shortcut: {},
    disabled: { type: Boolean, reflect: true },
    elapsed: { state: true },
    zone: { state: true },
    below: { state: true },
    shortCancel: { state: true },
  };

  /** What the recorder does now. */
  declare state: AudioRecorderState;
  /** Why the app accepted or rejected the take, or how the user gives the permission. */
  declare reason: string;
  /** The number of the countdown. */
  declare countdown: number;
  /** Number of the take, from 1. */
  declare take: number | undefined;
  /** Number of takes in the series. */
  declare takes: number | undefined;
  /** Length of a take in seconds, when it is known. */
  declare duration: number;
  /** Values in a second that the app adds with `push()` (default 30). */
  declare rate: number;
  /** Under this loudness (0 to 1) the sound is too quiet. */
  declare low: number | undefined;
  /** From this loudness (0 to 1) on the sound is too loud. */
  declare high: number | undefined;
  /** The loudness of the finished take. Without it, the picture of the recording stays. */
  declare peaks: ArrayLike<AudioPeak> | undefined;
  /** Marked parts of the finished take. */
  declare marks: readonly AudioMark[];
  /** Name of the recorder for assistive technology. */
  declare label: string;
  /** A key that starts and stops from anywhere on the page, as `bk-kbd` writes it (`Space`, `Mod+R`). */
  declare shortcut: string | undefined;
  /** The user cannot record. */
  declare disabled: boolean;
  private declare elapsed: number;
  private declare zone: AudioZone | undefined;
  /** What has no room beside the button and goes below it: nothing, the actions, or also the key. */
  private declare below: "" | "actions" | "all";
  /** The button to cancel has room for its icon only. */
  private declare shortCancel: boolean;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private clock = 0;
  private since = 0;
  private sizes = resizeObserver(() => this.fit());
  private watched = new Set<Element>();
  /** The width of the button to cancel with its text, and that text. */
  private cancelWidth = 0;
  private cancelText = "";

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
    this.below = "";
    this.shortCancel = false;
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

  /** Adds the loudness now (0 to 1) to the picture and to the level. It does not render. */
  push(...levels: number[]) {
    if (!levels.length) return;
    if (this.state === "recording") this.wave?.push(...levels);
    const meter = this.meter;
    if (!meter) return;
    meter.level = Math.min(1, Math.max(...levels.map((v) => Math.abs(v) || 0)));
    this.zone = meter.zone;
    this.halo(this.live ? meter.level : 0);
  }

  /** The loudness of the last recording, for `peaks` of a `bk-audio-player`. */
  get samples(): readonly number[] { return this.wave?.samples ?? []; }

  /** The halo of the button grows with the loudness, through a custom property. */
  private halo(level: number) {
    this.renderRoot?.querySelector<HTMLElement>(".main")?.style.setProperty("--_bk-audio-recorder-l", String(level));
  }

  private get wave() { return this.renderRoot?.querySelector<BkAudioWaveform>("bk-audio-waveform") ?? null; }
  private get meter() { return this.renderRoot?.querySelector<BkAudioLevel>("bk-audio-level") ?? null; }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.listen();
    if (this.state === "recording" && this.hasUpdated) this.run();
    if (this.hasUpdated) this.watch();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this.onPageKey);
    clearInterval(this.clock);
    this.sizes.disconnect();
    this.watched.clear();
  }

  /** Listens on the page only with a `shortcut`. */
  private listen() {
    document.removeEventListener("keydown", this.onPageKey);
    if (this.shortcut && this.isConnected) document.addEventListener("keydown", this.onPageKey);
  }

  /** Observes the width of the recorder and of all that is beside the button. */
  private watch = () => {
    if (isServer || !this.isConnected) return;
    const root = this.renderRoot;
    // The stage is as wide as the footer, and its height does not change with the place of the actions.
    const now = new Set<Element>([...root.querySelectorAll(".stage, .before bk-button, bk-kbd"), ...this.actions]);
    let removed = false;
    for (const el of this.watched) if (!now.has(el)) { this.sizes.unobserve(el); removed = true; }
    for (const el of now) if (!this.watched.has(el)) this.sizes.observe(el);
    this.watched = now;
    if (removed) readSoon(() => { this.fit(); return () => {}; });
  };

  private get actions() { return this.renderRoot.querySelector<HTMLSlotElement>("slot[name=actions]")?.assignedElements({ flatten: true }) ?? []; }

  /** Finds what has room beside the button. Layout read: only after a change of a size or of the actions. */
  private fit() {
    const footer = this.renderRoot.querySelector(".footer");
    if (!footer?.clientWidth) return;
    // The computed value of the columns is in px: the first one is the room on each side of the button.
    const room = parseFloat(getComputedStyle(footer).gridTemplateColumns) + 0.5;
    const gap = parseFloat(getComputedStyle(this.renderRoot.querySelector(".actions")!).columnGap) || 0;
    const width = (el: Element | null) => el?.getBoundingClientRect().width ?? 0;
    const actions = this.actions.map(width).filter((w) => w > 0);
    const key = width(this.renderRoot.querySelector("bk-kbd"));
    const all = [key, ...actions].filter((w) => w > 0);
    this.below = key > room ? "all" : actions.length && all.reduce((sum, w) => sum + w + gap, -gap) > room ? "actions" : "";
    if (!this.shortCancel) this.cancelWidth = width(this.renderRoot.querySelector(".before bk-button")) || this.cancelWidth;
    this.shortCancel = this.cancelWidth > room;
  }

  private run() {
    if (isServer) return;
    clearInterval(this.clock);
    this.clock = window.setInterval(() => { this.elapsed = (performance.now() - this.since) / 1000; }, 100);
  }

  protected willUpdate(changed: PropertyValues) {
    const cancel = this.i18n.t("cancel");
    if (cancel !== this.cancelText) {
      // A text in another language has another width: the button shows it, and the next fit measures it.
      this.cancelText = cancel;
      this.cancelWidth = 0;
      this.shortCancel = false;
    }
    if (!changed.has("state") && this.hasUpdated) return;
    if (!isServer) clearInterval(this.clock);
    // The length of the take is exact at its end, not the time of the last tick.
    if (!isServer && changed.get("state") === "recording") this.elapsed = (performance.now() - this.since) / 1000;
    if (this.state !== "recording") return;
    this.elapsed = 0;
    if (!isServer) this.since = performance.now();
    this.run();
  }

  protected updated(changed: PropertyValues) {
    this.watch();
    if (changed.has("shortcut")) this.listen();
    if (!changed.has("state")) return;
    // A new recording starts with an empty picture; the picture of the last one stays until then.
    if (this.state === "recording") this.wave?.clear();
    if (!this.live && this.meter) {
      this.meter.level = undefined;
      this.zone = undefined;
      this.halo(0);
    }
    if (changed.get("state") !== undefined) announce([this.text(), this.reasonText()].filter(Boolean).join(". "), { source: this });
  }

  /** The states in which the sound runs, or starts soon. */
  private get live() { return this.state === "countdown" || this.state === "recording"; }
  private get waits() { return this.state === "starting" || this.state === "checking"; }

  private toggle() {
    if (this.disabled || this.waits) return;
    if (this.state === "recording") emit(this, "stop");
    else if (this.state === "countdown") this.cancel();
    else emit(this, "start");
  }

  private cancel() {
    if (this.live) emitLifecycle(this, "cancel");
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.key !== "Escape" || e.defaultPrevented || !this.live) return;
    e.preventDefault();
    this.cancel();
  }

  private onPageKey = (e: KeyboardEvent) => {
    if (!this.shortcut || e.repeat || e.defaultPrevented || isEditableEvent(e) || !matchesKeys(e, this.shortcut)) return;
    // Space and Enter press a button or open a link that has the focus.
    const target = e.composedPath()[0] as Element | undefined;
    if ((e.key === " " || e.key === "Enter") && target?.matches?.("button, a[href], summary, [role=button], [role=switch], [role=checkbox]")) return;
    e.preventDefault();
    this.toggle();
  };

  private text() {
    const keys = { idle: "recordReady", starting: "recordStarting", refused: "recordRefused", countdown: "recordSoon", recording: "recordOn", recorded: "recordRecorded", checking: "recordChecking", accepted: "recordAccepted", rejected: "recordRejected" } as const;
    return this.i18n.t(keys[this.state]);
  }

  private reasonText() {
    if (this.state === "refused") return this.reason || this.i18n.t("recordRefusedHint");
    return this.state === "recorded" || this.state === "accepted" || this.state === "rejected" ? this.reason : "";
  }

  private takeText() {
    if (this.take === undefined) return "";
    const take = String(this.take);
    return this.takes ? this.i18n.t("recordTakeOf", { take, takes: String(this.takes) }) : this.i18n.t("recordTake", { take });
  }

  render() {
    const t = (key: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(key);
    const s = this.state;
    const records = s === "recording";
    const icon = s === "accepted" ? "check-circle" : s === "rejected" ? "error" : s === "refused" ? "mic-off" : "";
    const kept = s === "recorded";
    const length = this.duration > 0 ? Math.min(this.elapsed, this.duration) : this.elapsed;
    const time = kept ? (length > 0 ? audioLength(this.i18n.locale, length) : "") : !records ? "" : this.duration > 0 ? audioClock(this.i18n.locale, length, this.duration) : audioLength(this.i18n.locale, length);
    const reason = this.reasonText();
    const done = kept || s === "accepted" || s === "rejected";
    // One button for start, stop and the end of the countdown: it keeps the focus.
    const action = records ? t("recordStop") : s === "countdown" ? t("cancel") : kept || s === "rejected" || s === "refused" ? t("recordAgain") : t("recordStart");
    // Too quiet and too loud show at once what the user can change. The first moment of a take is always quiet.
    const hint = records && this.zone === "quiet" && this.elapsed > 1 ? t("audioQuiet") : records && this.zone === "loud" ? t("audioLoud") : "";
    return html`<div class="recorder" role="group" aria-label=${this.label || t("recorder")} @keydown=${this.onKeydown}>
      ${this.take === undefined ? nothing : html`<div class="take">${this.takeText()}</div>`}
      <div class="prompt" part="prompt" ?hidden=${!this.slots.has()}><slot></slot></div>
      <div class="stage" part="stage">
        <bk-audio-waveform size="lg" ?live=${!(done && this.peaks)} .duration=${this.duration} .rate=${this.rate} .peaks=${done ? this.peaks : undefined} .marks=${done ? this.marks : []}></bk-audio-waveform>
        ${s === "countdown" ? html`<span class="count" aria-hidden="true">${this.countdown}</span>` : nothing}
      </div>
      <div class="result">
        <div class="status ${s}" part="status">
          ${records ? html`<span class="point"></span>` : icon ? html`<bk-icon size="sm" name=${icon}></bk-icon>` : nothing}
          <span>${this.text()}</span>${time ? html`<span class="time">${time}</span>` : nothing}
        </div>
        <div class="details"><span class="room" aria-hidden="true">${t("recordRefusedHint")}</span><div class="detail ${records ? "" : "still"}" part="result">
          <bk-audio-level compact size="sm" .low=${this.low} .high=${this.high} .label=${t("audioLevel")}></bk-audio-level>
          <span class="reason">${hint || reason}</span>
        </div></div>
      </div>
      <div class="footer ${this.below && `below-${this.below}`}" part="footer">
        <div class="before">${records ? html`<bk-button variant="ghost" icon=${this.shortCancel ? "close" : nothing} label=${this.shortCancel ? t("cancel") : nothing} @click=${this.cancel}>${this.shortCancel ? nothing : t("cancel")}</bk-button>` : nothing}</div>
        <div class="main"><bk-button variant="solid" tone=${records ? "danger" : s === "countdown" || kept ? "neutral" : "accent"} icon=${records ? "stop" : s === "countdown" ? "close" : "mic"}
          label=${action} ?loading=${this.waits} ?disabled=${this.disabled} @click=${this.toggle}></bk-button></div>
        <div class="after">${this.shortcut ? html`<bk-kbd keys=${this.shortcut}></bk-kbd>` : nothing}<div class="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions" @slotchange=${this.watch}></slot></div></div>
      </div>
    </div>`;
  }
}

define("bk-audio-recorder", BkAudioRecorder);

declare global {
  interface HTMLElementTagNameMap { "bk-audio-recorder": BkAudioRecorder; }
}
