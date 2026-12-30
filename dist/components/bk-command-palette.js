import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { emitLifecycle } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { onShortcut, registerShortcuts } from "../shortcuts.js";
import "./bk-dialog.js";
import "./bk-command-menu.js";
import "./bk-kbd.js";
import { mutationObserver, lightDom } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-command-palette.js";
import "#bk/i18n/parts/de/components/bk-command-palette.js";
import "#bk/i18n/parts/load/components/bk-command-palette.js";
import { matchesQuery } from "./bk-command-menu.js";
let uid = 0;
class BkCommandPalette extends LitElement {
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
    emptyText: { attribute: "empty-text" }
  };
  shortcutId = `command-palette-${++uid}`;
  i18n = new LocalizeController(this);
  unregister;
  stopShortcut;
  children$ = mutationObserver(() => this.requestUpdate());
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
  toggle(force) {
    this.open = force ?? !this.open;
  }
  /** The inner command menu. */
  get menu() {
    return this.renderRoot?.querySelector("bk-command-menu") ?? null;
  }
  get dialogEl() {
    return this.renderRoot?.querySelector("bk-dialog") ?? null;
  }
  /** The items in the order the palette shows them (recent items first while the query is empty). */
  get visibleItems() {
    return this.menu?.visibleItems ?? [];
  }
  async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    await this.dialogEl?.updateComplete;
    await this.menu?.updateComplete;
    return done;
  }
  // --- shortcut -------------------------------------------------------------------------------
  bindShortcut() {
    this.unbindShortcut();
    if (!this.shortcut || this.shortcut === "none")
      return;
    this.unregister = registerShortcuts([{ id: this.shortcutId, keys: this.shortcut, label: this.label || this.i18n.t("openCommandPalette"), global: true }]);
    this.stopShortcut = onShortcut(this.shortcutId, () => this.toggle());
  }
  unbindShortcut() {
    this.stopShortcut?.();
    this.unregister?.();
    this.stopShortcut = this.unregister = void 0;
  }
  updated(changed) {
    const rebind = (p) => changed.has(p) && changed.get(p) !== void 0;
    if (rebind("shortcut") || rebind("label"))
      this.bindShortcut();
  }
  // --- dialog ---------------------------------------------------------------------------------
  onDialogOpen(e) {
    if (e.target !== e.currentTarget)
      return;
    this.menu?.focus();
    emitLifecycle(this, "open");
  }
  onDialogClose(e) {
    if (e.target !== e.currentTarget)
      return;
    if (this.open)
      this.open = false;
    const menu = this.menu;
    if (menu) {
      menu.reset();
      menu.query = this.query;
    }
    emitLifecycle(this, "close");
  }
  onSelect(e) {
    queueMicrotask(() => {
      if (!e.defaultPrevented)
        this.close();
    });
  }
  has(slot) {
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
export {
  BkCommandPalette,
  matchesQuery
};
//# sourceMappingURL=bk-command-palette.js.map
