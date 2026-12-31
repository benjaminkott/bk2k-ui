import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/info.js";
import "../icons/set/warning.js";
class BkStatusDot extends BkElement {
  static properties = {
    tone: { reflect: true, useDefault: true },
    pulse: { type: Boolean, reflect: true },
    label: {},
    icon: {},
    variant: { reflect: true, useDefault: true }
  };
  internals;
  constructor() {
    super();
    this.tone = "neutral";
    this.pulse = false;
    this.label = "";
    this.variant = "solid";
    this.internals = this.attachInternals();
  }
  static styles = [base, css`
    :host {
      --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-neutral, var(--bk-text-faint)));
      --_bk-status-dot-s: var(--bk-status-dot-size, var(--bk-space-2));
      position: relative; display: inline-block; flex: none; vertical-align: middle;
      width: var(--_bk-status-dot-s); height: var(--_bk-status-dot-s);
    }
    :host { --_bk-status-dot-on: var(--bk-on-neutral); }
    :host([tone="accent"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-accent, var(--bk-accent-solid))); --_bk-status-dot-on: var(--bk-on-accent); }
    :host([tone="success"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-success, var(--bk-success-solid))); --_bk-status-dot-on: var(--bk-on-success); }
    :host([tone="warning"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-warning, var(--bk-warning-solid))); --_bk-status-dot-on: var(--bk-on-warning); }
    :host([tone="danger"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-danger, var(--bk-danger-solid))); --_bk-status-dot-on: var(--bk-on-danger); }
    :host([tone="info"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-info, var(--bk-info-solid))); --_bk-status-dot-on: var(--bk-on-info); }
    :host([tone="attention"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-attention, var(--bk-attention-solid))); --_bk-status-dot-on: var(--bk-on-attention); }
    .dot { position: absolute; inset: 0; display: grid; place-items: center; border-radius: var(--bk-radius-full); background: var(--_bk-status-dot-c); color: var(--_bk-status-dot-on); }
    .dot bk-icon { --bk-icon-size: 100%; }
    /* A gradient draws the ring: its stops are parts of the radius, so the line follows any size, also a percentage. */
    :host([variant="ring"]) .dot {
      --_bk-status-dot-line: var(--bk-status-dot-outline-width, 40%);
      background: radial-gradient(closest-side, var(--bk-status-dot-fill, transparent) calc(100% - var(--_bk-status-dot-line)), var(--_bk-status-dot-c) calc(100% - var(--_bk-status-dot-line) + 1px));
    }
    .ring {
      position: absolute; inset: 0; border-radius: var(--bk-radius-full); pointer-events: none;
      border: var(--bk-status-dot-ring-width, 1.5px) solid var(--_bk-status-dot-c); opacity: 0;
      animation: ping var(--bk-status-dot-pulse-duration, 1.8s) cubic-bezier(0, 0, 0.2, 1) infinite;
    }
    .ring + .ring { animation-delay: calc(var(--bk-status-dot-pulse-duration, 1.8s) / 4); }
    @keyframes ping { 0% { transform: scale(1); opacity: 0.9; } 70%, 100% { transform: scale(2.8); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .ring { display: none; } }
    @media (forced-colors: active) {
      .dot { background: CanvasText; color: Canvas; } .ring { display: none; }
      :host([variant="ring"]) .dot { background: radial-gradient(closest-side, Canvas 60%, CanvasText calc(60% + 1px)); }
    }
  `];
  willUpdate(changed) {
    if (!changed.has("label"))
      return;
    this.internals.role = this.label ? "img" : null;
    this.internals.ariaLabel = this.label || null;
    this.internals.ariaHidden = this.label ? null : "true";
  }
  render() {
    return html`<span class="dot" part="dot">${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</span>${this.pulse ? html`<span class="ring"></span><span class="ring"></span>` : nothing}`;
  }
}
define("bk-status-dot", BkStatusDot);
export {
  BkStatusDot
};
//# sourceMappingURL=bk-status-dot.js.map
