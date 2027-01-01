import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";
import "./bk-tooltip.js";
import "../icons/set/arrow-up.js";
import "../icons/set/check.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-right.js";
import "../icons/set/create-new-folder.js";
import "../icons/set/folder.js";
import "../icons/set/hard-drive.js";
import "../icons/set/more-horiz.js";
import "#bk/i18n/parts/en/components/bk-folder-browser.js";
import "#bk/i18n/parts/de/components/bk-folder-browser.js";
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
export declare function pathSteps(path: string): {
    name: string;
    path: string;
}[];
/** The path of the folder `name` in `parent`, with the separator of `parent` (`/home` → `/home/x`, `C:\` → `C:\x`). */
export declare function joinPath(parent: string, name: string): string;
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
export declare class BkFolderBrowser extends BkElement {
    static properties: {
        path: {};
        folders: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        places: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        filter: {};
        creatable: {
            type: BooleanConstructor;
        };
        pickable: {
            type: BooleanConstructor;
        };
        creating: {
            state: boolean;
        };
        draft: {
            state: boolean;
        };
        busy: {
            state: boolean;
        };
        nameError: {
            state: boolean;
        };
        narrow: {
            state: boolean;
        };
    };
    /** The current folder. */
    path: string;
    /** Its subfolders. */
    folders: FolderBrowserFolder[];
    /** Places to jump to. */
    places: FolderBrowserPlace[];
    /** Shows only the subfolders whose name contains this text. */
    filter: string;
    /** Lets the user create a folder in the current folder (fires `create`). */
    creatable: boolean;
    /** Lets the user pick the current folder or a subfolder (fires `pick`). */
    pickable: boolean;
    /** The row of a new folder is open. */
    private creating;
    /** The name in the field of the new folder. */
    private draft;
    /** The app creates the folder: the row waits for `done()`. */
    private busy;
    /** The error of the name field. */
    private nameError;
    /** The element is narrower than --bk-breakpoint-sm: a deep trail hides the parent folder. */
    private narrow;
    private i18n;
    private loader;
    /** Each `create` gets a new number; a `done()` of an older one does nothing. */
    private request;
    /** The width in px of --bk-breakpoint-sm, read once on connect. */
    private narrowBelow;
    private sizer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Opens the row of a new folder with the name field (with `creatable`). `name` fills the field. */
    startCreate(name?: string): void;
    /** Closes the row of a new folder. */
    cancelCreate(): void;
    private get nameField();
    protected willUpdate(changed: PropertyValues<this>): void;
    /** The header shows a menu: the places, or the hidden steps of a deep path. */
    private get needsMenu();
    /** `updateComplete` includes the load of the menu of the places and of the name field. */
    protected settling(): Promise<void>;
    private go;
    private pick;
    /** Checks the name; fires `create` and waits for `done()` when it is valid. */
    private confirm;
    private onNameKeydown;
    private onNameInput;
    private onNameBlur;
    private onListSelect;
    /** The row "Create folder {name}": the name field shows the name, and the element confirms it at once. */
    private startCreateAndConfirm;
    /** The parent folder of the current folder, or "" at the root of a path. */
    private get parentPath();
    /** Opens the parent folder (fires `navigate`). */
    private goUp;
    /**
     * Alt+↑ (⌘+↑ on a Mac) opens the parent folder. Mod+Enter on a subfolder picks it. It runs before the list, which
     * would open the folder on Enter.
     */
    private onListKeydown;
    private onPlaceSelect;
    private onPickClick;
    static styles: import("lit").CSSResult[];
    /**
     * The steps of the trail. A deep path shows the first step, a menu of the steps between it and the current folder,
     * the parent folder and the current folder. A narrow element (below --bk-breakpoint-sm) hides the parent folder: the
     * menu contains it.
     */
    private renderTrail;
    private renderHeader;
    private renderCreate;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-folder-browser": BkFolderBrowser;
    }
}
//# sourceMappingURL=bk-folder-browser.d.ts.map