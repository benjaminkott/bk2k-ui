import { type PropertyValues } from "lit";
import { BkDialog } from "./bk-dialog.js";
import "#bk/i18n/parts/en/components/bk-drawer.js";
import "#bk/i18n/parts/de/components/bk-drawer.js";
import "#bk/i18n/parts/load/components/bk-drawer.js";
export type { DialogCloseDetail } from "./bk-dialog.js";
export type DrawerPlacement = "start" | "end" | "top" | "bottom";
/**
 * A modal panel that slides in from an edge of the viewport: filters, details, settings.
 *
 * It is a `<bk-dialog>` with another placement, so everything works the same: `open`/`show()`/`close(value)`, `data-close` children, Esc, backdrop,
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
 * The drawer fills the edge it is on. `size` sets its width (start/end) or height (top/bottom).
 * `full` covers the viewport (a full-screen sheet on a phone).
 * The body scrolls between the header and the footer.
 *
 * `swipe` (with `placement="bottom"`) makes the drawer a bottom sheet for phones. A drag handle (`handle` part)
 * is at the top. The user drags the handle or the header. The sheet follows the finger. On release, it
 * snaps to the nearest detent. It closes when it ends low or the user throws it down (the `cancel` event can
 * stop that). The detents are the heights in `--bk-drawer-detents`, a list of lengths or percentages of
 * the viewport height (default `50% 90%`). The sheet opens at the first detent. The handle is a
 * focusable `separator` (window splitter). A tap or click on the handle (no movement) moves to the next detent,
 * and from the last detent back to the first, so a sheet needs no drag. ArrowUp and ArrowDown move to the next detent. Home and
 * End move to the first and last detent. Esc and the close button work as before. With reduced motion, the
 * sheet snaps without animation.
 *
 * Safe areas: the drawer adds padding on the edge it touches with `--bk-safe-*`, so content stays clear of a notch or the home bar.
 *
 * Like the dialog, it is behaviour around content: anything that shows in a drawer also works inline. As a modal
 * dialog, the drawer is one level above the page base: it has the colour of a card on the page, and its content steps
 * up one level from it (`--bk-dialog-content-level` changes the level).
 *
 * @slot - Body content.
 * @slot header - Custom header content. It replaces `heading` and `description`.
 * @slot footer - Actions at the end. Block content (`div`, `p`, `bk-stack`, `bk-bar`) fills the row.
 * @csspart dialog - The native `<dialog>`.
 * @csspart handle - The drag handle of `swipe` (a focusable `separator`).
 * @csspart header - The header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart body - The body wrapper element (it scrolls).
 * @csspart footer - The footer row.
 * @cssprop --bk-drawer-size - Width (start/end) or height (top/bottom) (default from `size`: --bk-drawer-size-sm|md|lg; `full`: the viewport).
 * @cssprop --bk-drawer-detents - Heights a `swipe` sheet snaps to: a list separated by spaces of lengths or percentages of the viewport height (default `50% 90%`).
 * @cssprop --bk-drawer-handle-color - Colour of the drag handle bar (default --bk-line-strong).
 * @cssprop --bk-drawer-handle-width - Width of the handle bar (default --bk-space-10).
 * @cssprop --bk-drawer-handle-height - Height of the handle bar (default --bk-space-1).
 * @cssprop --bk-drawer-radius - Radius of the two inner corners (default --bk-radius-xl).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg); the other --bk-dialog-* tokens also apply.
 * @cssprop --bk-dialog-content-level - Level of the content (`--bk-level`; default 1).
 * @fires {CustomEvent<DialogCloseDetail>} close - Fires after the drawer closes. `event.detail.returnValue` says how. Does not bubble.
 * @fires {Event} cancel - Fires before the drawer closes by Esc, the backdrop or the close button. Cancel it to keep the drawer open. Does not bubble.
 * @fires {Event} open - Fires after the drawer opens and its content rendered. A `focus()` call in this event stays. Does not bubble.
 *
 * @tag bk-drawer
 * @keyboard ↑, ↓ - On the handle of a sheet: move to the next larger or smaller height.
 * @keyboard Home, End - On the handle of a sheet: move to the smallest or the largest height.
 * @a11y A modal dialog like `<bk-dialog>`: focus trap, Escape, a name from `heading`. The handle of a sheet is a focusable `separator`. A click on it moves to the next height, so the sheet needs no drag.
 */
export declare class BkDrawer extends BkDialog {
    /** `floating` and its options (`resizable`, `persist-key`, the move and resize labels) and `sheet` are for the dialog only. */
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
            useDefault: boolean;
        };
        dismissible: {
            type: BooleanConstructor;
        };
        closedby: {};
        alert: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        closeLabel: {
            attribute: string;
        };
        floating: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        resizable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        persistKey: {
            attribute: string;
        };
        moveLabel: {
            attribute: string;
        };
        resizeLabel: {
            attribute: string;
        };
        sheet: {
            reflect: boolean;
            useDefault: boolean;
        };
        placing: {
            state: boolean;
        };
        placement: {
            reflect: boolean;
            useDefault: boolean;
        };
        swipe: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Edge that the drawer slides in from: `start`, `end` (default), `top`, `bottom`. */
    placement: DrawerPlacement;
    /** Width (start/end) or height (top/bottom): `sm` (320px), `md` (400px, default), `lg` (560px), `full` (the whole viewport). */
    size: "sm" | "md" | "lg" | "full";
    /** With `placement="bottom"`: a bottom sheet with a drag handle. A swipe down closes it. The sheet snaps to the heights of `--bk-drawer-detents`. */
    swipe: boolean;
    private readonly i18nDrawer;
    private handle?;
    /** The detent heights in px. The drawer reads them when a gesture starts (see `readDetents`). */
    private detents;
    /** Current height of the sheet in px. */
    private sheetHeight;
    private drag?;
    constructor();
    /** A drawer is always modal. */
    protected get nonModal(): boolean;
    /** A drawer has its own placement: it is never the bottom sheet of `bk-dialog` (`swipe` makes its own sheet). */
    protected get sheetAllowed(): boolean;
    private get sheetOn();
    static styles: import("lit").CSSResult[];
    /** Reads the detents as px, lowest first, never above the viewport. */
    private readDetents;
    private get sheetDialog();
    private setSheet;
    render(): import("lit-html").TemplateResult<1>;
    protected updated(changed: PropertyValues): void;
    private onDown;
    /** A tap on the handle moves to the next detent, and from the last detent to the first. */
    private step;
    /** Release: the sheet closes when it ends below half of the first detent (also by a throw). Otherwise it snaps to the nearest detent. */
    private release;
    private onHandleKey;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-drawer": BkDrawer;
    }
}
//# sourceMappingURL=bk-drawer.d.ts.map