import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base, srOnlyRules, srOnlyShownRules } from "../internal/styles.js";

/**
 * Content that screen readers read and the eye does not see: a word that names an icon-only
 * column, a hint that the visual layout already shows.
 *
 * ```html
 * <bk-visually-hidden>(opens in a new tab)</bk-visually-hidden>
 * ```
 *
 * With `focusable` the content shows in its place while the focus is inside it, like a skip link.
 * It is a keyboard path that the pointer does not need. For example, the move button of a pane whose
 * whole header drags it:
 *
 * ```html
 * <bk-visually-hidden focusable>
 *   <bk-button variant="ghost" data-sortable-handle icon="drag-indicator" label="Move this pane"></bk-button>
 * </bk-visually-hidden>
 * ```
 *
 * When hidden, the element is at the start of its containing block, so it never makes a scroll area
 * longer. Set `position: relative` on the row that contains it when it must stay inside that row.
 *
 * @slot - The hidden content.
 *
 * @tag bk-visually-hidden
 */
export class BkVisuallyHidden extends BkElement {
  static properties = {
    focusable: { type: Boolean, reflect: true },
  };

  /** The content shows while the focus is inside it. */
  declare focusable: boolean;

  constructor() {
    super();
    this.focusable = false;
  }

  static styles = [base, css`
    /* Shown by a positive :focus-within (a :not() around it would hide it from the simulated states too). */
    :host { display: inline-flex; flex: none; align-items: center; ${srOnlyRules} }
    :host([focusable]:focus-within) { ${srOnlyShownRules} }
  `];

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-visually-hidden", BkVisuallyHidden);

declare global {
  interface HTMLElementTagNameMap { "bk-visually-hidden": BkVisuallyHidden; }
}
