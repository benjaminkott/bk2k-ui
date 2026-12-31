import { css } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
class BkListboxItem extends BkElement {
  static properties = {
    value: {},
    label: {},
    icon: {},
    description: {},
    disabled: { type: Boolean, reflect: true }
  };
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
export {
  BkListboxItem
};
//# sourceMappingURL=bk-listbox-item.js.map
