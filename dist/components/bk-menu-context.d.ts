import { type PropertyValues } from "lit";
import { BkMenu } from "./bk-menu.js";
import type { BkMenuItem } from "./bk-menu-item.js";
import "../icons/set/keyboard.js";
import "#bk/i18n/parts/en/components/bk-menu-context.js";
import "#bk/i18n/parts/de/components/bk-menu-context.js";
import "#bk/i18n/parts/load/components/bk-menu-context.js";
export type { MenuSelectDetail } from "./bk-menu-list.js";
/**
 * A context menu: the menu that opens on a right-click on an area, on a long press on touch
 * screens, or on Shift+F10 or the ContextMenu key on a focused element in the area.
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
 * Behaviour around content: the element in the `target` slot is the area. The other children are
 * the items of a `<bk-menu>` (this element extends it). From the pointer, the menu opens at the pointer. From
 * the keyboard, it opens at the focused element. A long press opens it when the finger lifts.
 * The browser does not show its own context menu while the menu is enabled. `disabled` restores
 * the browser menu. A nested `<bk-menu-context>` has priority for its own area.
 *
 * Keyboard: the menu keyboard model of `<bk-menu>` (WAI-ARIA APG "Menu"). From the keyboard, the first
 * item has the focus. From the pointer, the menu has the focus and ↓ moves to the first item. Esc closes
 * the menu and returns the focus to the element that had it. Tab closes the menu and moves on.
 *
 * `contextTarget` is the element that the menu opened for (the element under the pointer, or the
 * focused element). The menu sets it before `open` fires, so an `open` listener can enable, disable or
 * hide items for it. `select` (bubbles, cancelable) says what the user chose.
 *
 * A context menu is hidden: nothing shows that it exists. Offer each of its actions in another
 * place too, for example a `<bk-menu>` behind a "More" button in the row.
 *
 * i18n keys: `contextMenu` (name of the menu when there is no `label`). `label` has priority.
 *
 * @slot target - The area that has the context menu.
 * @slot - `<bk-menu-item>`, `<bk-menu-divider>` and `<bk-menu-label>` elements.
 * @csspart target - Wrapper element of the target slot.
 * @csspart menu - The floating menu panel (the overlay surface).
 * @csspart list - The `<bk-menu-list>` inside the panel.
 * @cssprop --bk-menu-context-offset - Gap between the pointer and the menu (default 0). From the keyboard, the gap is --bk-menu-offset.
 * @cssprop --bk-menu-* - Menu tokens (surface, padding, widths, row padding). See `<bk-menu>`.
 * @cssprop --bk-menu-item-* - Item tokens. See `<bk-menu-item>`.
 * @fires {CustomEvent<MenuSelectDetail>} select - The user chose an item. `detail` is `{ value, item }`. The event bubbles and is cancelable. `preventDefault()` keeps the menu open.
 * @fires {Event} open - Fires after the menu opens. Does not bubble.
 * @fires {Event} close - Fires after the menu closes. Does not bubble.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires after the menu opens or closes. Does not bubble.
 *
 * @tag bk-menu-context
 * @keyboard ContextMenu, Shift + F10 - Open the menu for the focused element.
 * @a11y WAI-ARIA APG menu, with the keyboard of `<bk-menu>`. From the keyboard, the menu opens at the focused element and its first item has the focus. Escape returns the focus to that element. Tab closes the menu and moves on.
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
    /** Restores the context menu of the browser for the area. */
    disabled: boolean;
    /** The element that the menu opened for: the element under the pointer, or the focused element. */
    contextTarget: Element | null;
    private returnTo;
    /** `showAt()` positioned the next opening (otherwise `show()` positions it at the start of the area). */
    private placed;
    private keyOpenedAt;
    private press?;
    private suppressClickUntil;
    /** It opens at the pointer: no sheet. */
    protected get defaultSheet(): BkMenu["sheet"];
    constructor();
    static styles: import("lit").CSSResult[];
    /** The items of the menu (not the items in the target area or in nested menus). */
    get items(): BkMenuItem[];
    private get point();
    /**
     * Opens the menu at a point in viewport coordinates (`clientX`/`clientY`), for `target`.
     * The focus moves to the menu, as after a right-click.
     */
    showAt(x: number, y: number, target?: Element | null): Promise<void>;
    private openAt;
    protected updated(changed: PropertyValues): void;
    protected get focusReturn(): HTMLElement | null;
    /** Focus in the area is not focus in the menu. */
    protected focusInPanel(): boolean;
    private inTarget;
    /** The element in the light DOM that an event is for (retargeted out of nested shadow roots). */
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