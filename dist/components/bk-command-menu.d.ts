import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "./bk-kbd.js";
import "./bk-spinner.js";
import "../icons/set/arrow-forward.js";
import "../icons/set/chevron-right.js";
import "../icons/set/description.js";
import "../icons/set/label.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-command-menu.js";
import "#bk/i18n/parts/de/components/bk-command-menu.js";
import "#bk/i18n/parts/load/components/bk-command-menu.js";
export interface CommandItem {
    /** Unique id (also what `recent-key` stores). */
    id: string;
    label: string;
    /** Heading the item is listed under. */
    group?: string;
    /** Icon name shown before the label. */
    icon?: string;
    /** Address of a small picture before the label, in the place of `icon`: a decoration, the label names the item. */
    image?: string;
    /** Secondary text after the label (a path, a description). */
    description?: string;
    /** More words the filter matches (synonyms, ids). */
    keywords?: string[];
    /** The link that the menu follows when the user chooses the item (unless the app cancels `select`). */
    href?: string;
    /** Keys shown at the end of the row, for example `Mod+S` (display only). */
    shortcut?: string;
}
/** Async result provider: called with the query (debounced) and a signal that aborts outdated calls. */
export type CommandSearch = (query: string, signal: AbortSignal) => Promise<CommandItem[]>;
export interface CommandSelectDetail {
    item: CommandItem;
}
/** Whether every word of the query occurs in the item's label or keywords (case and accents do not count, the rules of `locale` apply). */
export declare function matchesQuery(item: CommandItem, query: string, locale?: string): boolean;
/**
 * A search field over a grouped list of commands and results (WAI-ARIA combobox with a listbox),
 * rendered inline: on a page, in a side panel, or inside `<bk-command-palette>`. The palette shows it in a
 * modal dialog that opens with Ctrl/⌘+K. The menu itself has no modal behaviour.
 *
 * ```html
 * <bk-command-menu recent-key="app"></bk-command-menu>
 * menu.items = [{ id: "new", label: "New project", group: "Actions", icon: "add", shortcut: "Mod+N" }, …];
 * menu.search = async (q, signal) => (await fetch(`/search?q=${q}`, { signal })).json();
 * menu.addEventListener("select", (e) => run(e.detail.item));
 * ```
 *
 * - **Results** come from `items` and/or the async `search` provider. The menu filters `items`: every word
 *   of the query must occur in the label or `keywords`. The `search` provider is debounced by `debounce` ms,
 *   a spinner shows while it runs, and the menu aborts outdated calls. The menu groups items by `group` in order of appearance.
 * - **Keyboard** (focus stays in the field, `aria-activedescendant` marks the option): ↑/↓ move the
 *   highlight (wrapping), Home/End move it to the first or last option, PageUp/PageDown move it by eight options,
 *   Enter runs the highlighted option. The highlighted option looks like a hovered option. The pointer moves the highlight.
 * - **Running** an item fires a cancelable `select` (`detail.item`). Unless the app cancels the event, the menu
 *   adds the item to the recent items (with `recent-key`) and follows an item with `href`.
 * - **Recent**: with `recent-key` the menu stores the last chosen items in the app state
 *   (entry `command-menu:<key>`, see `<bk-app-state>`) and lists them first while the query is empty.
 *
 * i18n keys: `commandPlaceholder`, `commandResults` (list name), `commandNoResults`,
 * `commandNoResultsFor`, `commandResultCount` (announced), `commandRecent`, `commandNavigate`,
 * `commandSelect` (hint row), `loading`. `placeholder` and `empty-text` override per instance.
 *
 * @slot empty - Custom content when nothing matches.
 * @slot footer - Replaces the keyboard hint row.
 * @slot hints - More hints at the end of the default hint row (the palette adds "Esc to close").
 * @csspart search - The search row.
 * @csspart input - The search `<input>`.
 * @csspart listbox - The result list.
 * @csspart group - Each group heading.
 * @csspart option - Each result.
 * @csspart description - The second text of a result (its `description`).
 * @csspart image - The picture of a result (its `image`).
 * @csspart empty - The empty or loading message.
 * @csspart footer - The hint row.
 * @cssprop --bk-command-menu-bg - Background (default transparent: the container provides the surface).
 * @cssprop --bk-command-menu-fg - Text colour (default --bk-text).
 * @cssprop --bk-command-menu-border - Border (default none).
 * @cssprop --bk-command-menu-radius - Corner radius (default inherit: the container's).
 * @cssprop --bk-command-menu-shadow - Shadow (default none).
 * @cssprop --bk-command-menu-max-height - Max height of the result list (default the smaller of --bk-popup-height-lg and 60vh).
 * @cssprop --bk-command-menu-search-height - Height of the search row (default --bk-space-12 + --bk-space-2).
 * @cssprop --bk-command-menu-input-size - Text size of the search field (default --bk-type-lead).
 * @cssprop --bk-command-menu-padding - Padding of the list (default --bk-space-2).
 * @cssprop --bk-command-menu-option-hover-bg - Background of the highlighted / hovered option (default --bk-listbox-option-hover-bg, else --bk-hover).
 * @cssprop --bk-command-menu-option-pressed-bg - Background of a pressed option (default --bk-listbox-option-pressed-bg, else --bk-pressed).
 * @cssprop --bk-command-menu-image-size - Height of the `image` of an item (default --bk-control-sm).
 * @cssprop --bk-command-menu-image-ratio - Aspect ratio of the image, width / height (default 1). The image fills the box.
 * @cssprop --bk-command-menu-image-radius - Corner radius of the image (default --bk-radius-sm).
 * @cssprop --bk-command-menu-image-bg - Background behind a transparent image and while it loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-listbox-option-* - The rows are listbox rows: height (default --bk-control-md), padding, gap, radius, font size, icon and hint colour, see `<bk-listbox>`.
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 * @cssprop --bk-command-menu-match-color - Colour of the matched part of a label (default --bk-accent-text).
 * @cssprop --bk-command-menu-footer-bg - Hint row background (default --bk-layer-sunken-bg).
 * @cssprop --bk-command-menu-footer-border - Border above the hint row (default none: the tint separates it; a transparent hint row needs a line).
 * @fires {CustomEvent<CommandSelectDetail>} select - The user chooses an item; `detail.item`. Bubbles, composed, cancelable: `preventDefault()` skips `href` and recents.
 *
 * @tag bk-command-menu
 * @keyboard ↓, ↑ - Move to the next or previous option (wrapping).
 * @keyboard PageDown, PageUp - Move by eight options.
 * @keyboard Home, End - Move to the first or last option (with Shift: select text in the field).
 * @keyboard Enter - Run the highlighted option.
 * @a11y WAI-ARIA APG combobox: the focus stays in the field and `aria-activedescendant` marks the option.
 */
