import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/format-quote.js";
import "../icons/set/person.js";
// end of icons

/**
 * A quote of a person: a customer in a feature section, a review on a product page, a pull quote
 * in a page band. It shows the quote, the name and the byline (the role and the company) with
 * the semantics of a quote: a `<figure>` with a `<blockquote>` and a `<figcaption>`.
 *
 * ```html
 * <bk-testimonial name="Alex Rivera" byline="Staff engineer, Mossgate">
 *   The preview for every pull request ended our staging queue.
 *   <bk-avatar slot="avatar" name="Alex Rivera" decorative></bk-avatar>
 * </bk-testimonial>
 * ```
 *
 * - The default slot is the quote, as text or as paragraphs. Do not write quotation marks: the
 *   element shows a quote mark.
 * - `name` and `byline` are below the quote. The `avatar` slot contains a `<bk-avatar>` or a
 *   picture. The `logo` slot contains the logo of the company at the end of that row.
 * - `size`: `sm` for a dense grid, `md` (default) for a card, `lg` for a pull quote in a page band. With `lg` the
 *   quote uses the heading register: the size of `--bk-type-h2`, the font, weight, tracking and colour of headings.
 * - The ink of the quote mark starts at the edge of the content, so the mark, the quote and the person have one edge
 *   in a band.
 * - `cite` is the address of the source (a review, an interview); the element sets it on the `<blockquote>`.
 *
 * In a centred band (`<bk-page-section align="center">`) the testimonial centres the quote mark, the quote and the
 * row of the person (the avatar, the name and the logo). Beside an avatar or a logo, the name and the byline start at
 * the same edge.
 *
 * It is content, not a container, and has no surface of its own. For a card look, put it in a `<bk-card>`.
 *
 * @slot - The quote.
 * @slot avatar - A picture of the person, for example a `<bk-avatar decorative>`.
 * @slot logo - The logo of the company, at the end of the row with the name.
 * @csspart base - The `<figure>`.
 * @csspart mark - The quote mark.
 * @csspart quote - The `<blockquote>`.
 * @csspart person - The `<figcaption>` with avatar, name, byline and logo.
 * @csspart name - The name.
 * @csspart byline - The byline.
 * @cssprop --bk-testimonial-gap - Space between the mark, the quote and the person (default --bk-space-flow).
 * @cssprop --bk-testimonial-mark-color - Colour of the quote mark (default --bk-text-faint).
 * @cssprop --bk-testimonial-mark-size - Size of the quote mark (default --bk-icon-lg; md 1.5 times, lg 2 times that size).
 * @cssprop --bk-testimonial-quote-color - Colour of the quote (default --bk-text; lg --bk-text-heading).
 * @cssprop --bk-testimonial-quote-font-size - Size of the quote (default --bk-type-body; md --bk-type-lead; lg --bk-type-h2).
 * @cssprop --bk-testimonial-quote-font-weight - Weight of the quote (default --bk-weight-regular; lg --bk-weight-heading, else --bk-weight-semibold).
 * @cssprop --bk-testimonial-quote-measure - Greatest width of the quote (default --bk-measure-prose; lg --bk-measure-lead).
 * @cssprop --bk-testimonial-name-font-weight - Weight of the name (default --bk-weight-semibold).
 * @cssprop --bk-testimonial-byline-color - Colour of the byline (default --bk-text-muted).
 * @cssprop --bk-testimonial-person-gap - Space between the avatar, the name and the logo (default --bk-space-inline).
 * @cssprop --bk-testimonial-logo-height - Height of the logo (default --bk-icon-lg).
 *
 * @a11y A `<figure>` with a `<blockquote>` and a `<figcaption>`: assistive technology reads the quote and then who said it. The quote mark is decoration.
 * @tag bk-testimonial
 */
export class BkTestimonial extends BkElement {
  static properties = {
    name: { reflect: true, useDefault: true },
    byline: {},
    cite: {},
    size: { reflect: true, useDefault: true },
  };

  /** The name of the person. */
  declare name: string;
  /** The role and the company of the person ("Staff engineer, Mossgate"). */
  declare byline: string;
  /** Address of the source of the quote; the element sets it as the `cite` of the `<blockquote>`. */
  declare cite: string | undefined;
  /** `sm` for a dense grid, `md` (default) for a card, `lg` for a pull quote. */
  declare size: "sm" | "md" | "lg";

  private slots = new SlotController(this);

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

declare global {
  interface HTMLElementTagNameMap { "bk-testimonial": BkTestimonial; }
}
