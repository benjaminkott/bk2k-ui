import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
import "#bk/i18n/parts/en/components/bk-tree-item.js";
import "#bk/i18n/parts/de/components/bk-tree-item.js";
import "#bk/i18n/parts/load/components/bk-tree-item.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * One node of a `<bk-tree>`. Nest `<bk-tree-item>` elements in it to make it a branch that opens
 * and closes; without children it is a leaf.
 *
 * ```html
 * <bk-tree-item label="src" icon="folder" expanded>
 *   <bk-tree-item label="index.ts" icon="description"></bk-tree-item>
 * </bk-tree-item>
 * ```
 *
 * `label` is the text. The accessible name is the text of the row (label and `end` content). The
 * default slot contains the children, not the text. With `href`, the row is a real link: a click follows it, and Enter does too. `selected`
 * marks the chosen node of the tree (`aria-selected`). `current` marks the current page in a
 * navigation tree (`aria-current="page"`). Both look the same.
 *
 * Lazy children: `has-children` shows the expander while the item has no child items yet. Opening
 * it fires `toggle`, and the app then appends the children. Set `loading` while they load. A loading
 * row shows under the item, and the item has `aria-busy`. Remove `has-children` when the item has
 * no children.
 *
 * In a `<bk-tree selection="multiple">` the row shows a check box: checked, mixed (some of the
 * items below are checked) or unchecked (`aria-checked`).
 *
 * Move: in a `<bk-tree reorderable>` the user drags the item. `fixed` keeps the item in its place. `leaf` means that
 * the item never contains items: the user cannot drop an item into it (a file in a file tree).
 *
 * Rename: `rename()` turns the label into a text field (F2 does the same in a `<bk-tree renamable>`). Call it from a
 * menu action of the app. Enter or a click outside saves: the tree fires a cancelable `rename`. Escape cancels. After
 * Enter or Escape the focus returns to the item.
 *
 * Use it only inside a `<bk-tree>`. The tree handles the keyboard, the roving focus and the
 * selection. Styled by the `--bk-tree-*` tokens documented on `<bk-tree>`.
 *
 * i18n keys: `loading`, `treeRenameField`, `cancel`.
 *
 * @slot - Child `<bk-tree-item>` elements.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content, for example a count or a size.
 * @csspart row - The row (an `<a>` with `href`).
 * @csspart chevron - The chevron of a branch.
 * @csspart checkbox - The check box in a tree with `selection="multiple"`.
 * @csspart loading - The loading row under an item with `loading`.
 * @csspart label - The label.
 * @csspart group - The children.
 * @csspart rename - The text field while the user renames the item.
 * @csspart drop-indicator - The line that shows where a dragged item drops (before or after the item).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes the item. Does not bubble, like the native `toggle` of `<details>`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @keyboard Enter - In the rename field: save the name. The focus returns to the item.
 * @keyboard Escape - In the rename field: cancel. The focus returns to the item, and a dialog around the tree stays open.
 * @a11y The `<bk-tree>` handles the keys of the item. The rename field is named "New name for {item}" and names the Escape key in its description.
 * @tag bk-tree-item
 */
