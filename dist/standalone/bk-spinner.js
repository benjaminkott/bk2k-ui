import { a as e, l as t, s as n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/define-CPJ_o_GO.js";
import { t as a } from "./chunks/styles-Bz8F79EW.js";
// dist/components/bk-spinner.js
var o = n`<path class="track" d="M2 12h4l3-7 5 14 3-7h5"></path><path class="beat" d="M2 12h4l3-7 5 14 3-7h5"></path>`, s = class extends r {
	static properties = {
		label: {},
		size: { reflect: !0 },
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	constructor() {
		super(), this.label = "", this.variant = "ring";
	}
	static styles = [a, t`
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
	willUpdate(e) {
		e.has("label") && (this.label ? (this.setAttribute("role", "status"), this.setAttribute("aria-label", this.label), this.removeAttribute("aria-hidden")) : (this.removeAttribute("role"), this.removeAttribute("aria-label"), this.setAttribute("aria-hidden", "true")));
	}
	render() {
		return this.variant === "pulse" ? e`<svg class="pulse" viewBox="0 0 24 24" part="svg">${o}</svg>` : e`<svg viewBox="0 0 24 24" part="svg"><circle class="track" cx="12" cy="12" r="9.5"></circle><circle class="arc" cx="12" cy="12" r="9.5"></circle></svg>`;
	}
};
i("bk-spinner", s);
export { s as BkSpinner };
