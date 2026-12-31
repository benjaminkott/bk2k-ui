import { BkElement } from "../internal/element.js";
/**
 * The content for one tab of a `<bk-tabs>`. Use it only as a direct child of `<bk-tabs>`. The panel has the role
 * `tabpanel`. The tabs element gives it its tab (`setTab()`, the name of the panel), sets `tabindex="0"` when the
 * panel has no `tabindex`, and hides the panel while its tab is not selected.
 *
 * A closed panel has `hidden="until-found"`: Ctrl+F and `#fragment` links find text in it, and the tabs select its tab.
 *
 * @slot - Panel content.
 * @cssprop --bk-tabs-panel-padding - Padding around the content (default --bk-space-4 on the side facing the tabs).
 *
 * @tag bk-tabs-panel
 */
export declare class BkTabsPanel extends BkElement {
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Value of the `<bk-tabs-item>` that shows this panel. */
    value: string;
    private readonly internals;
    constructor();
    /** `<bk-tabs>` calls it on each update: the tab that names the panel (`null`: none). An app does not call it. */
    setTab(tab: Element | null): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tabs-panel": BkTabsPanel;
    }
}
//# sourceMappingURL=bk-tabs-panel.d.ts.map