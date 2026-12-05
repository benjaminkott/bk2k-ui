import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-BKeOW2yd.js";
import { t as a } from "./chunks/slots-CS9tU4ID.js";
import { h as o, t as s } from "./chunks/styles-ye34Pk20.js";
import "./bk-icon-tile.js";
// dist/components/bk-feature.js
var c = class extends n {
	static properties = {
		heading: {},
		level: { type: Number },
		icon: {}
	};
	slots = new a(this);
	constructor() {
		super(), this.heading = "", this.level = 3;
	}
	static styles = [s, r`
    :host { display: block; min-width: 0; color: var(--bk-feature-fg, var(--bk-text)); }
    .feature { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-feature-gap, var(--bk-space-3)); min-width: 0; }
    .media { display: flex; max-inline-size: 100%; }
    .media ::slotted(img) { display: block; max-inline-size: 100%; block-size: auto; }
    .icon { --bk-icon-tile-size: var(--bk-feature-icon-size, var(--bk-control-lg)); }
    .heading {
      margin: 0; max-inline-size: 100%; overflow-wrap: break-word; ${o}
      font-size: var(--bk-feature-heading-font-size, var(--bk-type-lead));
      font-weight: var(--bk-feature-heading-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-line-height-heading); text-wrap: balance;
    }
    .body {
      max-inline-size: var(--bk-feature-measure, none); text-wrap: pretty;
      color: var(--bk-feature-body-fg, var(--bk-text-muted));
      font-size: var(--bk-feature-body-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
    }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-feature-actions-gap, var(--bk-space-cluster)); }
  `];
	render() {
		let n = this.slots, r = !!this.icon || n.has("media"), i = !!this.heading || n.has("heading");
		return e`<div class="feature">
      <div class="media" part="media" ?hidden=${!r}><slot name="media">${this.icon ? e`<bk-icon-tile class="icon" part="icon" icon=${this.icon} size="lg"></bk-icon-tile>` : t}</slot></div>
      <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!i}><slot name="heading">${this.heading}</slot></div>
      <div class="body" part="body" ?hidden=${!n.has("")}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!n.has("actions")}><slot name="actions"></slot></div>
    </div>`;
	}
};
i("bk-feature", c);
export { c as BkFeature };
