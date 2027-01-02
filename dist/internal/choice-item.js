import { css, html, nothing } from "lit";
import { BkElement } from "./element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { base, countBadge } from "./styles.js";
import { LinkController } from "./link.js";
import "../icons/set/label.js";
import "../icons/set/link.js";
const choiceItemStyles = [base, countBadge, css`
  :host { display: flex; position: relative; outline: none; -webkit-tap-highlight-color: transparent; }
  .item {
    position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: var(--_bk-ci-justify, center);
    gap: var(--_bk-ci-gap); min-block-size: var(--_bk-ci-height); min-inline-size: var(--_bk-ci-min-width);
    padding: 0 var(--_bk-ci-padding);
    font: inherit; font-size: var(--_bk-ci-font-size); font-weight: var(--_bk-ci-font-weight); line-height: 1; white-space: nowrap;
    color: var(--_bk-ci-fg); background: transparent; border-radius: var(--_bk-ci-radius);
    text-decoration: none; cursor: pointer; user-select: none;
    transition: color var(--bk-duration-fast), background-color var(--bk-duration-fast);
  }
  .item.current { color: var(--_bk-ci-selected-fg); background: var(--_bk-ci-selected-bg, transparent); }
  @media (hover: hover) {
    :host(:not([disabled])) .item:hover { color: var(--_bk-ci-hover-fg); background: var(--_bk-ci-hover-bg); }
  }
  :host(:not([disabled])) .item:active { color: var(--_bk-ci-hover-fg); background: var(--_bk-ci-pressed-bg); }
  /* The current item keeps its look: the pointer adds its tint to it. */
  @media (hover: hover) {
    :host(:not([disabled])) .item.current:hover { color: var(--_bk-ci-selected-fg); background: linear-gradient(var(--_bk-ci-hover-bg) 0 0) var(--_bk-ci-selected-bg, transparent); }
  }
  :host(:not([disabled])) .item.current:active { color: var(--_bk-ci-selected-fg); background: linear-gradient(var(--_bk-ci-pressed-bg) 0 0) var(--_bk-ci-selected-bg, transparent); }
  /* The link or the inner box takes the focus: the ring only for keyboard focus, inside the item (the row clips). */
  .item:focus { outline: none; }
  :host(:focus-visible) .item, .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
  :host([disabled]) .item { opacity: var(--bk-disabled-opacity); cursor: not-allowed; background: transparent; }
  .icon-only { padding: 0; }
  .icon-only .label { display: none; }
  bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_bk-ci-icon-size); color: var(--_bk-ci-icon-color, currentColor); }
  .count { background: var(--_bk-ci-count-bg, var(--bk-count-bg)); color: var(--_bk-ci-count-fg, var(--bk-count-fg)); }
  .count.selected {
    background: var(--_bk-ci-count-selected-bg, var(--bk-count-selected-bg));
    color: var(--_bk-ci-count-selected-fg, var(--bk-count-selected-fg));
  }
  @media (forced-colors: active) {
    .count { border: var(--bk-border-width) solid CanvasText; }
  }
`];
class ChoiceItem extends BkElement {
  static properties = {
    value: { reflect: true, useDefault: true },
    icon: {},
    count: {},
    label: {},
    href: { reflect: true },
    target: {},
    rel: {},
    download: {},
    disabled: { type: Boolean, reflect: true }
  };
  ownLabel = false;
  /** The parent fires `navigate` on the item after its own choice (`navigateClick`). */
  links = new LinkController(this);
  constructor() {
    super();
    this.value = "";
    this.disabled = false;
  }
  /** True when the host has the role of the option and so takes the `aria-label`. A subclass that renders the role inside returns false. */
  get labelOnHost() {
    return true;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (!changed.has("label") && !changed.has("href"))
      return;
    if (this.label && !this.href && this.labelOnHost) {
      this.setAttribute("aria-label", this.label);
      this.ownLabel = true;
    } else if (this.ownLabel) {
      this.removeAttribute("aria-label");
      this.ownLabel = false;
    }
  }
  /** Focuses the option: its link in link mode, its inner box when the box has the role (`labelOnHost` false). */
  focus(options) {
    const inner = this.href ? this.renderRoot?.querySelector("a") : !this.labelOnHost ? this.renderRoot?.querySelector("span.item") : null;
    if (inner)
      inner.focus(options);
    else
      super.focus(options);
  }
  /** Tooltip: the `label`. */
  get tip() {
    return this.label;
  }
  /** The box of an option that is not a link. A subclass that renders the role inside adds the ARIA attributes here. */
  renderBox(cls, inner) {
    return html`<span class=${cls} part="base" title=${ifDefined(this.tip)}>${inner}</span>`;
  }
  /** A subclass adds a mark between the label and the count here. */
  renderMark() {
    return nothing;
  }
  render() {
    const current = this.current;
    const hasCount = this.count !== void 0 && this.count !== null && this.count !== "";
    const cls = `item${current ? " current" : ""}${this.icon && !this.textContent?.trim() ? " icon-only" : ""}`;
    const inner = html`<slot name="start">${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot>
      <span class="label"><slot></slot></span>
      <slot name="end">${this.renderMark()}${hasCount ? html`<span class="count${current ? " selected" : ""}" part="count">${this.count}</span>` : nothing}</slot>`;
    if (this.href) {
      return html`<a class=${cls} part="base" href=${ifDefined(this.disabled ? void 0 : this.links.href(this.href))} target=${ifDefined(this.target)}
        rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${ifDefined(this.download)}
        role=${ifDefined(this.disabled ? "link" : void 0)} aria-disabled=${ifDefined(this.disabled ? "true" : void 0)}
        aria-current=${ifDefined(current ? "page" : void 0)}
        aria-label=${ifDefined(this.label)} title=${ifDefined(this.tip)}>${inner}</a>`;
    }
    return this.renderBox(cls, inner);
  }
}
export {
  ChoiceItem,
  choiceItemStyles
};
//# sourceMappingURL=choice-item.js.map
