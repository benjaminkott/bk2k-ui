import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/styles-D8KtnTo9.js";
// dist/components/bk-status-dot.js
var o = class extends e {
	static properties = {
		tone: { reflect: !0 },
		pulse: {
			type: Boolean,
			reflect: !0
		},
		label: {}
	};
	internals;
	constructor() {
		super(), this.tone = "neutral", this.pulse = !1, this.label = "", this.internals = this.attachInternals();
	}
	static styles = [a, t`
    :host {
      --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-neutral, var(--bk-text-faint)));
      --_bk-status-dot-s: var(--bk-status-dot-size, var(--bk-space-2));
      position: relative; display: inline-block; flex: none; vertical-align: middle;
      width: var(--_bk-status-dot-s); height: var(--_bk-status-dot-s);
    }
    :host([tone="accent"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-accent, var(--bk-accent-solid))); }
    :host([tone="success"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-success, var(--bk-success-solid))); }
    :host([tone="warning"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-warning, var(--bk-warning-solid))); }
    :host([tone="danger"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-danger, var(--bk-danger-solid))); }
    :host([tone="info"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-info, var(--bk-info-solid))); }
    :host([tone="attention"]) { --_bk-status-dot-c: var(--bk-status-dot-color, var(--bk-status-dot-attention, var(--bk-attention-solid))); }
    .dot { position: absolute; inset: 0; border-radius: var(--bk-radius-full); background: var(--_bk-status-dot-c); }
    .ring {
      position: absolute; inset: 0; border-radius: var(--bk-radius-full); pointer-events: none;
      border: var(--bk-status-dot-ring-width, 1.5px) solid var(--_bk-status-dot-c); opacity: 0;
      animation: ping var(--bk-status-dot-pulse-duration, 1.8s) cubic-bezier(0, 0, 0.2, 1) infinite;
    }
    .ring + .ring { animation-delay: calc(var(--bk-status-dot-pulse-duration, 1.8s) / 4); }
    @keyframes ping { 0% { transform: scale(1); opacity: 0.9; } 70%, 100% { transform: scale(2.8); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .ring { display: none; } }
    @media (forced-colors: active) { .dot { background: CanvasText; } .ring { display: none; } }
  `];
	willUpdate(e) {
		e.has("label") && (this.internals.role = this.label ? "img" : null, this.internals.ariaLabel = this.label || null, this.internals.ariaHidden = this.label ? null : "true");
	}
	render() {
		return i`<span class="dot" part="dot"></span>${this.pulse ? i`<span class="ring"></span><span class="ring"></span>` : n}`;
	}
};
r("bk-status-dot", o);
export { o as BkStatusDot };
