import { type PropertyValues } from "lit";
import { BkDialog } from "./bk-dialog.js";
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
 * The drawer fills the edge it sits on; `size` sets its width (start/end) or height (top/bottom);
 * `full` covers the viewport (a full-screen sheet on a phone).
 * The body scrolls between the header and the footer.
 *
 * `swipe` (with `placement="bottom"`) makes it a bottom sheet for phones. A drag handle (`handle` part)
 * sits at the top. Drag the handle or the header: the sheet follows the finger, and on release it
 * snaps to the nearest detent, or closes when it ends low or is thrown down (the `cancel` event can
 * stop that). The detents are the heights in `--bk-drawer-detents`, a list of lengths or percentages of
 * the viewport height (default `50% 90%`); the sheet opens at the first one. The handle is a
 * focusable `separator` (window splitter). A tap or click on the handle (no movement) steps to the next detent,
 * and from the last one back to the first, so a sheet needs no drag. ArrowUp and ArrowDown move to the next detent, Home and
 * End to the first and last one. Esc and the close button work as before. With reduced motion the
 * sheet snaps without animation.
 *
 * Safe areas: the drawer pads itself on the edge it touches with `--bk-safe-*`, so content stays clear of a notch or the home bar.
 *
 * Like the dialog it is behaviour around content: anything shown in a drawer also works inline.
 *
 * @slot - Body content.
 * @slot header - Custom header content instead of `heading`/`description`.
 * @slot footer - Actions, at the end; block content (`div`, `p`, `bk-stack`, `bk-bar`) fills the row.
 * @csspart dialog - The native `<dialog>`.
 * @csspart handle - The drag handle of `swipe` (a focusable `separator`).
 * @csspart header - Header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart body - The body wrapper (scrolls).
 * @csspart footer - The footer row.
 * @cssprop --bk-drawer-size - Width (start/end) or height (top/bottom) (default from `size`: --bk-drawer-size-sm|md|lg; `full`: the viewport).
 * @cssprop --bk-drawer-detents - Heights a `swipe` sheet snaps to: a space separated list of lengths or percentages of the viewport height (default `50% 90%`).
 * @cssprop --bk-drawer-handle-color - Colour of the drag handle bar (default --bk-line-strong).
 * @cssprop --bk-drawer-handle-width - Width of the handle bar (default --bk-space-10).
 * @cssprop --bk-drawer-handle-height - Height of the handle bar (default --bk-space-1).
 * @cssprop --bk-drawer-radius - Radius of the two inner corners (default --bk-radius-xl).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg); the other --bk-dialog-* tokens apply too.
 * @fires {CustomEvent<DialogCloseDetail>} close - After the drawer closed; `event.detail.returnValue` says how. Does not bubble.
 * @fires {Event} cancel - Before closing by Esc, backdrop or close button; cancelable to keep it open. Does not bubble.
 * @fires {Event} open - After the drawer opened. Does not bubble.
 *
 * @tag bk-drawer
 * @keyboard ↑, ↓ - On the handle of a sheet: the next larger or smaller height.
 * @keyboard Home, End - On the handle of a sheet: the smallest or the largest height.
 * @a11y A modal dialog like `<bk-dialog>`: focus trap, Escape, a name from `heading`. The handle of a sheet is a focusable `separator`; a click on it moves to the next height, so the sheet needs no drag.
 */
export declare class BkDrawer extends BkDialog {
    /** `floating` and its options (`resizable`, `persist-key`, the move and resize labels) are for the dialog only. */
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
    /** Edge it slides in from: `start`, `end` (default), `top`, `bottom`. */
    placement: DrawerPlacement;
    /** Width (start/end) or height (top/bottom): `sm` (320px), `md` (400px, default), `lg` (560px), `full` (the whole viewport). */
    size: "sm" | "md" | "lg" | "full";
    /** With `placement="bottom"`: a bottom sheet with a drag handle. Swipe down to close, snap to the heights of `--bk-drawer-detents`. */
    swipe: boolean;
    private readonly i18nDrawer;
    private handle?;
    /** The detent heights in px, read when a gesture starts (see `readDetents`). */
    private detents;
    /** Current height of the sheet in px. */
    private sheet;
    private drag?;
    constructor();
    /** A drawer is always modal. */
    protected get nonModal(): boolean;
    private get sheetOn();
    static styles: import("lit").CSSResult[];
    /** Reads the detents as px, lowest first, never above the viewport. */
    private readDetents;
    private get sheetDialog();
    private setSheet;
    render(): import("lit-html").TemplateResult<1>;
    protected updated(changed: PropertyValues): void;
    private onDown;
    /** A tap on the handle: the next detent, the first one after the last. */
    private step;
    /** Release: closes when the sheet ends below half of the first detent (also by a throw), else snaps to the nearest detent. */
    private release;
    private onHandleKey;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-drawer": BkDrawer;
    }
}
//# sourceMappingURL=bk-drawer.d.ts.map