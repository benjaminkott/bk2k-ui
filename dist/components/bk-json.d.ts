import { LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { type JsonNode } from "../internal/json.js";
import { JsonView } from "../internal/json-view.js";
import "./bk-button.js";
import "./bk-code.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
import "../icons/set/account-tree.js";
import "../icons/set/check.js";
import "../icons/set/code.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
import "#bk/i18n/parts/en/components/bk-json.js";
import "#bk/i18n/parts/de/components/bk-json.js";
import "#bk/i18n/parts/load/components/bk-json.js";
export type { CopyFailedDetail } from "../clipboard.js";
/** Detail of the `select` event of `bk-json` and `bk-json-browser`. */
export interface JsonSelectDetail {
    /** The path of the value as a JSON Pointer (RFC 6901): `/result/content/0`. */
    path: string;
    /** The value as data, as `JSON.parse` returns it. */
    value: unknown;
}
/**
 * JSON as a tree: each object and each array opens and closes, and each value has the colour of its type.
 *
 * ```html
 * <bk-json copyable>{"id": 7, "tags": ["open", "urgent"]}</bk-json>
 * ```
 *
 * The content of the element is the JSON text. The element shows the notation of the source: `1.0` stays `1.0`, and a
 * large integer keeps all its digits. For data that the app has already, set the `value` property. A text that is not
 * JSON shows as it is, with a note.
 *
 * - **Levels**: `depth` is the number of levels that show at first (default 2). `expandAll()` and `collapseAll()` open
 *   and close the levels. A large document opens at most 1000 rows at once, and a long array shows 100 items and a row
 *   "Show 100 more".
 * - **Long texts**: a string with line breaks or with more than 80 characters opens to its full text. Markdown shows
 *   formatted, and JSON in a string shows as a tree of its own. The button "Show as text" of the selected row shows the
 *   plain text.
 * - **Selection**: a click or Space selects a value and fires `select` with its path. `path` selects a value and opens
 *   the levels above it. The selected row has buttons that copy its value and its path. Ctrl+C copies the value.
 * - **Copy**: `copyable` adds a button that copies the whole JSON text, formatted.
 *
 * The values are untrusted. The element shows them as text. Formatted Markdown has no HTML of its source, and only a
 * web address (`http`, `https`) becomes a link.
 *
 * `variant="block"` (default) is on the sunken layer, as `bk-code`. `variant="plain"` has no background, no border and
 * no padding. For a large document, use `bk-json-browser`: it adds a search and shows the selected value in full.
 *
 * @slot - The JSON text.
 * @csspart base - The block.
 * @csspart copy - The button that copies the whole JSON text.
 * @csspart tree - The `bk-tree`.
 * @csspart key - The key of an object or the index of an array.
 * @csspart value - The value in one line.
 * @csspart text - The full text of an open string.
 * @cssprop --bk-json-bg - Background of `block` (default --bk-code-bg, else --bk-layer-sunken-bg).
 * @cssprop --bk-json-border - Border colour of `block` (default --bk-code-border, else --bk-line).
 * @cssprop --bk-json-radius - Corner radius of `block` (default --bk-code-radius, else --bk-radius-md).
 * @cssprop --bk-json-padding - Space between the edge of `block` and the rows (default --bk-space-1).
 * @cssprop --bk-json-max-height - Maximum height before the tree scrolls (default none).
 * @cssprop --bk-json-row-height - Height of a row (default --bk-target-min).
 * @cssprop --bk-json-font-size - Text size (default --bk-text-sm).
 * @cssprop --bk-json-key-fg - Colour of the keys (default --bk-text).
 * @cssprop --bk-json-index-fg - Colour of the indexes of an array (default --bk-text-muted).
 * @cssprop --bk-json-string-fg - Colour of strings (default --bk-code-token-string, else --bk-success-text).
 * @cssprop --bk-json-number-fg - Colour of numbers (default --bk-code-token-number, else --bk-warning-text).
 * @cssprop --bk-json-literal-fg - Colour of `true`, `false` and `null` (default --bk-code-token-keyword, else --bk-accent-text).
 * @cssprop --bk-json-muted-fg - Colour of the previews of objects and arrays and of the counts (default --bk-text-muted).
 * @cssprop --bk-json-mark-bg - Background of a match of the search (default --bk-accent-soft).
 * @cssprop --bk-json-mark-fg - Colour of a match of the search (default --bk-accent-text).
 * @fires {CustomEvent<JsonSelectDetail>} select - `CustomEvent<{ path, value }>` when the user selects a value. Cancelable: cancel it to keep the selection.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. The event bubbles, is composed and is cancelable. Unless a listener cancels it, a dialog shows the text for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the text.
 *
 * @keyboard ↑, ↓ - Move between the visible rows.
 * @keyboard → - Open a closed value, then move to its first row.
 * @keyboard ← - Close an open value, else move to the value that contains it.
 * @keyboard Home, End - Move to the first or the last row.
 * @keyboard * - Open all values beside the focused one.
 * @keyboard Any letter - Move to the next key that starts with it.
 * @keyboard Enter - Select the value and open or close it.
 * @keyboard Space - Select the value.
 * @keyboard Ctrl + C, Meta + C - Copy the value of the focused row.
 * @a11y A tree view (see `bk-tree`) with the name of `label`. The name of a row is its key, its value and its count. A live region announces "Copied".
 * @tag bk-json
 */
export declare class BkJson extends LitElement {
    static properties: {
        value: {
            attribute: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        depth: {
            type: NumberConstructor;
        };
        path: {};
        copyable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        view: {
            attribute: boolean;
        };
        source: {
            state: boolean;
        };
    };
    /** The data to show, in place of the JSON text in the element. `undefined` (default) reads the text. */
    value: unknown;
    /** `block` (default): on the sunken layer. `plain`: no background, no border, no padding. */
    variant: "block" | "plain";
    /** The number of levels that show at first (default 2). 1 shows only the first level. */
    depth: number;
    /** The path of the selected value as a JSON Pointer: `/result/content/0`. */
    path: string | undefined;
    /** Shows a button that copies the whole JSON text. */
    copyable: boolean;
    /** The name of the tree for screen readers (default "JSON"). */
    label: string | undefined;
    /**
     * The state of the tree that `bk-json-browser` controls: strings do not open, and the rows have no buttons.
     * @internal
     */
    view: JsonView | undefined;
    /** The text in the element. */
    private source;
    private i18n;
    private clip;
    /** The copy buttons of the selected row, and the one that the user pressed last. */
    private rowClip;
    /** The texts that show plain and not in their readable form. */
    private plain;
    private prose;
    private late;
    private rowPart;
    private observer;
    /** The state of the tree. Undefined: the text is not JSON. */
    private state;
    /** The text that shows when it is not JSON. */
    private invalid;
    /** The row that the next update scrolls into view. */
    private target;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected getUpdateComplete(): Promise<boolean>;
    private readText;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<BkJson>): void;
    /** Reads the data or the text into a new state. */
    private read;
    protected updated(): void;
    /** Opens the levels above a node and scrolls its row into view.
     * @internal
     */
    show(node: JsonNode): void;
    /** Opens all levels, at most 1000 rows at once. */
    expandAll(): void;
    /** Closes all levels. */
    collapseAll(): void;
    /** Copies the whole JSON text, formatted, and announces it. */
    copy(): Promise<void>;
    focus(options?: FocusOptions): void;
    private copyPart;
    /** Ctrl+C on a row. A text that the user selected copies as on every page. */
    private onCopy;
    private onSelect;
    private onToggle;
    /** The text with the matches of the search marked. */
    private marked;
    /** The value in one line. A match that is far into a long string shows with the text around it. */
    private preview;
    private renderNode;
    private renderCopyPart;
    private renderPlain;
    /** The full text of a string. A click in it (a link, a selection, the inner tree) does not reach the row. */
    private renderText;
    private renderRows;
    render(): typeof nothing | TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-json": BkJson;
    }
}
//# sourceMappingURL=bk-json.d.ts.map