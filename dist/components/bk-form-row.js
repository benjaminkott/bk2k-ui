import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";
class BkFormRow extends BkElement {
  static styles = [layoutItems, css`
    :host { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--bk-form-row-gap, var(--bk-space-flow)); min-width: 0; }
    :host([hidden]) { display: none; }
    /* A field grows from its minimum. A line of the row has no free room while it contains a field. */
    ::slotted(*) { flex: 1 1 min(var(--bk-form-row-field-min, calc(var(--bk-width-panel) / 2)), 100%); }
    ::slotted(:is(bk-button, bk-button-group, bk-checkbox, bk-switch, bk-radio, bk-segmented, button)) { flex: 0 1 auto; }
    /* A toggle is as high as a field of its size, with its control on the middle line (toggle-control.ts, bk-radio). */
    ::slotted(:is(bk-checkbox, bk-switch, bk-radio)) { --_bk-form-row-toggle: 1; }
  `];
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-form-row", BkFormRow);
export {
  BkFormRow
};
//# sourceMappingURL=bk-form-row.js.map
