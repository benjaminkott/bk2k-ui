import { css, html, nothing, svg, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-button-shutter.js";
import "#bk/i18n/parts/de/components/bk-button-shutter.js";
// end of texts

/** Detail of the `tick` event: the seconds that the self-timer still counts. */
export interface ShutterTickDetail {
  remaining: number;
}

/**
 * The round button of a camera: it takes a picture or records a video. It is the one main action of a camera view, and the user finds it without
 * looking. For every other action use `<bk-button>`.
 *
 * ```html
 * <bk-button-shutter></bk-button-shutter>
 * <bk-button-shutter delay="10"></bk-button-shutter>
 * <bk-button-shutter variant="video"></bk-button-shutter>
 * ```
 *
 * **Video.** `variant="video"` has a red face. Set `recording` when the camera records: the face becomes a square, and the
 * next click stops the recording. The app sets `recording` itself, because only the camera knows when it starts.
 *
 * **Self-timer.** With `delay` a click starts a countdown, and the button shows the seconds. The `click` event comes at the end of
 * the countdown, so the app has one place for the action. A click or Escape during the countdown stops it (`cancel`). The
 * event `tick` gives each second, for a large number that a person in front of the camera can read. A click that stops a
 * recording has no delay.
 *
 * `busy` is for the time in which the camera takes the picture: the button keeps the focus and ignores clicks. To take a
 * picture with a key too, call `pressOnShortcut(id, button)` from `@bk2k/ui/shortcuts.js`.
 *
 * i18n keys: `takePicture`, `recordVideo`, `stopRecording`, `cancelTimer`, `timerStarted`, `timerCancelled`; `label` overrides the name of
 * the button while it does not count.
 *
 * @csspart control - The native button: the ring.
 * @cssprop --bk-button-shutter-size - Diameter (default from `size`: 1.4, 1.75 or 2 × --bk-control-lg).
 * @cssprop --bk-button-shutter-color - Colour of the ring and the face (default --bk-text).
 * @cssprop --bk-button-shutter-video-color - Colour of the face with `variant="video"` (default --bk-danger-solid).
 * @cssprop --bk-button-shutter-count-size - Text size of the countdown (default 0.4 × the diameter).
 * @cssprop --bk-button-shutter-ring - Width of the ring (default --bk-indicator-width + --bk-border-width).
 * @cssprop --bk-button-shutter-gap - Space between the ring and the face (default --bk-space-1).
 * @fires {Event} click - Take the picture, start the recording or stop it: at once, or at the end of the `delay`. No click while `busy`.
 * @fires {CustomEvent<ShutterTickDetail>} tick - During the countdown: at the start, and after each second. `detail.remaining` is 0 at the end and after a cancel.
 * @fires {Event} cancel - The user stops the countdown. It does not bubble.
 * @keyboard Enter, Space - Press the button; during the countdown: cancel it.
 * @keyboard Escape - During the countdown: cancel it.
 * @a11y A native button with the name "Take a picture", "Record a video", "Stop the recording" or "Cancel the timer". A screen reader announces the start and the cancel of the countdown, not each second. `busy` sets `aria-disabled` and `aria-busy`, so the focus stays.
 * @tag bk-button-shutter
 */
export class BkButtonShutter extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...BkElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    label: {},
    variant: { reflect: true, useDefault: true },
    recording: { type: Boolean, reflect: true },
    delay: { type: Number },
    remaining: { state: true },
    busy: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
  };

  /** Accessible name (default: i18n `takePicture`, `recordVideo` or `stopRecording`). */
  declare label: string | undefined;
  /** `photo` (default) or `video`. */
  declare variant: "photo" | "video";
  /** The camera records now, and the button stops the recording. */
  declare recording: boolean;
  /** Seconds of the self-timer between the press and the `click` event (default 0: at once). */
  declare delay: number;
  /** The seconds that the self-timer still counts; 0 when it does not run. Read-only. */
  declare remaining: number;
  /** The camera takes a picture now: clicks do nothing. */
  declare busy: boolean;
  /** Switches the button off, for example without a camera. */
  declare disabled: boolean;
  /** `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.busy = false;
    this.disabled = false;
    this.size = "md";
    this.variant = "photo";
    this.recording = false;
    this.delay = 0;
    this.remaining = 0;
  }

  private timer: ReturnType<typeof setTimeout> | undefined;
  /** The click that the end of the countdown fires: it starts no countdown. */
  private due = false;

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.timer);
    this.remaining = 0;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // Without a camera nothing can come at the end of the countdown.
    if (this.remaining && (this.disabled || this.busy || this.recording)) this.stop();
  }

  /** Stops the countdown. It fires `tick` with 0, and no `click`. */
  private stop() {
    clearTimeout(this.timer);
    this.remaining = 0;
    emitDetail<ShutterTickDetail>(this, "tick", { remaining: 0 });
  }

  private cancel() {
    this.stop();
    announce(this.i18n.t("timerCancelled"));
    emitLifecycle(this, "cancel");
  }

  /** Counts from the start time, so a late timer of a page in the background does not add up. */
  private count() {
    const seconds = Math.ceil(this.delay), start = performance.now();
    const next = () => {
      this.remaining = Math.max(0, seconds - Math.round((performance.now() - start) / 1000));
      emitDetail<ShutterTickDetail>(this, "tick", { remaining: this.remaining });
      if (this.remaining) {
        this.timer = setTimeout(next, start + (seconds - this.remaining + 1) * 1000 - performance.now());
        return;
      }
      this.due = true;
      this.click();
      this.due = false;
    };
    announce(this.i18n.t("timerStarted", { count: seconds }));
    next();
  }

  static styles = [base, css`
    :host { display: inline-block; vertical-align: top; --_bk-button-shutter-size: var(--bk-button-shutter-size, calc(1.75 * var(--bk-control-lg))); }
    :host([size="sm"]) { --_bk-button-shutter-size: var(--bk-button-shutter-size, calc(1.4 * var(--bk-control-lg))); }
    :host([size="lg"]) { --_bk-button-shutter-size: var(--bk-button-shutter-size, calc(2 * var(--bk-control-lg))); }
    .control {
      --_bk-button-shutter-color: var(--bk-button-shutter-color, var(--bk-text));
      display: grid; inline-size: round(var(--_bk-button-shutter-size), 2px); block-size: round(var(--_bk-button-shutter-size), 2px); margin: 0;
      padding: var(--bk-button-shutter-gap, var(--bk-space-1)); background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
      border: var(--bk-button-shutter-ring, calc(var(--bk-indicator-width) + var(--bk-border-width))) solid var(--_bk-button-shutter-color); border-radius: var(--bk-radius-full);
    }
    /* The face has a layer of its own, so the edge of the ring keeps its pixels while the face moves. */
    .face { will-change: scale; border-radius: inherit; background: var(--_bk-button-shutter-color); transition: scale var(--bk-duration-fast) var(--bk-ease), opacity var(--bk-duration-fast); }
    @media (hover: hover) { .control:hover:not(:disabled, [aria-disabled="true"]) .face { scale: 0.95; } }
    .control:active:not(:disabled, [aria-disabled="true"]) .face { scale: 0.86; }
    :host(:is([variant="video"], [recording])) .face { background: var(--bk-button-shutter-video-color, var(--bk-danger-solid)); transition: scale var(--bk-duration) var(--bk-ease), border-radius var(--bk-duration) var(--bk-ease), opacity var(--bk-duration-fast); }
    :host([recording]) .control .face { scale: 0.5; border-radius: 22%; }
    .control { position: relative; }
    .control > * { grid-area: 1 / 1; }
    /* The countdown: the number in place of the face, and a ring that runs out. */
    .count { place-self: center; font-size: var(--bk-button-shutter-count-size, calc(0.4 * var(--_bk-button-shutter-size))); line-height: 1; font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; color: var(--_bk-button-shutter-color); }
    .control.counting { border-color: color-mix(in oklab, var(--_bk-button-shutter-color) 30%, transparent); }
    .left {
      --_bk-button-shutter-line: var(--bk-button-shutter-ring, calc(var(--bk-indicator-width) + var(--bk-border-width)));
      position: absolute; inset: calc(-1 * var(--_bk-button-shutter-line)); inline-size: calc(100% + 2 * var(--_bk-button-shutter-line)); block-size: calc(100% + 2 * var(--_bk-button-shutter-line)); overflow: visible; rotate: -90deg; pointer-events: none;
    }
    .left circle {
      cx: 50%; cy: 50%; r: calc(50% - var(--_bk-button-shutter-line) / 2); fill: none; stroke: var(--_bk-button-shutter-color); stroke-width: var(--_bk-button-shutter-line);
      stroke-dasharray: 1; animation: run-out var(--_bk-button-shutter-delay) linear forwards;
    }
    @keyframes run-out { to { stroke-dashoffset: 1; } }
    @media (prefers-reduced-motion: reduce) { .left { display: none; } }
    :host([busy]) .face { scale: 0.86; opacity: 0.5; }
    .control:focus { outline: none; }
    .control:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .control:disabled { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .control[aria-disabled="true"] { cursor: progress; }
    @media (forced-colors: active) { .control { border-color: ButtonText; } .face { background: ButtonText; forced-color-adjust: none; } }
  `];

  /** Clicks the inner button, so a click from a script obeys the same states as a click of the user. */
  click() {
    this.renderRoot?.querySelector<HTMLElement>(".control")?.click();
  }

  private onClick(e: Event) {
    const counts = !this.busy && !this.recording && !this.due && (this.remaining > 0 || this.delay > 0);
    if (!this.busy && !counts) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (counts) this.remaining ? this.cancel() : this.count();
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.key !== "Escape" || !this.remaining) return;
    e.preventDefault();
    e.stopPropagation();
    this.cancel();
  }

  private get text() {
    if (this.remaining) return this.i18n.t("cancelTimer");
    return this.label || this.i18n.t(this.recording ? "stopRecording" : this.variant === "video" ? "recordVideo" : "takePicture");
  }

  render() {
    return html`<button class="control ${this.remaining ? "counting" : ""}" part="control" type="button" aria-label=${this.text} ?disabled=${this.disabled}
      aria-disabled=${this.busy ? "true" : nothing} aria-busy=${this.busy ? "true" : nothing} @click=${this.onClick} @keydown=${this.onKeydown}>${this.remaining
        ? html`<span class="count" aria-hidden="true">${new Intl.NumberFormat(this.i18n.locale).format(this.remaining)}</span><svg class="left" aria-hidden="true" style=${styleMap({ "--_bk-button-shutter-delay": `${Math.ceil(this.delay)}s` })}>${svg`<circle pathLength="1"></circle>`}</svg>`
        : html`<span class="face"></span>`}</button>`;
  }
}

define("bk-button-shutter", BkButtonShutter);

declare global {
  interface HTMLElementTagNameMap { "bk-button-shutter": BkButtonShutter; }
}
