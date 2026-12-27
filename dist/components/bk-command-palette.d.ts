import { LitElement, type PropertyValues } from "lit";
import type { BkCommandMenu, CommandItem, CommandSearch } from "./bk-command-menu.js";
import "./bk-dialog.js";
import "./bk-command-menu.js";
import "./bk-kbd.js";
import "#bk/i18n/parts/en/components/bk-command-palette.js";
import "#bk/i18n/parts/de/components/bk-command-palette.js";
import "#bk/i18n/parts/load/components/bk-command-palette.js";
export { matchesQuery, type CommandItem, type CommandSearch, type CommandSelectDetail } from "./bk-command-menu.js";
/**
 * A Ctrl/⌘+K command palette: a `<bk-command-menu>` in a bare, modal `<bk-dialog>`. The palette is
 * only the behaviour: it opens, it has the shortcut, and it closes after a choice. The command menu
 * has the search and the list. You can also use the command menu inline.
 *
 * ```html
 * <bk-command-palette recent-key="app"></bk-command-palette>
 * palette.items = [{ id: "new", label: "New project", group: "Actions", icon: "add", shortcut: "Mod+N" }, …];
 * palette.search = async (q, signal) => (await fetch(`/search?q=${q}`, { signal })).json();
 * palette.addEventListener("select", (e) => run(e.detail.item));
 * ```
 *
 * - **Content**: the palette passes `items`, `search`, `query`, `recent-key`, `debounce`, `placeholder` and
 *   `empty-text` to the command menu. See `<bk-command-menu>` for filtering, keyboard
 *   and recents.
 * - **Running** an item fires the cancelable `select` event of the menu (`detail.item`). The event bubbles out of the
 *   palette. Unless the app cancels it, the palette follows the `href` of the item and closes.
 * - **Opening**: the `open` attribute, `show()` / `toggle()`, or the `shortcut` (default `Mod+K`).
 *   The palette registers the shortcut in the shortcut registry, so `<bk-kbd-shortcuts>` lists it.
 *   `shortcut=""` turns it off. Esc and a click on the backdrop close the palette. The focus returns to
 *   the element that had it before.
 *
 * i18n keys: `commandPalette` (dialog name), `openCommandPalette` (shortcut label),
 * `commandClose` (hint), and the keys of `<bk-command-menu>`. `label` overrides the name.
 *
 * @slot empty - Custom content when nothing matches.
 * @slot footer - Replaces the keyboard hint row.
 * @csspart dialog - The native `<dialog>`.
 * @csspart menu - The `<bk-command-menu>`.
 * @csspart search - The search row.
 * @csspart input - The search `<input>`.
 * @csspart listbox - The result list.
 * @csspart group - Each group heading.
 * @csspart option - Each result.
 * @csspart description - The second text of a result.
 * @csspart image - The picture of a result.
 * @csspart empty - The empty or loading message.
 * @csspart footer - The hint row.
 * @cssprop --bk-command-palette-width - Width (default 640px).
 * @cssprop --bk-command-palette-top - Distance from the top of the viewport (default 12vh).
 * @cssprop --bk-command-palette-bg - Background (default --bk-dialog-bg, that is --bk-layer-modal-bg).
 * @cssprop --bk-command-palette-fg - Text colour (default --bk-text).
 * @cssprop --bk-command-palette-border - Border (default 1px solid --bk-layer-modal-border).
 * @cssprop --bk-command-palette-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-command-palette-shadow - Shadow (default --bk-layer-modal-shadow).
 * @cssprop --bk-command-palette-backdrop - Backdrop colour (default --bk-scrim).
 * @cssprop --bk-command-menu-* - The command menu tokens apply to the menu inside (list height, search field, options, matches, hint row). See `<bk-command-menu>`.
 * @fires {CustomEvent<CommandSelectDetail>} select - The user chose an item in the inner menu (`detail.item`). The event bubbles and is cancelable. `preventDefault()` keeps the palette open and skips `href`.
 * @fires {Event} open - Fires after the palette opens. Does not bubble.
 * @fires {Event} close - Fires after the palette closes. Does not bubble.
 *
 * @tag bk-command-palette
 * @keyboard Mod + K - Open or close the palette (`shortcut` changes the keys; Mod is ⌘ on a Mac and Ctrl on other systems).
 * @keyboard Escape - Close the palette. The focus returns to the element that had it before.
 * @a11y A modal `<bk-dialog>` with a name. It contains a `<bk-command-menu>` and uses the keyboard model of that element. The shortcut is in the shortcut registry, so `<bk-kbd-shortcuts>` lists it.
 */
export declare class BkCommandPalette extends LitElement {
    static properties: {
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        items: {
            attribute: boolean;
        };
        search: {
            attribute: boolean;
        };
        query: {};
        shortcut: {};
        recentKey: {
            attribute: string;
        };
        debounce: {
            type: NumberConstructor;
        };
        label: {};
        placeholder: {};
        emptyText: {
            attribute: string;
        };
    };
    /** Whether the palette is open. It opens and closes the dialog. */
    open: boolean;
    /** Commands and links. The query filters them. */
    items: CommandItem[];
    /** Asynchronous provider of more results for a query that is not empty. */
    search: CommandSearch | undefined;
    /** The first search text when the palette opens. */
    query: string;
    /** Keys that toggle the palette (default `Mod+K`); empty turns the shortcut off. */
    shortcut: string;
    /** Saves the recently chosen items in the app state (entry `command-menu:<key>`, see `<bk-app-state>`). */
    recentKey: string | undefined;
    /** Delay in ms before the async `search` runs (default 150). */
    debounce: number;
    /** Accessible name of the dialog (default: i18n `commandPalette`). */
    label: string;
    /** Placeholder of the search field (default: i18n `commandPlaceholder`). */
    placeholder: string;
    /** Text when nothing matches (default: i18n `commandNoResultsFor`). */
    emptyText: string;
    private readonly shortcutId;
    private i18n;
    private unregister?;
    private stopShortcut?;
    private children$;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Opens the palette. */
    show(): void;
    /** Closes the palette. */
    close(): void;
    /** Opens or closes the palette. */
    toggle(force?: boolean): void;
    /** The inner command menu. */
    get menu(): BkCommandMenu | null;
    private get dialogEl();
    /** The items in the order the palette shows them (recent items first while the query is empty). */
    get visibleItems(): CommandItem[];
    protected getUpdateComplete(): Promise<boolean>;
    private bindShortcut;
    private unbindShortcut;
    protected updated(changed: PropertyValues): void;
    private onDialogOpen;
    private onDialogClose;
    private onSelect;
    private has;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-command-palette": BkCommandPalette;
    }
}
//# sourceMappingURL=bk-command-palette.d.ts.map