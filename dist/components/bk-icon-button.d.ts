import { BkButton } from "./bk-button.js";
/**
 * A square button that shows only an icon. `label` is required: it is the accessible name and the
 * tooltip. The exception is a button with an avatar (see below). Everything else (variants, sizes, href, pressed, loading, form submit) works as on
 * `<bk-button>`, and so do all --bk-button-* tokens.
 *
 * Defaults to the `ghost` variant, the usual look for toolbars and card actions where only icons
 * sit. In a row with labelled buttons (page header actions, a dialog footer) give it the variant
 * of its neighbours, usually `outline`: a frameless square next to framed buttons reads as smaller
 * and out of line.
 *
 * A `<bk-avatar>` in the slot makes it the trigger of an account menu: the avatar fills the button,
 * and the button takes its round shape, so hover and the focus ring follow the avatar. The avatar
 * names the button ("Alex Rivera"): leave `label` out and do not make the avatar `decorative`. A
 * label must hold the text that the button shows, and the initials are not in "Account".
 *
 * ```html
 * <bk-menu placement="bottom-end">
 *   <bk-icon-button slot="trigger"><bk-avatar name="Alex Rivera"></bk-avatar></bk-icon-button>
 *   <bk-menu-item icon="logout">Sign out</bk-menu-item>
 * </bk-menu>
 * ```
 *
 * @slot - Optional custom icon content instead of `icon`, or a `<bk-avatar>`.
 * @csspart control - The native `<button>` or `<a>`.
 * @cssprop --bk-icon-button-radius - Corner radius (default --bk-button-radius).
 * @cssprop --bk-icon-button-focus-offset - Offset of the keyboard focus ring (default --bk-button-focus-offset, else --bk-focus-offset).
 * @cssprop --bk-icon-button-icon-size - Icon size (default from `size`: --bk-control-icon-sm|md|lg).
 * @cssprop --bk-icon-button-avatar-inset - Space between the edge of the button and an avatar in it (default --bk-space-0).
 *
 * @tag bk-icon-button
 */
export declare class BkIconButton extends BkButton {
    constructor();
    static styles: import("lit").CSSResult[];
    protected get iconOnly(): boolean;
    /** A round avatar in the slot makes the button round. */
    private onSlot;
    protected renderContent(): import("lit-html").TemplateResult<1>;
    connectedCallback(): void;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-icon-button": BkIconButton;
    }
}
//# sourceMappingURL=bk-icon-button.d.ts.map