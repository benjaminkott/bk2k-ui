import { ChoiceItem } from "../internal/choice-item.js";
import "./bk-icon.js";
/**
 * One tab of a `<bk-tabs>`. Only meaningful as a direct child of `<bk-tabs>`, which wires up its
 * role, `aria-selected`, `aria-controls`, roving `tabindex` and `selected` state.
 *
 * With `href` the tab renders a real link (router-driven tabs): no tab panel is needed, the
 * selected link gets `aria-current="page"`.
 *
 * Styled by the `--bk-tabs-*` tokens documented on `<bk-tabs>`.
 *
 * @slot - Label.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content; the `count` attribute is a shorthand for a count badge here.
 * @csspart base - The tab box (a `<span>`, or an `<a>` with `href`).
 * @csspart count - The count badge.
 *
 * @tag bk-tab
 */
export declare class BkTab extends ChoiceItem {
    static properties: {
        value: {
            reflect: boolean;
        };
        icon: {};
        count: {};
        label: {};
        href: {
            reflect: boolean;
        };
        target: {};
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        selected: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Set by `<bk-tabs>` on the selected tab; don't set it yourself. */
    selected: boolean;
    constructor();
    protected get current(): boolean;
    static styles: import("lit").CSSResult[];
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tab": BkTab;
    }
}
//# sourceMappingURL=bk-tab.d.ts.map