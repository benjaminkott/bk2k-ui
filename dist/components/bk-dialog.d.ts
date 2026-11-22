import { LitElement, type PropertyValues } from "lit";
import "./bk-icon-button.js";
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
 * For a one-line yes/no question, use `confirmDialog()` from the same module.
 *
 * The dialog is behaviour plus a little chrome. Content components (a `<bk-command-menu>`, a
 * `<bk-image-viewer>`, a form) render inline and know nothing about modality; put them in a dialog
 * to make them modal. With `bare` the header, footer and padding go away and the slotted content
 * fills the modal surface (palettes, viewers, custom frames); behaviour stays the same.
 *
 * Lifecycle events don't bubble, like the native `<dialog>`: listen on the element itself.
 *
 * @slot - Body content.
 * @slot header - Custom header content instead of `heading`/`description`.
 * @slot start - Leading content of the header, before the heading: a `<bk-icon-tile>` that shows what the dialog is about.
 * @slot footer - Actions, at the end; block content (`div`, `p`, `bk-stack`, `bk-bar`) fills the
 *   row. Something at the start and actions at the end: `<bk-bar slot="footer">`.
 * @csspart dialog - The native `<dialog>`.
 * @csspart header - Header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart body - The body wrapper.
 * @csspart footer - The footer row.
 * @cssprop --bk-dialog-width - Width (default from `size`: --bk-dialog-width-sm|md|lg).
 * @cssprop --bk-dialog-height - Height (default fit-content; `bare` dialogs hosting viewers set it).
 * @cssprop --bk-dialog-max-width - Upper bound of the width (default the viewport minus --bk-space-4 per side).
 * @cssprop --bk-dialog-max-height - Max height (default the viewport minus --bk-space-8 per side).
 * @cssprop --bk-dialog-margin - Placement in the viewport (default auto = centred).
 * @cssprop --bk-dialog-backdrop-filter - Filter of the page behind (default none, e.g. var(--bk-blur-scrim)).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg).
 * @cssprop --bk-dialog-fg - Text colour (default --bk-text).
 * @cssprop --bk-dialog-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-dialog-shadow - Shadow (default --bk-layer-modal-shadow).
 * @cssprop --bk-dialog-border - Border (default 1px solid --bk-layer-modal-border).
 * @cssprop --bk-dialog-padding - Inner padding (default --bk-space-6).
 * @cssprop --bk-dialog-gap - Space between header, body and footer (default --bk-space-4).
 * @cssprop --bk-dialog-backdrop - Backdrop colour (default --bk-scrim).
 * @cssprop --bk-dialog-heading-size - Heading size (default --bk-type-h3).
 * @fires close - After the dialog closed; `event.detail.returnValue` says how. A CustomEvent that does not bubble.
 * @fires cancel - Before closing by Esc, backdrop or close button; cancelable to keep it open. Does not bubble.
 * @fires open - After the dialog opened. Does not bubble.
 *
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
        };
        dismissible: {
            type: BooleanConstructor;
        };
        closeLabel: {
            attribute: string;
        };
    };
    open: boolean;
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
    /** Accessible name of the close button (default: i18n `close`). */
    closeLabel: string;
    /** Return value of the last close. */
    returnValue: string;
    constructor();
    attributeChangedCallback(name: string, old: string | null, value: string | null): void;
    static styles: import("lit").CSSResult[];
    private i18n;
    private get dialog();
    private slots;
    /** Opens the dialog modally. */
    show(): void;
    /** Closes the dialog; `returnValue` lands in the `close` event. */
    close(returnValue?: string): void;
    protected updated(changed: PropertyValues): void;
    /** Focus the [autofocus] child, else the first field in the body, else the dialog itself (not the close button). */
    private focusFirst;
    /** Esc, backdrop or close button. */
    private dismiss;
    private onCancel;
    /** The native dialog closed on its own (e.g. `requestClose()` without a cancelable cancel): sync the state. */
    private onNativeClose;
    private onBackdrop;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-dialog": BkDialog;
    }
}
//# sourceMappingURL=bk-dialog.d.ts.map