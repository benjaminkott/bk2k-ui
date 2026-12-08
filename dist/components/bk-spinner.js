import { LitElement, css, html, svg } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
const PULSE = svg`<path class="track" d="M2 12h4l3-7 5 14 3-7h5"></path><path class="beat" d="M2 12h4l3-7 5 14 3-7h5"></path>`;
class BkSpinner extends LitElement {
  static properties = { label: {}, size: { reflect: true }, variant: { reflect: true, useDefault: true } };
  /** The role and the name: the host keeps only the attributes of the app. */
  internals = this.attachInternals();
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
    /* pulse: the svg stands still, the beat (a 14 long dash on a 40 long line) runs along the trace.
       The dash pattern repeats every 54, so one beat leaves on the right while the next one enters on the left. */
    svg.pulse { overflow: visible; animation: none; }
    path { fill: none; stroke-width: var(--bk-spinner-width, 2.5); stroke-linecap: round; stroke-linejoin: round; }
    svg.pulse { --_bk-spinner-c: var(--bk-spinner-pulse-color, var(--bk-spinner-color, currentColor)); }
    path.track { stroke: var(--bk-spinner-track, color-mix(in oklab, var(--_bk-spinner-c) 30%, transparent)); }
    path.beat { stroke: var(--_bk-spinner-c); stroke-dasharray: 14 40; animation: beat var(--bk-spinner-duration, 1.3s) cubic-bezier(0.4, 0, 0.6, 1) infinite; }
    @keyframes beat { from { stroke-dashoffset: 14; } to { stroke-dashoffset: -40; } }
    @media (prefers-reduced-motion: reduce) { path.beat { display: none; } path.track { stroke: var(--_bk-spinner-c); } }
    @media (forced-colors: active) { path.track { stroke: GrayText; } path.beat { stroke: CanvasText; } }
  `];
  willUpdate(changed) {
    if (!changed.has("label"))
      return;
    const i = this.internals;
    i.role = this.label ? "status" : null;
    i.ariaLabel = this.label || null;
    i.ariaHidden = this.label ? null : "true";
  }
  render() {
    if (this.variant === "pulse")
      return html`<svg class="pulse" viewBox="0 0 24 24" part="svg">${PULSE}</svg>`;
    return html`<svg viewBox="0 0 24 24" part="svg"><circle class="track" cx="12" cy="12" r="9.5"></circle><circle class="arc" cx="12" cy="12" r="9.5"></circle></svg>`;
  }
}
define("bk-spinner", BkSpinner);
export {
  BkSpinner
};
//# sourceMappingURL=bk-spinner.js.map
