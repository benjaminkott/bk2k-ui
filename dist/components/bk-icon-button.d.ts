import { BkButton } from "./bk-button.js";
/**
 * A square button that shows only an icon. `label` is required: it is the accessible name and the
 * tooltip. Everything else (variants, sizes, href, pressed, loading, form submit) works as on
 * `<bk-button>`, and so do all --bk-button-* tokens.
 *
 * Defaults to the `ghost` variant, the usual look for toolbars and card actions where only icons
 * sit. In a row with labelled buttons (page header actions, a dialog footer) give it the variant
 * of its neighbours, usually `outline`: a frameless square next to framed buttons reads as smaller
 * and out of line.
 *
 * @slot - Optional custom icon content instead of `icon`.
 * @csspart control - The native `<button>` or `<a>`.
 * @cssprop --bk-icon-button-radius - Corner radius (default --bk-button-radius).
 * @cssprop --bk-icon-button-focus-offset - Offset of the keyboard focus ring (default --bk-button-focus-offset, else --bk-focus-offset).
 * @cssprop --bk-icon-button-icon-size - Icon size (default from `size`: --bk-control-icon-sm|md|lg).
 *
 * @tag bk-icon-button
 */
export declare class BkIconButton extends BkButton {
    constructor();
    static styles: import("lit").CSSResult[];
    protected get iconOnly(): boolean;
    protected renderContent(): import("lit-html").TemplateResult<1>;
    connectedCallback(): void;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-icon-button": BkIconButton;
    }
}
//# sourceMappingURL=bk-icon-button.d.ts.map