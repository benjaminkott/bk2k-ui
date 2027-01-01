import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
class BkCarouselItem extends BkElement {
  static properties = { label: {} };
  internals = this.attachInternals();
  position = "";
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
  /** The carousel calls this method. It sets the text "Slide n of m". */
  setPosition(text) {
    this.position = text;
    this.syncName();
  }
  syncName() {
    this.internals.ariaLabel = this.label ? `${this.label}, ${this.position}` : this.position;
  }
  updated() {
    this.syncName();
  }
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-carousel-item", BkCarouselItem);
export {
  BkCarouselItem
};
//# sourceMappingURL=bk-carousel-item.js.map
