import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";

/**
 * One fact in a `<bk-facts>` list: a label and its value.
 *
 * ```html
 * <bk-facts-item label="Created">2026-11-02 18:00</bk-facts-item>
 * ```
 *
 * @slot - The value.
 * @slot actions - Actions for this fact, for example a `<bk-button variant="link" size="sm" label="Change name">`. Name each action with its row.
 * @slot label - Rich label instead of the `label` attribute.
 * @csspart label - The label.
 * @csspart value - The value.
 * @csspart actions - The actions.
 * @cssprop --bk-facts-item-gap - Space between label and value (default --bk-space-1).
 * @cssprop --bk-facts-item-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-facts-item-label-fg - Label colour (default --bk-text-muted).
 * @cssprop --bk-facts-item-value-size - Value size (default --bk-type-body).
 * @cssprop --bk-facts-item-value-fg - Value colour (default --bk-text).
 *
 * @tag bk-facts-item
 */
export class BkFactsItem extends BkElement {
  static properties = {
    label: {},
    wide: { type: Boolean, reflect: true },
  };

  /** The label. */
  declare label: string;
  /** The fact uses the full width of the list. */
  declare wide: boolean;

  constructor() {
    super();
    this.label = "";
    this.wide = false;
    this.attachInternals().role = "listitem";
  }

  static styles = [base, css`
    :host {
      display: grid; align-content: start; min-width: 0;
      row-gap: var(--bk-facts-item-gap, var(--bk-space-1)); grid-column: var(--_bk-facts-span, auto);
      grid-template-columns: var(--_bk-facts-subgrid, none);
      padding-block: var(--_bk-facts-pad, 0px); align-items: baseline;
    }
    /* A long word (a German compound) breaks inside the label column: hyphens in the language of the page, else anywhere. */
    .label { grid-area: var(--_bk-facts-label-area, auto); min-inline-size: 0; padding-inline-end: var(--_bk-facts-col-gap, 0px); hyphens: auto; overflow-wrap: anywhere; }
    .actions { grid-area: var(--_bk-facts-actions-area, auto); display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); justify-self: start; }
    .actions:not([hidden]) { margin-inline-start: var(--_bk-facts-col-gap, 0px); }
    .actions[hidden] { display: none; }
    :host([data-type="number"]) .value { text-align: end; font-variant-numeric: tabular-nums; }
    :host([wide]) { grid-column: 1 / -1; }
    .label { font-size: var(--bk-facts-item-label-size, var(--bk-label-size, var(--bk-text-xs))); font-weight: var(--bk-label-weight, inherit); text-transform: var(--bk-label-transform, none); letter-spacing: var(--bk-label-tracking, normal); line-height: var(--bk-line-height-heading); font-family: var(--bk-font-label, inherit); color: var(--bk-facts-item-label-fg, var(--bk-label-color, var(--bk-text-muted))); }
    .value { grid-area: var(--_bk-facts-value-area, auto); min-width: 0; font-size: var(--bk-facts-item-value-size, var(--bk-type-body)); line-height: var(--bk-line-height-body); color: var(--bk-facts-item-value-fg, var(--bk-text)); overflow-wrap: break-word; }
  `];

  private slots = new SlotController(this);

  render() {
    return html`<div class="label" part="label"><slot name="label">${this.label}</slot></div>
      <div class="value" part="value"><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
  }
}

define("bk-facts-item", BkFactsItem);

declare global {
  interface HTMLElementTagNameMap { "bk-facts-item": BkFactsItem; }
}
