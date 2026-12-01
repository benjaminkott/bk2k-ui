import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { base, countBadge } from "./styles.js";

/**
 * Styles of one option in a row of choices (`<bk-tabs-item>`, `<bk-segmented-item>`). The box has the class
 * `item`; the subclass maps its public tokens to these private variables on `:host`:
 *   --_ci-height, --_ci-min-width, --_ci-padding, --_ci-gap, --_ci-justify, --_ci-radius,
 *   --_ci-font-size, --_ci-font-weight, --_ci-icon-size, --_ci-icon-color,
 *   --_ci-fg, --_ci-hover-fg, --_ci-hover-bg, --_ci-pressed-bg, --_ci-selected-fg, --_ci-selected-bg,
 *   --_ci-count-bg, --_ci-count-fg, --_ci-count-selected-bg, --_ci-count-selected-fg.
 * The items fill a scrolling bar or a track: the focus ring goes inside the item.
 */
export const choiceItemStyles = [base, countBadge, css`
  :host { display: flex; position: relative; outline: none; -webkit-tap-highlight-color: transparent; }
  .item {
    position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: var(--_ci-justify, center);
    gap: var(--_ci-gap); min-block-size: var(--_ci-height); min-inline-size: var(--_ci-min-width);
    padding: 0 var(--_ci-padding);
    font: inherit; font-size: var(--_ci-font-size); font-weight: var(--_ci-font-weight); line-height: 1; white-space: nowrap;
    color: var(--_ci-fg); background: transparent; border-radius: var(--_ci-radius);
    text-decoration: none; cursor: pointer; user-select: none;
    transition: color var(--bk-duration-fast), background-color var(--bk-duration-fast);
  }
  .item.current { color: var(--_ci-selected-fg); background: var(--_ci-selected-bg, transparent); }
  @media (hover: hover) {
    :host(:not([disabled])) .item:hover { color: var(--_ci-hover-fg); background: var(--_ci-hover-bg); }
  }
  :host(:not([disabled])) .item:active { color: var(--_ci-hover-fg); background: var(--_ci-pressed-bg); }
  a.item:focus { outline: none; }
  :host(:focus-visible) .item, a.item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
  :host([disabled]) .item { opacity: var(--bk-disabled-opacity); cursor: not-allowed; background: transparent; }
  .icon-only { padding: 0; }
  .icon-only .label { display: none; }
  bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_ci-icon-size); color: var(--_ci-icon-color, currentColor); }
  .count { background: var(--_ci-count-bg, var(--bk-count-bg)); color: var(--_ci-count-fg, var(--bk-count-fg)); }
  .count.selected {
    background: var(--_ci-count-selected-bg, var(--bk-count-selected-bg));
    color: var(--_ci-count-selected-fg, var(--bk-count-selected-fg));
  }
  @media (forced-colors: active) {
    .count { border: var(--bk-border-width) solid CanvasText; }
  }
`];

/**
 * Base of one option in a row of choices: `<bk-tabs-item>` (role tab, state `selected`) and
 * `<bk-segmented-item>` (role radio, state `checked`). The parent sets the role, the ARIA state, the
 * roving `tabindex` and the state property. The subclass declares the state property and returns
 * it from `current`.
 *
 * With `href` the item renders a real link; the current link gets `aria-current="page"`.
 */
export abstract class ChoiceItem extends LitElement {
  static properties = {
    value: { reflect: true },
    icon: {},
    count: {},
    label: {},
    href: { reflect: true },
    target: {},
    disabled: { type: Boolean, reflect: true },
  };

  /** Value that selects this option in its group. */
  declare value: string;
  /** Leading icon name. */
  declare icon: string | undefined;
  /** Small count badge after the label, for example unread or matching items. */
  declare count: string | number | undefined;
  /** Accessible name and tooltip; needed when the option shows only an icon. */
  declare label: string | undefined;
  /** Renders a link instead of a choice (link mode, router-driven). */
  declare href: string | undefined;
  /** Link target in link mode (`_blank` adds `rel="noopener noreferrer"`). */
  declare target: string | undefined;
  /** Not selectable and skipped by the arrow keys. */
  declare disabled: boolean;

  /** True when the parent marked this option as the chosen one. */
  protected abstract get current(): boolean;

  private ownLabel = false;

  constructor() {
    super();
    this.value = "";
    this.disabled = false;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // `label` names the option: on the host (the tab or radio), or on the inner <a> in link mode.
    if (!changed.has("label") && !changed.has("href")) return;
    if (this.label && !this.href) {
      this.setAttribute("aria-label", this.label);
      this.ownLabel = true;
    } else if (this.ownLabel) {
      this.removeAttribute("aria-label");
      this.ownLabel = false;
    }
  }

  /** Focuses the option (its link in link mode). */
  focus(options?: FocusOptions) {
    const link = this.href ? this.renderRoot?.querySelector<HTMLElement>("a") : null;
    if (link) link.focus(options);
    else super.focus(options);
  }

  /** Tooltip: the `label`. */
  protected get tip(): string | undefined {
    return this.label;
  }

  render() {
    const current = this.current;
    const hasCount = this.count !== undefined && this.count !== null && this.count !== "";
    const cls = `item${current ? " current" : ""}${this.icon && !this.textContent?.trim() ? " icon-only" : ""}`;
    const inner = html`<slot name="start">${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot>
      <span class="label"><slot></slot></span>
      <slot name="end">${hasCount ? html`<span class="count${current ? " selected" : ""}" part="count">${this.count}</span>` : nothing}</slot>`;
    if (this.href) {
      return html`<a class=${cls} part="base" href=${ifDefined(this.disabled ? undefined : this.href)} target=${ifDefined(this.target)}
        rel=${ifDefined(this.target === "_blank" ? "noopener noreferrer" : undefined)}
        role=${ifDefined(this.disabled ? "link" : undefined)} aria-disabled=${ifDefined(this.disabled ? "true" : undefined)}
        aria-current=${ifDefined(current ? "page" : undefined)}
        aria-label=${ifDefined(this.label)} title=${ifDefined(this.tip)}>${inner}</a>`;
    }
    return html`<span class=${cls} part="base" title=${ifDefined(this.tip)}>${inner}</span>`;
  }
}
