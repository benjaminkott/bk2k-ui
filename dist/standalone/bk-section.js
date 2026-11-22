import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { t as a } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-section.js
var o = class extends e {
	static properties = {
		width: { reflect: !0 },
		layer: { reflect: !0 },
		sticky: {
			type: Boolean,
			reflect: !0
		},
		heading: {},
		level: {
			type: Number,
			reflect: !0
		},
		description: {}
	};
	slots = new i(this);
	constructor() {
		super(), this.width = "default", this.sticky = !1, this.heading = "", this.level = 2, this.description = "";
	}
	static styles = [a, t`
    :host {
      display: block; --_w: var(--bk-section-width-default, var(--bk-width-page));
      background: var(--bk-section-bg, var(--_bg, transparent));
      border-block-start: var(--bk-section-border, none);
      padding-block: var(--bk-section-padding-block, var(--bk-space-section));
    }
    :host([sticky]) {
      position: sticky; top: var(--bk-section-sticky-top, var(--bk-app-shell-sticky-top, 0px)); z-index: calc(var(--bk-z-sticky) - 1);
      --_bg: var(--bk-layer-sticky-bg);
      border-block-end: var(--bk-section-sticky-border, var(--bk-border-width) solid var(--bk-layer-sticky-border));
      padding-block: var(--bk-section-padding-block, var(--bk-space-2));
    }
    :host([width="narrow"]) { --_w: var(--bk-section-width-narrow, var(--bk-width-narrow)); }
    :host([width="wide"]) { --_w: var(--bk-section-width-wide, var(--bk-width-wide)); }
    :host([width="full"]) { --_w: none; }
    :host([layer="base"]) { --_bg: var(--bk-layer-base-bg); }
    :host([layer="sunken"]) { --_bg: var(--bk-layer-sunken-bg); }
    :host([layer="raised"]) { --_bg: var(--bk-layer-raised-bg); }
    /* The width is the content's: the padding comes on top, so a section's content lines up with the page width. */
    .inner {
      --_pi: var(--bk-section-padding-inline, var(--bk-space-6));
      max-width: calc(var(--_w) + 2 * var(--_pi)); margin-inline: auto; padding-inline: var(--_pi);
    }
    /* The head: the titles keep a readable line, the actions stand at the end of the row, on the last line. */
    .head {
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--bk-space-components);
      margin-block-end: var(--bk-section-gap, var(--bk-space-8));
    }
    .titles { display: grid; gap: var(--bk-space-lines); min-inline-size: 0; max-inline-size: var(--bk-section-measure, var(--bk-measure-prose)); }
    .heading {
      margin: 0; overflow-wrap: break-word; text-wrap: balance; color: var(--bk-text);
      font-family: var(--bk-font-heading, inherit); font-size: var(--bk-section-heading-size, var(--bk-type-h2));
      font-weight: var(--bk-section-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading);
    }
    :host([level="1"]) .heading { font-size: var(--bk-section-heading-size, var(--bk-type-h1)); }
    .description {
      margin: 0; text-wrap: pretty; color: var(--bk-section-description-fg, var(--bk-text-muted));
      font-size: var(--bk-type-lead); line-height: var(--bk-leading-body);
    }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } }
  `];
	render() {
		let e = this.slots, t = !!this.heading || e.has("heading"), r = !!this.description || e.has("description"), i = t || r || e.has("eyebrow");
		return n`<div class="inner" part="inner">
      <div class="head" part="head" ?hidden=${!i && !e.has("actions")}>
        <div class="titles" ?hidden=${!i}>
          <div ?hidden=${!e.has("eyebrow")}><slot name="eyebrow"></slot></div>
          <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!t}><slot name="heading">${this.heading}</slot></div>
          <div class="description" part="description" ?hidden=${!r}><slot name="description">${this.description}</slot></div>
        </div>
        <div class="actions" part="actions" ?hidden=${!e.has("actions")}><slot name="actions"></slot></div>
      </div>
      <slot></slot>
    </div>`;
	}
};
r("bk-section", o);
export { o as BkSection };
