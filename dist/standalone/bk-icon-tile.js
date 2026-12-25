import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-C1_30Ewy.js";
import { n as e, t as o } from "./chunks/slots-Cd1uug7b.js";
import { _ as s, t as c, v as l } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/warning-BcdURHAe.js";
// dist/components/bk-icon-tile.js
var r = class extends t {
	static properties = {
		icon: {},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		hue: { reflect: !0 },
		variant: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	internals;
	slots = new o(this);
	constructor() {
		super(), this.tone = "neutral", this.variant = "soft", this.size = "md", this.internals = this.attachInternals();
	}
	static styles = [
		c,
		l,
		u`
    :host {
      --_bk-icon-tile-s: var(--bk-icon-tile-size, var(--bk-control-md)); --_bk-icon-tile-i: var(--bk-icon-tile-icon-size, var(--bk-icon-md));
      --_bk-icon-tile-soft: var(--bk-accent-soft); --_bk-icon-tile-text: var(--bk-accent-text); --_bk-icon-tile-solid: var(--bk-accent-solid); --_bk-icon-tile-fill: var(--bk-accent-fill); --_bk-icon-tile-on: var(--bk-on-accent);
      display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      inline-size: var(--_bk-icon-tile-s); block-size: var(--_bk-icon-tile-s); border: var(--bk-border-width) solid var(--bk-icon-tile-border, transparent); border-radius: var(--bk-icon-tile-radius, var(--bk-radius-md));
      background: var(--bk-icon-tile-bg, var(--_bk-icon-tile-soft)); color: var(--bk-icon-tile-fg, var(--_bk-icon-tile-text));
      font-weight: var(--bk-weight-semibold); --bk-icon-size: var(--_bk-icon-tile-i);
    }
    :host([size="sm"]) { --_bk-icon-tile-s: var(--bk-icon-tile-size, var(--bk-control-sm)); --_bk-icon-tile-i: var(--bk-icon-tile-icon-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_bk-icon-tile-s: var(--bk-icon-tile-size, var(--bk-control-lg)); --_bk-icon-tile-i: var(--bk-icon-tile-icon-size, var(--bk-icon-lg)); }
    :host([variant="solid"]) { background: var(--bk-icon-tile-bg, var(--_bk-icon-tile-fill, var(--_bk-icon-tile-solid))); background-origin: border-box; color: var(--bk-icon-tile-fg, var(--_bk-icon-tile-on)); }
    :host([variant="outline"]) { background: var(--bk-icon-tile-bg, transparent); border-color: var(--bk-icon-tile-border, var(--bk-line)); }
    :host(:is([tone="neutral"], :not([tone]))) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-surface-3); --_bk-icon-tile-text: var(--bk-text-muted); --_bk-icon-tile-solid: var(--bk-neutral-solid); --_bk-icon-tile-on: var(--bk-on-neutral); }
    :host([tone="info"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-info-soft); --_bk-icon-tile-text: var(--bk-info-text); --_bk-icon-tile-solid: var(--bk-info-solid); --_bk-icon-tile-on: var(--bk-on-info); }
    :host([tone="success"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-success-soft); --_bk-icon-tile-text: var(--bk-success-text); --_bk-icon-tile-solid: var(--bk-success-solid); --_bk-icon-tile-on: var(--bk-on-success); }
    :host([tone="warning"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-warning-soft); --_bk-icon-tile-text: var(--bk-warning-text); --_bk-icon-tile-solid: var(--bk-warning-solid); --_bk-icon-tile-on: var(--bk-on-warning); }
    :host([tone="danger"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-danger-soft); --_bk-icon-tile-text: var(--bk-danger-text); --_bk-icon-tile-solid: var(--bk-danger-solid); --_bk-icon-tile-on: var(--bk-on-danger); }
    :host([tone="attention"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-attention-soft); --_bk-icon-tile-text: var(--bk-attention-text); --_bk-icon-tile-solid: var(--bk-attention-solid); --_bk-icon-tile-on: var(--bk-on-attention); }
    ${s} { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--_bk-hue-soft); --_bk-icon-tile-text: var(--_bk-hue-text); --_bk-icon-tile-solid: var(--_bk-hue-solid); --_bk-icon-tile-on: var(--_bk-hue-on); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } }
  `
	];
	willUpdate(a) {
		a.has("label") && (this.internals.role = this.label ? "img" : null, this.internals.ariaLabel = this.label || null, this.internals.ariaHidden = this.label ? null : "true");
	}
	render() {
		return e(this.slots, this.icon ? a`<bk-icon name=${this.icon}></bk-icon>` : n);
	}
};
i("bk-icon-tile", r);
export { r as BkIconTile };
