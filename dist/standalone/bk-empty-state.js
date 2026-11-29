import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { t as a } from "./chunks/slots-CS9tU4ID.js";
import { d as o, t as s } from "./chunks/styles-cWiQpthe.js";
import "./bk-icon-tile.js";
// dist/components/bk-empty-state.js
var c = class extends e {
	static properties = {
		icon: {},
		heading: {},
		level: { type: Number },
		variant: { reflect: !0 }
	};
	constructor() {
		super(), this.heading = "", this.level = 2, this.variant = "plain";
	}
	static styles = [s, t`
    /* In a container with room to spare (a flex column: a pane, a panel body) it sits in the middle. */
    :host { display: block; margin-block: auto; }
    .wrap {
      display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--bk-empty-state-gap, var(--bk-space-3));
      padding: var(--bk-empty-state-padding, var(--bk-space-10)); color: var(--bk-text);
    }
    :host([variant="dashed"]) .wrap { border: 1.5px dashed var(--bk-empty-state-border, var(--bk-line-mid)); border-radius: var(--bk-empty-state-radius, var(--bk-radius-lg)); }
    /* A neutral icon tile, as a circle */
    .icon {
      margin-bottom: var(--bk-space-1);
      --bk-icon-tile-size: var(--bk-empty-state-icon-size, calc(2 * var(--bk-icon-lg)));
      --bk-icon-tile-icon-size: var(--bk-icon-lg);
      --bk-icon-tile-radius: var(--bk-radius-full);
      --bk-icon-tile-bg: var(--bk-empty-state-icon-bg, var(--bk-surface-2));
      --bk-icon-tile-fg: var(--bk-empty-state-icon-color, var(--bk-text-muted));
    }
    .heading, ::slotted([slot="heading"]) { margin: 0; font-size: var(--bk-type-lead); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); ${o} line-height: var(--bk-leading-heading); }
    .body { max-width: var(--bk-empty-state-max-width, 42ch); color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-leading-body); }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--bk-space-cluster); margin-top: var(--bk-space-2); }
  `];
	slots = new a(this);
	render() {
		return i`<div class="wrap" part="base">
      <slot name="icon">${this.icon ? i`<bk-icon-tile class="icon" part="icon" tone="neutral" icon=${this.icon}></bk-icon-tile>` : n}</slot>
      <slot name="heading">${this.heading ? i`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : n}</slot>
      <div class="body" part="body" ?hidden=${!this.slots.has()}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
    </div>`;
	}
};
r("bk-empty-state", c);
export { c as BkEmptyState };
