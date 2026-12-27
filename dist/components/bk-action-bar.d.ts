import { LitElement, nothing, type PropertyValues } from "lit";
import "./bk-button.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-action-bar.js";
import "#bk/i18n/parts/de/components/bk-action-bar.js";
import "#bk/i18n/parts/load/components/bk-action-bar.js";
/**
 * The bar of actions for a selection: "3 selected", the actions that apply to them, and a button
 * that clears the selection. It shows while `count` is above 0 and hides (with a short fade) at 0.
 *
 * ```html
 * <bk-action-bar count="3">
 *   <bk-button size="sm" icon="download">Download</bk-button>
 *   <bk-button size="sm" tone="danger" icon="delete">Delete</bk-button>
 * </bk-action-bar>
 * ```
 *
 * Role: content with a floating surface, like `<bk-toolbar variant="floating">`. It floats over a
 * collection (a table, a list, a gallery) and has no container. It draws its own small surface on the
 * overlay layer (--bk-layer-overlay-*). The app manages the selection: it sets `count` and listens for `close`.
 *
 * **Placement.** Set `sticky` for a collection that scrolls, and put the bar directly after the collection, in the same
 * parent. The bar then floats in the middle of the bottom edge of the visible area while the collection is there, above
 * the bottom bars of `bk-shell-app`. At the end of the collection it stands under the last row, so it covers nothing for
 * good. Its place is there also at 0: nothing moves when the bar appears or goes. An element that gets the keyboard
 * focus under the bar scrolls out from under it. Without `sticky` the bar does not position itself: place it with the
 * layout of the app, for example in a toolbar.
 *
 * ```html
 * <bk-stack>
 *   <bk-grid min="2xs" role="list">… <bk-image-tile selectable> …</bk-grid>
 *   <bk-action-bar sticky>…</bk-action-bar>
 * </bk-stack>
 * ```
 *
 * **Focus.** The bar takes no focus when it appears. When it goes while the focus is in it, the focus returns to the
 * element that had it before the bar. If your action removes this element (Delete), move the focus yourself, for example
 * to the next item.
 *
 * - The clear button fires `close` (a lifecycle event: no bubbling). The app clears its selection and
 *   sets `count` to 0. The bar does not change `count` itself.
 * - The text "{count} selected" comes from i18n `selectedCount`, with the count formatted by `Intl` in the
 *   element's language. The text is not a live region: `<bk-table selection>` announces the change.
 * - The bar uses a short transition to enter and exit. Reduced motion turns it off (--bk-duration-fast is 0 then).
 *
 * i18n keys: `selectedCount`, `clearSelection` (name of the clear button), `selectionActions` (name of the group).
 *
 * @slot - The actions: `<bk-button>`s (use `size="sm"`, `variant="ghost"` or the default).
 * @csspart base - The surface.
 * @csspart count - The text "{count} selected".
 * @csspart clear - The clear button.
 * @cssprop --bk-action-bar-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-action-bar-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-action-bar-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-action-bar-radius - Corner radius (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-action-bar-padding - Inner padding (default --bk-space-1-5).
 * @cssprop --bk-action-bar-gap - Space between count, actions and clear button (default --bk-space-2).
 * @cssprop --bk-action-bar-fg - Text colour of the count (default --bk-text).
 * @cssprop --bk-action-bar-font-size - Font size of the count (default --bk-type-small).
 * @cssprop --bk-action-bar-backdrop - Backdrop filter, for example var(--bk-glass) with a translucent --bk-action-bar-bg (default none).
 * @cssprop --bk-action-bar-offset - Distance the bar travels while it enters and exits (default --bk-space-2). A `sticky` bar only fades.
 * @cssprop --bk-action-bar-sticky-offset - With `sticky`: distance from the bottom edge of the visible area (default --bk-space-4).
 * @fires {Event} close - The user presses the clear button. Does not bubble. The app clears its selection and sets `count` to 0.
 *
 * @tag bk-action-bar
 * @a11y A `group` with a name (`label`, else the text of the library). It shows the number of selected items as text. The clear button is an icon button with a name. The focus stays on the item when the bar appears, and returns to it when the bar goes.
 */
export declare class BkActionBar extends LitElement {
    static properties: {
        count: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        clearLabel: {
            attribute: string;
        };
        label: {};
        sticky: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Number of selected items. The bar shows while it is above 0. */
    count: number;
    /** Name of the clear button (default i18n `clearSelection`). */
    clearLabel: string | undefined;
    /** Name of the group of actions (default i18n `selectionActions`). */
    label: string | undefined;
    /** Floats at the bottom edge of the visible area, over the collection before it. It keeps its place at 0, so nothing moves. */
    sticky: boolean;
    private i18n;
    private internals;
    /** The last count above 0. The bar shows this text while it fades out. */
    private last;
    /** The element that had the focus before the bar. */
    private opener;
    /** The parent of a `sticky` bar, observed for the focus of its items. */
    private area;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private observeArea;
    private onFocusIn;
    /** The bar goes with the focus in it: the element from before gets it back, before the browser drops it. */
    private returnFocus;
    /** An item that gets the keyboard focus under the bar scrolls out from under it. */
    private onAreaFocus;
    private clear;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-action-bar": BkActionBar;
    }
}
//# sourceMappingURL=bk-action-bar.d.ts.map