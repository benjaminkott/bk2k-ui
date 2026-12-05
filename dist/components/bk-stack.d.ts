import { LitElement } from "lit";
/**
 * Vertical layout: children in a column with even gaps. The basic building block for page
 * sections, forms and card bodies.
 *
 * With an alignment other than `stretch` (also in a centred `<bk-page-section>`), a `<bk-grid>` in the stack keeps the
 * whole width: it needs the width for its columns.
 *
 * @slot - The stacked children.
 * @cssprop --bk-stack-gap - Gap between children (default --bk-space-flow). Spacing is global: there
 *   is no per-element gap; retheme the role token or this one in CSS.
 *
 * @tag bk-stack
 */
export declare class BkStack extends LitElement {
    static properties: {
        align: {
            reflect: boolean;
        };
    };
    /** Cross-axis alignment: `stretch` (default), `start`, `center`, `end`. */
    align: "stretch" | "start" | "center" | "end" | undefined;
    static styles: import("lit").CSSResult;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-stack": BkStack;
    }
}
//# sourceMappingURL=bk-stack.d.ts.map