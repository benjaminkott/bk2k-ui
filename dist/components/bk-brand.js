import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";
class BkBrand extends BkElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    href: {},
    target: {},
    rel: {},
    download: {},
    collapsed: { type: Boolean }
  };
  slots = new SlotController(this);
  links = new LinkController(this);
  constructor() {
    super();
    this.collapsed = false;
  }
  static styles = [base, srOnly, interactive, css`
    :host { display: inline-flex; min-width: min-content; vertical-align: middle; }
    .brand {
      /* The minimum of the name column is 0 and the mark column has the width of the mark. So the minimum width of the
         brand is the width of the mark and the gap, and only the name shrinks. */
      position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, max-content);
      justify-content: start; align-items: center; gap: var(--bk-brand-gap, var(--bk-space-2)); min-width: 0;
      font-size: var(--bk-brand-font-size, var(--bk-text-md)); font-weight: var(--bk-brand-font-weight, var(--bk-weight-semibold));
      font-family: var(--bk-brand-font, inherit); text-transform: var(--bk-brand-transform, none);
      color: var(--bk-brand-fg, var(--bk-text)); text-decoration: none;
    }
    a.brand {
      padding: var(--bk-brand-padding, var(--bk-space-1)); margin: calc(-1 * var(--bk-brand-padding, var(--bk-space-1)));
      border-radius: var(--bk-brand-radius, var(--bk-radius-sm));
      /* A logo link has no fill under the pointer: the pointer cursor and the focus ring are enough. */
      --_bk-interactive-hover: var(--bk-brand-hover-bg, transparent);
      --_bk-interactive-pressed: var(--bk-brand-active-bg, transparent);
    }
    .brand.marked { grid-template-columns: max-content; }
    /* Clip only the inline axis: the ellipsis still works, and a tall display font keeps the tops and bottoms of its glyphs. */
    .name { min-width: 0; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; white-space: nowrap; }
    .mark { display: grid; place-items: center; inline-size: var(--bk-brand-mark-box, auto); }
    /* A logo takes the mark size as its height and keeps its ratio: a wide logo stays wide. */
    ::slotted(img), ::slotted(svg) { inline-size: auto; block-size: var(--bk-brand-mark-size, var(--bk-icon-lg)); }
    ::slotted(bk-icon) {
      inline-size: var(--bk-brand-mark-size, var(--bk-icon-lg)); block-size: var(--bk-brand-mark-size, var(--bk-icon-lg));
      --bk-icon-size: var(--bk-brand-mark-size, var(--bk-icon-lg));
    }
  `];
  /** Read-only: the name does not fit and ends with an ellipsis. `<bk-shell-app>` reads it so that the header items shrink first. */
  get truncated() {
    const name = this.renderRoot?.querySelector(".name");
    return !!name && !this.collapsed && name.scrollWidth > name.clientWidth + 1;
  }
  render() {
    const inner = html`<span class="mark" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span><span class="name ${this.collapsed ? "sr-only" : ""}" ?hidden=${!this.slots.has()}><slot></slot></span>`;
    const marked = this.slots.has("start") ? "marked" : "";
    if (this.href === void 0)
      return html`<span class="brand ${marked}" part="brand" translate="no">${inner}</span>`;
    return html`<a class="brand interactive ${marked}" part="brand" translate="no" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${this.download ?? nothing}>${inner}</a>`;
  }
}
define("bk-brand", BkBrand);
export {
  BkBrand
};
//# sourceMappingURL=bk-brand.js.map
