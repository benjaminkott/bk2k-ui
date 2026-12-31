import { BkElement } from "../internal/element.js";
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
export declare class BkVisuallyHidden extends BkElement {
    static properties: {
        focusable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The content shows while the focus is inside it. */
    focusable: boolean;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-visually-hidden": BkVisuallyHidden;
    }
}
//# sourceMappingURL=bk-visually-hidden.d.ts.map