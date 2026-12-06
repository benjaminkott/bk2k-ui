import { LitElement, nothing, type TemplateResult } from "lit";
import "./bk-icon.js";
import "../icons/set/add.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/delete.js";
import "#bk/i18n/parts/en/components/bk-pagination.js";
import "#bk/i18n/parts/de/components/bk-pagination.js";
import "#bk/i18n/parts/load/components/bk-pagination.js";
export type { NavigateDetail } from "../internal/link.js";
/** Detail of the `select` event: the page the user asks for (1-based). */
export type PaginationSelectDetail = {
    page: number;
};
/** The detail of `change`: the page that is current now. */
export type PaginationChangeDetail = {
    page: number;
};
/**
 * Page navigation for a list or a table that shows one page at a time.
 *
 * ```html
 * <bk-pagination page="2" total="312" page-size="20" show-summary></bk-pagination>
 * <bk-pagination page="4" pages="12" href="?page={page}"></bk-pagination>
 * ```
 *
 * - **Pages**: `page` is the current page (1-based). The number of pages comes from `pages`, else
 *   from `total` (items) and `page-size` (default 10).
 * - **Buttons**: previous, next, the first and the last page, and `siblings` pages on each side of
 *   the current one (default 1). Gaps show an ellipsis. The number of buttons stays the same from
 *   page to page, so the buttons under the pointer do not move. The current page has
 *   `aria-current="page"`.
 * - **Links**: with `href` (a template such as `?page={page}`) every page is a real `<a>`.
 *   Without it the pages are buttons.
 * - **Choosing** a page fires a cancelable `select` (`detail.page`, the chosen page). If no
 *   listener cancels it, `page` becomes that page and `change` fires (`detail.page`, the new page).
 *   A link then navigates. Cancel `select` to route links in the app.
 * - `show-summary` adds the range of items, for example "21–40 of 312" (needs `total`). The summary is
 *   at the start and the buttons are at the end, across the width of the element. The element formats
 *   numbers with `Intl` in its language.
 * - The previous/next buttons at the first/last page stay focusable with `aria-disabled`, so the
 *   keyboard focus is not lost to the page.
 * - With one page there is nothing to choose: only the summary shows (or nothing without it).
 * - **Narrow places**: the buttons stay in one row. While the row is too narrow for them, it changes
 *   in two steps. First previous and next lose their text and show only their arrows (the text
 *   stays their name). Then the compact form shows: the arrows and "Page 5 of 12" between them.
 *   Each step reverses when the row is wide enough again.
 * - **Items per page** is not an option of this element: put a `<bk-select>` beside it in a
 *   `<bk-bar>` and set `page-size` in its `change`.
 *
 * Role: content without a surface. Put it in a card footer or a `<bk-bar>` beside other controls.
 *
 * After the user chooses a page, a polite live region announces "Page 3 of 12" (i18n `pageOf`).
 *
 * i18n keys: `pagination` (name of the landmark), `previousPage`, `nextPage`, `pageNumber`,
 * `pageOf` (the compact form), `paginationSummary`, `paginationEmpty`.
 *
 * @tag bk-pagination
 * @csspart nav - The `<nav>` landmark.
 * @csspart summary - The range of items (with `show-summary`).
 * @csspart list - The list of buttons.
 * @csspart item - Each page button or link, and the previous/next buttons.
 * @csspart ellipsis - A gap between page numbers.
 * @csspart status - The current page of the compact form ("Page 5 of 12").
 * @cssprop --bk-pagination-fg - Text colour of the buttons (default --bk-text).
 * @cssprop --bk-pagination-item-size - Height and minimum width of a button (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-pagination-item-pad - Inline padding of a button (default --bk-space-2).
 * @cssprop --bk-pagination-font-size - Font size of the buttons (default from `size`: --bk-text-sm|md|lg).
 * @cssprop --bk-pagination-weight - Font weight of the buttons (default --bk-control-weight, else --bk-weight-medium).
 * @cssprop --bk-pagination-radius - Corner radius of a button (default --bk-radius-control, else --bk-radius-md).
 * @cssprop --bk-pagination-gap - Space between the buttons (default --bk-space-1).
 * @cssprop --bk-pagination-hover - Button background on hover (default --bk-hover).
 * @cssprop --bk-pagination-current-bg - Background of the current page (default --bk-accent-soft).
 * @cssprop --bk-pagination-current-fg - Text colour of the current page (default --bk-accent-text).
 * @cssprop --bk-pagination-ellipsis-fg - Colour of the ellipsis (default --bk-text-muted).
 * @cssprop --bk-pagination-status-fg - Colour of the current page in the compact form (default --bk-text-muted).
 * @cssprop --bk-pagination-summary-fg - Colour of the summary (default --bk-text-muted).
 * @cssprop --bk-pagination-summary-size - Font size of the summary (default --bk-text-sm).
 * @cssprop --bk-pagination-summary-gap - Space between the summary and the buttons (default --bk-space-3).
 * @fires {CustomEvent<PaginationSelectDetail>} select - The user chooses a page; `detail.page`. Bubbles, composed, cancelable: `preventDefault()` leaves `page` unchanged and stops the link.
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @fires {CustomEvent<PaginationChangeDetail>} change - `page` changes after a choice; `detail.page` is the new page. Bubbles, composed.
 * @a11y A `<nav>` landmark with a name (`label`, else "Pagination"). The current page has `aria-current="page"`. Previous and next stay focusable with `aria-disabled` on the first and the last page. A live region announces the new page after a choice.
 */
