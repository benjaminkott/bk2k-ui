import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/drag-indicator.js";
/** Position and size of a floating dialog, in px (what `persist-key` keeps). */
export interface FloatingState {
    x: number;
    y: number;
    width?: number;
    height?: number;
}
export interface DialogCloseDetail {
    /** The `value` of the element that closed the dialog, or "" for Esc, backdrop and close button. */
    returnValue: string;
}
/**
 * A modal dialog on the native `<dialog>` (top layer, focus trap, Esc, inert background).
 *
 * Open it with the `open` attribute or `show()`, close it with `close(value)`. Any element inside
 * with a `data-close` attribute closes the dialog when clicked, passing its `value` attribute as
 * the return value. That keeps footers declarative:
 *
 * ```html
 * <bk-dialog heading="Delete project?" open>
 *   <p>This cannot be undone.</p>
 *   <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
 *   <bk-button slot="footer" data-close value="delete" variant="solid" tone="danger">Delete</bk-button>
 * </bk-dialog>
 * ```
 *
 * A dialog that needs an answer (a destructive confirm, an error that blocks) takes `role="alert"`
 * (or `alert`): the native dialog gets `role="alertdialog"` and the body is its description. First
 * focus goes to the least destructive action: the `[autofocus]` element, else the button with
 * `value="cancel"`, else the first `data-close` button. A click on the backdrop does not close it
 * (Esc and the close button still do; add `dismissible="false"` to forbid them too). The attribute
 * The dialog reads `role` once and removes it from the host, so the host itself does not announce as an alert.
 *
 * A `<form method="dialog">` in the content closes the dialog on submit, like in a native `<dialog>`. The `value`
 * of the submit button is the return value.
 *
 * Esc closes the dialog. The dialog calls `preventDefault()` on that `keydown`, so the Esc handler of an app can
 * check `defaultPrevented`.
 *
 * For a one-line yes/no question, use `confirmDialog()` from the same module.
 *
 * The dialog is behaviour plus a little chrome. Content components (a `<bk-command-menu>`, a
 * `<bk-image-viewer>`, a form) render inline and know nothing about modality; put them in a dialog
 * to make them modal. With `bare` the header, footer and padding go away and the slotted content
 * fills the modal surface (palettes, viewers, custom frames); behaviour stays the same.
 *
 * Lifecycle events don't bubble, like the native `<dialog>`: listen on the element itself.
 *
 * **Without script.** The element handles invoker commands: `<button commandfor="d1" command="show-modal">`
 * opens it, `command="close"` closes it (the button's `value` is the return value), `command="request-close"`
 * asks it to close like Esc does (a cancelable `cancel` first), and `--show`, `--hide` and `--toggle` work too.
 * The button gets `aria-haspopup` and `aria-expanded` (`setTriggerAria()`). Browsers without
 * the Invoker Commands API get a small click fallback.
 *
 * **`floating`** makes a window that floats above the page and does not block it: non-modal (the page stays
 * usable and in the focus order, no scrim, no scroll lock), shown with the overlay layer, at the bottom end of the viewport.
 * The header moves it: drag it with a pointer, or use the move button in the header. The button moves the
 * window with the arrow keys (Shift moves in larger steps) and, as the single-pointer alternative to dragging,
 * a click on it followed by a click on the page puts the window there (Esc cancels). `resizable` adds a handle at the
 * corner that works the same way: drag, arrow keys, or click and then click the new corner. The window
 * stays inside the viewport. Esc closes it when focus is inside; focus goes back to where it was.
 * With `persist-key` the dialog keeps position and size in the app state (entry `dialog:<persist-key>`).
 *
 * i18n keys: `moveWindow`, `resizeWindow` (names of the two handles); `move-label` and `resize-label` override them.
 *
 * @slot - Body content.
 * @slot header - Custom header content instead of `heading`/`description`.
 * @slot start - Leading content of the header, before the heading: a `<bk-icon-tile>` that shows what the dialog is about.
 * @slot footer - Actions, at the end; block content (`div`, `p`, `bk-stack`, `bk-bar`, `bk-composer`) fills the
 *   row. Something at the start and actions at the end: `<bk-bar slot="footer">`.
 * @csspart dialog - The native `<dialog>`.
 * @csspart header - Header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart move - The move button of a `floating` dialog.
 * @csspart resize - The resize handle of a floating dialog with `resizable`.
 * @csspart body - The body wrapper.
 * @csspart footer - The footer row.
 * @cssprop --bk-dialog-width - Width (default from `size`: --bk-dialog-width-sm|md|lg).
 * @cssprop --bk-dialog-height - Height (default fit-content; `bare` dialogs hosting viewers set it).
 * @cssprop --bk-dialog-max-width - Upper bound of the width (default the viewport minus --bk-space-4 per side).
 * @cssprop --bk-dialog-max-height - Max height (default the viewport minus --bk-space-8 per side).
 * @cssprop --bk-dialog-margin - Placement in the viewport (default auto = centred).
 * @cssprop --bk-dialog-backdrop-filter - Filter of the page behind (default none, for example var(--bk-blur-scrim)).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg).
 * @cssprop --bk-dialog-fg - Text colour (default --bk-text).
 * @cssprop --bk-dialog-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-dialog-shadow - Shadow (default --bk-layer-modal-shadow).
 * @cssprop --bk-dialog-border - Border (default 1px solid --bk-layer-modal-border).
 * @cssprop --bk-dialog-padding - Inner padding (default --bk-space-6).
 * @cssprop --bk-dialog-gap - Space between header, body and footer (default --bk-space-4).
 * @cssprop --bk-dialog-backdrop - Backdrop colour (default --bk-scrim).
 * @cssprop --bk-dialog-floating-shadow - Shadow of a `floating` dialog (default --bk-layer-overlay-shadow).
 * @cssprop --bk-dialog-floating-min-width - Smallest width of a floating dialog (default --bk-popup-width-sm).
 * @cssprop --bk-dialog-floating-offset - Distance from the viewport edge at first (default --bk-space-4).
 * @cssprop --bk-dialog-heading-size - Heading size (default --bk-type-h3).
 * @fires {CustomEvent<DialogCloseDetail>} close - After the dialog closed; `event.detail.returnValue` says how. A CustomEvent that does not bubble.
 * @fires {Event} cancel - Before closing by Esc, backdrop, close button or a `data-close` button with `value="cancel"`; cancelable to keep it open. Does not bubble.
 * @fires {Event} open - After the dialog opened. Does not bubble.
 *
 * @keyboard Escape - Close the dialog (fires a cancelable `cancel`; not with `dismissible="false"`).
 * @keyboard Tab, Shift + Tab - Move focus inside the dialog; it does not leave it (not with `floating`).
 * @keyboard Arrow keys - On the move button or the resize handle of a floating dialog: move or resize it (Shift: larger steps).
 * @a11y A native modal `<dialog>` in the top layer: the page behind is inert. It takes its name from `heading`. First focus goes to the `[autofocus]` element, else the first field; an alert dialog (`role="alert"`) is an `alertdialog` and focuses the least destructive action. On close, focus returns to the element that opened it.
 * @tag bk-dialog
 */
