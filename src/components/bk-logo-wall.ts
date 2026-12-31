import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * A wall of logos: the marks of customers or partners in a row that wraps. Each row is in the centre, with an
 * even space between the marks. The marks are muted and grey, so they do not compete with the content of the page.
 *
 * ```html
 * <bk-logo-wall>
 *   <bk-brand><svg slot="start" viewBox="0 0 24 24" aria-hidden="true">…</svg>Northwind</bk-brand>
 *   <img src="/logos/example.svg" alt="Example" />
 * </bk-logo-wall>
 * ```
 *
 * The items can be `<bk-brand>` (a mark with its name), `<bk-logo>`, an `img` or an `svg` of a wordmark. A `<bk-brand>`
 * uses the muted colour and the size of the lead text. An `img` or an `svg` has the height of a mark and keeps its
 * ratio. Set the name of the company as the `alt` of each image.
 *
 * It is a layout and has no surface. Put it in a `<bk-page-section>`. A short text above it can say what the marks prove.
 *
 * @tag bk-logo-wall
 * @slot - The logos.
 * @cssprop --bk-logo-wall-gap - Space between the rows and between the logos (default --bk-space-6 --bk-space-12).
 * @cssprop --bk-logo-wall-fg - Colour of the names and of the marks in `currentColor` (default --bk-text-muted).
 * @cssprop --bk-logo-wall-font-size - Font size of the name of a `bk-brand` (default --bk-type-lead).
 * @cssprop --bk-logo-wall-mark-size - Height of a mark, an `img` or an `svg` (default --bk-icon-xl).
 * @cssprop --bk-logo-wall-filter - Filter on each logo (default `grayscale(1)`; `none` shows the colours).
 */
export class BkLogoWall extends BkElement {
  static styles = [base, css`
    :host {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center; min-width: 0;
      gap: var(--bk-logo-wall-gap, var(--bk-space-6) var(--bk-space-12));
      color: var(--bk-logo-wall-fg, var(--bk-text-muted));
      /* The brands in the wall: the muted colour, the size of the lead text and the height of the marks. */
      --bk-brand-fg: var(--bk-logo-wall-fg, var(--bk-text-muted));
      --bk-brand-font-size: var(--bk-logo-wall-font-size, var(--bk-type-lead));
      --bk-brand-mark-size: var(--bk-logo-wall-mark-size, var(--bk-icon-xl));
      --bk-logo-size: var(--bk-logo-wall-mark-size, var(--bk-icon-xl));
    }
    ::slotted(*) { flex: none; margin: 0; filter: var(--bk-logo-wall-filter, grayscale(1)); }
    ::slotted(:is(img, svg)) { display: block; block-size: var(--bk-logo-wall-mark-size, var(--bk-icon-xl)); inline-size: auto; }
    @media (forced-colors: active) { ::slotted(*) { filter: none; } }
  `];

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-logo-wall", BkLogoWall);

declare global {
  interface HTMLElementTagNameMap { "bk-logo-wall": BkLogoWall; }
}
