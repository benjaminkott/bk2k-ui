import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/parts-BT-EPJbj.js";
import "./chunks/scope-23sozPUn.js";
import "./chunks/icons-shared-BTLH2kHh.js";
import "./chunks/hue-BPCeYutM.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-DCJuSjhR.js";
import "./chunks/options-DTquWO5D.js";
import { K as e, Q as a, Y as n, Z as r, _ as i, c, ct as o, it as s, t, tt as l } from "./chunks/base-DaKMC_vQ.js";
import { v as u } from "./chunks/state-C5jUTwtS.js";
import { F as d, M as f } from "./chunks/common-B4VP6NqQ.js";
import "./chunks/bk-dialog-DNlcxzam.js";
import { matchesQuery as p } from "./bk-command-menu.js";
// dist/i18n/parts/en/components/bk-command-palette.js
c("en", "components/bk-command-palette", {
	close: "Close",
	commandClose: "to close",
	commandPalette: "Command palette",
	dialog: "Dialog",
	menu: "Menu",
	openCommandPalette: "Open command palette"
});
// dist/components/bk-command-palette.js
var m = 0, h = class extends n {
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
	shortcutId = `command-palette-${++m}`;
	i18n = new t(this);
	unregister;
	stopShortcut;
	children$ = a(() => this.requestUpdate());
	constructor() {
		super(), this.open = !1, this.items = [], this.query = "", this.shortcut = "Mod+K", this.debounce = 150, this.label = "", this.placeholder = "", this.emptyText = "";
	}
	static styles = [i, o`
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
	async settling() {
		await this.dialogEl?.updateComplete, await this.menu?.updateComplete;
	}
	bindShortcut() {
		this.unbindShortcut(), this.shortcut && this.shortcut !== "none" && (this.unregister = d([{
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
		let a = (a) => e.has(a) && e.get(a) !== void 0;
		(a("shortcut") || a("label")) && this.bindShortcut();
	}
	onDialogOpen(e) {
		e.target === e.currentTarget && (this.menu?.focus(), u(this, "open"));
	}
	onDialogClose(e) {
		if (e.target !== e.currentTarget) return;
		this.open &&= !1;
		let a = this.menu;
		a && (a.reset(), a.query = this.query), u(this, "close");
	}
	onSelect(e) {
		queueMicrotask(() => {
			e.defaultPrevented || this.close();
		});
	}
	has(e) {
		return !!r(this)?.querySelector(`:scope > [slot="${e}"]`);
	}
	render() {
		return s`<bk-dialog bare sheet="never" exportparts="dialog" heading=${this.label || this.i18n.t("commandPalette")} .open=${this.open}
        @open=${this.onDialogOpen} @close=${this.onDialogClose}>
      <bk-command-menu part="menu" autofocus exportparts="search, input, listbox, group, option, description, image, empty, footer"
          .items=${this.items} .search=${this.search} .query=${this.query} recent-key=${this.recentKey ?? l}
          .debounce=${this.debounce} .placeholder=${this.placeholder} .emptyText=${this.emptyText} @select=${this.onSelect}>
        ${this.has("empty") ? s`<slot name="empty" slot="empty"></slot>` : l}
        ${this.has("footer") ? s`<slot name="footer" slot="footer"></slot>` : l}
        <span class="hint" slot="hints"><bk-kbd size="sm" keys="Escape"></bk-kbd>${this.i18n.t("commandClose")}</span>
      </bk-command-menu>
    </bk-dialog>`;
	}
};
e("bk-command-palette", h);
export { h as BkCommandPalette, p as matchesQuery };
