import "./chunks/tokens-yUStV4Ic.js";
import { a, s, t, u as r } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-bCbYtSG7.js";
import { t as e } from "./chunks/styles-X0gPQvC3.js";
// dist/components/bk-spinner.js
var o = (t) => a`<svg class=${t} viewBox="0 0 24 24" part="svg">${s`<path class=${t} d="M2 12h4l3-7 5 14 3-7h5"></path>`}</svg>`, n = a`<span class="pulse">${o("track")}<span class="window">${o("beat")}</span></span>`, c = class extends t {
	static properties = {
		label: {},
		size: { reflect: !0 },
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.label = "", this.variant = "ring";
	}
	static styles = [e, r`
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
	willUpdate(a) {
		if (!a.has("label")) return;
		let s = this.internals;
		s.role = this.label ? "status" : null, s.ariaLabel = this.label || null, s.ariaHidden = this.label ? null : "true";
	}
	render() {
		return this.variant === "pulse" ? n : a`<svg viewBox="0 0 24 24" part="svg"><circle class="track" cx="12" cy="12" r="9.5"></circle><circle class="arc" cx="12" cy="12" r="9.5"></circle></svg>`;
	}
};
i("bk-spinner", c);
export { c as BkSpinner };
