import { css } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";

/**
 * One entry of a `<bk-listbox-columns>` or `<bk-select-cascade>`. Nest `<bk-listbox-item>` elements
 * in it to make it a branch that opens the next column. Without children it is a leaf. The user can
 * choose a leaf.
 *
 * ```html
 * <bk-listbox-item value="de" label="Germany">
 *   <bk-listbox-item value="by" label="Bavaria"></bk-listbox-item>
 * </bk-listbox-item>
 * ```
 *
 * The element is data. It shows nothing itself. The list that contains it reads `value`, `label`, `icon`,
 * `description` and `disabled`, and renders the rows.
 *
 * @slot - Child `<bk-listbox-item>` elements.
 * @tag bk-listbox-item
 */
export class BkListboxItem extends BkElement {
  static properties = {
    value: {},
    label: {},
    icon: {},
    description: {},
    disabled: { type: Boolean, reflect: true },
  };

  /** The value of the entry (default: its label). A branch has no value of its own to choose. */
  declare value: string | undefined;
  /** Text of the row. */
  declare label: string;
  /** Icon name shown before the label. */
  declare icon: string | undefined;
  /** A second, quiet line under the label. */
  declare description: string | undefined;
  /** The user cannot open or choose it. */
  declare disabled: boolean;

  constructor() {
    super();
    this.label = "";
    this.disabled = false;
  }

  static styles = css`:host { display: none; }`;

  render() {
    return "";
  }
}

define("bk-listbox-item", BkListboxItem);

declare global {
  interface HTMLElementTagNameMap { "bk-listbox-item": BkListboxItem; }
}
