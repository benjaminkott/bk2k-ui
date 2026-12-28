import { LitElement } from "lit";
import "./bk-icon.js";
import "../icons/set/arrow-back.js";
import "../icons/set/arrow-forward.js";
import "#bk/i18n/parts/en/components/bk-page-pager.js";
import "#bk/i18n/parts/de/components/bk-page-pager.js";
import "#bk/i18n/parts/load/components/bk-page-pager.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * Navigation from a page that the user reads in order: a link to the previous page and a link to the next page.
 * For the foot of a documentation page or the chapters of a guide. Numbered pages of a result list use
 * `bk-pagination`.
 *
 * ```html
 * <bk-page-pager previous-href="/install" previous-label="Install the library"
 *   next-href="/tokens" next-label="Set the tokens"></bk-page-pager>
 * <bk-page-pager previous-href="/chapter-2" next-href="/chapter-4"></bk-page-pager>
 * ```
 *
 * Each side is a real `<a>` with `rel="prev"` or `rel="next"`. It shows its direction ("Previous", "Next")
 * and, with `previous-label` or `next-label`, the title of the page under it. A side without `href` needs no
 * space, and the other side stays in its place: the next page is always at the end. The arrows follow the
 * writing direction.
 *
 * @slot previous - Rich content for the title of the previous page, instead of `previous-label`.
 * @slot next - Rich content for the title of the next page, instead of `next-label`.
 * @csspart nav - The `<nav>`.
 * @csspart previous - The link to the previous page.
 * @csspart next - The link to the next page.
 * @csspart direction - The line with the arrow and the direction word.
 * @csspart title - The title of a page.
 * @cssprop --bk-page-pager-gap - Space between the two links (default --bk-space-components).
 * @cssprop --bk-page-pager-row-gap - Space between the direction and the title (default --bk-space-1).
 * @cssprop --bk-page-pager-direction-fg - Colour of the direction line (default --bk-text-muted; without a title --bk-page-pager-title-fg).
 * @cssprop --bk-page-pager-direction-size - Size of the direction line (default --bk-type-small; without a title --bk-type-body).
 * @cssprop --bk-page-pager-title-fg - Colour of the title (default --bk-accent-text).
 * @cssprop --bk-page-pager-title-size - Size of the title (default --bk-type-body).
 * @cssprop --bk-page-pager-title-weight - Weight of the title (default --bk-weight-medium).
 * @cssprop --bk-page-pager-radius - Corner radius of the focus ring (default --bk-radius-sm).
 *
 * @a11y A `navigation` landmark named "More pages" (`label`). Each link has its direction and the title of its page as its name; the arrow is hidden.
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-page-pager
 */
export declare class BkPagePager extends LitElement {
    static properties: {
        previousHref: {
            attribute: string;
        };
        previousLabel: {
            attribute: string;
        };
        nextHref: {
            attribute: string;
        };
        nextLabel: {
            attribute: string;
        };
        label: {};
        previousText: {
            attribute: string;
        };
        nextText: {
            attribute: string;
        };
    };
    /** Address of the previous page. Unset: no link to a previous page. */
    previousHref: string | undefined;
    /** Title of the previous page, under the direction word. */
    previousLabel: string | undefined;
    /** Address of the next page. Unset: no link to a next page. */
    nextHref: string | undefined;
    /** Title of the next page, under the direction word. */
    nextLabel: string | undefined;
    /** Name of the landmark (default "More pages"). */
    label: string | undefined;
    /** The direction word of the previous link (default "Previous"). */
    previousText: string | undefined;
    /** The direction word of the next link (default "Next"). */
    nextText: string | undefined;
    private i18n;
    private slots;
    private links;
    static styles: import("lit").CSSResult[];
    private side;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-page-pager": BkPagePager;
    }
}
//# sourceMappingURL=bk-page-pager.d.ts.map