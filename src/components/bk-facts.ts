import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * A list of facts: each `<bk-facts-item>` is a label with its value. The facts use as many columns as
 * fit in the space.
 *
 * ```html
 * <bk-facts>
 *   <bk-facts-item label="Material">PLA Basic</bk-facts-item>
 *   <bk-facts-item label="Weight">1000 g</bk-facts-item>
 *   <bk-facts-item label="Barcode" wide>6975337037385</bk-facts-item>
 * </bk-facts>
 * ```
 *
 * With `layout="rows"` each fact is one line: label, value and the `actions` of the item at the inline end,
 * with a hairline between the rows (a summary list, "check your answers"). When a row is narrower than the label plus
 * `--bk-facts-rows-min`, the value moves below the label. Name each action with its row ("Change name"). A bare "Change" has no context.
 *
 * ```html
 * <bk-facts layout="rows">
 *   <bk-facts-item label="Name">Alex Rivera
 *     <bk-button slot="actions" variant="link" size="sm" label="Change name">Change</bk-button>
 *   </bk-facts-item>
 * </bk-facts>
 * ```
 *
 * @slot - The `<bk-facts-item>` elements.
 * @cssprop --bk-facts-min - Minimum column width (default 160px). The `min` attribute sets it.
 * @cssprop --bk-facts-gap-block - Space between rows (default --bk-space-4).
 * @cssprop --bk-facts-gap-inline - Space between columns (default --bk-space-5).
 * @cssprop --bk-facts-label-width - Width of the label column with `layout="rows"` (default 30%).
 * @cssprop --bk-facts-rows-min - Minimum width of a value with `layout="rows"`. Below this width the value moves under the label (default --bk-measure-min).
 * @cssprop --bk-facts-row-gap - Space above and below the content of a row with `layout="rows"` (default --bk-space-3).
 * @cssprop --bk-facts-row-divider - Hairline between rows with `layout="rows"` (default --bk-line).
 *
 * @tag bk-facts
 */
export class BkFacts extends LitElement {
  static properties = { min: { reflect: true }, layout: { reflect: true, useDefault: true } };

  /** Minimum column width, any CSS length. Default `160px`. */
  declare min: string | undefined;

  /** `columns` (default): a grid of columns. `rows`: one line for each fact (label, value, actions) with hairlines between. */
  declare layout: "columns" | "rows";

  constructor() {
    super();
    this.layout = "columns";
    this.attachInternals().role = "list";
  }

  static styles = [base, css`
    :host {
      display: grid; min-width: 0;
      gap: var(--bk-facts-gap-block, var(--bk-space-4)) var(--bk-facts-gap-inline, var(--bk-space-5));
      grid-template-columns: repeat(auto-fit, minmax(min(var(--bk-facts-min, 160px), 100%), 1fr));
    }
    :host([layout="rows"]) { display: block; }
    /* Private variables inherit into the items; an item reads them to lay out its row. The value wraps below the label
       when the row is narrower than the label plus --bk-facts-rows-min. */
    :host([layout="rows"]) ::slotted(bk-facts-item) {
      --_bk-facts-display: flex;
      --_bk-facts-label-flex: 1 0 var(--bk-facts-label-width, 30%);
      --_bk-facts-value-flex: 1000 1 var(--bk-facts-rows-min, var(--bk-measure-min));
      --_bk-facts-pad: var(--bk-facts-row-gap, var(--bk-space-3));
      --_bk-facts-col-gap: var(--bk-facts-gap-inline, var(--bk-space-5));
    }
    :host([layout="rows"]) ::slotted(bk-facts-item:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-facts-row-divider, var(--bk-line)); }
  `];

  protected updated() {
    this.min ? this.style.setProperty("--bk-facts-min", this.min) : this.style.removeProperty("--bk-facts-min");
  }

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-facts", BkFacts);

declare global {
  interface HTMLElementTagNameMap { "bk-facts": BkFacts; }
}
