import { BkElement } from "../internal/element.js";
/**
 * Vertical layout: children in a column with even gaps. The basic building block for page
 * sections, forms and card bodies.
 *
 * With an alignment other than `stretch` (also in a centred `<bk-page-section>`), a `<bk-grid>` in the stack uses the
 * whole width: it needs the width for its columns.
 *
 * A stack containing only cards, surfaces or panels (including mixed groups) uses --bk-space-components (2.5 × --bk-page-space when set),
 * the same distance as containers in a grid. Only visible direct children count; wrappers are their own content.
 *
 * Native headings and paragraphs need no margin reset: the layout supplies their spacing.
 *
 * @slot - The stacked children.
 * @cssprop --bk-stack-gap - Gap between children (default --bk-space-flow; --bk-space-components (2.5 × --bk-page-space when set) for a stack of cards, surfaces or panels). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 *
 * @tag bk-stack
 */
export declare class BkStack extends BkElement {
    static properties: {
        align: {
            reflect: boolean;
        };
    };
    /** Cross-axis alignment: `stretch` (default), `start`, `center`, `end`. */
    align: "stretch" | "start" | "center" | "end" | undefined;
    private internals;
    /** Only a change of the children themselves counts: a stack can contain the whole page, and something in it changes all the time. */
    private content;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(): void;
    /** Whether the stack contains only cards, surfaces or panels: they stand further apart. */
    private look;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-stack": BkStack;
    }
}
//# sourceMappingURL=bk-stack.d.ts.map