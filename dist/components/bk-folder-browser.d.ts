import { LitElement } from "lit";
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
export declare function pathSteps(path: string): {
    name: string;
    path: string;
}[];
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
export declare class BkFolderBrowser extends LitElement {
    static properties: {
        path: {};
        folders: {
            attribute: boolean;
        };
        places: {
            attribute: boolean;
        };
    };
    /** The current folder. */
    path: string;
    /** Its subfolders. */
    folders: FolderBrowserFolder[];
    /** Places to jump to. */
    places: FolderBrowserPlace[];
    private i18n;
    constructor();
    private go;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-folder-browser": BkFolderBrowser;
    }
}
//# sourceMappingURL=bk-folder-browser.d.ts.map