import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-CPJ_o_GO.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { h as a, t as o } from "./chunks/styles-Bz8F79EW.js";
// dist/components/bk-page-cta.js
var s = class extends n {
	static properties = {
		heading: {},
		level: { type: Number },
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	slots = new i(this);
	constructor() {
		super(), this.heading = "", this.level = 2, this.variant = "card";
	}
	static styles = [o, t`
    :host { display: block; max-inline-size: var(--bk-page-cta-width, var(--bk-width-narrow)); margin-inline: auto; }
    .box {
      display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--bk-page-cta-gap, var(--bk-space-3));
      padding: var(--bk-page-cta-padding-block, var(--bk-space-10)) var(--bk-page-cta-padding-inline, var(--bk-space-8));
      background: var(--bk-page-cta-bg, var(--bk-layer-raised-bg)); color: var(--bk-page-cta-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-page-cta-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-page-cta-radius, var(--bk-radius-xl)); box-shadow: var(--bk-page-cta-shadow, var(--bk-layer-raised-shadow));
    }
    /* The border stays transparent, so the content keeps its place when the variant changes. */
    :host([variant="plain"]) .box {
      background: var(--bk-page-cta-bg, transparent); color: var(--bk-page-cta-fg, inherit);
      border-color: var(--bk-page-cta-border, transparent); box-shadow: var(--bk-page-cta-shadow, none);
    }
    .heading {
      margin: 0; max-inline-size: 100%; overflow-wrap: break-word; text-wrap: balance;
      ${a} font-size: var(--bk-page-cta-heading-font-size, var(--bk-type-h2));
      font-weight: var(--bk-page-cta-heading-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading);
    }
    .body {
      max-inline-size: var(--bk-page-cta-measure, var(--bk-measure-lead)); text-wrap: pretty;
      color: var(--bk-page-cta-body-fg, var(--bk-text-muted)); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--bk-space-cluster); margin-block-start: var(--bk-space-2); }
    @media (forced-colors: active) { :host(:not([variant="plain"])) .box { border-color: CanvasText; } }
  `];
	render() {
		let t = this.slots;
		return e`<div class="box" part="base">
      <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!this.heading && !t.has("heading")}><slot name="heading">${this.heading}</slot></div>
      <div class="body" part="body" ?hidden=${!t.has("")}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!t.has("actions")}><slot name="actions"></slot></div>
    </div>`;
	}
};
r("bk-page-cta", s);
export { s as BkPageCta };
