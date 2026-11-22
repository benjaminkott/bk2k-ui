import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";

/**
 * A call to action: a narrow, centred box with a heading, a short text and the actions. Put it at
 * the end of a page or between sections, for example in a `<bk-section>`.
 *
 * ```html
 * <bk-section>
 *   <bk-cta heading="Find one. Make it fit.">
 *     Every model is a starting point: open it, change what does not fit, print the result.
 *     <bk-button slot="actions" variant="solid" tone="accent" href="/models">Browse models</bk-button>
 *   </bk-cta>
 * </bk-section>
 * ```
 *
 * The box is a surface on the raised layer. For rich markup in the heading (a gradient word) put
 * inline content in the `heading` slot: the box keeps the heading role.
 *
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot - The text.
 * @slot actions - Buttons, centred in a row that wraps.
 * @csspart base - The box.
 * @csspart heading - The heading.
 * @csspart body - Wrapper of the text.
 * @csspart actions - Wrapper of the actions.
 * @cssprop --bk-cta-width - Maximum width of the box (default --bk-width-narrow).
 * @cssprop --bk-cta-bg - Background (default --bk-layer-raised-bg). Put glow gradients here.
 * @cssprop --bk-cta-fg - Text colour (default --bk-text).
 * @cssprop --bk-cta-border - Border colour (default --bk-layer-raised-border).
 * @cssprop --bk-cta-shadow - Shadow (default --bk-layer-raised-shadow).
 * @cssprop --bk-cta-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-cta-padding-block - Space above and below the content (default --bk-space-10).
 * @cssprop --bk-cta-padding-inline - Space beside the content (default --bk-space-8).
 * @cssprop --bk-cta-gap - Space between heading, text and actions (default --bk-space-3).
 * @cssprop --bk-cta-measure - Maximum width of the text (default --bk-measure-lead).
 * @cssprop --bk-cta-heading-font-size - Heading size (default --bk-type-h2).
 * @cssprop --bk-cta-heading-font-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-cta-body-fg - Text colour of the body (default --bk-text-muted).
 *
 * @tag bk-cta
 */
export class BkCta extends LitElement {
  static properties = {
    heading: {},
    level: { type: Number },
  };

  /** Plain-text heading (the `heading` slot takes rich inline content instead). */
  declare heading: string;
  /** Heading level (default 2). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;

  private slots = new SlotController(this);

  constructor() {
    super();
    this.heading = "";
    this.level = 2;
  }

  static styles = [base, css`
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
    const s = this.slots;
    return html`<div class="box" part="base">
      <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!this.heading && !s.has("heading")}><slot name="heading">${this.heading}</slot></div>
      <div class="body" part="body" ?hidden=${!s.has("")}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
    </div>`;
  }
}

define("bk-cta", BkCta);

declare global {
  interface HTMLElementTagNameMap { "bk-cta": BkCta; }
}
