import { LitElement } from "lit";
/**
 * The name of an app with its mark. With `href` it is a real `<a>`, otherwise plain text.
 *
 * ```html
 * <bk-brand slot="sidebar-header" href="/"><img slot="start" src="/logo.svg" alt="" />Gallery</bk-brand>
 * ```
 *
 * In the `sidebar-header` of a collapsed `<bk-app-shell>` the shell sets `collapsed`: the mark stays
 * where it is, over the rail icons, and the name is only hidden visually, so it still names the link. Give the
 * mark an empty `alt` or `aria-hidden`: the name is the brand's accessible name.
 *
 * @slot - The name. May hold more than text (a muted suffix).
 * @slot start - The mark: logo image, svg or icon.
 * @csspart brand - The `<a>`, or the `<span>` without `href`.
 * @cssprop --bk-brand-gap - Space between mark and name (default --bk-space-2).
 * @cssprop --bk-brand-fg - Text colour (default --bk-text).
 * @cssprop --bk-brand-font-size - Font size of the name (default --bk-text-md).
 * @cssprop --bk-brand-font-weight - Font weight of the name (default --bk-weight-semibold).
 * @cssprop --bk-brand-mark-box - Width of the box the mark is centred in (default: the mark's own width; `<bk-app-shell>` sets it in the sidebar, so marks of any size sit over the nav icons).
 * @cssprop --bk-brand-mark-size - Size of a slotted `img`, `svg` or `bk-icon` (default --bk-icon-lg).
 * @cssprop --bk-brand-padding - Room around a link for its hover background and focus ring; it takes no space in the layout (default --bk-space-1).
 * @cssprop --bk-brand-radius - Corners of the hover background and focus ring (default --bk-radius-sm).
 * @cssprop --bk-brand-hover-bg - Background of a hovered link (default --bk-hover).
 * @cssprop --bk-brand-active-bg - Background of a pressed link (default --bk-pressed).
 *
 * @tag bk-brand
 */
export declare class BkBrand extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        href: {};
        target: {};
        rel: {};
        download: {};
        collapsed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Link target URL. Without it the brand is plain text. */
    href: string | undefined;
    /** Link target (`_blank` opens a new tab). */
    target: string | undefined;
    /** Link relation; defaults to `noopener noreferrer` with `target="_blank"`. */
    rel: string | undefined;
    /** Downloads the link target, optionally under this file name. */
    download: string | undefined;
    /** Only the mark shows. Set by `<bk-app-shell>` in the rail; set it yourself when using the brand elsewhere. */
    collapsed: boolean;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Read-only: the name does not fit and ends with an ellipsis. `<bk-app-shell>` reads it to let header items give way first. */
    get truncated(): boolean;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-brand": BkBrand;
    }
}
//# sourceMappingURL=bk-brand.d.ts.map