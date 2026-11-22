import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { n as a } from "./chunks/events-DQ4e9cPN.js";
import { t as o } from "./chunks/i18n-1ETkcsDi.js";
import { t as s } from "./chunks/styles-DGcyDZbc.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";
// dist/components/bk-folder-browser.js
function c(e) {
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
var l = (e) => e.split(/[\\/]/).filter(Boolean).at(-1) ?? e, u = class extends e {
	static properties = {
		path: {},
		folders: { attribute: !1 },
		places: { attribute: !1 }
	};
	i18n = new o(this);
	constructor() {
		super(), this.path = "", this.folders = [], this.places = [];
	}
	go(e) {
		e && e !== this.path && a(this, "navigate", { path: e }, !0);
	}
	static styles = [s, t`
    :host { display: flex; flex-direction: column; gap: var(--bk-folder-browser-gap, var(--bk-space-1)); min-width: 0; min-height: 0; }
    .header {
      display: grid; gap: var(--bk-folder-browser-gap, var(--bk-space-1)); flex: none;
      padding-block-end: var(--bk-folder-browser-header-padding, var(--bk-space-2));
      border-block-end: var(--bk-border-width) solid var(--bk-folder-browser-divider, var(--bk-line));
    }
    .places { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-1); }
    .muted { padding-inline: var(--bk-space-1-5); color: var(--bk-folder-browser-muted, var(--bk-text-muted)); font-size: var(--bk-text-sm); }
    .empty { margin: 0; padding: var(--bk-space-2); color: var(--bk-folder-browser-muted, var(--bk-text-muted)); font-size: var(--bk-text-sm); }
    .scroll { flex: 1; min-height: 0; overflow: auto; }
  `];
	render() {
		let e = c(this.path), t = l(this.path) || this.path;
		return n`<div class="header" part="header">
        <bk-breadcrumbs label=${this.i18n.t("folderBrowserTrail")}>${e.map((t, r) => r < e.length - 1 ? n`<button type="button" @click=${() => this.go(t.path)}>${t.name}</button>` : n`<span>${t.name}</span>`)}</bk-breadcrumbs>
        ${this.places.length ? n`<div class="places"><span class="muted">${this.i18n.t("folderBrowserPlaces")}</span>
          ${this.places.map((e) => {
			let t = e.label || l(e.path) || e.path;
			return n`<bk-button variant="quiet" size="sm" icon=${e.icon || "folder"} title=${this.i18n.t("folderBrowserGoTo", { place: e.path })}
              ?disabled=${e.path === this.path} @click=${() => this.go(e.path)}>${t}</bk-button>`;
		})}</div>` : r}
      </div>
      <div class="scroll">${this.folders.length ? n`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: t })}
          @select=${(e) => this.go(e.detail.value)}>
          ${this.folders.map((e) => n`<bk-menu-item value=${e.path} title=${e.path} icon="folder">${e.name}
            <bk-icon slot="end" name="chevron-right"></bk-icon></bk-menu-item>`)}
        </bk-menu-list>` : n`<p class="empty"><slot name="empty">${this.i18n.t("folderBrowserEmpty")}</slot></p>`}</div>`;
	}
};
i("bk-folder-browser", u);
export { u as BkFolderBrowser, c as pathSteps };
