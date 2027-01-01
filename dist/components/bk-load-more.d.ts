import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
export type { LoadMoreDetail } from "../internal/virtual.js";
import "./bk-button.js";
import "../icons/set/refresh.js";
import "#bk/i18n/parts/en/components/bk-load-more.js";
import "#bk/i18n/parts/de/components/bk-load-more.js";
/**
 * The end of a list or a grid that loads in parts: how much is there, how much there is, and the button that loads the next part.
 * Put it after the content, in the same container.
 *
 * ```html
 * <bk-grid>…</bk-grid>
 * <bk-load-more count="48" total="120"></bk-load-more>
 * ```
 *
 * - The app listens to `loadmore`, sets `loading`, appends the entries and sets the new `count`. Then it removes `loading`.
 * - `auto` loads the next part when the end comes into view. The button stays: it is the way for the keyboard, and it works when the
 *   page is too short to scroll. Do not use `auto` on a page whose footer the user needs.
 * - Without `total` the element shows no numbers. Set `complete` when there is nothing more.
 * - `error` says why the last part did not come. The button then tries again, and `auto` waits for the user.
 * - At the end it says that all entries are there. The button goes.
 *
 * `bk-table`, `bk-tree` and `bk-listbox` load more by themselves. For pages with numbers use `<bk-pagination>`.
 *
 * i18n keys: `loadMore`, `loadMoreCount`, `loadMoreAll`, `loadMoreRetry`.
 *
 * @tag bk-load-more
 * @csspart base - The box around the button and the text.
 * @csspart text - The text with the numbers.
 * @csspart button - The button.
 * @cssprop --bk-load-more-line - Colour of the line beside the button (default --bk-line).
 * @cssprop --bk-load-more-gap - Space between the parts (default --bk-space-1-5).
 * @cssprop --bk-load-more-padding - Space above and below (default --bk-space-4).
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the user presses the button, or when the end comes into view with `auto`. Cancelable: with `auto`, cancel it when nothing can load now.
 * @a11y The button has its text as the name. While a part loads, the button is busy and keeps the focus. The element announces the new numbers, the end and an error politely. When the button goes, the focus moves to the text.
 */
export declare class BkLoadMore extends BkElement {
    static properties: {
        count: {
            type: NumberConstructor;
        };
        total: {
            type: NumberConstructor;
        };
        loading: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        complete: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        auto: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        error: {};
        label: {};
    };
    /** How many entries are loaded. */
    count: number;
    /** How many entries there are. Without it, set `complete` at the end. */
    total: number | undefined;
    /** The next part loads now. */
    loading: boolean;
    /** Nothing more to load. With `total` the element knows it by itself. */
    complete: boolean;
    /** Loads the next part when the end comes into view. */
    auto: boolean;
    /** Why the last part did not load. */
    error: string | undefined;
    /** Text of the button (default: i18n `loadMore`). */
    label: string | undefined;
    private i18n;
    /** The button had the focus before the update that takes it away. */
    private held;
    constructor();
    static styles: import("lit").CSSResult[];
    private get atEnd();
    private get text();
    protected willUpdate(): void;
    protected updated(changed: PropertyValues<this>): void;
    private more;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-load-more": BkLoadMore;
    }
}
//# sourceMappingURL=bk-load-more.d.ts.map