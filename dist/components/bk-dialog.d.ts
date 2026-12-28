import { LitElement, type PropertyValues } from "lit";
import type { SheetMode } from "../internal/popover-base.js";
import "./bk-button.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/drag-indicator.js";
import "#bk/i18n/parts/en/components/bk-dialog.js";
import "#bk/i18n/parts/de/components/bk-dialog.js";
import "#bk/i18n/parts/load/components/bk-dialog.js";
/** Position and size of a floating dialog, in px (`persist-key` saves them). */
export interface FloatingState {
    x: number;
    y: number;
    width?: number;
    height?: number;
}
export type { SheetMode } from "../internal/popover-base.js";
export interface DialogCloseDetail {
    /** The `value` of the element that closed the dialog. It is "" for Esc, the backdrop and the close button. */
    returnValue: string;
}
/**
 * A modal dialog on the native `<dialog>` (top layer, focus trap, Esc, inert background).
 *
 * Open it with the `open` attribute or `show()`. Close it with `close(value)`. Any element inside
 * with a `data-close` attribute closes the dialog when the user clicks it. The `value` attribute of the element is
 * the return value. That keeps footers declarative:
 * Nested dialogs and drawers handle their own close actions. Modals also stack as siblings in
 * the native top layer: dismissing the current modal leaves the previous modal open and restores focus.
 *
 * ```html
 * <bk-dialog heading="Delete project?" open>
 *   <p>This cannot be undone.</p>
 *   <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
 *   <bk-button slot="footer" data-close value="delete" variant="solid" tone="danger">Delete</bk-button>
 * </bk-dialog>
 * ```
 *
 * A dialog that needs an answer (a destructive confirmation, an error that blocks) uses `alert`. The
 * native dialog gets `role="alertdialog"` and the body is its description. The first
 * focus is on the least destructive action: the `[autofocus]` element, else the button with
 * `value="cancel"`, else the first `data-close` button. A click on the backdrop does not close it.
 * Esc and the close button still close it. Add `dismissible="false"` to disable them too.
 * A dialog with answers of the user (a wizard, a long form) sets `closedby="closerequest"`, as on the native `<dialog>`: a click
 * beside it does not close it, and Esc and the close button do.
 * The dialog also accepts `role="alert"`. It reads `role` once, removes it from the host and sets `alert`, so the host
 * itself does not announce as an alert. Use `alert` in server HTML: the dialog then changes no attribute.
 *
 * A `<form method="dialog">` in the content closes the dialog on submit, like in a native `<dialog>`. The `value`
 * of the submit button is the return value.
 *
 * Esc closes the dialog. The dialog calls `preventDefault()` on that `keydown`, so the Esc handler of an app can
 * check `defaultPrevented`.
 *
 * An open tooltip takes the first Esc (WCAG 1.4.13). The built-in tooltip of `bk-button` does not show in a dialog, so one
 * Esc closes the dialog. A `bk-tooltip` of the app in the dialog takes the first Esc, and the second Esc closes the dialog.
 *
 * **First focus.** When the dialog opens, the focus goes to the element with `autofocus` in the content, else to the first
 * enabled and visible form field, else to the dialog itself. `autofocus` on the `bk-dialog` puts the focus on the dialog
 * itself, as on the native `<dialog>`: no field takes it, also not a field with `autofocus`. Use it for content with
 * its own keyboard shortcuts (a viewer). It is the native attribute, and the property `autofocus` sets it too.
 *
 * The app can also set the focus itself in `open`. That focus stays, as on the native element. The dialog sets its own
 * first focus before it fires `open`. In a dialog that is built with `open` in its markup, the content renders after the
 * dialog. So `open` waits until the content rendered, and `await updateComplete` includes `open`.
 *
 * For a one-line yes/no question, use `confirmDialog()` from the same module.
 *
 * The dialog is behaviour plus a little chrome. Content components (a `<bk-command-menu>`, a
 * `<bk-image-viewer>`, a form) render inline and know nothing about modality. Put them in a dialog
 * to make them modal. With `bare`, the header, footer and padding are not there and the slotted content
 * fills the modal surface (palettes, viewers, custom frames). The behaviour stays the same.
 *
 * Lifecycle events do not bubble, like the native `<dialog>`. Listen on the element itself.
 *
 * **Without script.** The element handles invoker commands. `<button commandfor="d1" command="show-modal">`
 * opens it. `command="close"` closes it (the `value` of the button is the return value). `command="request-close"`
 * asks it to close like Esc does (a cancelable `cancel` first). `--show`, `--hide` and `--toggle` also work.
 * The button gets `aria-haspopup` and `aria-expanded` (`setTriggerAria()`). Browsers without
 * the Invoker Commands API use a small click fallback.
 *
 * **`floating`** makes a window that floats above the page and does not block it. It is non-modal: the page stays
 * usable and in the focus order, with no scrim and no scroll lock. The window shows in the overlay layer, at the bottom end of the viewport.
 * The header moves the window. The user drags it with a pointer, or uses the move button in the header. The button moves the
 * window with the arrow keys (Shift moves in larger steps). As the single-pointer alternative to dragging,
 * a click on the button followed by a click on the page puts the window there (Esc cancels). `resizable` adds a handle at the
 * corner that works the same way: drag, arrow keys, or click and then click the new corner. The window
 * stays inside the viewport. Esc closes it when the focus is inside. The focus returns to the element that had it before.
 * With `persist-key`, the dialog saves position and size in the app state (entry `dialog:<persist-key>`).
 *
 * i18n keys: `moveWindow`, `resizeWindow` (names of the two handles); `move-label` and `resize-label` override them.
 *
 * **Bottom sheet.** Below the width `--bk-sheet-below` (default 40rem), the dialog is a bottom sheet, as `bk-popover` is.
 * It fills the width, sits on the bottom edge, has round corners only at the top and rises from the bottom. The body
 * scrolls, and the header and the footer stay visible. The sheet stays clear of the safe area and the on-screen
 * keyboard. `sheet="never"` keeps the centred dialog. `sheet="always"` makes it a sheet on every width. The dialog reads
 * the width when it opens and when the window changes its size. A `floating` dialog and `size="full"` are a sheet only
 * with `sheet="always"` (`floating` never).
 *
 * **Layers.** A modal dialog is one level above the page base, also in a layered container: the backdrop hides the
 * page. The dialog has the colour of a card on the page (`--bk-layer-modal-bg`): white in the light theme, one step
 * lighter than the page in the dark theme. Its content steps up one level from the dialog: a card in the dialog is one
 * step lighter than the dialog in the dark theme. A `floating` dialog has no backdrop. It is on the overlay layer, and
 * its content steps up from it (the level of the page plus 2). `--bk-dialog-bg` changes only the colour of the dialog,
 * not the level of the content. With another colour, set `--bk-dialog-content-level` to the level of that colour (for
 * example 0 for the colour of the page).
 *
 * In a dialog with a height (`size="full"` or `--bk-dialog-height`), the body takes the height that the header and the footer
 * leave. Content with `block-size: 100%` fills it, for example `<bk-model-viewer fill>`. Taller content scrolls in the body.
 *
 * @slot - Body content.
 * @slot header - Custom header content. It replaces `heading` and `description`.
 * @slot start - Leading content of the header, before the heading, for example a `<bk-icon-tile>` that shows what the dialog is about.
 * @slot footer - Actions at the end. Native block content (`div`, `p`, `section`, `nav`, lists) and block layouts (`bk-stack`, `bk-lines`, `bk-grid`, `bk-bar`, `bk-composer`) fills the
 *   row. For something at the start and actions at the end, use `<bk-bar slot="footer">`.
 * @csspart dialog - The native `<dialog>`.
 * @csspart header - The header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart move - The move button of a `floating` dialog.
 * @csspart resize - The resize handle of a floating dialog with `resizable`.
 * @csspart body - The body wrapper element.
 * @csspart footer - The footer row.
 * @cssprop --bk-dialog-width - Width (default from `size`: --bk-dialog-width-sm|md|lg).
 * @cssprop --bk-dialog-height - Height (default fit-content; `size="full"` fills the viewport; a `bare` dialog that contains a viewer sets it).
 * @cssprop --bk-dialog-max-width - Maximum width (default the viewport minus --bk-space-4 on each side).
 * @cssprop --bk-dialog-max-height - Maximum height (default the viewport minus --bk-space-8 on each side).
 * @cssprop --bk-dialog-margin - Position in the viewport (default auto = centred).
 * @cssprop --bk-dialog-backdrop-filter - Filter of the page behind (default none, for example var(--bk-blur-scrim)).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg).
 * @cssprop --bk-dialog-content-level - Level of the content (`--bk-level`; default 1, with `floating` the level of the page plus 2).
 * @cssprop --bk-dialog-fg - Text colour (default --bk-text).
 * @cssprop --bk-dialog-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-dialog-shadow - Shadow (default --bk-layer-modal-shadow).
 * @cssprop --bk-dialog-border - Border (default 1px solid --bk-layer-modal-border).
 * @cssprop --bk-dialog-padding - Inner padding (default --bk-space-6).
 * @cssprop --bk-dialog-gap - Space between header, body and footer (default --bk-space-4).
 * @cssprop --bk-dialog-backdrop - Backdrop colour (default --bk-scrim).
 * @cssprop --bk-dialog-floating-shadow - Shadow of a `floating` dialog (default --bk-layer-overlay-shadow).
 * @cssprop --bk-dialog-floating-min-width - Minimum width of a floating dialog (default --bk-popup-width-sm).
 * @cssprop --bk-dialog-floating-offset - Distance from the viewport edge when the dialog opens (default --bk-space-4).
 * @cssprop --bk-dialog-heading-size - Heading size (default --bk-type-h3).
 * @cssprop --bk-dialog-sheet-radius - Radius of the top corners of the bottom sheet (default --bk-dialog-radius, that is --bk-radius-xl).
 * @cssprop --bk-dialog-sheet-max-height - Maximum height of the bottom sheet (default 90% of the viewport, less the top safe area).
 * @fires {CustomEvent<DialogCloseDetail>} close - Fires after the dialog closes. `event.detail.returnValue` says how. The CustomEvent does not bubble.
 * @fires {Event} cancel - Fires before the dialog closes by Esc, the backdrop, the close button or a `data-close` button with `value="cancel"`. Cancel it to keep the dialog open. Does not bubble.
 * @fires {Event} open - Fires after the dialog opens and its content rendered. A `focus()` call in this event stays. Does not bubble.
 *
 * @keyboard Escape - Close the dialog (fires a cancelable `cancel`; not with `dismissible="false"`).
 * @keyboard Tab, Shift + Tab - Move the focus inside the dialog. It does not leave the dialog (not with `floating`).
 * @keyboard Arrow keys - On the move button or the resize handle of a floating dialog: move or resize it (Shift: larger steps).
 * @a11y A native modal `<dialog>` in the top layer: the page behind is inert. It gets its name from `heading`. The first focus is on the dialog itself with `autofocus` on it, else on the `[autofocus]` element, else on the first enabled and visible form field (native or form-associated, also in the open shadow root of a component in the content). An alert dialog (`alert`) is an `alertdialog` and focuses the least destructive action. When the dialog closes, the focus returns to the element that opened it.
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
    };
    /** Whether the dialog is open. It opens and closes the dialog. `show()` and `close()` do the same. */
    open: boolean;
    /** Title of the dialog. It names the dialog for assistive technology. */
    heading: string;
    /** Heading level for the document outline (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** No header, footer or padding. The slotted content fills the modal surface. `heading` still names the dialog (it does not show). */
    bare: boolean;
    /** Second line under the heading. */
    description: string;
    /** `sm` (400px), `md` (560px, default), `lg` (800px), `full` (fills the viewport except a margin). */
    size: "sm" | "md" | "lg" | "full";
    /** Esc, a click on the backdrop and the close button dismiss the dialog (default true). Set `dismissible="false"` or the property to false for choices that the user must make. */
    dismissible: boolean;
    /**
     * What dismisses the dialog, as on the native `<dialog>`: `any` (default) is Esc, the backdrop and the close button;
     * `closerequest` is all of them except the backdrop, for a dialog with answers that a click beside it must not lose.
     * Without effect with `dismissible="false"`, where nothing dismisses it.
     */
    closedby: "any" | "closerequest";
    /** Alert dialog: `role="alertdialog"`, the first focus is on the least destructive action, no light dismiss. `role="alert"` on the element sets it too. */
    alert: boolean;
    /** Accessible name of the close button (default: i18n `close`). */
    closeLabel: string;
    /** A window that floats above the page: non-modal, and the header moves it. See above. */
    floating: boolean;
    /** With `floating`: a handle at the corner resizes the window. */
    resizable: boolean;
    /** With `floating`: saves position and size in the app state (entry `dialog:<persist-key>`). */
    persistKey: string | undefined;
    /** Accessible name of the move button (default: i18n `moveWindow`). */
    moveLabel: string | undefined;
    /** Accessible name of the resize handle (default: i18n `resizeWindow`). */
    resizeLabel: string | undefined;
    /** On a narrow screen: `auto` (default) a bottom sheet below `--bk-sheet-below`, `never` the centred dialog, `always` a sheet. */
    sheet: SheetMode;
    /** The handle that waits for a click on the page: the single-pointer way to move or resize. */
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
    private readStart;
    private startEl?;
    /** Watches another start visual. Only this watches: a new observation reports once, so a read that watches again runs in each frame. */
    private watchStart;
    connectedCallback(): void;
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
    /** Closes the dialog. `returnValue` is in the `close` event. */
    close(returnValue?: string): void;
    protected updated(changed: PropertyValues): void;
    /** The wait for the content of a dialog that opens before the content rendered. `updateComplete` includes it. */
    private opening;
    /** Counts the waits: a dialog that closes and opens again during a wait fires `open` once. */
    private openRun;
    private contentPending;
    private openWhenRendered;
    /** The first focus, then `open`: a focus() of the app in `open` comes after it and stays. */
    private announceOpen;
    protected getUpdateComplete(): Promise<boolean>;
    /**
     * The element of the first focus: the [autofocus] element, else (alert) the cancel button, else the first enabled
     * and visible form field. The searches go into the open shadow roots of the content (see `firstFocusTarget`).
     */
    private firstTarget;
    /** Focuses the dialog itself with `autofocus` on the host, else the first target, else the dialog (not the close button). */
    private focusFirst;
    /** Whether the dialog can be a bottom sheet. A drawer has its own placement. */
    protected get sheetAllowed(): boolean;
    /** Marks the native dialog as a bottom sheet (`data-sheet`) by `sheet` and the width of the viewport. */
    private applySheet;
    /** The window changed its size (a phone turns): the dialog is a sheet again or not. */
    private onSheetViewport;
    /** Esc, backdrop or close button. */
    private dismiss;
    /** Events in a nested dialog (including drawers and shadow content) belong to that dialog alone. */
    private ownsEvent;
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
    private backdropPress;
    private onBackdropPress;
    /** Light dismiss: the press and the click are both on the backdrop (see `BackdropPress`). */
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