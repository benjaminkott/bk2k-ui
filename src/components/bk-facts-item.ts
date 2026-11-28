import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * One fact in a `<bk-facts>` list: a label and its value.
 *
 * ```html
 * <bk-facts-item label="Created">2026-11-02 18:00</bk-facts-item>
 * ```
 *
 * @slot - The value.
 * @slot label - Rich label instead of the `label` attribute.
 * @csspart label - The label.
 * @csspart value - The value.
 * @cssprop --bk-facts-item-gap - Space between label and value (default --bk-space-1).
 * @cssprop --bk-facts-item-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-facts-item-label-fg - Label colour (default --bk-text-muted).
 * @cssprop --bk-facts-item-value-size - Value size (default --bk-type-body).
 * @cssprop --bk-facts-item-value-fg - Value colour (default --bk-text).
 *
 * @tag bk-facts-item
 */
export class BkFactsItem extends LitElement {
  static properties = {
    label: {},
    wide: { type: Boolean, reflect: true },
  };

  /** The label. */
  declare label: string;
  /** The fact takes the full width of the list. */
  declare wide: boolean;

  constructor() {
    super();
    this.label = "";
    this.wide = false;
    this.attachInternals().role = "listitem";
  }

  static styles = [base, css`
    :host { display: grid; align-content: start; gap: var(--bk-facts-item-gap, var(--bk-space-1)); min-width: 0; }
    :host([wide]) { grid-column: 1 / -1; }
    .label { font-size: var(--bk-facts-item-label-size, var(--bk-label-size, var(--bk-text-xs))); font-weight: var(--bk-label-weight, inherit); text-transform: var(--bk-label-transform, none); letter-spacing: var(--bk-label-tracking, normal); line-height: var(--bk-leading-heading); color: var(--bk-facts-item-label-fg, var(--bk-label-color, var(--bk-text-muted))); }
    .value { min-width: 0; font-size: var(--bk-facts-item-value-size, var(--bk-type-body)); line-height: var(--bk-leading-body); color: var(--bk-facts-item-value-fg, var(--bk-text)); overflow-wrap: anywhere; }
  `];

  render() {
    return html`<div class="label" part="label"><slot name="label">${this.label}</slot></div>
      <div class="value" part="value"><slot></slot></div>`;
  }
}

define("bk-facts-item", BkFactsItem);

declare global {
  interface HTMLElementTagNameMap { "bk-facts-item": BkFactsItem; }
}
