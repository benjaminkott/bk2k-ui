import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { a as i, i as a, t as o } from "./chunks/define-BITyXiYW.js";
import { r as s } from "./chunks/events-DQ4e9cPN.js";
import { c, l, t as u } from "./chunks/i18n-BpRq73k0.js";
import { t as d } from "./chunks/styles-CHI64FGH.js";
import { d as f, p } from "./chunks/shortcuts-_aroPqpg.js";
import "./chunks/bk-dialog-BCO408oS.js";
import { matchesQuery as m } from "./bk-command-menu.js";
import "./bk-kbd.js";
// dist/i18n/parts/load/components/bk-command-palette.js
l("en", "components/bk-command-palette", {
	close: "Close",
	commandClose: "to close",
	commandPalette: "Command palette",
	dialog: "Dialog",
	menu: "Menu",
	openCommandPalette: "Open command palette"
}), c("components/bk-command-palette", { de: () => import("./chunks/bk-command-palette-aDThQ2Jd.js") });
// dist/components/bk-command-palette.js
var h = 0, g = class extends n {
	static properties = {
		open: {
			type: Boolean,
			reflect: !0
		},
		items: { attribute: !1 },
		search: { attribute: !1 },
		query: {},
		shortcut: {},
		recentKey: { attribute: "recent-key" },
		debounce: { type: Number },
		label: {},
		placeholder: {},
		emptyText: { attribute: "empty-text" }
	};
	shortcutId = `command-palette-${++h}`;
	i18n = new u(this);
	unregister;
	stopShortcut;
	children$ = i(() => this.requestUpdate());
	constructor() {
		super(), this.open = !1, this.items = [], this.query = "", this.shortcut = "Mod+K", this.debounce = 150, this.label = "", this.placeholder = "", this.emptyText = "";
	}
	static styles = [d, r`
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
		super.connectedCallback(), this.bindShortcut(), this.children$.observe(this, { childList: !0 });
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unbindShortcut(), this.children$.disconnect();
	}
	show() {
		this.open = !0;
	}
	close() {
		this.open = !1;
	}
	toggle(e) {
		this.open = e ?? !this.open;
	}
	get menu() {
		return this.renderRoot?.querySelector("bk-command-menu") ?? null;
	}
	get dialogEl() {
		return this.renderRoot?.querySelector("bk-dialog") ?? null;
	}
	get visibleItems() {
		return this.menu?.visibleItems ?? [];
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await this.dialogEl?.updateComplete, await this.menu?.updateComplete, e;
	}
	bindShortcut() {
		this.unbindShortcut(), this.shortcut && this.shortcut !== "none" && (this.unregister = p([{
			id: this.shortcutId,
			keys: this.shortcut,
			label: this.label || this.i18n.t("openCommandPalette"),
			global: !0
		}]), this.stopShortcut = f(this.shortcutId, () => this.toggle()));
	}
	unbindShortcut() {
		this.stopShortcut?.(), this.unregister?.(), this.stopShortcut = this.unregister = void 0;
	}
	updated(e) {
		let t = (t) => e.has(t) && e.get(t) !== void 0;
		(t("shortcut") || t("label")) && this.bindShortcut();
	}
	onDialogOpen(e) {
		e.target === e.currentTarget && (this.menu?.focus(), s(this, "open"));
	}
	onDialogClose(e) {
		if (e.target !== e.currentTarget) return;
		this.open &&= !1;
		let t = this.menu;
		t && (t.reset(), t.query = this.query), s(this, "close");
	}
	onSelect(e) {
		queueMicrotask(() => {
			e.defaultPrevented || this.close();
		});
	}
	has(e) {
		return !!a(this)?.querySelector(`:scope > [slot="${e}"]`);
	}
	render() {
		return e`<bk-dialog bare exportparts="dialog" heading=${this.label || this.i18n.t("commandPalette")} .open=${this.open}
        @open=${this.onDialogOpen} @close=${this.onDialogClose}>
      <bk-command-menu part="menu" autofocus exportparts="search, input, listbox, group, option, empty, footer"
          .items=${this.items} .search=${this.search} .query=${this.query} recent-key=${this.recentKey ?? t}
          .debounce=${this.debounce} .placeholder=${this.placeholder} .emptyText=${this.emptyText} @select=${this.onSelect}>
        ${this.has("empty") ? e`<slot name="empty" slot="empty"></slot>` : t}
        ${this.has("footer") ? e`<slot name="footer" slot="footer"></slot>` : t}
        <span class="hint" slot="hints"><bk-kbd size="sm" keys="Escape"></bk-kbd>${this.i18n.t("commandClose")}</span>
      </bk-command-menu>
    </bk-dialog>`;
	}
};
o("bk-command-palette", g);
export { g as BkCommandPalette, m as matchesQuery };
