import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/slots-Cd1uug7b.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/scope-fis4cw54.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-button.js";
import "./chunks/layout-DFw2MQFo.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/drag-indicator-DBBsHP0I.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-BR7lDvXv.js";
import "./chunks/options-CZg-bIl-.js";
import "./chunks/scroll-CM_RS1CY.js";
import "./chunks/arrow-forward-BjmV60AD.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/search-JvoKTUkt.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { a as e, i, t as o } from "./chunks/define-C1_30Ewy.js";
import { r } from "./chunks/events-CslF_ewR.js";
import { c, l, t as s } from "./chunks/i18n-PfFKELlG.js";
import { t as d } from "./chunks/styles-BFPFCrrC.js";
import { _ as f, h } from "./chunks/shortcuts-YgZS8YMW.js";
import "./chunks/bk-dialog-CT-g3zNq.js";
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
}), c("components/bk-command-palette", { de: () => import("./chunks/bk-command-palette-CWShYL8x.js") });
// dist/components/bk-command-palette.js
var p = 0, g = class extends t {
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
	shortcutId = `command-palette-${++p}`;
	i18n = new s(this);
	unregister;
	stopShortcut;
	children$ = e(() => this.requestUpdate());
	constructor() {
		super(), this.open = !1, this.items = [], this.query = "", this.shortcut = "Mod+K", this.debounce = 150, this.label = "", this.placeholder = "", this.emptyText = "";
	}
	static styles = [d, u`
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
	toggle(a) {
		this.open = a ?? !this.open;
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
		let a = await super.getUpdateComplete();
		return await this.dialogEl?.updateComplete, await this.menu?.updateComplete, a;
	}
	bindShortcut() {
		this.unbindShortcut(), this.shortcut && this.shortcut !== "none" && (this.unregister = f([{
			id: this.shortcutId,
			keys: this.shortcut,
			label: this.label || this.i18n.t("openCommandPalette"),
			global: !0
		}]), this.stopShortcut = h(this.shortcutId, () => this.toggle()));
	}
	unbindShortcut() {
		this.stopShortcut?.(), this.unregister?.(), this.stopShortcut = this.unregister = void 0;
	}
	updated(a) {
		let n = (n) => a.has(n) && a.get(n) !== void 0;
		(n("shortcut") || n("label")) && this.bindShortcut();
	}
	onDialogOpen(a) {
		a.target === a.currentTarget && (this.menu?.focus(), r(this, "open"));
	}
	onDialogClose(a) {
		if (a.target !== a.currentTarget) return;
		this.open &&= !1;
		let n = this.menu;
		n && (n.reset(), n.query = this.query), r(this, "close");
	}
	onSelect(a) {
		queueMicrotask(() => {
			a.defaultPrevented || this.close();
		});
	}
	has(a) {
		return !!i(this)?.querySelector(`:scope > [slot="${a}"]`);
	}
	render() {
		return a`<bk-dialog bare sheet="never" exportparts="dialog" heading=${this.label || this.i18n.t("commandPalette")} .open=${this.open}
        @open=${this.onDialogOpen} @close=${this.onDialogClose}>
      <bk-command-menu part="menu" autofocus exportparts="search, input, listbox, group, option, description, image, empty, footer"
          .items=${this.items} .search=${this.search} .query=${this.query} recent-key=${this.recentKey ?? n}
          .debounce=${this.debounce} .placeholder=${this.placeholder} .emptyText=${this.emptyText} @select=${this.onSelect}>
        ${this.has("empty") ? a`<slot name="empty" slot="empty"></slot>` : n}
        ${this.has("footer") ? a`<slot name="footer" slot="footer"></slot>` : n}
        <span class="hint" slot="hints"><bk-kbd size="sm" keys="Escape"></bk-kbd>${this.i18n.t("commandClose")}</span>
      </bk-command-menu>
    </bk-dialog>`;
	}
};
o("bk-command-palette", g);
export { g as BkCommandPalette, m as matchesQuery };
