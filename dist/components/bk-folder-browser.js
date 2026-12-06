import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";
import "../icons/set/chevron-right.js";
import "../icons/set/folder.js";
import "#bk/i18n/parts/en/components/bk-folder-browser.js";
import "#bk/i18n/parts/de/components/bk-folder-browser.js";
import "#bk/i18n/parts/load/components/bk-folder-browser.js";
function pathSteps(path) {
  const parts = path.split(/[\\/]/).filter(Boolean);
  if (!path.includes("\\"))
    return [{ name: "/", path: "/" }, ...parts.map((name, i) => ({ name, path: `/${parts.slice(0, i + 1).join("/")}` }))];
  return parts.map((name, i) => ({ name, path: i === 0 ? `${name}\\` : parts.slice(0, i + 1).join("\\") }));
}
const lastStep = (path) => path.split(/[\\/]/).filter(Boolean).at(-1) ?? path;
class BkFolderBrowser extends LitElement {
  static properties = {
    path: {},
    folders: { attribute: false },
    places: { attribute: false }
  };
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.path = "";
    this.folders = [];
    this.places = [];
  }
  go(path) {
    if (path && path !== this.path)
      emitDetail(this, "navigate", { path }, true);
  }
  static styles = [base, css`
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
    const steps = pathSteps(this.path);
    const here = lastStep(this.path) || this.path;
    return html`<div class="header" part="header">
        <bk-breadcrumbs label=${this.i18n.t("folderBrowserTrail")}>${steps.map((s, i) => i < steps.length - 1 ? html`<button type="button" @click=${() => this.go(s.path)}>${s.name}</button>` : html`<span>${s.name}</span>`)}</bk-breadcrumbs>
        ${this.places.length ? html`<div class="places"><span class="muted">${this.i18n.t("folderBrowserPlaces")}</span>
          ${this.places.map((p) => {
      const label = p.label || lastStep(p.path) || p.path;
      return html`<bk-button variant="quiet" size="sm" icon=${p.icon || "folder"} title=${this.i18n.t("folderBrowserGoTo", { place: p.path })}
              ?disabled=${p.path === this.path} @click=${() => this.go(p.path)}>${label}</bk-button>`;
    })}</div>` : nothing}
      </div>
      <div class="scroll">${this.folders.length ? html`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: here })}
          @select=${(e) => this.go(e.detail.value)}>
          ${this.folders.map((f) => html`<bk-menu-item value=${f.path} title=${f.path} icon="folder">${f.name}
            <bk-icon slot="end" name="chevron-right"></bk-icon></bk-menu-item>`)}
        </bk-menu-list>` : html`<p class="empty"><slot name="empty">${this.i18n.t("folderBrowserEmpty")}</slot></p>`}</div>`;
  }
}
define("bk-folder-browser", BkFolderBrowser);
export {
  BkFolderBrowser,
  pathSteps
};
//# sourceMappingURL=bk-folder-browser.js.map
