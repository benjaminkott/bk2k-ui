import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { h as a, m as o, t as s } from "./chunks/styles-DK6FAWjz.js";
import "./chunks/bk-icon-DOI0g00X.js";
// dist/components/bk-icon-tile.js
var c = class extends e {
	static properties = {
		icon: {},
		tone: { reflect: !0 },
		hue: { reflect: !0 },
		variant: { reflect: !0 },
		size: { reflect: !0 },
		label: {}
	};
	internals;
	constructor() {
		super(), this.tone = "neutral", this.variant = "soft", this.size = "md", this.internals = this.attachInternals();
	}
	static styles = [
		s,
		a,
		t`
    :host {
      --_s: var(--bk-icon-tile-size, var(--bk-control-md)); --_i: var(--bk-icon-tile-icon-size, var(--bk-icon-md));
      --_soft: var(--bk-accent-soft); --_text: var(--bk-accent-text); --_solid: var(--bk-accent-solid); --_fill: var(--bk-accent-fill); --_on: var(--bk-on-accent);
      display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      inline-size: var(--_s); block-size: var(--_s); border: var(--bk-border-width) solid var(--bk-icon-tile-border, transparent); border-radius: var(--bk-icon-tile-radius, var(--bk-radius-md));
      background: var(--bk-icon-tile-bg, var(--_soft)); color: var(--bk-icon-tile-fg, var(--_text));
      font-weight: var(--bk-weight-semibold); --bk-icon-size: var(--_i);
    }
    :host([size="sm"]) { --_s: var(--bk-icon-tile-size, var(--bk-control-sm)); --_i: var(--bk-icon-tile-icon-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_s: var(--bk-icon-tile-size, var(--bk-control-lg)); --_i: var(--bk-icon-tile-icon-size, var(--bk-icon-lg)); }
    :host([variant="solid"]) { background: var(--bk-icon-tile-bg, var(--_fill, var(--_solid))); color: var(--bk-icon-tile-fg, var(--_on)); }
    :host([tone="neutral"]) { --_fill: initial; --_soft: var(--bk-surface-3); --_text: var(--bk-text-muted); --_solid: var(--bk-neutral-solid); --_on: var(--bk-on-neutral); }
    :host([tone="info"]) { --_fill: initial; --_soft: var(--bk-info-soft); --_text: var(--bk-info-text); --_solid: var(--bk-info-solid); --_on: var(--bk-on-info); }
    :host([tone="success"]) { --_fill: initial; --_soft: var(--bk-success-soft); --_text: var(--bk-success-text); --_solid: var(--bk-success-solid); --_on: var(--bk-on-success); }
    :host([tone="warning"]) { --_fill: initial; --_soft: var(--bk-warning-soft); --_text: var(--bk-warning-text); --_solid: var(--bk-warning-solid); --_on: var(--bk-on-warning); }
    :host([tone="danger"]) { --_fill: initial; --_soft: var(--bk-danger-soft); --_text: var(--bk-danger-text); --_solid: var(--bk-danger-solid); --_on: var(--bk-on-danger); }
    :host([tone="attention"]) { --_fill: initial; --_soft: var(--bk-attention-soft); --_text: var(--bk-attention-text); --_solid: var(--bk-attention-solid); --_on: var(--bk-on-attention); }
    ${o} { --_fill: initial; --_soft: var(--_bk-hue-soft); --_text: var(--_bk-hue-text); --_solid: var(--_bk-hue-solid); --_on: var(--_bk-hue-on); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } }
  `
	];
	willUpdate(e) {
		e.has("label") && (this.internals.role = this.label ? "img" : null, this.internals.ariaLabel = this.label || null, this.internals.ariaHidden = this.label ? null : "true");
	}
	render() {
		return i`<slot>${this.icon ? i`<bk-icon name=${this.icon}></bk-icon>` : n}</slot>`;
	}
};
r("bk-icon-tile", c);
export { c as BkIconTile };
