import { LitElement, nothing, type TemplateResult } from "lit";
import "./bk-icon.js";
/** Detail of the `select` event: the page the user asks for (1-based). */
export type PaginationSelectDetail = {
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
 * - **Choosing** a page fires a cancelable `select` (`detail.page`). Unless cancelled, `page`
 *   becomes that page and `change` fires; a link then navigates. Cancel it to route links
 *   in the app.
 * - `show-summary` adds the range of items before the buttons, for example "21–40 of 312"
 *   (needs `total`). Numbers are formatted with `Intl` in the element's language.
 * - The previous/next buttons at the first/last page stay focusable with `aria-disabled`, so the
 *   keyboard focus never drops to the page.
 * - With one page there is nothing to choose: only the summary shows (or nothing without it).
 * - **Narrow places**: the buttons stay in one row. While the row has no room for them, the
 *   compact form shows instead: previous and next as icons, and "Page 5 of 12" between them. The
 *   full form comes back when it fits again.
 *
 * Content without a surface: put it in a card footer or a `<bk-bar>` beside other controls.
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
 * @fires select - A page was chosen; `detail.page`. Bubbles, composed, cancelable: `preventDefault()` keeps `page` and stops the link.
 * @fires change - `page` changed by a choice.
 */
export declare class BkPagination extends LitElement {
    static properties: {
        page: {
            type: NumberConstructor;
            reflect: boolean;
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
        compact: {
            state: boolean;
        };
    };
    /** The current page, 1-based. */
    page: number;
    /** Number of items; with `page-size` it gives the number of pages and the summary. */
    total: number | undefined;
    /** Items per page (default 10). */
    pageSize: number;
    /** Number of pages; wins over `total` / `page-size`. */
    pages: number | undefined;
    /** Pages shown on each side of the current one (default 1). */
    siblings: number;
    /** Link template, e.g. `?page={page}`: renders links instead of buttons. */
    href: string | undefined;
    /** Height: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Name of the navigation landmark (default i18n `pagination`). */
    label: string | undefined;
    /** Text of the previous button (default i18n `previousPage`). */
    previousLabel: string | undefined;
    /** Text of the next button (default i18n `nextPage`). */
    nextLabel: string | undefined;
    /** Shows the range of items, e.g. "21–40 of 312" (needs `total`). */
    showSummary: boolean;
    /** The row has no room for the page buttons: the compact form shows. */
    private compact;
    private i18n;
    private internals;
    /** Watches the room of the row and the width that the full form needs. */
    private fit;
    private watched;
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
    /** Compact while the full form is wider than the room of the element. */
    private measure;
    private get summary();
    /** The full form: previous, the pages, next. */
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