import { css, html, nothing, svg } from "lit";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emitDetail, emitLifecycle } from "../internal/events.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-button-shutter.js";
import "#bk/i18n/parts/de/components/bk-button-shutter.js";
class BkButtonShutter extends BkElement {
  static shadowRootOptions = { ...BkElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    label: {},
    variant: { reflect: true, useDefault: true },
    recording: { type: Boolean, reflect: true },
    delay: { type: Number },
    remaining: { state: true },
    busy: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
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
  timer;
  /** The click that the end of the countdown fires: it starts no countdown. */
  due = false;
  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.timer);
    this.remaining = 0;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (this.remaining && (this.disabled || this.busy || this.recording))
      this.stop();
  }
  /** Stops the countdown. It fires `tick` with 0, and no `click`. */
  stop() {
    clearTimeout(this.timer);
    this.remaining = 0;
    emitDetail(this, "tick", { remaining: 0 });
  }
  cancel() {
    this.stop();
    announce(this.i18n.t("timerCancelled"));
    emitLifecycle(this, "cancel");
  }
  /** Counts from the start time, so a late timer of a page in the background does not add up. */
  count() {
    const seconds = Math.ceil(this.delay), start = performance.now();
    const next = () => {
      this.remaining = Math.max(0, seconds - Math.round((performance.now() - start) / 1e3));
      emitDetail(this, "tick", { remaining: this.remaining });
      if (this.remaining) {
        this.timer = setTimeout(next, start + (seconds - this.remaining + 1) * 1e3 - performance.now());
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
    this.renderRoot?.querySelector(".control")?.click();
  }
  onClick(e) {
    const counts = !this.busy && !this.recording && !this.due && (this.remaining > 0 || this.delay > 0);
    if (!this.busy && !counts)
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (counts)
      this.remaining ? this.cancel() : this.count();
  }
  onKeydown(e) {
    if (e.key !== "Escape" || !this.remaining)
      return;
    e.preventDefault();
    e.stopPropagation();
    this.cancel();
  }
  get text() {
    if (this.remaining)
      return this.i18n.t("cancelTimer");
    return this.label || this.i18n.t(this.recording ? "stopRecording" : this.variant === "video" ? "recordVideo" : "takePicture");
  }
  render() {
    return html`<button class="control ${this.remaining ? "counting" : ""}" part="control" type="button" aria-label=${this.text} ?disabled=${this.disabled}
      aria-disabled=${this.busy ? "true" : nothing} aria-busy=${this.busy ? "true" : nothing} @click=${this.onClick} @keydown=${this.onKeydown}>${this.remaining ? html`<span class="count" aria-hidden="true">${new Intl.NumberFormat(this.i18n.locale).format(this.remaining)}</span><svg class="left" aria-hidden="true" style=${styleMap({ "--_bk-button-shutter-delay": `${Math.ceil(this.delay)}s` })}>${svg`<circle pathLength="1"></circle>`}</svg>` : html`<span class="face"></span>`}</button>`;
  }
}
define("bk-button-shutter", BkButtonShutter);
export {
  BkButtonShutter
};
//# sourceMappingURL=bk-button-shutter.js.map