export declare class BkTreeItem extends LitElement {
    static properties: {
        label: {};
        icon: {};
        expanded: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        selected: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        current: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        hasChildren: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        loading: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        value: {};
        href: {};
        target: {};
        rel: {};
        download: {};
        fixed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        leaf: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        renaming: {
            state: boolean;
        };
        dropPosition: {
            state: boolean;
        };
        dragging: {
            state: boolean;
        };
        instructions: {
            state: boolean;
        };
        branch: {
            state: boolean;
        };
        depth: {
            state: boolean;
        };
        checkable: {
            state: boolean;
        };
        mixed: {
            state: boolean;
        };
    };
    /** Text of the row. */
    label: string;
    /** Leading icon name. */
    icon: string | undefined;
    /** Shows the children. */
    expanded: boolean;
    /** The chosen node of the tree (`aria-selected`). `<bk-tree>` sets it when the user selects. */
    selected: boolean;
    /** The current page (`aria-current="page"`); set it from the route of the app. */
    current: boolean;
    /** The user cannot select or open it; the arrow keys skip it. */
    disabled: boolean;
    /** Shows the expander before the children are there (lazy children): opening fires `toggle`, the app appends them. */
    hasChildren: boolean;
    /** The children are loading: a loading row under the item, `aria-busy`. */
    loading: boolean;
    /** Stable key of the node: `<bk-tree persist-key>` stores open branches by it. Defaults to `id`, then `href`, then the path of labels. */
    value: string | undefined;
    /** Link target URL: the row renders a real `<a>`. */
    href: string | undefined;
    /** Link target (`_blank` opens a new tab). */
    target: string | undefined;
    /** Link relation; defaults to `noopener noreferrer` with `target="_blank"`. */
    rel: string | undefined;
    /** Downloads the link target instead of opening it (the value is the file name). */
    download: string | undefined;
    /** In a `<bk-tree reorderable>`: the user cannot drag the item. Other items can still drop before, after or into it. */
    fixed: boolean;
    /** The item never contains items: the user cannot drop an item into it. */
    leaf: boolean;
    /** The label is a text field: the user renames the item. `rename()` sets it. */
    renaming: boolean;
    /** Where a dragged item drops relative to this item: `before`, `after`, `into` or none. `<bk-tree>` sets it. */
    dropPosition: "before" | "after" | "into" | "";
    /** The user drags this item. `<bk-tree>` sets it. */
    dragging: boolean;
    /** The keyboard instructions for move and rename (the accessible description). `<bk-tree>` sets it. */
    instructions: string;
    /** True when the item has child items. */
    protected branch: boolean;
    private depth;
    /** In a tree with `selection="multiple"`: the row shows a check box. `<bk-tree>` sets it. */
    checkable: boolean;
    /** Some, not all, of the items below are selected (the check box shows a dash). `<bk-tree>` sets it. */
    mixed: boolean;
    private i18n;
    private links;
    /** The role and the ARIA state: the host has only the attributes of the app (and `tabindex` for the roving focus). */
    private internals;
    constructor();
    /** True when the item has child items, or `has-children` (they come later). */
    get isBranch(): boolean;
    /** The parent item, if any. */
    get parentItem(): BkTreeItem | null;
    /** The key `<bk-tree persist-key>` stores the node by: `value`, `id`, `href`, else the path of labels. */
    get persistId(): string;
    /** The direct child items. */
    get childItems(): BkTreeItem[];
    private get tree();
    connectedCallback(): void;
    /** Sets the place among the siblings (`aria-posinset`, `aria-setsize`). Called by `<bk-tree>`. */
    setPlace(pos: number, size: number): void;
    /** Opens or closes the item (default: toggles it) as the user would: fires `toggle`. */
    toggle(open?: boolean): void;
    /** Opens the text field to rename the item, as F2 does. Call it from a menu action of the app. */
    rename(): void;
    /** The box of the row, without the children. `<bk-tree>` reads it while the user drags. */
    rowBox(): DOMRect;
    private get renameInput();
    /**
     * Closes the text field. With `save`, a changed and not empty name fires the cancelable `rename` on the tree, and
     * unless the app cancels it, the item takes the name. With `refocus` the focus returns to the item.
     */
    private endRename;
    private onRenameKey;
    /** The focus leaves the field (Tab, a click outside): save. */
    private onRenameBlur;
    static styles: import("lit").CSSResult[];
    /** The field opened after the first render: it takes the focus. A field rendered open from the start waits for the user. */
    private focusField;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private onSlotChange;
    /** The link fires `navigate` after the selection: a cancelled `select` stops the link, and then `navigate` does not fire. */
    private onLinkClick;
    private onClick;
    /** Activates the item as a click would (Enter): follows the link, or selects and opens or closes it. */
    activate(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tree-item": BkTreeItem;
    }
}
//# sourceMappingURL=bk-tree-item.d.ts.map