import { BkElement } from "../internal/element.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * The name of an app with its mark. With `href` it is a real `<a>`, otherwise plain text.
 *
 * ```html
 * <bk-brand slot="sidebar-header" href="/"><img slot="start" src="/logo.svg" alt="" />Gallery</bk-brand>
 * ```
 *
 * Put a logo of your own in `start`: an `img` or an inline `svg` with a `viewBox`. The logo uses the mark
 * size as its height and keeps its ratio, so a wide logo stays wide. An svg in `currentColor` follows
 * the text colour in both themes. A wordmark (a logo that contains the name) needs no text. Set the
 * name as its `alt` (or `aria-label`) and leave the default slot empty.
 *
 * ```html
 * <bk-brand href="/"><img slot="start" src="/wordmark.svg" alt="Northwind" /></bk-brand>
 * ```
 *
 * In the `sidebar-header` of a collapsed `<bk-shell-app>`, the shell sets `collapsed`. The mark stays
 * in its place, over the rail icons. Only the visual name is hidden, so the name still names the link.
 * Set an empty `alt` or `aria-hidden` on the mark: the name is the accessible name of the brand.
 *
 * In a narrow row, only the name shrinks and ends with an ellipsis. The brand keeps at least the width of its mark.
 *
 * A page translator must not translate a brand name. The slotted name is content of the page, so
 * set `translate="no"` on the brand (or on the name). The brand does not set the attribute itself,
 * because the server HTML and the hydration of a framework see only the attributes of the app.
 *
 * ```html
 * <bk-brand href="/" translate="no">Northwind</bk-brand>
 * ```
 *
 * @slot - The name. Can contain more than text (a muted suffix).
 * @slot start - The mark: logo image, svg or icon.
 * @csspart brand - The `<a>`, or the `<span>` without `href`.
 * @cssprop --bk-brand-gap - Space between mark and name (default --bk-space-2).
 * @cssprop --bk-brand-fg - Text colour (default --bk-text).
 * @cssprop --bk-brand-font-size - Font size of the name (default --bk-text-md).
 * @cssprop --bk-brand-font-weight - Font weight of the name (default --bk-weight-semibold).
 * @cssprop --bk-brand-font - Font family of the name, for a wordmark in the display face (default: the font of the app).
 * @cssprop --bk-brand-transform - Text transform of the name, for example `uppercase` (default none).
 * @cssprop --bk-brand-mark-box - Width of the box that centres the mark (default: the width of the mark; `<bk-shell-app>` sets it in the sidebar, so marks of any size are over the nav icons).
 * @cssprop --bk-brand-mark-size - Height of a slotted `img` or `svg` (the width follows its ratio), size of a slotted `bk-icon` (default --bk-icon-lg).
 * @cssprop --bk-brand-padding - Space around a link for its focus ring (and an optional hover background); it needs no space in the layout (default --bk-space-1).
 * @cssprop --bk-brand-radius - Corners of the focus ring and of an optional hover background (default --bk-radius-sm).
 * @cssprop --bk-brand-hover-bg - Background of a hovered link (default transparent: a logo has no hover fill).
 * @cssprop --bk-brand-active-bg - Background of a pressed link (default transparent).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-brand
 * @a11y With `href` it is a native `<a>`, else plain text. A collapsed brand hides the name on screen and keeps it available to assistive technology.
 */
export declare class BkBrand extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        href: {};
        target: {};
        rel: {};
        download: {};
        collapsed: {
            type: BooleanConstructor;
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
    /** Only the mark shows. Set by `<bk-shell-app>` in the rail; set it yourself when using the brand elsewhere. The brand does not reflect it. */
    collapsed: boolean;
    private slots;
    private links;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Read-only: the name does not fit and ends with an ellipsis. `<bk-shell-app>` reads it so that the header items shrink first. */
    get truncated(): boolean;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-brand": BkBrand;
    }
}
//# sourceMappingURL=bk-brand.d.ts.map