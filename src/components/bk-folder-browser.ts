import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { live } from "lit/directives/live.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LateLoad, lateLoads } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-folder-browser.js";
import { markMatches, matchRanges } from "../internal/match.js";
import { LoadingController } from "../internal/loading.js";
import { LocalizeController } from "../i18n.js";
import { isApplePlatform, matchesKeys } from "../shortcuts.js";
import { breakpointStep } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { base } from "../internal/styles.js";
import type { BkInputText } from "./bk-input-text.js";
import type { BkMenuItem } from "./bk-menu-item.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";
import "./bk-tooltip.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-up.js";
import "../icons/set/check.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-right.js";
import "../icons/set/create-new-folder.js";
import "../icons/set/folder.js";
import "../icons/set/hard-drive.js";
import "../icons/set/more-horiz.js";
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

/** Detail of the `pick` event. */
export interface FolderBrowserPickDetail {
  path: string;
}

/** Detail of the `create` event. */
export interface FolderBrowserCreateDetail {
  /** The name of the new folder. */
  name: string;
  /** The folder that contains the new folder: the current `path`. */
  parent: string;
  /** The path of the new folder: `parent`, the separator of the path and `name`. */
  path: string;
  /** Call it when the app has created the folder (no argument) or cannot create it (an error message for the field). */
  done(error?: string): void;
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

/** The path of the folder `name` in `parent`, with the separator of `parent` (`/home` → `/home/x`, `C:\` → `C:\x`). */
export function joinPath(parent: string, name: string): string {
  const sep = parent.includes("\\") ? "\\" : "/";
  return parent.endsWith(sep) ? `${parent}${name}` : `${parent}${sep}${name}`;
}

/** The last step of a path: its folder's name. */
const lastStep = (path: string) => path.split(/[\\/]/).filter(Boolean).at(-1) ?? path;

/** The most steps that the trail shows. A deeper path puts the steps between the first and the last step in a menu. */
const TRAIL_MAX = 4;

/** The key combination that picks the focused subfolder. */
const PICK_KEYS = "Mod+Enter";

/** The key combination that opens the parent folder: as in the file manager of the platform. */
const UP_KEYS = isApplePlatform() ? "Mod+ArrowUp" : "Alt+ArrowUp";

const placesParts = new LateLoad(lateParts, "bk-menu");
const createParts = new LateLoad(lateParts, "bk-input-text", "bk-spinner");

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
 * - The header is one row: the trail, then the buttons of the options below. With `places`, the first step of the trail
 *   (the root or the drive) is the "Go to" menu: the first step, then the places.
 * - The trail stays on one row (`<bk-breadcrumbs nowrap>`). A path of more than four steps shows the first step, a menu
 *   of the steps between it and the current folder, the parent folder and the current folder. Below
 *   `--bk-breakpoint-sm`, the trail hides the parent folder. A long name ends with an ellipsis. A tooltip shows the full path of each step.
 *   The trail is a `<bk-breadcrumbs>` of buttons. The current folder is its last step. Paths with a
 *   backslash are Windows paths (`C:\Users`), other paths start at `/` (see `pathSteps()`).
 * - The first step and the places are radio items of a `<bk-menu>`. The item of the current folder is checked.
 * - The subfolders are a `<bk-menu-list>`: ↑/↓ move to the previous or next subfolder, Enter opens it. The first row
 *   opens the parent folder ("Up to …"; not at the root and not with a `filter`). Alt+↑ (⌘+↑ on a Mac) opens it too. When there are no
 *   subfolders, the `empty` slot shows (default: the i18n `folderBrowserEmpty`, or `folderBrowserNoMatches` with a `filter`).
 * - **`filter`** shows only the subfolders whose name contains every word of it. Case and accents do not count, and
 *   the list marks the match. The app sets it, for example from a field above the element.
 * - **`pickable`** lets the user choose a subfolder for the app: the check at the end of a row (or Ctrl+Enter, ⌘+Enter on
 *   a Mac) picks that subfolder. The element fires a cancelable `pick` with `{ path }`. The app uses the folder; the
 *   element changes nothing. To use the current folder, the app reads `path` in its own button, for example
 *   "Use this folder" in the footer of a dialog.
 * - **`creatable`** adds the button "New folder" to the header. It opens a row with a name field above the list.
 *   Enter confirms the name; Escape, or a blur while the field is empty, closes the row. With a `filter` that no
 *   subfolder has as its name, the first row of the list is "Create folder {name}". The element checks the name:
 *   it rejects an empty name, `.`, `..` and a name with `/` or `\`, shows the error in the field and fires nothing.
 *   Then it fires `create` with `{ name, parent, path, done }` and shows the row as busy. The app creates the folder
 *   and calls `done()`: the row closes. `done("message")` keeps the row open and shows the message as the error of the
 *   field. The app then navigates to the new folder or picks it, as it wants. Without `creatable`, the element has no
 *   create button, no create row and never fires `create`.
 *
 * i18n keys: `folderBrowserTrail`, `folderBrowserPlaces`, `folderBrowserList`, `folderBrowserEmpty`,
 * `folderBrowserNoMatches`, `folderBrowserPickItem`, `folderBrowserNew`, `folderBrowserName`,
 * `folderBrowserCreate`, `folderBrowserCreating`, `folderBrowserNameEmpty`, `folderBrowserNameDots`,
 * `folderBrowserNameSlash`.
 *
 * @slot empty - Shown instead of the list when the folder has no subfolders, or none matches the `filter`.
 * @csspart header - The trail, the places and the buttons above the list.
 * @csspart list - The list of subfolders.
 * @csspart create - The row with the name field of a new folder.
 * @cssprop --bk-folder-browser-gap - Space between the header and the list (default --bk-space-1).
 * @cssprop --bk-folder-browser-header-gap - Space between the trail and the buttons in the header (default --bk-space-2).
 * @cssprop --bk-folder-browser-padding-inline - Inline padding of the header and the empty text, the edge of the rows (default --bk-row-pad-inline, the inline padding of a menu row).
 * @cssprop --bk-folder-browser-divider - Line between the header and the list (default --bk-line).
 * @cssprop --bk-folder-browser-header-padding - Space under the header, above its line (default --bk-space-1).
 * @cssprop --bk-folder-browser-muted - Colour of the empty text (default --bk-text-muted).
 * @cssprop --bk-folder-browser-match-color - Colour of the text that matches the `filter` (default --bk-accent-text).
 * @cssprop --bk-folder-browser-match-weight - Weight of the text that matches the `filter` (default --bk-weight-semibold).
 * @cssprop --bk-folder-browser-pick-size - Size of the pick button at the end of a row (default --bk-space-6).
 * @cssprop --bk-folder-browser-pick-fg - Colour of the pick button (default --bk-text-muted).
 * @cssprop --bk-folder-browser-pick-hover-bg - Background of the hovered pick button (default --bk-hover).
 * @cssprop --bk-folder-browser-create-padding - Padding of the row with the name field (default --bk-space-1 block, the edge of the rows inline).
 * @fires {CustomEvent<FolderBrowserNavigateDetail>} navigate - The user opens a folder (a step of the trail, a place, a subfolder); `detail` is `{ path }`. Cancelable, bubbles, composed.
 * @fires {CustomEvent<FolderBrowserPickDetail>} pick - With `pickable`: the user picks the current folder or a subfolder; `detail` is `{ path }`. Cancelable, bubbles, composed.
 * @fires {CustomEvent<FolderBrowserCreateDetail>} create - With `creatable`: the user confirms the name of a new folder; `detail` is `{ name, parent, path, done }`. Bubbles, composed. Call `detail.done()` when the folder exists, `detail.done(message)` when it cannot.
 * @keyboard ↑, ↓ - Move to the previous or next subfolder.
 * @keyboard Enter - Open the focused subfolder (fires `navigate`). In the name field: confirm the name.
 * @keyboard Mod + Enter - With `pickable`: pick the focused subfolder (fires `pick`). Mod is ⌘ on a Mac and Ctrl on other systems.
 * @keyboard Alt + ArrowUp - Open the parent folder (fires `navigate`). ⌘ + ↑ on a Mac.
 * @keyboard Escape - In the name field: close the row of the new folder.
 *
 * @tag bk-folder-browser
 * @a11y The path is a `<bk-breadcrumbs>` of buttons with a name. With `places`, the first step of the trail is a menu button ("Go to") that contains the first step and the places. A deep path has a menu button for its hidden steps. Each step has a tooltip with its full path. The folders are a `<bk-menu-list>` with the keyboard of that element; its name states the folder that shows. With `pickable`, each row has `aria-keyshortcuts` for its pick key; the check at its end is a pointer target only, as a menu item cannot contain a control. The name field of a new folder has a name and is busy (`aria-busy`) while the app creates the folder.
 */
export class BkFolderBrowser extends LitElement {
  static properties = {
    path: {},
    folders: { attribute: false, hasChanged: dataChanged },
    places: { attribute: false, hasChanged: dataChanged },
    filter: {},
    creatable: { type: Boolean },
    pickable: { type: Boolean },
    creating: { state: true },
    draft: { state: true },
    busy: { state: true },
    nameError: { state: true },
    narrow: { state: true },
  };

  /** The current folder. */
  declare path: string;
  /** Its subfolders. */
  declare folders: FolderBrowserFolder[];
  /** Places to jump to. */
  declare places: FolderBrowserPlace[];
  /** Shows only the subfolders whose name contains this text. */
  declare filter: string;
  /** Lets the user create a folder in the current folder (fires `create`). */
  declare creatable: boolean;
  /** Lets the user pick the current folder or a subfolder (fires `pick`). */
  declare pickable: boolean;

  /** The row of a new folder is open. */
  private declare creating: boolean;
  /** The name in the field of the new folder. */
  private declare draft: string;
  /** The app creates the folder: the row waits for `done()`. */
  private declare busy: boolean;
  /** The error of the name field. */
  private declare nameError: string;
  /** The element is narrower than --bk-breakpoint-sm: a deep trail hides the parent folder. */
  private declare narrow: boolean;

  private i18n = new LocalizeController(this);
  private loader = new LoadingController(this);
  /** Each `create` gets a new number; a `done()` of an older one does nothing. */
  private request = 0;
  /** The width in px of --bk-breakpoint-sm, read once on connect. */
  private narrowBelow = 0;
  private sizer = resizeObserver(([entry]) => {
    const narrow = entry.contentRect.width < this.narrowBelow;
    if (narrow !== this.narrow) this.narrow = narrow;
  });

  constructor() {
    super();
    this.path = "";
    this.folders = [];
    this.places = [];
    this.filter = "";
    this.creatable = false;
    this.pickable = false;
    this.creating = false;
    this.draft = "";
    this.busy = false;
    this.nameError = "";
    this.narrow = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.narrowBelow = breakpointStep(this, "sm", 480);
    this.sizer.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizer.disconnect();
  }

  /** Opens the row of a new folder with the name field (with `creatable`). `name` fills the field. */
  startCreate(name = "") {
    if (!this.creatable || this.busy) return;
    this.creating = true;
    this.draft = name;
    this.nameError = "";
    void this.updateComplete.then(() => this.nameField?.focus());
  }

  /** Closes the row of a new folder. */
  cancelCreate() {
    this.request++;
    this.creating = false;
    this.busy = false;
    this.draft = "";
    this.nameError = "";
  }

  private get nameField() {
    return this.renderRoot?.querySelector<BkInputText>(".create bk-input-text") ?? null;
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("path") && this.hasUpdated && this.creating) this.cancelCreate();
    if (changed.has("creatable") && !this.creatable && this.creating) this.cancelCreate();
    this.loader.set(this.busy);
    if (this.needsMenu) void placesParts.start();
    if (this.creatable) void createParts.start();
  }

  /** The header shows a menu: the places, or the hidden steps of a deep path. */
  private get needsMenu() {
    return this.places.length > 0 || pathSteps(this.path).length > TRAIL_MAX;
  }

  /** `updateComplete` includes the load of the menu of the places and of the name field. */
  protected async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    await lateLoads(this.needsMenu && placesParts.start(), this.creatable && createParts.start());
    return result;
  }

  private go(path: string) {
    if (path && path !== this.path) emitDetail<FolderBrowserNavigateDetail>(this, "navigate", { path }, true);
  }

  private pick(path: string) {
    if (this.pickable && path) emitDetail<FolderBrowserPickDetail>(this, "pick", { path }, true);
  }

  /** Checks the name; fires `create` and waits for `done()` when it is valid. */
  private confirm(raw: string) {
    if (!this.creatable || this.busy) return;
    const name = raw.trim();
    this.draft = raw;
    const error = !name ? "folderBrowserNameEmpty" : name === "." || name === ".." ? "folderBrowserNameDots" : /[\\/]/.test(name) ? "folderBrowserNameSlash" : "";
    if (error) {
      this.nameError = this.i18n.t(error);
      this.nameField?.focus();
      return;
    }
    this.nameError = "";
    this.busy = true;
    const id = ++this.request;
    const parent = this.path;
    const done = (message?: string) => {
      if (id !== this.request) return;
      this.request++;
      this.busy = false;
      if (message) {
        this.nameError = message;
        void this.updateComplete.then(() => this.nameField?.focus());
        return;
      }
      const hadFocus = this.matches(":focus-within");
      this.creating = false;
      this.draft = "";
      if (hadFocus) void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(".new")?.focus());
    };
    emitDetail<FolderBrowserCreateDetail>(this, "create", { name, parent, path: joinPath(parent, name), done });
  }

  private onNameKeydown = (e: KeyboardEvent) => {
    if (e.isComposing) return;
    if (e.key === "Enter") {
      e.preventDefault();
      this.confirm((e.currentTarget as BkInputText).value);
    } else if (e.key === "Escape") {
      // The row closes; a dialog around the element stays open.
      e.preventDefault();
      e.stopPropagation();
      if (this.busy) return;
      this.cancelCreate();
      void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(".new")?.focus());
    }
  };

  private onNameInput = (e: Event) => {
    this.draft = (e.currentTarget as BkInputText).value;
    if (this.nameError) this.nameError = "";
  };

  private onNameBlur = (e: FocusEvent) => {
    const field = e.currentTarget as BkInputText;
    if (!this.busy && !field.value.trim() && !(e.relatedTarget && field.contains(e.relatedTarget as Node))) this.cancelCreate();
  };

  private onListSelect = (e: CustomEvent<{ value: string; item: BkMenuItem }>) => {
    e.stopPropagation();
    if (e.detail.item.hasAttribute("data-create")) this.startCreateAndConfirm(this.filter.trim());
    else if (e.detail.item.hasAttribute("data-up")) this.goUp();
    else this.go(e.detail.value);
  };

  /** The row "Create folder {name}": the name field shows the name, and the element confirms it at once. */
  private startCreateAndConfirm(name: string) {
    this.startCreate(name);
    void this.updateComplete.then(() => this.confirm(name));
  }

  /** The parent folder of the current folder, or "" at the root of a path. */
  private get parentPath() {
    const steps = pathSteps(this.path);
    return steps.length > 1 ? steps[steps.length - 2].path : "";
  }

  /** Opens the parent folder (fires `navigate`). */
  private goUp() {
    if (this.parentPath) this.go(this.parentPath);
  }

  /**
   * Alt+↑ (⌘+↑ on a Mac) opens the parent folder. Mod+Enter on a subfolder picks it. It runs before the list, which
   * would open the folder on Enter.
   */
  private onListKeydown = (e: KeyboardEvent) => {
    if (matchesKeys(e, UP_KEYS) && this.parentPath) {
      e.preventDefault();
      e.stopPropagation();
      this.goUp();
      return;
    }
    if (!this.pickable || !matchesKeys(e, PICK_KEYS)) return;
    const item = (e.target as Element).closest?.("bk-menu-item");
    if (!item || item.hasAttribute("data-create")) return;
    e.preventDefault();
    e.stopPropagation();
    // The row of the parent folder cannot be picked: the pick key does nothing there.
    if (!item.hasAttribute("data-up")) this.pick(item.value);
  };

  private onPlaceSelect = (e: CustomEvent<{ value: string }>) => {
    e.stopPropagation();
    this.go(e.detail.value);
    // A cancelled `navigate` leaves the path: the check returns to the item of the current folder.
    this.requestUpdate();
  };

  private onPickClick(e: MouseEvent, path: string) {
    // The check is not the row: the click does not open the folder.
    e.preventDefault();
    e.stopPropagation();
    this.pick(path);
  }

  static styles = [base, css`
    :host { display: flex; flex-direction: column; gap: var(--bk-folder-browser-gap, var(--bk-space-1)); min-width: 0; min-height: 0; }
    /* The header and the empty text stand on the edge of the rows: the folder icons start at the padding of a row. */
    :host { --_bk-folder-browser-pi: var(--bk-folder-browser-padding-inline, var(--bk-row-pad-inline)); }
    .header {
      display: flex; align-items: center; gap: var(--bk-folder-browser-header-gap, var(--bk-space-2)); flex: none;
      padding-inline: var(--_bk-folder-browser-pi);
      padding-block-end: var(--bk-folder-browser-header-padding, var(--bk-space-1));
      border-block-end: var(--bk-border-width) solid var(--bk-folder-browser-divider, var(--bk-line));
    }
    /* The buttons stay on the first row; a long trail wraps its steps. */
    .header bk-breadcrumbs { flex: 1 1 0; min-width: 0; }
    /* The root step and the menu of the hidden steps: an icon in the line of the trail. The root icon starts on the axis
       of the folder icons of the rows. The hit area extends to a full target. */
    .root, .icon-step {
      display: inline-flex; align-items: center; justify-content: center; vertical-align: top; position: relative;
      flex: none; overflow: visible; min-block-size: var(--bk-target-min); border-radius: var(--bk-radius-sm); --bk-icon-size: var(--bk-icon-sm);
    }
    .root::before, .icon-step::before, .places-trigger::before { content: ""; position: absolute; inset-block: 0; inset-inline: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .hidden-steps, .places { flex: none; overflow: visible; display: inline-flex; align-items: center; vertical-align: top; }
    /* The "Go to" menu: the first step and a caret. The first step stays on the axis of the folder icons. */
    .places-trigger {
      display: inline-flex; align-items: center; gap: var(--bk-space-0); vertical-align: top; position: relative;
      min-block-size: var(--bk-target-min); margin: 0; padding: 0; border: 0; background: none; cursor: pointer;
      font: inherit; color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); border-radius: var(--bk-radius-sm); --bk-icon-size: var(--bk-icon-sm);
    }
    .places-trigger .caret { --bk-icon-size: var(--bk-icon-xs, var(--bk-icon-sm)); }
    @media (hover: hover) { .places-trigger:hover { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); } }
    .places-trigger:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Without the parent folder, the current folder is the only step with text: it fills the rest of the row. */
    .fill { flex-shrink: 1; max-inline-size: none; }
    .icon-step {
      margin: 0; padding: 0; border: 0; background: none; cursor: pointer;
      color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); inline-size: var(--bk-icon-sm);
    }
    @media (hover: hover) { .icon-step:hover { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); background: var(--bk-hover); } }
    .icon-step:active { background: var(--bk-pressed); }
    .icon-step:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .hidden-steps:not(:defined) > :not([slot="trigger"]) { display: none; }
    .tools { flex: none; display: flex; align-items: center; gap: var(--bk-space-1); }
    /* The icon of the last ghost button ends on the axis of the chevrons of the rows. A soft button keeps its box on the edge. */
    .tools > .new:last-child {
      margin-inline-end: round(calc((var(--bk-control-icon-sm) - var(--bk-button-height-sm, var(--bk-control-sm))) / 2), 1px);
    }
    /* The menu of the places loads late; its trigger shows at once. */
    bk-menu:not(:defined) > :not([slot="trigger"]) { display: none; }
    .empty { margin: 0; padding: var(--bk-space-3) var(--_bk-folder-browser-pi); color: var(--bk-folder-browser-muted, var(--bk-text-muted)); font-size: var(--bk-text-sm); }
    .scroll { flex: 1 1 auto; min-height: 0; overflow: auto; }
    .create {
      display: flex; align-items: start; gap: var(--bk-row-gap);
      padding: var(--bk-folder-browser-create-padding, var(--bk-space-1) var(--_bk-folder-browser-pi));
    }
    /* The folder icon of the row is on the axis of the icons of the rows, centred on the field. */
    .create > bk-icon {
      flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-sm);
      margin-block-start: round(calc((var(--bk-control-sm) - var(--bk-icon-sm)) / 2), 1px);
    }
    .create bk-input-text { flex: 1; min-width: 0; --bk-field-width: 100%; }
    .create bk-input-text:not(:defined) { display: none; }
    mark {
      background: none; color: var(--bk-folder-browser-match-color, var(--bk-accent-text));
      font-weight: var(--bk-folder-browser-match-weight, var(--bk-weight-semibold));
    }
    /* The pick button: a pointer target at the end of the row. The row keeps its height. */
    .pick {
      flex: none; display: inline-grid; place-items: center; position: relative;
      inline-size: var(--bk-folder-browser-pick-size, var(--bk-space-6)); block-size: var(--bk-folder-browser-pick-size, var(--bk-space-6));
      margin-block: calc(-1 * var(--bk-space-1)); border-radius: var(--bk-radius-sm);
      color: var(--bk-folder-browser-pick-fg, var(--bk-text-muted)); cursor: pointer;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .pick bk-icon { color: inherit; --bk-icon-size: var(--bk-icon-sm); }
    .pick::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (hover: hover) { .pick:hover { background: var(--bk-folder-browser-pick-hover-bg, var(--bk-hover)); color: var(--bk-text); } }
    .pick:active { background: var(--bk-pressed); }
    .end { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    .chevron { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-sm); }
    :host(:dir(rtl)) .chevron { scale: -1 1; }
    @media (forced-colors: active) { mark { color: Highlight; } }
  `];

  /**
   * The steps of the trail. A deep path shows the first step, a menu of the steps between it and the current folder,
   * the parent folder and the current folder. A narrow element (below --bk-breakpoint-sm) hides the parent folder: the
   * menu contains it.
   */
  private renderTrail() {
    const steps = pathSteps(this.path);
    const last = steps.length - 1;
    // Each step shows its full path in a tooltip: a long name ends with an ellipsis.
    const tips: unknown[] = [];
    const step = (s: { name: string; path: string }, i: number, cls = "") => {
      // The root "/" is an icon with a name: a slash alone is a target of a few pixels and sits low in the line.
      const root = s.path === "/";
      const label = root ? this.i18n.t("folderBrowserRoot") : s.name;
      const content = root ? html`<bk-icon name="hard-drive"></bk-icon>` : s.name;
      tips.push(html`<bk-tooltip for=${`step-${i}`} content=${s.path}></bk-tooltip>`);
      return i === last
        ? html`<span id=${`step-${i}`} class=${root ? "root" : cls} role=${root ? "img" : nothing} aria-label=${root ? label : nothing}>${content}</span>`
        : html`<button id=${`step-${i}`} type="button" class=${root ? "root" : ""} aria-label=${root ? label : nothing}
            @click=${() => this.go(s.path)}>${content}</button>`;
    };
    // With places, the first step (the root or the drive) is the "Go to" menu: the first step, then the places. The root
    // icon has the name "Go to"; a drive keeps its visible name, and the tooltip describes it with "Go to".
    const first = (s: { name: string; path: string }) => {
      if (!this.places.length) return step(s, 0);
      const root = s.path === "/";
      const name = root ? this.i18n.t("folderBrowserRoot") : s.name;
      const label = this.i18n.t("folderBrowserPlaces");
      tips.push(html`<bk-tooltip for="step-0" content=${label}></bk-tooltip>`);
      return html`<bk-menu class="places" label=${label} @select=${this.onPlaceSelect}>
        <button id="step-0" slot="trigger" type="button" class="places-trigger" aria-label=${root ? label : nothing}>${root
          ? html`<bk-icon name="hard-drive"></bk-icon>` : s.name}<bk-icon class="caret" name="chevron-down"></bk-icon></button>
        <bk-menu-item type="radio" name="place" value=${s.path} icon="hard-drive" title=${s.path} .checked=${live(s.path === this.path)}>${name}</bk-menu-item>
        ${this.places.filter((p) => p.path !== s.path).map((p) => html`<bk-menu-item type="radio" name="place" value=${p.path} icon=${p.icon || "folder"}
          title=${p.path} .checked=${live(p.path === this.path)}>${p.label || lastStep(p.path) || p.path}</bk-menu-item>`)}
      </bk-menu>`;
    };
    if (steps.length <= TRAIL_MAX) return { crumbs: steps.map((s, i) => (i === 0 ? first(s) : step(s, i))), tips };
    const label = this.i18n.t("folderBrowserHidden");
    const crumbs = [
      first(steps[0]),
      html`<bk-menu class="hidden-steps" label=${label} @select=${this.onPlaceSelect}>
        <button id="step-menu" slot="trigger" type="button" class="icon-step" aria-label=${label}><bk-icon name="more-horiz"></bk-icon></button>
        ${steps.slice(1, -1).map((s) => html`<bk-menu-item value=${s.path} icon="folder" title=${s.path}>${s.name}</bk-menu-item>`)}
      </bk-menu>`,
      this.narrow ? nothing : step(steps[last - 1], last - 1),
      step(steps[last], last, this.narrow ? "fill" : ""),
    ];
    tips.push(html`<bk-tooltip for="step-menu" content=${label}></bk-tooltip>`);
    return { crumbs, tips };
  }



  private renderHeader() {
    const trail = this.renderTrail();
    const create = this.creatable ? html`<bk-button class="new" variant="ghost" size="sm" icon="create-new-folder"
        label=${this.i18n.t("folderBrowserNew")} ?disabled=${this.busy} @click=${() => this.startCreate()}></bk-button>` : nothing;
    return html`<div class="header" part="header">
      <bk-breadcrumbs nowrap label=${this.i18n.t("folderBrowserTrail")}>${trail.crumbs}</bk-breadcrumbs>${trail.tips}
      ${this.creatable ? html`<div class="tools">${create}</div>` : nothing}
    </div>`;
  }

  private renderCreate() {
    if (!this.creatable || !this.creating) return nothing;
    return html`<div class="create" part="create" aria-busy=${this.busy ? "true" : "false"}>
      <bk-icon name="create-new-folder"></bk-icon>
      <bk-input-text size="sm" aria-label=${this.i18n.t("folderBrowserName")} placeholder=${this.i18n.t("folderBrowserName")}
        autocomplete="off" spellcheck="false" .value=${live(this.draft)} .error=${this.nameError} ?readonly=${this.busy}
        @keydown=${this.onNameKeydown} @input=${this.onNameInput} @focusout=${this.onNameBlur}>
        ${this.loader.visible ? html`<bk-spinner slot="end" label=${this.i18n.t("folderBrowserCreating")}></bk-spinner>` : nothing}
      </bk-input-text>
    </div>`;
  }

  render() {
    const here = lastStep(this.path) || this.path;
    const query = this.filter.trim();
    const locale = this.i18n.locale;
    const shown = query ? this.folders.filter((f) => matchRanges(f.name, query, locale) !== null) : this.folders;
    const offerCreate = this.creatable && !!query && !this.folders.some((f) => f.name === query);
    const pickLabel = (name: string) => this.i18n.t("folderBrowserPickItem", { name });
    // The row of the parent folder: not at the root, and not in the result of a filter.
    const parent = query ? "" : this.parentPath;
    const parentName = parent === "/" ? "/" : lastStep(parent);
    const empty = !shown.length && !offerCreate;
    const list = !empty || parent
      ? html`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: here })}
          @select=${this.onListSelect} @keydown=${{ handleEvent: this.onListKeydown, capture: true }}>
          ${parent ? html`<bk-menu-item data-up icon="arrow-up" value=${parent} title=${parent} shortcut=${UP_KEYS}>${this.i18n.t("folderBrowserUp", { folder: parentName })}</bk-menu-item>` : nothing}
          ${offerCreate ? html`<bk-menu-item data-create icon="create-new-folder" value="">${this.i18n.t("folderBrowserCreate", { name: query })}</bk-menu-item>` : nothing}
          ${shown.map((f) => html`<bk-menu-item value=${f.path} title=${f.path} icon="folder" shortcut=${this.pickable ? PICK_KEYS : nothing}>${query ? markMatches(f.name, query, locale) : f.name}
            <span slot="end" class="end">${this.pickable ? html`<span class="pick" aria-hidden="true" title=${pickLabel(f.name)}
              @click=${(e: MouseEvent) => this.onPickClick(e, f.path)}><bk-icon name="check"></bk-icon></span>` : nothing}<bk-icon class="chevron" name="chevron-right"></bk-icon></span></bk-menu-item>`)}
        </bk-menu-list>`
      : nothing;
    const emptyText = empty
      ? html`<p class="empty"><slot name="empty">${this.i18n.t(query && this.folders.length ? "folderBrowserNoMatches" : "folderBrowserEmpty", { filter: query })}</slot></p>`
      : nothing;
    return html`${this.renderHeader()}<div class="scroll">${this.renderCreate()}${list}${emptyText}</div>`;
  }
}

define("bk-folder-browser", BkFolderBrowser);

declare global {
  interface HTMLElementTagNameMap { "bk-folder-browser": BkFolderBrowser; }
}
