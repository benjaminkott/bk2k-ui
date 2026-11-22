import { BkDialog } from "./bk-dialog.js";
export type DrawerPlacement = "start" | "end" | "top" | "bottom";
/**
 * A modal panel that slides in from an edge of the viewport: filters, details of a selected row,
 * settings, a navigation sheet on a phone. It is a `<bk-dialog>` with another placement, so
 * everything works the same: `open`/`show()`/`close(value)`, `data-close` children, Esc, backdrop,
 * focus trap, `heading`/`description`, `footer` actions, `bare`.
 *
 * ```html
 * <bk-drawer heading="Filters" placement="end">
 *   <bk-stack>…fields…</bk-stack>
 *   <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
 *   <bk-button slot="footer" data-close value="apply" variant="solid" tone="accent">Apply</bk-button>
 * </bk-drawer>
 * ```
 *
 * `placement` follows the writing direction: `end` is the right edge in left-to-right pages.
 * The drawer fills the edge it sits on; `size` sets its width (start/end) or height (top/bottom);
 * `full` covers the viewport (a full-screen sheet on a phone).
 * The body scrolls between the header and the footer.
 *
 * Like the dialog it is behaviour around content: anything shown in a drawer should also work inline.
 *
 * @slot - Body content.
 * @slot header - Custom header content instead of `heading`/`description`.
 * @slot footer - Actions, at the end; block content (`div`, `p`, `bk-stack`, `bk-bar`) fills the row.
 * @csspart dialog - The native `<dialog>`.
 * @csspart header - Header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart body - The body wrapper (scrolls).
 * @csspart footer - The footer row.
 * @cssprop --bk-drawer-size - Width (start/end) or height (top/bottom) (default from `size`: --bk-drawer-size-sm|md|lg; `full`: the viewport).
 * @cssprop --bk-drawer-radius - Radius of the two inner corners (default --bk-radius-xl).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg); the other --bk-dialog-* tokens apply too.
 * @fires close - After the drawer closed; `event.detail.returnValue` says how. Does not bubble.
 * @fires cancel - Before closing by Esc, backdrop or close button; cancelable to keep it open. Does not bubble.
 * @fires open - After the drawer opened. Does not bubble.
 *
 * @tag bk-drawer
 */
export declare class BkDrawer extends BkDialog {
    static properties: {
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        heading: {};
        level: {
            type: NumberConstructor;
        };
        description: {};
        bare: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
        };
        dismissible: {
            type: BooleanConstructor;
        };
        closeLabel: {
            attribute: string;
        };
        placement: {
            reflect: boolean;
        };
    };
    /** Edge it slides in from: `start`, `end` (default), `top`, `bottom`. */
    placement: DrawerPlacement;
    /** Width (start/end) or height (top/bottom): `sm` (320px), `md` (400px, default), `lg` (560px), `full` (the whole viewport). */
    size: "sm" | "md" | "lg" | "full";
    constructor();
    static styles: import("lit").CSSResult[];
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-drawer": BkDrawer;
    }
}
//# sourceMappingURL=bk-drawer.d.ts.map