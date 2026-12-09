import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-DJmsIw8J.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/warning-BxRrPipZ.js";
import { t as e } from "./chunks/heading-text-Cp_RHsTh.js";
import { a as t, n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/define-CWjK4kmD.js";
import { t as o } from "./chunks/slots-DN_l7IzC.js";
import { g as s, t as c } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-icon-tile.js";
// dist/components/bk-empty-state.js
var l = class extends r {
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
		return e(this);
	}
	constructor() {
		super(), this.heading = "", this.level = 2, this.variant = "plain", this.size = "md";
	}
	static styles = [c, i`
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
    .heading, ::slotted([slot="heading"]) { margin: 0; font-size: var(--bk-empty-state-heading-font-size, var(--_bk-empty-state-heading)); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); ${s} line-height: var(--bk-line-height-heading); }
    .body { max-width: var(--bk-empty-state-max-width, 42ch); color: var(--bk-text-muted); font-size: var(--bk-empty-state-body-font-size, var(--_bk-empty-state-body)); line-height: var(--bk-line-height-body); }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--bk-space-cluster); margin-top: var(--bk-space-2); }
  `];
	slots = new o(this);
	render() {
		return t`<div class="wrap" part="base">
      <slot name="icon">${this.icon ? t`<bk-icon-tile class="icon" part="icon" tone="neutral" icon=${this.icon}></bk-icon-tile>` : n}</slot>
      <slot name="heading">${this.heading ? t`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : n}</slot>
      <div class="body" part="body" ?hidden=${!this.slots.has()}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
    </div>`;
	}
};
a("bk-empty-state", l);
export { l as BkEmptyState };
