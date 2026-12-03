import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * One slide of a `<bk-carousel>`: a content box, as wide as the carousel or as `--bk-carousel-item-size`. The carousel names it
 * "Slide n of m" (i18n `slideOf`); `label` adds the slide's own name in front of that.
 *
 * ```html
 * <bk-carousel-item label="Harbour">…content…</bk-carousel-item>
 * ```
 *
 * @slot - The slide content.
 * @cssprop --bk-carousel-item-align - Vertical alignment of the slide (default start). `stretch` makes every slide as high as the highest, and a single child, for example a card, fills it.
 * @cssprop --bk-carousel-item-size - Width of a slide (default 100%). A smaller width shows several slides side by side, for example `280px`; `calc(100% - var(--bk-space-12))` lets the next slide peek in.
 *
 * @tag bk-carousel-item
 */
export class BkCarouselItem extends LitElement {
  static properties = { label: {} };

  /** The slide's own name; it comes first in the accessible name. */
  declare label: string | undefined;

  private readonly internals = this.attachInternals();
  private position = "";

  constructor() {
    super();
    this.internals.role = "tabpanel";
    this.internals.ariaRoleDescription = "slide";
  }

  static styles = [base, css`
    :host { display: block; flex: 0 0 var(--bk-carousel-item-size, 100%); min-inline-size: 0; scroll-snap-align: start; scroll-snap-stop: always; align-self: var(--bk-carousel-item-align, start); }
    /* With align stretch the slides are as high as the highest: a single child (a card) fills its slide. */
    ::slotted(:only-child) { block-size: 100%; }
  `];

  /** Called by the carousel: the text "Slide n of m". */
  setPosition(text: string) {
    this.position = text;
    this.syncName();
  }

  private syncName() {
    this.internals.ariaLabel = this.label ? `${this.label}, ${this.position}` : this.position;
  }

  protected updated() {
    this.syncName();
  }

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-carousel-item", BkCarouselItem);

declare global {
  interface HTMLElementTagNameMap { "bk-carousel-item": BkCarouselItem; }
}
