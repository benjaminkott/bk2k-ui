import { LitElement } from "lit";
/**
 * Horizontal layout: the children are in a row that wraps, with even gaps, from the start. Use it for button groups and chip lists.
 *
 * A row with something at the end is a `<bk-bar>`. Container regions (`header`, `actions`, `footer`) place their content themselves.
 *
 * With `nowrap` the row stays one line. A text in it that can be cut (`<bk-text overflow="ellipsis">`) shrinks and ends in an ellipsis.
 * All other children keep their width. A `truncate` text with `data-bar-uncut` (a name beside a path) is cut last.
 *
 * @slot - The clustered children.
 * @cssprop --bk-cluster-gap - Gap between children (default --bk-space-cluster). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 *
 * @tag bk-cluster
 */
export declare class BkCluster extends LitElement {
    static properties: {
        align: {
            reflect: boolean;
        };
        nowrap: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Cross-axis alignment: `center` (default), `start`, `end`, `baseline`, `stretch`. */
    align: "center" | "start" | "end" | "baseline" | "stretch" | undefined;
    /** Keeps all children on one line. */
    nowrap: boolean;
    constructor();
    static styles: import("lit").CSSResult;
    private internals;
    /** The state `cut` says that a child can be cut (`truncate`): then the other children keep their width. */
    private onSlotChange;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-cluster": BkCluster;
    }
}
//# sourceMappingURL=bk-cluster.d.ts.map