import "./chunks/tokens-B-dk20vn.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { n as e } from "./chunks/slots-C2tjcZWf.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/format-quote-DkbT3Cht.js";
import "./chunks/person-HLMahhIH.js";
// dist/components/bk-testimonial.js
var s = class extends i {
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
	slots = new e(this);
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
    /* A centred band (\`bk-page-section align="center"\`) centres the mark, the quote and the row of the person as a group. */
    figure { margin: 0; display: flex; flex-direction: column; align-items: var(--_bk-page-section-items, stretch); gap: var(--bk-testimonial-gap, var(--bk-space-flow)); }
    /* The ink of the quote mark fills the middle of its box: a sixth of the size is empty at the start, a quarter
       above and below. The negative margins put the ink on the edge of the content and keep the gap to the quote. */
    .mark {
      color: var(--bk-testimonial-mark-color, var(--bk-text-faint));
      --_bk-testimonial-mark-size: var(--bk-testimonial-mark-size, var(--_bk-testimonial-mark));
      --bk-icon-size: var(--_bk-testimonial-mark-size);
      /* The glyph is symmetric: the same margin at the end keeps it centred in a centred band. */
      margin-inline: round(calc(var(--_bk-testimonial-mark-size) / -6), 1px);
      margin-block: round(calc(var(--_bk-testimonial-mark-size) / -4), 1px);
    }
    blockquote {
      margin: 0; max-inline-size: var(--bk-testimonial-quote-measure, var(--_bk-testimonial-measure));
      color: var(--bk-testimonial-quote-color, var(--bk-text));
      font-size: var(--bk-testimonial-quote-font-size, var(--_bk-testimonial-quote-size));
      font-weight: var(--bk-testimonial-quote-font-weight, var(--_bk-testimonial-quote-weight));
      line-height: var(--_bk-testimonial-leading); text-wrap: var(--bk-body-wrap, pretty);
    }
    :host([size="lg"]) blockquote {
      font-family: var(--bk-font-heading, inherit); letter-spacing: var(--bk-tracking-heading); text-wrap: var(--bk-heading-wrap, balance);
      color: var(--bk-testimonial-quote-color, var(--bk-text-heading, var(--bk-text)));
    }
    ::slotted(p) { margin: 0; }
    ::slotted(p:not(:last-child)) { margin-block-end: var(--bk-space-lines); }
    figcaption { display: flex; align-items: center; gap: var(--bk-testimonial-person-gap, var(--bk-space-inline)); min-inline-size: 0; }
    .avatar { display: contents; }
    .who { display: flex; flex-direction: column; min-inline-size: 0; flex: 1; font-size: var(--_bk-testimonial-byline-size); line-height: var(--bk-line-height-tight); }
    /* Beside an avatar or a logo the lines start at one edge, also where a centred band centres the text. */
    .who.beside { text-align: start; }
    .name { font-weight: var(--bk-testimonial-name-font-weight, var(--bk-weight-semibold)); color: var(--bk-text); }
    .byline { color: var(--bk-testimonial-byline-color, var(--bk-text-muted)); }
    .logo { flex: none; display: flex; align-items: center; }
    ::slotted([slot="logo"]) { display: block; block-size: var(--bk-testimonial-logo-height, var(--bk-icon-lg)); inline-size: auto; }
    ::slotted([slot="avatar"]) { flex: none; }
  `];
	render() {
		let r = this.slots.has("avatar"), i = this.slots.has("logo"), t = !!(this.name || this.byline) || r || i;
		return a`<figure part="base">
      <bk-icon class="mark" part="mark" name="format-quote" aria-hidden="true"></bk-icon>
      <blockquote part="quote" cite=${this.cite || n}><slot></slot></blockquote>
      <figcaption part="person" ?hidden=${!t}>
        <span class="avatar" ?hidden=${!r}><slot name="avatar"></slot></span>
        <span class=${r || i ? "who beside" : "who"}>
          ${this.name ? a`<span class="name" part="name">${this.name}</span>` : n}
          ${this.byline ? a`<span class="byline" part="byline">${this.byline}</span>` : n}
        </span>
        <span class="logo" ?hidden=${!i}><slot name="logo"></slot></span>
      </figcaption>
    </figure>`;
	}
};
t("bk-testimonial", s);
export { s as BkTestimonial };
