import { type PropertyValues } from "lit";
import { BkMenu } from "./bk-menu.js";
import type { BkMenuItem } from "./bk-menu-item.js";
import "../icons/set/keyboard.js";
export type { MenuSelectDetail } from "./bk-menu-list.js";
/**
 * A context menu: the menu that opens on a right-click on an area, with a long press on touch
 * screens, or with Shift+F10 or the ContextMenu key on a focused element in the area.
 *
 * ```html
 * <bk-menu-context @select=${onAction}>
 *   <bk-stack slot="target">…file rows…</bk-stack>
 *   <bk-menu-item value="open" icon="open-in-new">Open</bk-menu-item>
 *   <bk-menu-item value="rename" icon="edit">Rename</bk-menu-item>
 *   <bk-menu-divider></bk-menu-divider>
 *   <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
 * </bk-menu-context>
 * ```
 *
 * Behaviour around content: the element in the `target` slot is the area, the other children are
 * the items of a `<bk-menu>` (it extends it). From the pointer the menu opens at the pointer; from
 * the keyboard it opens at the focused element. A long press opens it when the finger lifts.
 * The browser's own context menu does not show while the menu is enabled; `disabled` gives it
 * back. A nested `<bk-menu-context>` wins for its own area.
 *
 * Keyboard: the menu keyboard of `<bk-menu>` (WAI-ARIA APG "Menu"). From the keyboard the first
 * item has focus; from the pointer the menu has focus and ↓ moves to the first item. Esc closes
 * it and returns focus to the element that had it; Tab closes it and moves on.
 *
 * `contextTarget` is the element the menu opened for (the element under the pointer, or the
 * focused element). It is set before `open` fires, so an `open` listener can enable, disable or
 * hide items for it. `select` (bubbles, cancelable) says what was chosen.
 *
 * A context menu is hidden: nothing shows that it exists. Offer each of its actions in another
 * place too, for example a `<bk-menu>` behind a "More" button in the row.
 *
 * i18n keys: `contextMenu` (name of the menu when there is no `label`). `label` wins.
 *
 * @slot target - The area that has the context menu.
 * @slot - `<bk-menu-item>`, `<bk-menu-divider>` and `<bk-menu-label>` elements.
 * @csspart target - Wrapper around the target slot.
 * @csspart menu - The floating menu panel (the overlay surface).
 * @csspart list - The `<bk-menu-list>` inside the panel.
 * @cssprop --bk-menu-context-offset - Gap between the pointer and the menu (default 0). From the keyboard the gap is --bk-menu-offset.
 * @cssprop --bk-menu-* - Menu tokens (surface, padding, widths, row padding), see `<bk-menu>`.
 * @cssprop --bk-menu-item-* - Item tokens, see `<bk-menu-item>`.
 * @fires {CustomEvent<MenuSelectDetail>} select - When an item is chosen; `detail` is `{ value, item }`. Bubbles; cancelable: `preventDefault()` keeps the menu open.
 * @fires {Event} open - After the menu opened. Does not bubble.
 * @fires {Event} close - After the menu closed. Does not bubble.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` after it opened or closed. Does not bubble.
 *
 * @tag bk-menu-context
 * @keyboard ContextMenu, Shift + F10 - Open the menu for the focused element.
 * @a11y WAI-ARIA APG menu, with the keyboard of `<bk-menu>`. From the keyboard the menu opens at the focused element and its first item has the focus. Escape returns the focus to that element; Tab closes the menu and moves on.
 */
export declare class BkMenuContext extends BkMenu {
    static properties: {
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        placement: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        htmlFor: {
            attribute: string;
        };
        sheet: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        filter: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        filterLabel: {
            attribute: string;
        };
        query: {
            state: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Gives the area the browser's own context menu back. */
    disabled: boolean;
    /** The element the menu opened for: under the pointer, or the focused element. */
    contextTarget: Element | null;
    private returnTo;
    /** `showAt()` placed the next open (else `show()` places it at the start of the area). */
    private placed;
    private keyOpenedAt;
    private press?;
    private suppressClickUntil;
    /** It opens at the pointer: no sheet. */
    protected get defaultSheet(): BkMenu["sheet"];
    constructor();
    static styles: import("lit").CSSResult[];
    /** The items of the menu (not those in the target area or in nested menus). */
    get items(): BkMenuItem[];
    private get point();
    /**
     * Opens the menu at a point in viewport coordinates (`clientX`/`clientY`), for `target`.
     * Focus goes to the menu, as after a right-click.
     */
    showAt(x: number, y: number, target?: Element | null): Promise<void>;
    private openAt;
    protected updated(changed: PropertyValues): void;
    protected get focusReturn(): HTMLElement | null;
    /** Focus in the area is not focus in the menu. */
    protected focusInPanel(): boolean;
    private inTarget;
    /** The element in the light DOM an event is for (retargeted out of nested shadow roots). */
    private static eventTarget;
    private onContextMenu;
    private onKeydown;
    private onPressStart;
    private onPressMove;
    private onPressEnd;
    private cancelPress;
    disconnectedCallback(): void;
    protected renderAnchor(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-context": BkMenuContext;
    }
}
//# sourceMappingURL=bk-menu-context.d.ts.map