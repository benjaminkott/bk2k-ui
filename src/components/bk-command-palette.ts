import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { emitLifecycle } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { onShortcut, registerShortcuts } from "../shortcuts.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkCommandMenu, CommandItem, CommandSearch } from "./bk-command-menu.js";
import "./bk-dialog.js";
import "./bk-command-menu.js";
import "./bk-kbd.js";
import { mutationObserver, lightDom } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-command-palette.js";
import "#bk/i18n/parts/de/components/bk-command-palette.js";
import "#bk/i18n/parts/load/components/bk-command-palette.js";
// end of texts

export { matchesQuery, type CommandItem, type CommandSearch, type CommandSelectDetail } from "./bk-command-menu.js";

let uid = 0;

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
export class BkCommandPalette extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    items: { attribute: false },
    search: { attribute: false },
    query: {},
    shortcut: {},
    recentKey: { attribute: "recent-key" },
    debounce: { type: Number },
    label: {},
    placeholder: {},
    emptyText: { attribute: "empty-text" },
  };

  /** Whether the palette is open. It opens and closes the dialog. */
  declare open: boolean;
  /** Commands and links. The query filters them. */
  declare items: CommandItem[];
  /** Asynchronous provider of more results for a query that is not empty. */
  declare search: CommandSearch | undefined;
  /** The first search text when the palette opens. */
  declare query: string;
  /** Keys that toggle the palette (default `Mod+K`); empty turns the shortcut off. */
  declare shortcut: string;
  /** Saves the recently chosen items in the app state (entry `command-menu:<key>`, see `<bk-app-state>`). */
  declare recentKey: string | undefined;
  /** Delay in ms before the async `search` runs (default 150). */
  declare debounce: number;
  /** Accessible name of the dialog (default: i18n `commandPalette`). */
  declare label: string;
  /** Placeholder of the search field (default: i18n `commandPlaceholder`). */
  declare placeholder: string;
  /** Text when nothing matches (default: i18n `commandNoResultsFor`). */
  declare emptyText: string;

  private readonly shortcutId = `command-palette-${++uid}`;
  private i18n = new LocalizeController(this);
  private unregister?: () => void;
  private stopShortcut?: () => void;
  private children$ = mutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    this.open = false;
    this.items = [];
    this.query = "";
    this.shortcut = "Mod+K";
    this.debounce = 150;
    this.label = "";
    this.placeholder = "";
    this.emptyText = "";
  }

  static styles = [base, css`
    :host {
      display: contents;
      --_bk-command-palette-bg: var(--bk-command-palette-bg, var(--bk-dialog-bg, var(--bk-layer-modal-bg)));
      --_bk-command-palette-border: var(--bk-command-palette-border, var(--bk-dialog-border, var(--bk-border-width) solid var(--bk-layer-modal-border)));
      --_bk-command-palette-radius: var(--bk-command-palette-radius, var(--bk-dialog-radius, var(--bk-radius-xl)));
      --_bk-command-palette-shadow: var(--bk-command-palette-shadow, var(--bk-dialog-shadow, var(--bk-layer-modal-shadow)));
      --_bk-command-palette-backdrop: var(--bk-command-palette-backdrop, var(--bk-dialog-backdrop, var(--bk-scrim)));
    }
    bk-dialog {
      --bk-dialog-width: var(--bk-command-palette-width, 640px);
      --bk-dialog-margin: var(--bk-command-palette-top, 12vh) auto auto;
      --bk-dialog-max-height: calc(100dvh - var(--bk-command-palette-top, 12vh) - var(--bk-space-4));
      --bk-dialog-bg: var(--_bk-command-palette-bg);
      --bk-dialog-fg: var(--bk-command-palette-fg, var(--bk-text));
      --bk-dialog-border: var(--_bk-command-palette-border);
      --bk-dialog-radius: var(--_bk-command-palette-radius);
      --bk-dialog-shadow: var(--_bk-command-palette-shadow);
      --bk-dialog-backdrop: var(--_bk-command-palette-backdrop);
    }
    bk-command-menu {
      --bk-command-menu-bg: transparent;
      --bk-command-menu-border: 0;
      --bk-command-menu-radius: 0;
      --bk-command-menu-shadow: none;
    }
    .hint { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
  `];

  connectedCallback() {
    super.connectedCallback();
    this.bindShortcut();
    this.children$.observe(this, { childList: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unbindShortcut();
    this.children$.disconnect();
  }

  /** Opens the palette. */
  show() {
    this.open = true;
  }

  /** Closes the palette. */
  close() {
    this.open = false;
  }

  /** Opens or closes the palette. */
  toggle(force?: boolean) {
    this.open = force ?? !this.open;
  }

  /** The inner command menu. */
  get menu(): BkCommandMenu | null {
    return this.renderRoot?.querySelector("bk-command-menu") ?? null;
  }

  private get dialogEl(): BkDialog | null {
    return this.renderRoot?.querySelector("bk-dialog") ?? null;
  }

  /** The items in the order the palette shows them (recent items first while the query is empty). */
  get visibleItems(): CommandItem[] {
    return this.menu?.visibleItems ?? [];
  }

  protected async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    await this.dialogEl?.updateComplete;
    await this.menu?.updateComplete;
    return done;
  }

  // --- shortcut -------------------------------------------------------------------------------

  private bindShortcut() {
    this.unbindShortcut();
    if (!this.shortcut || this.shortcut === "none") return;
    this.unregister = registerShortcuts([{ id: this.shortcutId, keys: this.shortcut, label: this.label || this.i18n.t("openCommandPalette"), global: true }]);
    this.stopShortcut = onShortcut(this.shortcutId, () => this.toggle());
  }

  private unbindShortcut() {
    this.stopShortcut?.();
    this.unregister?.();
    this.stopShortcut = this.unregister = undefined;
  }

  protected updated(changed: PropertyValues) {
    // The first binding happens on connect; rebind when the keys or the listed label change.
    const rebind = (p: string) => changed.has(p) && changed.get(p) !== undefined;
    if (rebind("shortcut") || rebind("label")) this.bindShortcut();
  }

  // --- dialog ---------------------------------------------------------------------------------

  private onDialogOpen(e: Event) {
    if (e.target !== e.currentTarget) return;
    this.menu?.focus();
    emitLifecycle(this, "open");
  }

  private onDialogClose(e: Event) {
    if (e.target !== e.currentTarget) return;
    if (this.open) this.open = false; // closed by Esc or the backdrop
    const menu = this.menu;
    if (menu) {
      menu.reset();
      menu.query = this.query;
    }
    emitLifecycle(this, "close");
  }

  private onSelect(e: Event) {
    // The menu's `select` bubbles on to the page; close once every listener had its say.
    queueMicrotask(() => {
      if (!e.defaultPrevented) this.close();
    });
  }

  private has(slot: string) {
    return !!lightDom(this)?.querySelector(`:scope > [slot="${slot}"]`);
  }

  render() {
    return html`<bk-dialog bare sheet="never" exportparts="dialog" heading=${this.label || this.i18n.t("commandPalette")} .open=${this.open}
        @open=${this.onDialogOpen} @close=${this.onDialogClose}>
      <bk-command-menu part="menu" autofocus exportparts="search, input, listbox, group, option, description, image, empty, footer"
          .items=${this.items} .search=${this.search} .query=${this.query} recent-key=${this.recentKey ?? nothing}
          .debounce=${this.debounce} .placeholder=${this.placeholder} .emptyText=${this.emptyText} @select=${this.onSelect}>
        ${this.has("empty") ? html`<slot name="empty" slot="empty"></slot>` : nothing}
        ${this.has("footer") ? html`<slot name="footer" slot="footer"></slot>` : nothing}
        <span class="hint" slot="hints"><bk-kbd size="sm" keys="Escape"></bk-kbd>${this.i18n.t("commandClose")}</span>
      </bk-command-menu>
    </bk-dialog>`;
  }
}

define("bk-command-palette", BkCommandPalette);

declare global {
  interface HTMLElementTagNameMap { "bk-command-palette": BkCommandPalette; }
}
