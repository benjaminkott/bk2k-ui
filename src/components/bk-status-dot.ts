import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/info.js";
import "../icons/set/warning.js";
// end of icons

export type StatusDotTone = "neutral" | "accent" | "success" | "warning" | "danger" | "attention" | "info";

/**
 * A small status dot, for example online/offline, a running job, something waiting for the user.
 *
 * ```html
 * <bk-status-dot tone="success" label="Online"></bk-status-dot>
 * <bk-status-dot tone="warning" pulse label="Needs your answer"></bk-status-dot>
 * ```
 *
 * `icon` shows a small symbol in the dot, in the colour that has contrast on the tone (`--bk-on-{tone}`). A
 * symbol lets the user tell states apart without colour (an avatar shows a check for online, a clock for away).
 * Make the dot large enough for it: set `--bk-status-dot-size` to at least `--bk-space-3`. `variant="ring"` draws
 * a hollow ring instead of a filled dot (offline, not started).
 *
 * `pulse` shows sonar rings around the dot to draw attention. The dot hides the rings under
 * reduced motion. With `label` the dot is an image with that accessible name. Without `label`, it is
 * decorative: put visible text next to it.
 *
 * @csspart dot - The dot.
 * @cssprop --bk-status-dot-size - Diameter (default --bk-space-2).
 * @cssprop --bk-status-dot-color - Colour, overriding `tone`.
 * @cssprop --bk-status-dot-{tone} - Colour per tone (neutral: --bk-text-faint, accent/success/warning/danger/attention/info: --bk-X-solid).
 * @cssprop --bk-status-dot-ring-width - Width of the pulse rings (default 1.5px).
 * @cssprop --bk-status-dot-outline-width - Thickness of the line of `variant="ring"`, as a part of the radius (default 40%).
 * @cssprop --bk-status-dot-fill - Fill of the inside of `variant="ring"` (default transparent).
 * @cssprop --bk-status-dot-pulse-duration - Length of one pulse (default 1.8s).
 *
 * @tag bk-status-dot
 * @a11y With `label` the dot is an image with that name. Without `label` it is hidden from assistive technology: put visible text next to it. The pulse stops with reduced motion.
 */
export class BkStatusDot extends BkElement {
  static properties = {
    tone: { reflect: true, useDefault: true },
    pulse: { type: Boolean, reflect: true },
    label: {},
    icon: {},
    variant: { reflect: true, useDefault: true },
  };

  /** `neutral` (default), `accent`, `success`, `warning`, `danger`, `attention`, `info`. */
  declare tone: StatusDotTone;
  /** Animated rings around the dot. */
  declare pulse: boolean;
  /** Accessible name; without it the dot is decorative. */
  declare label: string;
  /** A symbol in the dot (an icon name, for example `check`). */
  declare icon: string | undefined;
  /** `solid` (default): a filled dot. `ring`: a hollow ring. */
  declare variant: "solid" | "ring";

  private readonly internals: ElementInternals;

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

  protected willUpdate(changed: PropertyValues) {
    if (!changed.has("label")) return;
    this.internals.role = this.label ? "img" : null;
    this.internals.ariaLabel = this.label || null;
    this.internals.ariaHidden = this.label ? null : "true";
  }

  render() {
    return html`<span class="dot" part="dot">${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</span>${this.pulse ? html`<span class="ring"></span><span class="ring"></span>` : nothing}`;
  }
}

define("bk-status-dot", BkStatusDot);

declare global {
  interface HTMLElementTagNameMap { "bk-status-dot": BkStatusDot; }
}
