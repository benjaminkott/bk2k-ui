import { LitElement, type PropertyValues } from "lit";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-code.js";
import "./bk-input-text.js";
import "./bk-json.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-split.js";
import "../icons/set/account-tree.js";
import "../icons/set/check.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-up.js";
import "../icons/set/copy.js";
import "../icons/set/filter.js";
import "../icons/set/search.js";
import "../icons/set/unfold-less.js";
import "../icons/set/unfold-more.js";
import "#bk/i18n/parts/en/components/bk-json-browser.js";
import "#bk/i18n/parts/de/components/bk-json-browser.js";
import "#bk/i18n/parts/load/components/bk-json-browser.js";
export type { JsonSelectDetail } from "./bk-json.js";
export type { CopyFailedDetail } from "../clipboard.js";
/**
 * Browses a JSON document: a tree on one side, the selected value in full on the other side, and a search above. Use it
 * for a large document, for example the answer of a tool or the record of a log. For a short value in a text or in a
 * message, use `bk-json`.
 *
 * ```html
 * <bk-json-browser path="/result/content/0/text">{"result": {"content": [{"type": "text", "text": "…"}]}}</bk-json-browser>
 * ```
 *
 * The content of the element is the JSON text. For data that the app has already, set the `value` property. A text that is
 * not JSON shows as it is.
 *
 * - **Detail**: a string shows its full text with its line breaks. Markdown shows formatted, and JSON in a string shows
 *   as a tree. An array of similar objects shows as a table. A switch shows the plain notation of the value. The trail
 *   above the value goes to each level above it. Two buttons copy the value and its path.
 * - **Search**: it finds keys and values, without a difference between upper and lower case. Enter and Shift+Enter go to
 *   the next and to the previous match. "Show only matches" hides the other rows.
 * - **Address**: `path` is the selected value as a JSON Pointer (RFC 6901). Set it from the address of the page, and
 *   write the `path` of each `select` event into the address: then a link opens the same value.
 * - **Raw**: the switch "Raw" shows the whole document as formatted text.
 * - **Narrow**: below the breakpoint `md` of the element, the tree and the value show one at a time. A value that the
 *   user opens replaces the tree, and "Back" shows the tree.
 *
 * The values are untrusted. The element shows them as text. Formatted Markdown has no HTML of its source, and only a
 * web address (`http`, `https`) becomes a link.
 *
 * The element has the height `--bk-json-browser-height` (default 480px), and its panes scroll. Set `100%` to fill a
 * pane or a dialog with a height.
 *
 * @slot - The JSON text.
 * @csspart base - The frame.
 * @csspart toolbar - The row with the search, the buttons and the switch.
 * @csspart detail - The pane of the selected value.
 * @cssprop --bk-json-browser-height - Height (default --bk-popup-height-lg).
 * @cssprop --bk-json-browser-bg - Background (default --bk-layer-raised-bg).
 * @cssprop --bk-json-browser-border - Colour of the border and of the lines (default --bk-line).
 * @cssprop --bk-json-browser-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-json-browser-padding - Space between the edge and the content (default --bk-space-3).
 * @cssprop --bk-json-* - The tree uses the tokens of `bk-json`, for example --bk-json-key-fg.
 * @fires {CustomEvent<JsonSelectDetail>} select - `CustomEvent<{ path, value }>` when the user selects a value: in the tree, in the trail, in a table or with the search. Cancelable: cancel it to keep the selection.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. The event bubbles, is composed and is cancelable. Unless a listener cancels it, a dialog shows the text for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the text.
 *
 * @keyboard Enter - In the search field: go to the next match.
 * @keyboard Shift + Enter - In the search field: go to the previous match.
 * @keyboard Escape - In the search field: clear the search.
 * @keyboard Ctrl + C, Meta + C - In the tree: copy the value of the focused row.
 * @a11y The tree has the keys of `bk-json`. The detail is a region with the name "Selected value". A live region announces the number of matches, the current match and "Copied". The panes are focusable with Tab, so the keyboard can scroll them.
 * @tag bk-json-browser
 */
export declare class BkJsonBrowser extends LitElement {
    static properties: {
        value: {
            attribute: boolean;
        };
        path: {};
        depth: {
            type: NumberConstructor;
        };
        label: {};
        source: {
            state: boolean;
        };
        raw: {
            state: boolean;
        };
        plain: {
            state: boolean;
        };
        pane: {
            state: boolean;
        };
        rowLimit: {
            state: boolean;
        };
    };
    /** The data to show, in place of the JSON text in the element. `undefined` (default) reads the text. */
    value: unknown;
    /** The path of the selected value as a JSON Pointer: `/result/content/0`. "" is the whole document (default). */
    path: string | undefined;
    /** The number of levels that show at first (default 2). */
    depth: number;
    /** The name of the tree for screen readers (default "JSON"). */
    label: string | undefined;
    /** The text in the element. */
    private source;
    /** The whole document shows as text. */
    private raw;
    /** The detail shows the plain notation and not the readable form. The choice stays for the next values. */
    private plain;
    /** The pane that a narrow element shows. */
    private pane;
    /** The number of rows of the table in the detail. */
    private rowLimit;
    private i18n;
    private clip;
    /** The copy button that the user pressed last. */
    private copiedPart;
    private observer;
    private view;
    private invalid;
    private table;
    private prose;
    private late;
    /** What the detail shows, built once for each value. */
    private shown;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected getUpdateComplete(): Promise<boolean>;
    private readText;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<BkJsonBrowser>): void;
    /** The user selected the value, not the app. */
    private chosen;
    /** The row that the tree scrolls into view after the update. */
    private reveal;
    protected updated(): void;
    private get tree();
    /** Finds the readable form of a value, and loads the element that shows it. */
    private prepare;
    /** The user selects a value. Returns false when the app cancels it. */
    private choose;
    private onTreeSelect;
    /** Goes to a value from the detail: the tree follows. */
    private go;
    private onSearch;
    private onSearchKey;
    private step;
    private copyPart;
    private copyButton;
    private renderToolbar;
    private about;
    private renderDetail;
    private renderValue;
    private renderCode;
    private renderTable;
    private onSplit;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-json-browser": BkJsonBrowser;
    }
}
//# sourceMappingURL=bk-json-browser.d.ts.map