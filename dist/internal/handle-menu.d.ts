import { type LitElement } from "lit";
/** One entry of a handle menu: a move or a size step that also exists for the keyboard. */
export interface HandleAction {
    key: string;
    label: string;
    /** The name of a core icon. The host imports it (`make icons`). In right-to-left text the host gives the mirrored arrow. */
    icon: string;
    /** The step does not apply (the item is first, the pane is at its limit). */
    disabled?: boolean;
    /** A divider stands before the entry. */
    divider?: boolean;
    run: () => void;
}
/** Loads the elements of the menu. Returns the promise while the load runs, undefined after it. */
export declare function loadHandleMenu(): Promise<void> | undefined;
/**
 * The menu behind a handle or a divider: the single-pointer way to do what a drag does (WCAG 2.2
 * SC 2.5.7). The host renders it in its own shadow root and opens it with `openHandleMenu()`.
 */
export declare function handleMenu(name: string, actions: HandleAction[]): import("lit-html").TemplateResult<1>;
/** Styles of the menu element: it takes no room; its panel opens in the top layer. */
export declare const handleMenuStyles: import("lit").CSSResult;
/** Opens the menu of `host` below `anchor` (a handle, a divider) or at a point. Focus returns to the element that had it. */
export declare function openHandleMenu(host: LitElement, anchor: Element, point?: {
    x: number;
    y: number;
}): Promise<void>;
//# sourceMappingURL=handle-menu.d.ts.map