import { BkElement } from "../internal/element.js";
/**
 * A separator line between groups of `<bk-menu-item>`s. Inside a `<bk-menu>` popover, it runs from
 * edge to edge of the panel. In an inline `<bk-menu-list>`, it spans the list.
 *
 * @cssprop --bk-menu-divider-color - Line colour (default --bk-line).
 * @cssprop --bk-menu-divider-margin - Vertical margin (default --bk-space-1).
 *
 * @tag bk-menu-divider
 */
export declare class BkMenuDivider extends BkElement {
    constructor();
    static styles: import("lit").CSSResult[];
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-divider": BkMenuDivider;
    }
}
//# sourceMappingURL=bk-menu-divider.d.ts.map