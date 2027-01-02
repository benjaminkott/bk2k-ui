import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/format-quote.js";
import "../icons/set/person.js";
class BkTestimonial extends BkElement {
  static properties = {
    name: { reflect: true, useDefault: true },
    byline: {},
    cite: {},
    size: { reflect: true, useDefault: true }
  };
  slots = new SlotController(this);
  constructor() {
    super();
    this.name = "";
    this.byline = "";
    this.size = "md";
  }
  static styles = [base, css`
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
    const avatar = this.slots.has("avatar");
    const logo = this.slots.has("logo");
    const person = !!(this.name || this.byline) || avatar || logo;
    return html`<figure part="base">
      <bk-icon class="mark" part="mark" name="format-quote" aria-hidden="true"></bk-icon>
      <blockquote part="quote" cite=${this.cite || nothing}><slot></slot></blockquote>
      <figcaption part="person" ?hidden=${!person}>
        <span class="avatar" ?hidden=${!avatar}><slot name="avatar"></slot></span>
        <span class=${avatar || logo ? "who beside" : "who"}>
          ${this.name ? html`<span class="name" part="name">${this.name}</span>` : nothing}
          ${this.byline ? html`<span class="byline" part="byline">${this.byline}</span>` : nothing}
        </span>
        <span class="logo" ?hidden=${!logo}><slot name="logo"></slot></span>
      </figcaption>
    </figure>`;
  }
}
define("bk-testimonial", BkTestimonial);
export {
  BkTestimonial
};
//# sourceMappingURL=bk-testimonial.js.map