export declare class BkCommandMenu extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        items: {
            attribute: boolean;
        };
        search: {
            attribute: boolean;
        };
        query: {};
        recentKey: {
            attribute: string;
        };
        debounce: {
            type: NumberConstructor;
        };
        placeholder: {};
        emptyText: {
            attribute: string;
        };
        activeIndex: {
            state: boolean;
        };
        loading: {
            state: boolean;
        };
        results: {
            state: boolean;
        };
        recent: {
            state: boolean;
        };
    };
    /** Commands and links, filtered by the query. */
    items: CommandItem[];
    /** Async provider of more results for a non-empty query. */
    search: CommandSearch | undefined;
    /** The search text. */
    query: string;
    /** Stores recently chosen items in the app state (entry `command-menu:<key>`, see `<bk-app-state>`). */
    recentKey: string | undefined;
    /** Delay in ms before the async `search` runs (default 150). */
    debounce: number;
    /** Placeholder and accessible name of the search field (default: i18n `commandPlaceholder`). */
    placeholder: string;
    /** Text when nothing matches (default: i18n `commandNoResultsFor`). */
    emptyText: string;
    private activeIndex;
    private loading;
    private results;
    private recent;
    private readonly key;
    private i18n;
    private groups;
    private flat;
    private timer?;
    private controller?;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Focuses the search field and selects its text. */
    focus(options?: FocusOptions): void;
    /** Clears the query and moves the highlight to the first option. */
    reset(): void;
    /** The items in the order they are shown (recent first while the query is empty). */
    get visibleItems(): CommandItem[];
    private t;
    /** Recent items in the app state; recents chosen in another menu with the same key also appear here. */
    private stored;
    private loadRecent;
    private remember;
    protected willUpdate(changed: PropertyValues): void;
    /** Builds groups and the flat order; recents (fresh items have priority by id) come first while the query is empty. */
    private compute;
    private scheduleSearch;
    private runSearch;
    private get input();
    protected updated(changed: PropertyValues): void;
    private run;
    private move;
    private onKeydown;
    private onInput;
    /** The label with the first occurrence of every query word marked. */
    private highlight;
    private renderOption;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-command-menu": BkCommandMenu;
    }
}
//# sourceMappingURL=bk-command-menu.d.ts.map