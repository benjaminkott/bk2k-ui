import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { t as a } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-cta.js
var o = class extends e {
	static properties = {
		heading: {},
		level: { type: Number }
	};
	slots = new i(this);
	constructor() {
		super(), this.heading = "", this.level = 2;
	}
	static styles = [a, t`
    :host { display: block; max-inline-size: var(--bk-cta-width, var(--bk-width-narrow)); margin-inline: auto; }
    .box {
      display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--bk-cta-gap, var(--bk-space-3));
      padding: var(--bk-cta-padding-block, var(--bk-space-10)) var(--bk-cta-padding-inline, var(--bk-space-8));
      background: var(--bk-cta-bg, var(--bk-layer-raised-bg)); color: var(--bk-cta-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-cta-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-cta-radius, var(--bk-radius-xl)); box-shadow: var(--bk-cta-shadow, var(--bk-layer-raised-shadow));
    }
    .heading {
      margin: 0; max-inline-size: 100%; overflow-wrap: break-word; text-wrap: balance;
      font-family: var(--bk-font-heading, inherit); font-size: var(--bk-cta-heading-font-size, var(--bk-type-h2));
      font-weight: var(--bk-cta-heading-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading);
    }
    .body {
      max-inline-size: var(--bk-cta-measure, var(--bk-measure-lead)); text-wrap: pretty;
      color: var(--bk-cta-body-fg, var(--bk-text-muted)); font-size: var(--bk-type-body); line-height: var(--bk-leading-body);
    }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--bk-space-cluster); margin-block-start: var(--bk-space-2); }
    @media (forced-colors: active) { .box { border-color: CanvasText; } }
  `];
	render() {
		let e = this.slots;
		return n`<div class="box" part="base">
      <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!this.heading && !e.has("heading")}><slot name="heading">${this.heading}</slot></div>
      <div class="body" part="body" ?hidden=${!e.has("")}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!e.has("actions")}><slot name="actions"></slot></div>
    </div>`;
	}
};
r("bk-cta", o);
export { o as BkCta };
