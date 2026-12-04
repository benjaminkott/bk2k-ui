import { LitElement, type PropertyValues } from "lit";
import type { BkCommandMenu, CommandItem, CommandSearch } from "./bk-command-menu.js";
import "./bk-dialog.js";
import "./bk-command-menu.js";
import "./bk-kbd.js";
export { matchesQuery, type CommandItem, type CommandSearch, type CommandSelectDetail } from "./bk-command-menu.js";
/**
 * A Ctrl/⌘+K command palette: a `<bk-command-menu>` in a bare, modal `<bk-dialog>`. The palette is
 * only the behaviour (opening, the shortcut, closing after a choice); the search and the list are
 * the command menu, which can also be used inline.
 *
 * ```html
 * <bk-command-palette recent-key="app"></bk-command-palette>
 * palette.items = [{ id: "new", label: "New project", group: "Actions", icon: "add", shortcut: "Mod+N" }, …];
 * palette.search = async (q, signal) => (await fetch(`/search?q=${q}`, { signal })).json();
 * palette.addEventListener("select", (e) => run(e.detail.item));
 * ```
 *
 * - **Content**: `items`, `search`, `query`, `recent-key`, `debounce`, `placeholder` and
 *   `empty-text` go to the command menu; see `<bk-command-menu>` for filtering, keyboard
 *   and recents.
 * - **Running** an item fires the menu's cancelable `select` (`detail.item`, it bubbles out of the
 *   palette); unless cancelled, an item with `href` is followed and the palette closes.
 * - **Opening**: the `open` attribute, `show()` / `toggle()`, or the `shortcut` (default `Mod+K`,
 *   registered in the shortcut registry so it is listed in `<bk-kbd-shortcuts>`; `shortcut=""` turns
 *   it off). Esc and a click on the backdrop close it; focus returns to where it was.
 *
 * i18n keys: `commandPalette` (dialog name), `openCommandPalette` (shortcut label),
 * `commandClose` (hint), plus the keys of `<bk-command-menu>`. `label` overrides the name.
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
 * @csspart empty - The empty / loading message.
 * @csspart footer - The hint row.
 * @cssprop --bk-command-palette-width - Width (default 640px).
 * @cssprop --bk-command-palette-top - Distance from the top of the viewport (default 12vh).
 * @cssprop --bk-command-palette-bg - Background (default --bk-dialog-bg, that is --bk-layer-modal-bg).
 * @cssprop --bk-command-palette-fg - Text colour (default --bk-text).
 * @cssprop --bk-command-palette-border - Border (default 1px solid --bk-layer-modal-border).
 * @cssprop --bk-command-palette-radius - Corner radius (default --bk-radius-xl).
 * @cssprop --bk-command-palette-shadow - Shadow (default --bk-layer-modal-shadow).
 * @cssprop --bk-command-palette-backdrop - Backdrop colour (default --bk-scrim).
 * @cssprop --bk-command-menu-* - The command menu tokens apply to the menu inside (list height, search field, options, matches, hint row), see `<bk-command-menu>`.
 * @fires {CustomEvent<CommandSelectDetail>} select - An item was chosen (from the inner menu); `detail.item`. Bubbles; cancelable: `preventDefault()` keeps the palette open and skips `href`.
 * @fires {Event} open - After the palette opened. Does not bubble.
 * @fires {Event} close - After the palette closed. Does not bubble.
 *
 * @tag bk-command-palette
 * @keyboard Mod + K - Open or close the palette (`shortcut` changes the keys; Mod is ⌘ on a Mac and Ctrl elsewhere).
 * @keyboard Escape - Close the palette; the focus returns to where it was.
 * @a11y A modal `<bk-dialog>` with a name that holds a `<bk-command-menu>` with the keyboard of that element. The shortcut is in the shortcut registry, so `<bk-kbd-shortcuts>` lists it.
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
    /** Whether the palette is open. Opens and closes the dialog. */
    open: boolean;
    /** Commands and links, filtered by the query. */
    items: CommandItem[];
    /** Async provider of more results for a non-empty query. */
    search: CommandSearch | undefined;
    /** The initial search text when opening. */
    query: string;
    /** Keys that toggle the palette (default `Mod+K`); empty turns the shortcut off. */
    shortcut: string;
    /** Keeps recently chosen items in the app state (entry `command-menu:<key>`, see `<bk-app-state>`). */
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
    /** The items in the order they are shown (recent first while the query is empty). */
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