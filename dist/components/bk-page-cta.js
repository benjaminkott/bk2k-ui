import { headingText } from "../internal/heading-text.js";
import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, headingType } from "../internal/styles.js";
class BkPageCta extends LitElement {
  static properties = {
    heading: {},
    level: { type: Number },
    variant: { reflect: true, useDefault: true }
  };
  slots = new SlotController(this);
  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText() {
    return headingText(this);
  }
  constructor() {
    super();
    this.heading = "";
    this.level = 2;
    this.variant = "card";
  }
  static styles = [base, css`
    :host { display: block; max-inline-size: var(--bk-page-cta-width, var(--bk-width-narrow)); margin-inline: auto; }
    .box {
      display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--bk-page-cta-gap, var(--bk-space-3));
      /* The content is centred as in a centred band: a stat or a stack centres all its rows, not only the text. */
      --_bk-page-section-items: center; --_bk-page-section-justify: center;
      padding: var(--bk-page-cta-padding-block, var(--bk-space-10)) var(--bk-page-cta-padding-inline, var(--bk-space-8));
      background: var(--bk-page-cta-bg, var(--bk-layer-raised-bg)); color: var(--bk-page-cta-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-page-cta-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-page-cta-radius, var(--bk-radius-xl)); box-shadow: var(--bk-page-cta-shadow, var(--bk-layer-raised-shadow));
      position: relative;
    }
    /* The ring: an image over the border, cut to a ring in the radius of the box. */
    .box::after {
      content: ""; position: absolute; inset: calc(-1 * var(--bk-border-width)); pointer-events: none; border-radius: inherit;
      padding: var(--bk-border-width); background: var(--bk-page-cta-ring, none);
      mask: linear-gradient(currentColor 0 0) content-box exclude, linear-gradient(currentColor 0 0);
    }
    /* The ring replaces the border: at a fractional device pixel ratio a border below it shows as a line beside it. */
    @media (forced-colors: none) {
      @container style(--bk-page-cta-ring) and (not style(--bk-page-cta-ring: none)) { .box { border-color: transparent; } }
    }
    /* The border stays transparent, so the content keeps its place when the variant changes. */
    :host([variant="plain"]) .box {
      background: var(--bk-page-cta-bg, transparent); color: var(--bk-page-cta-fg, inherit);
      border-color: var(--bk-page-cta-border, transparent); box-shadow: var(--bk-page-cta-shadow, none);
    }
    .heading {
      margin: 0; max-inline-size: 100%; overflow-wrap: break-word; text-wrap: balance;
      ${headingType} font-size: var(--bk-page-cta-heading-font-size, var(--bk-type-h2));
      font-weight: var(--bk-page-cta-heading-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading);
    }
    .body {
      max-inline-size: var(--bk-page-cta-measure, var(--bk-measure-lead)); text-wrap: pretty;
      color: var(--bk-page-cta-body-fg, var(--bk-text-muted)); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--bk-space-cluster); margin-block-start: var(--bk-space-2); }
    @media (forced-colors: active) { :host(:not([variant="plain"])) .box { border-color: CanvasText; } .box::after { display: none; } }
  `];
  render() {
    const s = this.slots;
    return html`<div class="box" part="base">
      <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!this.heading && !s.has("heading")}><slot name="heading">${this.heading}</slot></div>
      <div class="body" part="body" ?hidden=${!s.has("")}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
    </div>`;
  }
}
define("bk-page-cta", BkPageCta);
export {
  BkPageCta
};
//# sourceMappingURL=bk-page-cta.js.map
