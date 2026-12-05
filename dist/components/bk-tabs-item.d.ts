import { nothing, type PropertyValues } from "lit";
import { ChoiceItem } from "../internal/choice-item.js";
import "./bk-icon.js";
import "../icons/set/close.js";
export type { NavigateDetail } from "../internal/link.js";
export interface TabRemoveDetail {
    /** The `value` of the tab that asks to be removed. */
    value: string;
}
/**
 * One tab of a `<bk-tabs>`. Use it only as a direct child of `<bk-tabs>`. The tabs element sets its
 * role, `aria-selected`, `aria-controls`, roving `tabindex` and `selected` state.
 *
 * With `href` the tab renders a real link (router-driven tabs): no tab panel is needed, the
 * selected link has `aria-current="page"`.
 *
 * `removable` adds a close button. A click on it fires a `remove` event that bubbles, is composed and cancelable.
 * The Delete key on the focused tab fires it too. Unless a `remove` listener calls `preventDefault()`, the tabs
 * remove the tab and its panel and select a neighbour. The button is a pointer target only (a tab cannot contain a control): the keyboard uses Delete.
 * The tab announces this with `aria-keyshortcuts="Delete"` and the description "Press Delete to close".
 *
 * Styled by the `--bk-tabs-*` tokens documented on `<bk-tabs>`.
 *
 * `dot` shows a small attention mark: something new in the tab, without a number. Screen
 * readers announce the text of `tabDot` ("New activity"); `dot-label` overrides it.
 *
 * In a horizontal list the dot and the count follow the label. In a vertical list the tab fills the width
 * and has a grid. The dot is first (when one tab has a dot, every tab reserves its column, so the labels start at the same position). Then come the start content and the label. The count is at the
 * end of the row, so the counts of all tabs are in one column. The layout
 * follows the writing direction.
 *
 * i18n keys: `tabClose` (name of the close button; `close-label` overrides it), `tabCloseHint`
 * (description of a removable tab), `tabDot` (what the dot says).
 *
 * @slot - Label.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content; the `count` attribute is a shorthand for a count badge here.
 * @csspart base - The tab box (a `<span>`, or an `<a>` with `href`).
 * @csspart count - The count badge (at the end of the row in a vertical list).
 * @csspart close - The close button of a `removable` tab.
 * @csspart dot - The attention mark of a `dot` tab (before the start content in a vertical list).
 * @cssprop --bk-tabs-dot-bg - Colour of the dot (default --bk-attention-solid).
 * @cssprop --bk-tabs-dot-size - Size of the dot (default --bk-space-2).
 * @cssprop --bk-tabs-close-size - Size of the close button (default --bk-space-6).
 * @cssprop --bk-tabs-close-fg - Colour of the close icon (default --bk-text-muted).
 * @cssprop --bk-tabs-close-hover-bg - Background of the close button on hover (default --bk-hover).
 * @cssprop --bk-tabs-close-radius - Corner radius of the close button (default --bk-radius-sm).
 * @fires {CustomEvent<TabRemoveDetail>} remove - The user closes the tab (close button or Delete). Bubbles, composed, cancelable; `detail` is `{ value }`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-tabs-item
 */
export declare class BkTabsItem extends ChoiceItem {
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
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
        removable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        closeLabel: {
            attribute: string;
        };
        dot: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        dotLabel: {
            attribute: string;
        };
    };
    /** Set by `<bk-tabs>` on the selected tab; do not set it yourself. */
    selected: boolean;
    /** Shows a close button; the tab fires a cancelable `remove` event on it and on Delete. */
    removable: boolean;
    /** Name of the close button (default: i18n `tabClose` with the tab's text). */
    closeLabel: string | undefined;
    /** An attention mark after the label: something new, without a number. */
    dot: boolean;
    /** What a screen reader announces for the dot (default: i18n `tabDot`). */
    dotLabel: string | undefined;
    private i18n;
    /** The tab set the Delete hint on its host (and removes only its own). */
    private hinted;
    constructor();
    protected renderMark(): typeof nothing | import("lit-html").TemplateResult<1>;
    /** The text of the tab: its `label` or its content. */
    get text(): string;
    /** Asks to remove the tab: fires `remove`. Returns false when a listener cancelled it. */
    requestRemove(): boolean;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
    protected get current(): boolean;
    static styles: import("lit").CSSResult[];
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tabs-item": BkTabsItem;
    }
}
//# sourceMappingURL=bk-tabs-item.d.ts.map