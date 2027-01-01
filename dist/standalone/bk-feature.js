import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-YuB8hGS8.js";
import "./chunks/icons-shared-BTLH2kHh.js";
import { t } from "./chunks/heading-text-B_wi0pvd.js";
import { K as e, M as n, W as r, Y as i, _ as a, ct as o, it as s, tt as c } from "./chunks/base-DaKMC_vQ.js";
import "./bk-icon-tile.js";
// dist/components/bk-feature.js
var l = class extends i {
	static properties = {
		heading: {},
		level: { type: Number },
		icon: {}
	};
	slots = new r(this);
	get headingText() {
		return t(this);
	}
	constructor() {
		super(), this.heading = "", this.level = 3;
	}
	static styles = [a, o`
    :host { display: block; min-width: 0; color: var(--bk-feature-fg, var(--bk-text)); }
    /* A list of features: the next feature stands off from the one before it. bk-grid sets the margin of its items to 0. */
    :host(:not(:first-child)) { margin-block-start: var(--bk-feature-spacing, var(--bk-space-4)); }
    .feature { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-feature-gap, var(--bk-space-3)); min-width: 0; }
    .media { display: flex; max-inline-size: 100%; }
    .media ::slotted(img) { display: block; max-inline-size: 100%; block-size: auto; }
    .icon { --bk-icon-tile-size: var(--bk-feature-icon-size, var(--bk-control-lg)); }
    .heading {
      margin: 0; max-inline-size: 100%; overflow-wrap: break-word; ${n}
      font-size: var(--bk-feature-heading-font-size, var(--bk-type-lead));
      font-weight: var(--bk-feature-heading-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-line-height-heading); text-wrap: balance;
    }
    .body {
      max-inline-size: var(--bk-feature-measure, var(--bk-measure-prose)); text-wrap: pretty;
      color: var(--bk-feature-body-fg, var(--bk-text-muted));
      font-size: var(--bk-feature-body-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
    }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-feature-actions-gap, var(--bk-space-cluster)); }
  `];
	render() {
		let t = this.slots, e = !!this.icon || t.has("media"), n = !!this.heading || t.has("heading");
		return s`<div class="feature">
      <div class="media" part="media" ?hidden=${!e}><slot name="media">${this.icon ? s`<bk-icon-tile class="icon" part="icon" icon=${this.icon} size="lg"></bk-icon-tile>` : c}</slot></div>
      <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!n}><slot name="heading">${this.heading}</slot></div>
      <div class="body" part="body" ?hidden=${!t.has("")}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!t.has("actions")}><slot name="actions"></slot></div>
    </div>`;
	}
};
e("bk-feature", l);
export { l as BkFeature };
