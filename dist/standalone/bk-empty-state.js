import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-_JV9Pund.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import { t } from "./chunks/heading-text-B20xq4_b.js";
import { K as e, M as n, W as r, Y as i, _ as a, ct as o, it as s, tt as c } from "./chunks/base-s3v2ML2a.js";
import "./bk-icon-tile.js";
// dist/components/bk-empty-state.js
var l = class extends i {
	static properties = {
		icon: {},
		heading: {},
		level: { type: Number },
		variant: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	get headingText() {
		return t(this);
	}
	constructor() {
		super(), this.heading = "", this.level = 2, this.variant = "plain", this.size = "md";
	}
	static styles = [a, o`
    /* In a container with room to spare (a flex column: a pane, a panel body) it sits in the middle. */
    :host {
      display: block; margin-block: auto;
      --_bk-empty-state-pad: var(--bk-space-10); --_bk-empty-state-gap: var(--bk-space-3);
      --_bk-empty-state-icon: var(--bk-icon-lg); --_bk-empty-state-tile: calc(2 * var(--bk-icon-lg));
      --_bk-empty-state-heading: var(--bk-type-lead); --_bk-empty-state-body: var(--bk-type-body);
    }
    :host([size="sm"]) {
      --_bk-empty-state-pad: var(--bk-space-6); --_bk-empty-state-gap: var(--bk-space-2);
      --_bk-empty-state-icon: var(--bk-icon-md); --_bk-empty-state-tile: calc(2 * var(--bk-icon-md));
      --_bk-empty-state-heading: var(--bk-type-body);
    }
    :host([size="lg"]) {
      --_bk-empty-state-pad: var(--bk-space-16) var(--bk-space-6); --_bk-empty-state-gap: var(--bk-space-4);
      --_bk-empty-state-icon: round(calc(1.5 * var(--bk-icon-lg)), 2px); --_bk-empty-state-tile: var(--bk-space-16);
      --_bk-empty-state-heading: var(--bk-type-h2); --_bk-empty-state-body: var(--bk-type-lead);
    }
    .wrap {
      display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--bk-empty-state-gap, var(--_bk-empty-state-gap));
      padding: var(--bk-empty-state-padding, var(--_bk-empty-state-pad)); color: var(--bk-text);
    }
    :host([variant="dashed"]) .wrap { border: 1.5px dashed var(--bk-empty-state-border, var(--bk-line-mid)); border-radius: var(--bk-empty-state-radius, var(--bk-radius-lg)); }
    /* A neutral icon tile, as a circle */
    .icon {
      margin-bottom: var(--bk-space-1);
      --bk-icon-tile-size: var(--bk-empty-state-icon-size, var(--_bk-empty-state-tile));
      --bk-icon-tile-icon-size: var(--_bk-empty-state-icon);
      --bk-icon-tile-radius: var(--bk-radius-full);
      --bk-icon-tile-bg: var(--bk-empty-state-icon-bg, var(--bk-surface-2));
      --bk-icon-tile-fg: var(--bk-empty-state-icon-color, var(--bk-text-muted));
    }
    .heading, ::slotted([slot="heading"]) { margin: 0; font-size: var(--bk-empty-state-heading-font-size, var(--_bk-empty-state-heading)); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); ${n} line-height: var(--bk-line-height-heading); }
    .body { max-width: var(--bk-empty-state-max-width, 42ch); color: var(--bk-text-muted); font-size: var(--bk-empty-state-body-font-size, var(--_bk-empty-state-body)); line-height: var(--bk-line-height-body); }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--bk-space-cluster); margin-top: var(--bk-space-2); }
  `];
	slots = new r(this);
	render() {
		return s`<div class="wrap" part="base">
      <slot name="icon">${this.icon ? s`<bk-icon-tile class="icon" part="icon" tone="neutral" icon=${this.icon}></bk-icon-tile>` : c}</slot>
      <slot name="heading">${this.heading ? s`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : c}</slot>
      <div class="body" part="body" ?hidden=${!this.slots.has()}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
    </div>`;
	}
};
e("bk-empty-state", l);
export { l as BkEmptyState };
