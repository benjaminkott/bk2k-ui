import { html, nothing, type TemplateResult } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import type { BkMenuItem } from "../../../components/bk-menu-item.js";
import type { MenuSelectDetail } from "../../../components/bk-menu.js";
import { themeMenu } from "../theme-control.js";
import { notifications, site, workspaces } from "./data.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-kbd.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-menu-label.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-group.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-popover.js";
import "../../../components/bk-text.js";
import "../../demo-logos/pages.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/alt-route.js";
import "../../../icons/set/assignment-turned-in.js";
import "../../../icons/set/bar-chart.js";
import "../../../icons/set/bolt.js";
import "../../../icons/set/build.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/description.js";
import "../../../icons/set/dns.js";
import "../../../icons/set/edit-note.js";
import "../../../icons/set/extension.js";
import "../../../icons/set/group.js";
import "../../../icons/set/help.js";
import "../../../icons/set/history.js";
import "../../../icons/set/key.js";
import "../../../icons/set/keyboard.js";
import "../../../icons/set/language.js";
import "../../../icons/set/layers.js";
import "../../../icons/set/logout.js";
import "../../../icons/set/monitor-heart.js";
import "../../../icons/set/notifications.js";
import "../../../icons/set/person.js";
import "../../../icons/set/photo-library.js";
import "../../../icons/set/receipt.js";
import "../../../icons/set/refresh.js";
import "../../../icons/set/schedule.js";
import "../../../icons/set/search.js";
import "../../../icons/set/settings.js";
import "../../../icons/set/shield.js";
import "../../../icons/set/star.js";
import "../../../icons/set/subject.js";
import "../../../icons/set/view-agenda.js";
import "../../../icons/set/view-column.js";
import "../../../icons/set/webhook.js";
// end of icons

export type Module = "layout" | "editor" | "media" | "history";

interface FrameOptions {
  /** The content of the status bar. */
  statusbar?: TemplateResult;
  /** A notice above the header: a `bk-alert banner`. */
  banner?: TemplateResult;
  /** The workspace that the editor works in (default: the draft). The live website adds a notice above the header. */
  workspace?: string;
  /** The sidebar starts as a rail. */
  collapsed?: boolean;
  /** The navigation of the module: a panel in the `nav-panel` slot (the page tree, the folder tree). */
  navPanel?: TemplateResult;
  /** The navigation panel starts hidden. */
  navPanelCollapsed?: boolean;
}

/** The live website has a notice above the header: each save there goes online at once. */
const workspaceBanner = () => html`<bk-alert slot="banner" banner tone="danger" icon="layers">
  You edit the live website. Each save goes online at once.
</bk-alert>`;

/** The workspace menu changes the label of its row. The app then loads the pages of that workspace. */
function chooseWorkspace(e: CustomEvent<MenuSelectDetail>) {
  const ws = workspaces.find((w) => w.id === e.detail.value)!;
  const menu = e.currentTarget as HTMLElement;
  menu.querySelector("[slot=trigger]")!.textContent = ws.name;
  for (const item of menu.querySelectorAll<BkMenuItem>("bk-menu-item")) item.checked = item.value === ws.id;
  toast(`Workspace: ${ws.name}`);
}

/** The cache menu: each entry clears a cache and confirms it. */
const cacheMenu = () => html`<bk-menu slot="header-end" placement="bottom-end" data-header-priority="2"
    @select=${(e: CustomEvent<MenuSelectDetail>) => toast(`${e.detail.value} cleared`, { tone: "success" })}>
  <bk-button slot="trigger" variant="ghost" size="sm" icon="bolt" label="Clear caches"></bk-button>
  <bk-menu-label>Clear caches</bk-menu-label>
  <bk-menu-item value="Page cache" icon="description" description="The website builds each page again.">Page cache</bk-menu-item>
  <bk-menu-item value="All caches" icon="refresh" description="Also the settings and the templates.">All caches</bk-menu-item>
</bk-menu>`;

const notificationPanel = () => html`<bk-popover slot="header-end" label="Notifications" placement="bottom-end" data-header-priority="3">
  <bk-button slot="trigger" variant="ghost" size="sm" icon="notifications" label="Notifications" count=${notifications.length}></bk-button>
  <bk-item-group label="Notifications" divided>
    ${notifications.map((n) => html`<bk-item description=${n.when}>
      <bk-icon slot="start" name=${n.icon} tone=${n.tone}></bk-icon>${n.text}
    </bk-item>`)}
  </bk-item-group>
</bk-popover>`;

const bookmarkMenu = () => html`<bk-menu slot="header-end" placement="bottom-end" data-header-priority="1">
  <bk-button slot="trigger" variant="ghost" size="sm" icon="star" label="Bookmarks"></bk-button>
  <bk-menu-label>Bookmarks</bk-menu-label>
  <bk-menu-item icon="description" description="Home › Events">Spring plant swap</bk-menu-item>
  <bk-menu-item icon="description" description="Home › Plots and membership">Apply for a plot</bk-menu-item>
  <bk-menu-item icon="photo-library" description="Media">Events › Spring 2026</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item icon="add">Bookmark this page</bk-menu-item>
</bk-menu>`;

/**
 * The tools of the header on a narrow screen. The header hides them first when it has no room
 * (`data-header-priority`), so the drawer of the modules shows copies of them: a menu and a link each.
 */
