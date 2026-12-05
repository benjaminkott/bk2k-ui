import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-BKeOW2yd.js";
import { t as a } from "./chunks/slots-CS9tU4ID.js";
import { t as o } from "./chunks/styles-ye34Pk20.js";
import "./chunks/bk-icon-DAhXEx27.js";
import "./chunks/format-quote-BMN2b-AN.js";
import "./chunks/person-DE-elrsL.js";
// dist/components/bk-testimonial.js
var s = class extends n {
	static properties = {
		name: {
			reflect: !0,
			useDefault: !0
		},
		byline: {},
		cite: {},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	slots = new a(this);
	constructor() {
		super(), this.name = "", this.byline = "", this.size = "md";
	}
	static styles = [o, r`
    :host {
      display: block; min-inline-size: 0;
      --_bk-testimonial-quote-size: var(--bk-type-body);
      --_bk-testimonial-quote-weight: var(--bk-weight-regular);
      --_bk-testimonial-mark: var(--bk-icon-lg);
      --_bk-testimonial-measure: var(--bk-measure-prose);
      --_bk-testimonial-leading: var(--bk-line-height-body);
      --_bk-testimonial-byline-size: var(--bk-type-small);
    }
    :host(:is([size="md"], :not([size]))) { --_bk-testimonial-quote-size: var(--bk-type-lead); --_bk-testimonial-mark: calc(var(--bk-icon-lg) * 1.5); }
    :host([size="lg"]) {
      --_bk-testimonial-quote-size: var(--bk-type-h2);
      --_bk-testimonial-quote-weight: var(--bk-weight-heading, var(--bk-weight-semibold));
      --_bk-testimonial-mark: calc(var(--bk-icon-lg) * 2);
      --_bk-testimonial-measure: var(--bk-measure-lead);
      --_bk-testimonial-leading: var(--bk-line-height-heading);
      --_bk-testimonial-byline-size: var(--bk-type-body);
    }
    figure { margin: 0; display: flex; flex-direction: column; gap: var(--bk-testimonial-gap, var(--bk-space-flow)); }
    .mark {
      color: var(--bk-testimonial-mark-color, var(--bk-text-faint));
      --bk-icon-size: var(--bk-testimonial-mark-size, var(--_bk-testimonial-mark));
    }
    blockquote {
      margin: 0; max-inline-size: var(--bk-testimonial-quote-measure, var(--_bk-testimonial-measure));
      color: var(--bk-testimonial-quote-color, var(--bk-text));
      font-size: var(--bk-testimonial-quote-font-size, var(--_bk-testimonial-quote-size));
      font-weight: var(--bk-testimonial-quote-font-weight, var(--_bk-testimonial-quote-weight));
      line-height: var(--_bk-testimonial-leading); text-wrap: var(--bk-body-wrap, pretty);
    }
    :host([size="lg"]) blockquote { font-family: var(--bk-font-heading, inherit); text-wrap: var(--bk-heading-wrap, balance); }
    ::slotted(p) { margin: 0; }
    ::slotted(p:not(:last-child)) { margin-block-end: var(--bk-space-lines); }
    figcaption { display: flex; align-items: center; gap: var(--bk-testimonial-person-gap, var(--bk-space-inline)); min-inline-size: 0; }
    .avatar { display: contents; }
    .who { display: flex; flex-direction: column; min-inline-size: 0; flex: 1; font-size: var(--_bk-testimonial-byline-size); line-height: var(--bk-line-height-tight); }
    .name { font-weight: var(--bk-testimonial-name-font-weight, var(--bk-weight-semibold)); color: var(--bk-text); }
    .byline { color: var(--bk-testimonial-byline-color, var(--bk-text-muted)); }
    .logo { flex: none; display: flex; align-items: center; }
    ::slotted([slot="logo"]) { display: block; block-size: var(--bk-testimonial-logo-height, var(--bk-icon-lg)); inline-size: auto; }
    ::slotted([slot="avatar"]) { flex: none; }
  `];
	render() {
		let n = this.slots.has("avatar"), r = this.slots.has("logo"), i = !!(this.name || this.byline) || n || r;
		return e`<figure part="base">
      <bk-icon class="mark" part="mark" name="format-quote" aria-hidden="true"></bk-icon>
      <blockquote part="quote" cite=${this.cite || t}><slot></slot></blockquote>
      <figcaption part="person" ?hidden=${!i}>
        <span class="avatar" ?hidden=${!n}><slot name="avatar"></slot></span>
        <span class="who">
          ${this.name ? e`<span class="name" part="name">${this.name}</span>` : t}
          ${this.byline ? e`<span class="byline" part="byline">${this.byline}</span>` : t}
        </span>
        <span class="logo" ?hidden=${!r}><slot name="logo"></slot></span>
      </figcaption>
    </figure>`;
	}
};
i("bk-testimonial", s);
export { s as BkTestimonial };
