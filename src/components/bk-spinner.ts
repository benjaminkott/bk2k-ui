import { css, html, svg, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/** The pulse line on the 24 grid: flat, up, deep down, up, flat. */
const line = (name: string) => html`<svg class=${name} viewBox="0 0 24 24" part="svg">${svg`<path class=${name} d="M2 12h4l3-7 5 14 3-7h5"></path>`}</svg>`;
/** The beat is a second line behind a window that moves over the trace. */
const PULSE = html`<span class="pulse">${line("track")}<span class="window">${line("beat")}</span></span>`;

/**
 * An indeterminate loading indicator. Its size is 1em by default, so it matches the surrounding text.
 * With a `label` it has the role of a status; without one it is decorative.
 *
 * `variant="pulse"` draws a pulse line instead of a ring: a faint trace with a bright beat that
 * runs along it, like a heart monitor. Use it for something that is active (a running job,
 * a live connection), not for a load. With reduced motion the trace shows in full and does not move.
 *
 * @cssprop --bk-spinner-size - Diameter (default 1em).
 * @cssprop --bk-spinner-color - Arc colour (default currentColor).
 * @cssprop --bk-spinner-track - Track colour (default a faint currentColor; pulse: a faint pulse colour).
 * @cssprop --bk-spinner-pulse-color - Colour of `variant="pulse"`, so an app can give its busy mark one colour everywhere (default --bk-spinner-color).
 * @cssprop --bk-spinner-width - Stroke width in SVG units of a 24 box (default 2.5).
 * @cssprop --bk-spinner-duration - One revolution, or one beat of `pulse` (default 0.8s; pulse 1.3s).
 * @csspart svg - The spinning SVG.
 *
 * @tag bk-spinner
 * @a11y With `label` the spinner is a `status` with that name. Without `label` it is decoration: say the state in text next to it.
 */
export class BkSpinner extends BkElement {
  static properties = { label: {}, size: { reflect: true }, variant: { reflect: true, useDefault: true } };

  /** Accessible status text, for example "Loading projects". */
  declare label: string;
  /** Preset: `sm` (--bk-icon-sm), `md` (--bk-icon-md), `lg` (twice --bk-icon-sm). Omit to follow the font size. */
  declare size: "sm" | "md" | "lg" | undefined;
  /** `ring` (default) or `pulse`: a pulse line with a running beat. */
  declare variant: "ring" | "pulse";

  /** The role and the name: the host keeps only the attributes of the app. */
  private internals = this.attachInternals();

  constructor() {
    super();
    this.label = "";
    this.variant = "ring";
  }

  static styles = [base, css`
    :host { display: inline-flex; vertical-align: middle; width: var(--bk-spinner-size, 1em); height: var(--bk-spinner-size, 1em); }
    :host([size="sm"]) { --bk-spinner-size: var(--bk-icon-sm); }
    :host([size="md"]) { --bk-spinner-size: var(--bk-icon-md); }
    :host([size="lg"]) { --bk-spinner-size: calc(2 * var(--bk-icon-sm)); }
    svg { width: 100%; height: 100%; animation: spin var(--bk-spinner-duration, 0.8s) linear infinite; }
    circle { fill: none; stroke-width: var(--bk-spinner-width, 2.5); }
    .track { stroke: var(--bk-spinner-track, color-mix(in oklab, currentColor 18%, transparent)); }
    .arc { stroke: var(--bk-spinner-color, currentColor); stroke-linecap: round; stroke-dasharray: 40 100; }
    @keyframes spin { to { transform: rotate(1turn); } }
    @media (prefers-reduced-motion: reduce) { svg { animation-duration: 2.4s; } }
    /* pulse: the trace stands still. A window runs over it, and the bright line in the window moves back by the same
       distance, so it stands still too. Only transforms move: the browser animates them without work on the main thread,
       also when many spinners run. */
    .pulse { position: relative; display: block; width: 100%; height: 100%; }
    .pulse svg { position: absolute; inset: 0; animation: none; }
    .window { position: absolute; inset: 0; clip-path: inset(0 65% 0 0); }
    .window, .window svg { animation: window var(--bk-spinner-duration, 1.3s) cubic-bezier(0.4, 0, 0.6, 1) infinite; }
    .window svg { animation-name: line; }
    path { fill: none; stroke-width: var(--bk-spinner-width, 2.5); stroke-linecap: round; stroke-linejoin: round; }
    .pulse { --_bk-spinner-c: var(--bk-spinner-pulse-color, var(--bk-spinner-color, currentColor)); }
    path.track { stroke: var(--bk-spinner-track, color-mix(in oklab, var(--_bk-spinner-c) 30%, transparent)); }
    path.beat { stroke: var(--_bk-spinner-c); }
    @keyframes window { from { transform: translateX(-35%); } to { transform: translateX(100%); } }
    @keyframes line { from { transform: translateX(35%); } to { transform: translateX(-100%); } }
    @media (prefers-reduced-motion: reduce) { .window { display: none; } path.track { stroke: var(--_bk-spinner-c); } }
    @media (forced-colors: active) { path.track { stroke: GrayText; } path.beat { stroke: CanvasText; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (!changed.has("label")) return;
    const i = this.internals;
    i.role = this.label ? "status" : null;
    i.ariaLabel = this.label || null;
    i.ariaHidden = this.label ? null : "true";
  }

  render() {
    if (this.variant === "pulse") return PULSE;
    return html`<svg viewBox="0 0 24 24" part="svg"><circle class="track" cx="12" cy="12" r="9.5"></circle><circle class="arc" cx="12" cy="12" r="9.5"></circle></svg>`;
  }
}

define("bk-spinner", BkSpinner);

declare global {
  interface HTMLElementTagNameMap { "bk-spinner": BkSpinner; }
}