const drawerTools = () => html`<bk-nav slot="drawer" label="Tools"><bk-nav-group label="Tools">
  <bk-nav-item href="#" icon="notifications" count=${notifications.length}>Notifications</bk-nav-item>
  <bk-menu label="Bookmarks">
    <bk-nav-item slot="trigger" icon="star">Bookmarks</bk-nav-item>
    <bk-menu-item icon="description" description="Home › Events">Spring plant swap</bk-menu-item>
    <bk-menu-item icon="description" description="Home › Plots and membership">Apply for a plot</bk-menu-item>
    <bk-menu-item icon="photo-library" description="Media">Events › Spring 2026</bk-menu-item>
  </bk-menu>
  <bk-menu label="Clear caches" @select=${(e: CustomEvent<MenuSelectDetail>) => toast(`${e.detail.value} cleared`, { tone: "success" })}>
    <bk-nav-item slot="trigger" icon="bolt">Clear caches</bk-nav-item>
    <bk-menu-item value="Page cache" icon="description">Page cache</bk-menu-item>
    <bk-menu-item value="All caches" icon="refresh">All caches</bk-menu-item>
  </bk-menu>
</bk-nav-group></bk-nav>`;

/**
 * The frame of every screen. The header contains the brand, the search, the caches, the notifications,
 * the bookmarks, the theme and the account. The modules are in the sidebar, in groups that open and close.
 * The workspace menu and the settings stay in the sidebar footer, so the rail shows them too. The `nav-panel` slot
 * contains the navigation of the module (the page tree, the folder tree): a column beside the sidebar.
 * In the live workspace a notice stands above the header. The toaster stands in the scope, so the toasts
 * take the look of the app. `lang` gives dates and times the format of the editors (day before month, 24 hours).
 */
export function pagesFrame(current: Module, content: TemplateResult, opts: FrameOptions = {}) {
  const item = (module: Module | "", label: string, icon: string, count?: number) =>
    html`<bk-nav-item href="#" icon=${icon} count=${count ?? nothing} ?current=${current === module}>${label}</bk-nav-item>`;
  const ws = workspaces.find((w) => w.id === (opts.workspace ?? "draft"))!;
  return html`<div lang="en-GB" class="pages-editor" data-bk-scope>
    <bk-shell-app ?sidebar-collapsed=${opts.collapsed} ?nav-panel-collapsed=${opts.navPanelCollapsed}>
      ${opts.banner ?? (ws.id === "live" ? workspaceBanner() : nothing)}
      <bk-brand slot="header" href="#">
        <bk-icon slot="start" name="demo-pages-duo"></bk-icon>Pages
        <bk-text variant="small" muted data-header-priority="4">${site.domain}</bk-text>
      </bk-brand>
      <bk-input-text slot="header-end" data-header-search type="search" size="sm" clearable placeholder="Search pages and records" aria-label="Search pages and records">
        <bk-icon slot="start" name="search"></bk-icon>
        <bk-kbd slot="end" size="sm" shortcut="header-search"></bk-kbd>
      </bk-input-text>
      ${cacheMenu()}
      ${notificationPanel()}
      ${bookmarkMenu()}
      ${themeMenu({ size: "sm", slot: "header-end" })}
      <bk-menu slot="header-end" placement="bottom-end">
        <bk-button slot="trigger" variant="ghost" size="sm" icon="person" collapse>Alex Rivera</bk-button>
        <bk-menu-label>Alex Rivera · Editor</bk-menu-label>
        <bk-menu-item icon="person">Profile</bk-menu-item>
        <bk-menu-item icon="keyboard">Shortcuts</bk-menu-item>
        <bk-menu-item icon="help">Help</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item icon="logout">Sign out</bk-menu-item>
      </bk-menu>
      <bk-nav slot="sidebar" label="Modules">
        <bk-nav-group label="Content" icon="subject" collapsible open>
          ${item("layout", "Page layout", "view-column")}
          ${item("editor", "Editor", "edit-note")}
          ${item("", "Records", "view-agenda")}
          ${item("history", "History", "history", 2)}
          ${item("", "Forms", "assignment-turned-in")}
          ${item("", "Trash", "delete")}
        </bk-nav-group>
        ${item("media", "Media", "photo-library")}
        <bk-nav-group label="Site" icon="language" collapsible>
          ${item("", "Languages", "language")}
          ${item("", "Redirects", "alt-route")}
          ${item("", "Domains", "dns")}
        </bk-nav-group>
        <bk-nav-group label="Administration" icon="shield" collapsible open>
          ${item("", "Users", "group")}
          ${item("", "Permissions", "key")}
          ${item("", "Scheduled tasks", "schedule")}
          ${item("", "Integrations", "webhook")}
          ${item("", "Log", "receipt")}
          ${item("", "Reports", "bar-chart")}
        </bk-nav-group>
        <bk-nav-group label="System" icon="build" collapsible>
          ${item("", "Health", "monitor-heart")}
          ${item("", "Extensions", "extension")}
        </bk-nav-group>
      </bk-nav>
      ${drawerTools()}
      <bk-nav slot="sidebar-footer" label="Workspace and settings">
        <bk-menu label="Workspace" @select=${chooseWorkspace}>
          <bk-nav-item slot="trigger" icon="layers">${ws.name}</bk-nav-item>
          ${workspaces.map((w) => html`<bk-menu-item type="radio" value=${w.id} description=${w.description} ?checked=${w === ws}>${w.name}</bk-menu-item>`)}
        </bk-menu>
        <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
      </bk-nav>
      ${opts.navPanel ?? nothing}
      ${content}
      ${opts.statusbar ?? nothing}
    </bk-shell-app>
    <bk-toast-group></bk-toast-group>
  </div>`;
}
