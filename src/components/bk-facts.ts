import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * A list of facts: each `<bk-facts-item>` is a label with its value. The facts go in as many columns as
 * there is room for.
 *
 * ```html
 * <bk-facts>
 *   <bk-facts-item label="Material">PLA Basic</bk-facts-item>
 *   <bk-facts-item label="Weight">1000 g</bk-facts-item>
 *   <bk-facts-item label="Barcode" wide>6975337037385</bk-facts-item>
 * </bk-facts>
 * ```
 *
 * @slot - The `<bk-facts-item>` elements.
 * @cssprop --bk-facts-min - Minimum column width (default 160px). The `min` attribute sets it.
 * @cssprop --bk-facts-gap-block - Space between rows (default --bk-space-4).
 * @cssprop --bk-facts-gap-inline - Space between columns (default --bk-space-5).
 *
 * @tag bk-facts
 */
export class BkFacts extends LitElement {
  static properties = { min: { reflect: true } };

  /** Minimum column width, any CSS length. Default `160px`. */
  declare min: string | undefined;

  constructor() {
    super();
    this.attachInternals().role = "list";
  }

  static styles = [base, css`
    :host {
      display: grid; min-width: 0;
      gap: var(--bk-facts-gap-block, var(--bk-space-4)) var(--bk-facts-gap-inline, var(--bk-space-5));
      grid-template-columns: repeat(auto-fit, minmax(min(var(--bk-facts-min, 160px), 100%), 1fr));
    }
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
