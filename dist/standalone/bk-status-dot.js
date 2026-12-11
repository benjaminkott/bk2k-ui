import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-DLf_4gxE.js";
import { t as a } from "./chunks/styles-R5Ao6OjN.js";
import "./chunks/bk-icon-CQXAArPQ.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/warning-BxRrPipZ.js";
// dist/components/bk-status-dot.js
var o = class extends n {
	static properties = {
		tone: {
			reflect: !0,
			useDefault: !0
		},
		pulse: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		icon: {},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals;
	constructor() {
		super(), this.tone = "neutral", this.pulse = !1, this.label = "", this.variant = "solid", this.internals = this.attachInternals();
	}
	static styles = [a, r`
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
	willUpdate(e) {
		e.has("label") && (this.internals.role = this.label ? "img" : null, this.internals.ariaLabel = this.label || null, this.internals.ariaHidden = this.label ? null : "true");
	}
	render() {
		return e`<span class="dot" part="dot">${this.icon ? e`<bk-icon name=${this.icon}></bk-icon>` : t}</span>${this.pulse ? e`<span class="ring"></span><span class="ring"></span>` : t}`;
	}
};
i("bk-status-dot", o);
export { o as BkStatusDot };
