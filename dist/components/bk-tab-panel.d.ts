import { LitElement } from "lit";
/**
 * The content shown for one tab of a `<bk-tabs>`. Only meaningful as a direct child of `<bk-tabs>`,
 * which sets its role, `id`, `aria-labelledby`, `tabindex` and hides it while its tab is not
 * selected.
 *
 * @slot - Panel content.
 * @cssprop --bk-tabs-panel-padding - Padding around the content (default --bk-space-4 on the side facing the tabs).
 *
 * @tag bk-tab-panel
 */
export declare class BkTabPanel extends LitElement {
    static properties: {
        value: {
            reflect: boolean;
        };
    };
    /** Value of the `<bk-tab>` that shows this panel. */
    value: string;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tab-panel": BkTabPanel;
    }
}
//# sourceMappingURL=bk-tab-panel.d.ts.map