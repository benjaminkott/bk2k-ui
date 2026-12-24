import { html, type TemplateResult } from "lit";
import { themeMenu } from "./theme-control.js";
import { toast } from "../../components/bk-toast-group.js";
// The look: the components the Studio sizes differently, in one stylesheet.
import "./bk.css";
import "../../components/bk-shell-app.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-nav-group.js";
import "../../components/bk-avatar.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-icon.js";
import "../../components/bk-input-text.js";
import "../../components/bk-kbd.js";
import "../../components/bk-menu.js";
import "../../components/bk-menu-divider.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-menu-label.js";
import "../../components/bk-tooltip.js";
import "../demo-logos/studio.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../icons/set/bar-chart.js";
import "../../icons/set/dashboard.js";
import "../../icons/set/folder.js";
import "../../icons/set/group.js";
import "../../icons/set/help.js";
import "../../icons/set/label.js";
import "../../icons/set/logout.js";
import "../../icons/set/notifications.js";
import "../../icons/set/person.js";
import "../../icons/set/photo-library.js";
import "../../icons/set/search.js";
import "../../icons/set/settings.js";
// end of icons

export type Page = "dashboard" | "projects" | "project" | "gallery" | "settings";

/**
 * The frame of the Studio: shell with brand, search, theme switcher, notifications and the account
 * menu in the header, and the main navigation in the sidebar. The search gives way while the header
 * has no room (`data-header-priority`); the command palette (Mod+K) still reaches it.
 */
export function appFrame(current: Page, content: TemplateResult, opts: { collapsed?: boolean } = {}) {
  const item = (page: Page, label: string, icon: string, count?: number) =>
    html`<bk-nav-item href="#" icon=${icon} ?current=${current === page} count=${count ?? ""}>${label}</bk-nav-item>`;
  return html`<bk-shell-app class="studio" ?sidebar-collapsed=${opts.collapsed}>
    <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-studio-accent"></bk-icon>Studio</bk-brand>
    <bk-input-text slot="header" data-header-priority type="search" clearable size="sm" placeholder="Search…" aria-label="Search">
      <bk-kbd slot="end" keys="Mod+K" size="sm"></bk-kbd>
    </bk-input-text>
    ${themeMenu({ size: "sm", slot: "header-end" })}
    <bk-tooltip slot="header-end" content="Notifications"><bk-button variant="ghost" icon="notifications" label="Notifications" size="sm" @click=${() => toast("No new notifications")}></bk-button></bk-tooltip>
    <bk-menu slot="header-end" placement="bottom-end">
      <bk-button variant="ghost" slot="trigger" size="sm"><bk-avatar name="Alex Rivera" status="online"></bk-avatar></bk-button>
      <bk-menu-label>Alex Rivera</bk-menu-label>
      <bk-menu-item icon="person">Profile</bk-menu-item>
      <bk-menu-item icon="settings">Settings</bk-menu-item>
      <bk-menu-item icon="help">Help</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item icon="logout">Sign out</bk-menu-item>
    </bk-menu>
    <bk-nav slot="sidebar">
      ${item("dashboard", "Dashboard", "dashboard")}
      ${item("projects", "Projects", "folder", 6)}
      ${item("gallery", "Gallery", "photo-library")}
      <bk-nav-group label="Workspace" collapsible open>
        <bk-nav-item href="#" icon="group">Members</bk-nav-item>
        <bk-nav-item href="#" icon="bar-chart">Usage</bk-nav-item>
        <bk-nav-item href="#" icon="label">Tags</bk-nav-item>
      </bk-nav-group>
      ${item("settings", "Settings", "settings")}
    </bk-nav>
    ${content}
  </bk-shell-app>`;
}
