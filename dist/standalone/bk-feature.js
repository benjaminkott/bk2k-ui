import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CebgjnQr.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/warning-BxRrPipZ.js";
import { t as e } from "./chunks/heading-text-DRJ_tOOV.js";
import { a as t, n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/define-CbD8c8_C.js";
import { t as o } from "./chunks/slots-DualW99_.js";
import { g as s, t as c } from "./chunks/styles-3vLLuSM_.js";
import "./bk-icon-tile.js";
// dist/components/bk-feature.js
var l = class extends r {
	static properties = {
		heading: {},
		level: { type: Number },
		icon: {}
	};
	slots = new o(this);
	get headingText() {
		return e(this);
	}
	constructor() {
		super(), this.heading = "", this.level = 3;
	}
	static styles = [c, i`
    :host { display: block; min-width: 0; color: var(--bk-feature-fg, var(--bk-text)); }
    /* A list of features: the next feature stands off from the one before it. bk-grid sets the margin of its items to 0. */
    :host(:not(:first-child)) { margin-block-start: var(--bk-feature-spacing, var(--bk-space-4)); }
    .feature { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-feature-gap, var(--bk-space-3)); min-width: 0; }
    .media { display: flex; max-inline-size: 100%; }
    .media ::slotted(img) { display: block; max-inline-size: 100%; block-size: auto; }
    .icon { --bk-icon-tile-size: var(--bk-feature-icon-size, var(--bk-control-lg)); }
    .heading {
      margin: 0; max-inline-size: 100%; overflow-wrap: break-word; ${s}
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
		let e = this.slots, r = !!this.icon || e.has("media"), i = !!this.heading || e.has("heading");
		return t`<div class="feature">
      <div class="media" part="media" ?hidden=${!r}><slot name="media">${this.icon ? t`<bk-icon-tile class="icon" part="icon" icon=${this.icon} size="lg"></bk-icon-tile>` : n}</slot></div>
      <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!i}><slot name="heading">${this.heading}</slot></div>
      <div class="body" part="body" ?hidden=${!e.has("")}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!e.has("actions")}><slot name="actions"></slot></div>
    </div>`;
	}
};
a("bk-feature", l);
export { l as BkFeature };
