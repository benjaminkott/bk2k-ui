import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";

/**
 * A row of form controls that fills its container: the fields of a filter, a toggle and the submit button on one line.
 *
 * ```html
 * <bk-form-row>
 *   <bk-select name="owner" label="Owner" size="sm">…</bk-select>
 *   <bk-select name="status" label="Status" size="sm">…</bk-select>
 *   <bk-checkbox name="open" size="sm">Only open records</bk-checkbox>
 *   <bk-button type="submit" size="sm" variant="solid" tone="accent">Show</bk-button>
 * </bk-form-row>
 * ```
 *
 * - The fields share the free room of the row. A field is at least `--bk-form-row-field-min` wide. Without room for
 *   that, the row wraps, and the fields of each line fill the line. In a narrow container each field has a line of its own.
 * - A button, a `bk-button-group`, a `bk-checkbox`, a `bk-switch`, a `bk-radio` and a `bk-segmented` keep their own width.
 *   All other children grow as a field does. Set `flex` on a child in CSS for another share.
 * - The controls stand on one bottom line: a button and a toggle are level with the boxes of the fields, below the labels.
 *   A `bk-checkbox`, a `bk-switch` and a `bk-radio` are on the middle line of a field of their size. Give all controls
 *   of a row the same `size`.
 * - A hint or an error below a field moves the box of that field up. Use a `bk-grid` for fields with hints: it gives
 *   the labels, the boxes and the messages of a row shared tracks.
 *
 * The row is layout only. Put it in a `<form>`, or in a `bk-card` for a boxed filter.
 *
 * @slot - The controls of the row.
 * @cssprop --bk-form-row-gap - Space between the controls and between the lines (default --bk-space-flow). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 * @cssprop --bk-form-row-field-min - Narrowest width of a field before the row wraps (default half --bk-width-panel, as the fields of `bk-grid`).
 *
 * @tag bk-form-row
 */
export class BkFormRow extends BkElement {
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

declare global {
  interface HTMLElementTagNameMap { "bk-form-row": BkFormRow; }
}
