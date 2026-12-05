import { LitElement } from "lit";
/**
 * The content for one tab of a `<bk-tabs>`. Use it only as a direct child of `<bk-tabs>`. The tabs element
 * sets its role, `id`, `aria-labelledby` and `tabindex`, and hides it while its tab is not
 * selected.
 *
 * A closed panel has `hidden="until-found"`: Ctrl+F and `#fragment` links find text in it, and the tabs select its tab.
 *
 * @slot - Panel content.
 * @cssprop --bk-tabs-panel-padding - Padding around the content (default --bk-space-4 on the side facing the tabs).
 *
 * @tag bk-tabs-panel
 */
export declare class BkTabsPanel extends LitElement {
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Value of the `<bk-tabs-item>` that shows this panel. */
    value: string;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tabs-panel": BkTabsPanel;
    }
}
//# sourceMappingURL=bk-tabs-panel.d.ts.map