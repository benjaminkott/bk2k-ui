import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { isWidthStep } from "../internal/resolve-length.js";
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
 * with a hairline between the rows (a summary list, "check your answers"). All rows share one label column, as wide as the widest label up to `--bk-facts-label-width`.
 * In a list narrower than 24rem (a container query on the list, fixed because a query cannot read a token) the value moves
 * below its label at full width, and the actions stay at the end of the label line.
 * `data-type="number"` on an item aligns its value to the end with tabular figures. Name each action with its row ("Change name"). A bare "Change" has no context.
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
 * @cssprop --bk-facts-min - Minimum column width (default 160px). The `min` attribute has priority.
 * @cssprop --bk-facts-gap-block - Space between rows (default --bk-space-4).
 * @cssprop --bk-facts-gap-inline - Space between columns (default --bk-space-5).
 * @cssprop --bk-facts-label-width - Widest the label column gets with `layout="rows"` (default 60%). The column is as wide as the widest label, up to this width. A longer label wraps.
 * @cssprop --bk-facts-rows-min - Width that the label column leaves for the value with `layout="rows"` (default --bk-measure-min). In a list wider than 24rem the label column shrinks to keep it.
 * @cssprop --bk-facts-row-gap - Space above and below the content of a row with `layout="rows"` (default --bk-space-3).
 * @cssprop --bk-facts-row-divider - Hairline between rows with `layout="rows"` (default --bk-line).
 *
 * @tag bk-facts
 */
export class BkFacts extends BkElement {
  static properties = { min: { reflect: true }, layout: { reflect: true, useDefault: true } };

  /** Minimum column width, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-*`). Unset: 160px. */
  declare min: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | undefined;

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
      grid-template-columns: repeat(auto-fit, minmax(min(var(--_bk-facts-min, var(--bk-facts-min, 160px)), 100%), 1fr));
    }
    /* One grid for all rows: the label column is as wide as the widest label, up to --bk-facts-label-width, and never
       leaves less than --bk-facts-rows-min for the value. Each item spans the columns as a subgrid: label, value, actions. */
    :host([layout="rows"]) { display: block; container-type: inline-size; }
    .rows { display: contents; }
    :host([layout="rows"]) .rows {
      display: grid;
      grid-template-columns: fit-content(max(min(var(--bk-facts-label-width, 60%), calc(100% - var(--bk-facts-rows-min, var(--bk-measure-min)))), var(--bk-measure-min) / 2)) minmax(0, 1fr) auto;
      column-gap: 0; row-gap: 0;
    }
    /* Private variables inherit into the items; an item reads them to lay out its row. */
    :host([layout="rows"]) ::slotted(bk-facts-item) {
      --_bk-facts-subgrid: subgrid; --_bk-facts-span: 1 / -1;
      --_bk-facts-col-gap: var(--bk-facts-gap-inline, var(--bk-space-5));
      --_bk-facts-pad: var(--bk-facts-row-gap, var(--bk-space-3));
    }
    :host([layout="rows"]) ::slotted(bk-facts-item:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-facts-row-divider, var(--bk-line)); }
    /* A narrow list: the label and the actions share the first line, the value takes the line below at full width.
       A container query cannot read a token, so the breakpoint is fixed. */
    @container (inline-size < 24rem) {
      .rows { grid-template-columns: minmax(0, 1fr) auto !important; }
      ::slotted(bk-facts-item) { --_bk-facts-label-area: 1 / 1; --_bk-facts-actions-area: 1 / 2; --_bk-facts-value-area: 2 / 1 / 3 / -1; }
    }
  `];

  protected updated() {
    setHostVars(this, { "--_bk-facts-min": isWidthStep(this.min) ? `var(--bk-width-${this.min})` : "" });
  }

  render() {
    return html`<div class="rows"><slot></slot></div>`;
  }
}

define("bk-facts", BkFacts);

declare global {
  interface HTMLElementTagNameMap { "bk-facts": BkFacts; }
}