export declare class BkDialog extends LitElement {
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
    };
    /** Whether the dialog is open. Opens and closes it; `show()` and `close()` do the same. */
    open: boolean;
    /** Title of the dialog. It names the dialog for assistive technology. */
    heading: string;
    /** Heading level for the document outline (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** No header, footer or padding: the slotted content fills the modal surface. `heading` still names it (not shown). */
    bare: boolean;
    /** Secondary line under the heading. */
    description: string;
    /** `sm` (400px), `md` (560px, default), `lg` (800px), `full` (fills the viewport minus a margin). */
    size: "sm" | "md" | "lg" | "full";
    /** Esc, backdrop click and the close button dismiss the dialog (default true). Set `dismissible="false"` or the property to false for forced choices. */
    dismissible: boolean;
    /** Alert dialog: `role="alertdialog"`, first focus on the least destructive action, no light dismiss. `role="alert"` on the element sets it. */
    alert: boolean;
    /** Accessible name of the close button (default: i18n `close`). */
    closeLabel: string;
    /** A window that floats above the page: non-modal, moved by its header, see above. */
    floating: boolean;
    /** With `floating`: a handle at the corner resizes the window. */
    resizable: boolean;
    /** With `floating`: keeps position and size in the app state (entry `dialog:<persist-key>`). */
    persistKey: string | undefined;
    /** Accessible name of the move button (default: i18n `moveWindow`). */
    moveLabel: string | undefined;
    /** Accessible name of the resize handle (default: i18n `resizeWindow`). */
    resizeLabel: string | undefined;
    /** The handle waiting for a click on the page: the single-pointer way to move or resize. */
    protected placing: "move" | "resize" | null;
    /** Return value of the last close. */
    returnValue: string;
    constructor();
    static get observedAttributes(): string[];
    attributeChangedCallback(name: string, old: string | null, value: string | null): void;
    static styles: import("lit").CSSResult[];
    private i18n;
    private get dialog();
    private slots;
    /** The start visual's height, for the header's first row (see the styles); it changes with the text size. */
    private startSize;
    private measureStart;
    disconnectedCallback(): void;
    /** Opens the dialog: modal, or non-modal with `floating`. */
    show(): void;
    /** Whether it opens non-modal. A drawer is always modal. */
    protected get nonModal(): boolean;
    /** The button of the last invoker command (`commandfor`), which gets the trigger ARIA. */
    private commandSource;
    /** The element that had focus before a non-modal dialog opened. */
    private opener;
    private onCommand;
    private syncCommandSource;
    /** Closes the dialog; `returnValue` lands in the `close` event. */
    close(returnValue?: string): void;
    protected updated(changed: PropertyValues): void;
    /**
     * Focus the [autofocus] child, else (alert) the cancel button, else the first field in the body,
     * else the dialog itself (not the close button).
     */
    private focusFirst;
    /** Esc, backdrop or close button. */
    private dismiss;
    /**
     * Esc: the dialog consumes the key with `preventDefault()`, so the handler of an app can check `defaultPrevented`.
     * Content that consumed the key first (an open list) keeps the dialog open. The native close request does not start.
     */
    private onKeydown;
    /**
     * A `<form method="dialog">` in the content closes the dialog on submit, like in a native `<dialog>`.
     * The value of the submit button is the return value. The native dialog is in the shadow root, so the platform does not do it.
     */
    private onSubmit;
    private onCancel;
    /** The native dialog closed on its own (for example `requestClose()` without a cancelable cancel): sync the state. */
    private onNativeClose;
    private onBackdrop;
    private floatState;
    /** A pointer gesture ended in a move, so the click that follows must not start the click-to-place mode. */
    private dragged;
    private stopPlace?;
    /** Keeps the window in the viewport after a resize of the window. */
    private onViewport;
    /** Applies the stored position and size, before the dialog shows. */
    private restoreFloating;
    /** Puts the window's top-left corner at x, y, inside the viewport. */
    private place;
    private applySize;
    private saveFloating;
    /** A pointer drag that starts on the header (not on a button, a link or a field) moves the window; the move button also drags. */
    private onHeaderDown;
    private onResizeDown;
    /** Sizes the window, keeping its corner at left, top and its far edges in the viewport. */
    private resizeTo;
    private onMoveKey;
    private onResizeKey;
    private onMoveClick;
    private onResizeClick;
    /** The single-pointer alternative to dragging: a click on the handle, then a click on the page. */
    private startPlacing;
    private stopPlacing;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-dialog": BkDialog;
    }
}
//# sourceMappingURL=bk-dialog.d.ts.map