export declare class BkPagination extends LitElement {
    static properties: {
        page: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        total: {
            type: NumberConstructor;
        };
        pageSize: {
            type: NumberConstructor;
            attribute: string;
        };
        pages: {
            type: NumberConstructor;
        };
        siblings: {
            type: NumberConstructor;
        };
        href: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        previousLabel: {
            attribute: string;
        };
        nextLabel: {
            attribute: string;
        };
        showSummary: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        form: {
            state: boolean;
        };
    };
    /** The current page, 1-based. */
    page: number;
    /** Number of items; with `page-size` it determines the number of pages and the summary. */
    total: number | undefined;
    /** Items per page (default 10). */
    pageSize: number;
    /** Number of pages; has priority over `total` / `page-size`. */
    pages: number | undefined;
    /** Pages shown on each side of the current one (default 1). */
    siblings: number;
    /** Link template, for example `?page={page}`: renders links instead of buttons. */
    href: string | undefined;
    /** Height: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Name of the navigation landmark (default i18n `pagination`). */
    label: string | undefined;
    /** Text of the previous button (default i18n `previousPage`). */
    previousLabel: string | undefined;
    /** Text of the next button (default i18n `nextPage`). */
    nextLabel: string | undefined;
    /** Shows the range of items, for example "21–40 of 312" (needs `total`). */
    showSummary: boolean;
    /** The form that fits the room of the row. */
    private form;
    private i18n;
    private internals;
    /** Watches the room of the row and the width that the full form needs. */
    private fit;
    private watched;
    private links;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Number of pages (at least 1). */
    get pageCount(): number;
    /** `page`, kept inside 1…pageCount. */
    private get current();
    /** First, last, the window around the current page, and gaps; a constant count once pages exceed it. */
    private get items();
    private url;
    private choose;
    private control;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(): void;
    /**
     * The largest form that fits: one step smaller while the shown row overflows, one step larger
     * while the next larger form (the probe out of view) fits. A change renders again, and the
     * observer measures the new rows, until the form is stable.
     */
    private measure;
    private get summary();
    /** The full form: previous, the pages, next. In the `icons` form previous and next show only their arrows. */
    private renderFull;
    /** The compact form: previous and next as icons, the current page as text. */
    private renderCompact;
    render(): typeof nothing | TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-pagination": BkPagination;
    }
}
//# sourceMappingURL=bk-pagination.d.ts.map