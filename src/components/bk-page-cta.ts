import { headingText } from "../internal/heading-text.js";
import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, headingType } from "../internal/styles.js";

/**
 * A call to action: a narrow, centred box with a heading, a short text and the actions. Put it at
 * the end of a page or between sections, for example in a `<bk-page-section>`.
 *
 * ```html
 * <bk-page-section>
 *   <bk-page-cta heading="Find one. Make it fit.">
 *     Every model is a starting point: open it, change what does not fit, print the result.
 *     <bk-button slot="actions" variant="solid" tone="accent" href="/models">Browse models</bk-button>
 *   </bk-page-cta>
 * </bk-page-section>
 * ```
 *
 * With `variant="card"` (the default) the box is a surface on the raised layer. `variant="plain"` has
 * no background, border or shadow: the CTA is on the canvas or in a tinted `bk-page-section`
 * band and uses the colours of the band. For rich markup in the heading (a gradient word), put
 * inline content in the `heading` slot. The box keeps the heading role.
 *
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot - The text.
 * @slot actions - Buttons, centred in a row that wraps.
 * @csspart base - The box.
 * @csspart heading - The heading.
 * @csspart body - Wrapper of the text.
 * @csspart actions - Wrapper of the actions.
 * @cssprop --bk-page-cta-width - Maximum width of the box (default --bk-width-narrow).
 * @cssprop --bk-page-cta-bg - Background (default --bk-layer-raised-bg; `plain`: transparent). Put glow gradients here.
 * @cssprop --bk-page-cta-fg - Text colour (default --bk-text; `plain`: the colour of the band).
 * @cssprop --bk-page-cta-border - Border colour (default --bk-layer-raised-border; `plain`: transparent).
 * @cssprop --bk-page-cta-shadow - Shadow (default --bk-layer-raised-shadow; `plain`: none).
 * @cssprop --bk-page-cta-ring - An image (for example a gradient) that the box shows as its ring, in place of the border, in its radius
 *   (default none). It needs an opaque `--bk-page-cta-bg`. The `plain` variant shows no ring.
 * @cssprop --bk-page-cta-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-page-cta-padding-block - Space above and below the content (default --bk-space-10).
 * @cssprop --bk-page-cta-padding-inline - Space beside the content (default --bk-space-8).
 * @cssprop --bk-page-cta-gap - Space between heading, text and actions (default --bk-space-3).
 * @cssprop --bk-page-cta-measure - Maximum width of the text (default --bk-measure-lead).
 * @cssprop --bk-page-cta-heading-font-size - Heading size (default --bk-type-h2).
 * @cssprop --bk-page-cta-heading-font-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-page-cta-body-fg - Text colour of the body (default --bk-text-muted).
 *
 * @tag bk-page-cta
 * @a11y The heading is a `heading` of `level` (default 2), also with rich markup in the `heading` slot.
 */
export class BkPageCta extends BkElement {
  static properties = {
    heading: {},
    level: { type: Number },
    variant: { reflect: true, useDefault: true },
  };

  /** Plain-text heading (the `heading` slot takes rich inline content instead). */
  declare heading: string;
  /** Heading level (default 2). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** `card` (default): a surface on the raised layer. `plain`: no background, border or shadow. */
  declare variant: "card" | "plain";

  private slots = new SlotController(this);

  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText(): string {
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
    /* The ring: a full surface behind the box, in its radius. The border of the box gets transparent, and its background
       stops at the inner radius of the border, so the ring shows in place of the border. The surface is on the host, which
       has the size of the box: an inset of the border width rounds to other device pixels than the border. It has the shadow
       in place of the box: a browser can paint a shadow one pixel below the border, and there it darkens the ring. */
    :host { position: relative; isolation: isolate; }
    :host::after {
      content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
      border-radius: var(--bk-page-cta-radius, var(--bk-radius-xl)); background: var(--bk-page-cta-ring, none);
    }
    @media (forced-colors: none) {
      @container style(--bk-page-cta-ring) and (not style(--bk-page-cta-ring: none)) {
        :host(:not([variant="plain"])) .box { border-color: transparent; background-clip: padding-box; box-shadow: none; }
        :host::after { box-shadow: var(--bk-page-cta-shadow, var(--bk-layer-raised-shadow)); }
      }
    }
    /* The plain variant has no background that covers the ring. */
    :host([variant="plain"])::after { display: none; }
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
    @media (forced-colors: active) { :host(:not([variant="plain"])) .box { border-color: CanvasText; } :host::after { display: none; } }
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

declare global {
  interface HTMLElementTagNameMap { "bk-page-cta": BkPageCta; }
}
