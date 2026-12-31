import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * A column of links in `<bk-page-footer>`: a heading and the links under it.
 *
 * ```html
 * <bk-page-footer-column heading="Company">
 *   <bk-link variant="quiet" href="/about">About</bk-link>
 *   <bk-link variant="quiet" href="/careers">Careers</bk-link>
 * </bk-page-footer-column>
 * ```
 *
 * Use quiet links (`<bk-link variant="quiet">`) or plain `<a>` elements. The column sets one rhythm for the
 * links: each link is at least `--bk-space-6` high, with `--bk-page-footer-link-gap`
 * between the links. The heading is a small label above the links, with a fixed space below it.
 *
 * @tag bk-page-footer-column
 * @slot - The links.
 * @csspart base - The navigation landmark.
 * @csspart heading - The heading.
 * @csspart links - The box of the links.
 * @cssprop --bk-page-footer-heading-fg - Colour of the heading (default --bk-text).
 * @cssprop --bk-page-footer-heading-size - Size of the heading (default --bk-type-eyebrow).
 * @cssprop --bk-page-footer-heading-weight - Weight of the heading (default --bk-weight-semibold).
 * @cssprop --bk-page-footer-heading-transform - Text transform of the heading (default uppercase).
 * @cssprop --bk-page-footer-heading-tracking - Letter spacing of the heading (default --bk-tracking-label).
 * @cssprop --bk-page-footer-heading-gap - Space between the heading and the first link (default --bk-space-3).
 * @cssprop --bk-page-footer-link-gap - Space between the links (default --bk-space-1).
 * @cssprop --bk-page-footer-link-fg - Colour of a plain `<a>` (default --bk-text-muted).
 * @cssprop --bk-page-footer-link-hover-fg - Colour of a plain `<a>` on hover (default --bk-text).
 *
 * @a11y A `navigation` landmark with the name of its heading. The heading is a `heading` of `level` (default 2).
 */
export class BkPageFooterColumn extends BkElement {
  static properties = {
    heading: {},
    level: { type: Number, reflect: true, useDefault: true },
  };

  /** The heading of the column; it also names the navigation landmark. */
  declare heading: string;
  /** Heading level (default 2). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;

  constructor() {
    super();
    this.heading = "";
    this.level = 2;
  }

  static styles = [base, css`
    :host { display: block; min-inline-size: 0; }
    nav { display: flex; flex-direction: column; align-items: flex-start; }
    .heading {
      margin-block-end: var(--bk-page-footer-heading-gap, var(--bk-space-3));
      color: var(--bk-page-footer-heading-fg, var(--bk-text)); font-family: var(--bk-font-label, inherit);
      font-size: var(--bk-page-footer-heading-size, var(--bk-type-eyebrow));
      font-weight: var(--bk-page-footer-heading-weight, var(--bk-weight-semibold));
      text-transform: var(--bk-page-footer-heading-transform, uppercase);
      letter-spacing: var(--bk-page-footer-heading-tracking, var(--bk-tracking-label));
      line-height: var(--bk-line-height-tight);
    }
    .links { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-page-footer-link-gap, var(--bk-space-1)); }
    ::slotted(a) {
      display: inline-flex; align-items: center; min-block-size: var(--bk-space-6);
      color: var(--bk-page-footer-link-fg, var(--bk-text-muted)); text-decoration: underline; text-decoration-color: transparent;
      text-underline-offset: 0.15em; border-radius: var(--bk-radius-sm); outline: none;
    }
    @media (hover: hover) {
      ::slotted(a:hover) { color: var(--bk-page-footer-link-hover-fg, var(--bk-text)); text-decoration-color: currentColor; }
    }
    ::slotted(a:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];

  render() {
    return html`<nav part="base" aria-labelledby="heading">
      <div class="heading" id="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!this.heading}>${this.heading}</div>
      <div class="links" part="links"><slot></slot></div>
    </nav>`;
  }
}

define("bk-page-footer-column", BkPageFooterColumn);

declare global {
  interface HTMLElementTagNameMap { "bk-page-footer-column": BkPageFooterColumn; }
}
