import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/slots-KrBbC9yh.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CYSs3Tkf.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/external-AspOV3Hn.js";
import "./chunks/menu-BTWBQt5u.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./bk-menu-label.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-BvAAyfAu.js";
import { n as a } from "./chunks/events-CslF_ewR.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BcvrIcOe.js";
import { t as l } from "./chunks/styles-DasXxGNe.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/folder-DscFqLxN.js";
// dist/i18n/parts/load/components/bk-folder-browser.js
s("en", "components/bk-folder-browser", {
	folderBrowserEmpty: "This folder contains no folders.",
	folderBrowserGoTo: "Go to {place}",
	folderBrowserList: "Folders in {folder}",
	folderBrowserPlaces: "Go to",
	folderBrowserTrail: "Current folder"
}), o("components/bk-folder-browser", { de: () => import("./chunks/bk-folder-browser-Dx3OzcoG.js") });
// dist/components/bk-folder-browser.js
function u(e) {
	let t = e.split(/[\\/]/).filter(Boolean);
	return e.includes("\\") ? t.map((e, n) => ({
		name: e,
		path: n === 0 ? `${e}\\` : t.slice(0, n + 1).join("\\")
	})) : [{
		name: "/",
		path: "/"
	}, ...t.map((e, n) => ({
		name: e,
		path: `/${t.slice(0, n + 1).join("/")}`
	}))];
}
var d = (e) => e.split(/[\\/]/).filter(Boolean).at(-1) ?? e, f = class extends n {
	static properties = {
		path: {},
		folders: { attribute: !1 },
		places: { attribute: !1 }
	};
	i18n = new c(this);
	constructor() {
		super(), this.path = "", this.folders = [], this.places = [];
	}
	go(e) {
		e && e !== this.path && a(this, "navigate", { path: e }, !0);
	}
	static styles = [l, r`
    :host { display: flex; flex-direction: column; gap: var(--bk-folder-browser-gap, var(--bk-space-1)); min-width: 0; min-height: 0; }
    /* The header and the empty text stand on the edge of the rows: the folder icons start at the padding of a row. */
    :host { --_bk-folder-browser-pi: var(--bk-folder-browser-padding-inline, var(--bk-row-pad-inline)); }
    .header {
      display: grid; gap: var(--bk-folder-browser-header-gap, var(--bk-space-2)); flex: none;
      padding-inline: var(--_bk-folder-browser-pi);
      padding-block-end: var(--bk-folder-browser-header-padding, var(--bk-space-2));
      border-block-end: var(--bk-border-width) solid var(--bk-folder-browser-divider, var(--bk-line));
    }
    .places { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-1); }
    .muted { color: var(--bk-folder-browser-muted, var(--bk-text-muted)); font-size: var(--bk-text-sm); }
    .empty { margin: 0; padding: var(--bk-space-3) var(--_bk-folder-browser-pi); color: var(--bk-folder-browser-muted, var(--bk-text-muted)); font-size: var(--bk-text-sm); }
    .scroll { flex: 1; min-height: 0; overflow: auto; }
  `];
	render() {
		let n = u(this.path), r = d(this.path) || this.path;
		return e`<div class="header" part="header">
        <bk-breadcrumbs label=${this.i18n.t("folderBrowserTrail")}>${n.map((t, r) => r < n.length - 1 ? e`<button type="button" @click=${() => this.go(t.path)}>${t.name}</button>` : e`<span>${t.name}</span>`)}</bk-breadcrumbs>
        ${this.places.length ? e`<div class="places"><span class="muted">${this.i18n.t("folderBrowserPlaces")}</span>
          ${this.places.map((t) => {
			let n = t.label || d(t.path) || t.path;
			return e`<bk-button variant="quiet" size="sm" icon=${t.icon || "folder"} title=${this.i18n.t("folderBrowserGoTo", { place: t.path })}
              ?disabled=${t.path === this.path} @click=${() => this.go(t.path)}>${n}</bk-button>`;
		})}</div>` : t}
      </div>
      <div class="scroll">${this.folders.length ? e`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: r })}
          @select=${(e) => this.go(e.detail.value)}>
          ${this.folders.map((t) => e`<bk-menu-item value=${t.path} title=${t.path} icon="folder">${t.name}
            <bk-icon slot="end" name="chevron-right"></bk-icon></bk-menu-item>`)}
        </bk-menu-list>` : e`<p class="empty"><slot name="empty">${this.i18n.t("folderBrowserEmpty")}</slot></p>`}</div>`;
	}
};
i("bk-folder-browser", f);
export { f as BkFolderBrowser, u as pathSteps };
