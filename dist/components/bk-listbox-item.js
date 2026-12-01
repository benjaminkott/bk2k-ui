import { LitElement, css } from "lit";
import { define } from "../internal/define.js";
/**
 * One entry of a `<bk-listbox-columns>` or `<bk-select-cascade>`. Nest `<bk-listbox-item>` elements in it to
 * make it a branch that opens the next column; without children it is a leaf the user can choose.
 *
 * ```html
 * <bk-listbox-item value="de" label="Germany">
 *   <bk-listbox-item value="by" label="Bavaria"></bk-listbox-item>
 * </bk-listbox-item>
 * ```
 *
 * The element is data: it shows nothing itself. The list that holds it reads `value`, `label`, `icon`,
 * `description` and `disabled`, and renders the rows.
 *
 * @slot - Child `<bk-listbox-item>` elements.
 * @tag bk-listbox-item
 */
export class BkListboxItem extends LitElement {
    static properties = {
        value: {},
        label: {},
        icon: {},
        description: {},
        disabled: { type: Boolean, reflect: true },
    };
    constructor() {
        super();
        this.label = "";
        this.disabled = false;
    }
    static styles = css `:host { display: none; }`;
    render() {
        return "";
    }
}
define("bk-listbox-item", BkListboxItem);
//# sourceMappingURL=bk-listbox-item.js.map