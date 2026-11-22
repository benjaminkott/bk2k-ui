import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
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
 * `label` is the text; the accessible name is the text of the row (label and `end` content). The
 * default slot holds the children, not the text. With `href` the row is a real link: a click follows it, and Enter does too. `selected`
 * marks the chosen node of the tree (`aria-selected`); `current` marks the page you are on in a
 * navigation tree (`aria-current="page"`). Both look the same.
 *
 * Only meaningful inside a `<bk-tree>`, which handles the keyboard, the roving focus and the
 * selection. Styled by the `--bk-tree-*` tokens documented on `<bk-tree>`.
 *
 * @slot - Child `<bk-tree-item>` elements.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content, e.g. a count or a size.
 * @csspart row - The row (an `<a>` with `href`).
 * @csspart chevron - The chevron of a branch.
 * @csspart label - The label.
 * @csspart group - The children.
 * @fires toggle - A `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes the item. Does not bubble, like the native `toggle` of `<details>`.
 *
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
        value: {};
        href: {};
        target: {};
        rel: {};
        download: {};
        branch: {
            state: boolean;
        };
        depth: {
            state: boolean;
        };
    };
    /** Text of the row. */
    label: string;
    /** Leading icon name. */
    icon: string | undefined;
    /** Shows the children. */
    expanded: boolean;
    /** The chosen node of the tree (`aria-selected`). Set by `<bk-tree>` when the user selects. */
    selected: boolean;
    /** The page you are on (`aria-current="page"`); set it from your route. */
    current: boolean;
    /** Can't be selected or opened; skipped by the arrow keys. */
    disabled: boolean;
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
    /** True when the item has child items. */
    protected branch: boolean;
    private depth;
    constructor();
    /** True when the item has child items. */
    get isBranch(): boolean;
    /** The parent item, if any. */
    get parentItem(): BkTreeItem | null;
    /** The key `<bk-tree persist-key>` stores the node by: `value`, `id`, `href`, else the path of labels. */
    get persistId(): string;
    /** The direct child items. */
    get childItems(): BkTreeItem[];
    private get tree();
    connectedCallback(): void;
    /** Opens or closes the item (default: flips it) as the user would: fires `toggle`. */
    toggle(open?: boolean): void;
    static styles: import("lit").CSSResult[];
    protected updated(changed: PropertyValues): void;
    private onSlotChange;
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