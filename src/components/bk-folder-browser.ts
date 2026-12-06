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
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-right.js";
import "../icons/set/folder.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-folder-browser.js";
import "#bk/i18n/parts/de/components/bk-folder-browser.js";
import "#bk/i18n/parts/load/components/bk-folder-browser.js";
// end of texts

/** A subfolder of the current folder. */
export interface FolderBrowserFolder {
  name: string;
  path: string;
}

/** A starting point to jump to: a home folder, a drive. */
export interface FolderBrowserPlace {
  path: string;
  /** Text of the button (default the last step of the path). */
  label?: string;
  /** Icon name (default `folder`). */
  icon?: string;
}

/** Detail of the `navigate` event. */
export interface FolderBrowserNavigateDetail {
  path: string;
}

/**
 * The steps of a path, each with the path up to it. A path with a backslash is a Windows path
 * (`C:\Users\me` → `C:\`, `C:\Users`, `C:\Users\me`); any other path starts at `/`.
 */
export function pathSteps(path: string): { name: string; path: string }[] {
  const parts = path.split(/[\\/]/).filter(Boolean);
  if (!path.includes("\\")) return [{ name: "/", path: "/" }, ...parts.map((name, i) => ({ name, path: `/${parts.slice(0, i + 1).join("/")}` }))];
  return parts.map((name, i) => ({ name, path: i === 0 ? `${name}\\` : parts.slice(0, i + 1).join("\\") }));
}

/** The last step of a path: its folder's name. */
const lastStep = (path: string) => path.split(/[\\/]/).filter(Boolean).at(-1) ?? path;

/**
 * Navigates a folder tree: the trail of the current folder, places to jump to (home folders,
 * drives) and the subfolders of the current folder. Content: it draws no surface and calls no
 * server. Put it in a container with a height (a `<bk-surface>` in a dialog). The list scrolls in the container.
 *
 * ```html
 * <bk-folder-browser path="/home/me/projects" .folders=${dirs} .places=${[{ path: "/home/me", icon: "home" }]}
 *   @navigate=${(e) => load(e.detail.path)}></bk-folder-browser>
 * ```
 *
 * - **The app manages the tree.** A press on a step of the trail, a place or a subfolder fires a
 *   cancelable `navigate` with `{ path }`. The element changes nothing itself. The app loads that
 *   folder and sets `path` and `folders`.
 * - The trail is a `<bk-breadcrumbs>` of buttons. The current folder is its last step. Paths with a
 *   backslash are Windows paths (`C:\Users`), other paths start at `/` (see `pathSteps()`).
 * - The subfolders are a `<bk-menu-list>`: ↑/↓ move to the previous or next subfolder, Enter opens it. When there are no
 *   subfolders, the `empty` slot shows (default: the i18n `folderBrowserEmpty`).
 * - A place whose path is the current folder is disabled.
 *
 * i18n keys: `folderBrowserTrail`, `folderBrowserPlaces`, `folderBrowserGoTo`, `folderBrowserList`,
 * `folderBrowserEmpty`.
 *
 * @slot empty - Shown instead of the list when the folder has no subfolders.
 * @csspart header - The trail and the places above the list.
 * @csspart list - The list of subfolders.
 * @cssprop --bk-folder-browser-gap - Space between the header and the list (default --bk-space-1).
 * @cssprop --bk-folder-browser-header-gap - Space between the trail and the places (default --bk-space-2).
 * @cssprop --bk-folder-browser-padding-inline - Inline padding of the header and the empty text, the edge of the rows (default --bk-row-pad-inline, the inline padding of a menu row).
 * @cssprop --bk-folder-browser-divider - Line between the header and the list (default --bk-line).
 * @cssprop --bk-folder-browser-header-padding - Space under the header, above its line (default --bk-space-2).
 * @cssprop --bk-folder-browser-muted - Colour of the "Go to" label and the empty text (default --bk-text-muted).
 * @fires {CustomEvent<FolderBrowserNavigateDetail>} navigate - The user opens a folder (a step of the trail, a place, a subfolder); `detail` is `{ path }`. Cancelable, bubbles.
 *
 * @tag bk-folder-browser
 * @a11y The path is a `<bk-breadcrumbs>` of buttons with a name. The folders are a `<bk-menu-list>` with the keyboard of that element; its name states the folder that shows.
 */
export class BkFolderBrowser extends LitElement {
  static properties = {
    path: {},
    folders: { attribute: false },
    places: { attribute: false },
  };

  /** The current folder. */
  declare path: string;
  /** Its subfolders. */
  declare folders: FolderBrowserFolder[];
  /** Places to jump to. */
  declare places: FolderBrowserPlace[];

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.path = "";
    this.folders = [];
    this.places = [];
  }

  private go(path: string) {
    if (path && path !== this.path) emitDetail<FolderBrowserNavigateDetail>(this, "navigate", { path }, true);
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
        <bk-breadcrumbs label=${this.i18n.t("folderBrowserTrail")}>${steps.map((s, i) => i < steps.length - 1
          ? html`<button type="button" @click=${() => this.go(s.path)}>${s.name}</button>`
          : html`<span>${s.name}</span>`)}</bk-breadcrumbs>
        ${this.places.length ? html`<div class="places"><span class="muted">${this.i18n.t("folderBrowserPlaces")}</span>
          ${this.places.map((p) => {
            const label = p.label || lastStep(p.path) || p.path;
            return html`<bk-button variant="quiet" size="sm" icon=${p.icon || "folder"} title=${this.i18n.t("folderBrowserGoTo", { place: p.path })}
              ?disabled=${p.path === this.path} @click=${() => this.go(p.path)}>${label}</bk-button>`;
          })}</div>` : nothing}
      </div>
      <div class="scroll">${this.folders.length ? html`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: here })}
          @select=${(e: CustomEvent<{ value: string }>) => this.go(e.detail.value)}>
          ${this.folders.map((f) => html`<bk-menu-item value=${f.path} title=${f.path} icon="folder">${f.name}
            <bk-icon slot="end" name="chevron-right"></bk-icon></bk-menu-item>`)}
        </bk-menu-list>`
        : html`<p class="empty"><slot name="empty">${this.i18n.t("folderBrowserEmpty")}</slot></p>`}</div>`;
  }
}

define("bk-folder-browser", BkFolderBrowser);

declare global {
  interface HTMLElementTagNameMap { "bk-folder-browser": BkFolderBrowser; }
}
