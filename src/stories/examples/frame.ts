import { html, type TemplateResult } from "lit";
import { themeMenu } from "./theme-control.js";
import { toast } from "../../components/bk-toast-group.js";
import "../../index.js";
// The look: the components the Studio sizes differently, in one stylesheet.
import "./bk.css";
import "../../components/bk-shell-app.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-nav-group.js";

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
    <bk-brand slot="header" href="#"><bk-icon-tile slot="start" icon="palette" tone="accent" variant="solid" size="sm"></bk-icon-tile>Studio</bk-brand>
    <bk-input-text slot="header" class="demo-header-search" data-header-priority type="search" clearable size="sm" placeholder="Search…" aria-label="Search">
      <bk-kbd slot="end" keys="Mod+K" size="sm"></bk-kbd>
    </bk-input-text>
    <bk-cluster slot="header-end" nowrap>
      ${themeMenu({ size: "sm" })}
      <bk-tooltip content="Notifications"><bk-button variant="ghost" icon="notifications" label="Notifications" size="sm" @click=${() => toast("No new notifications")}></bk-button></bk-tooltip>
      <bk-menu placement="bottom-end">
        <bk-button variant="ghost" slot="trigger" size="sm"><bk-avatar name="Alex Rivera" status="online"></bk-avatar></bk-button>
        <bk-menu-label>Alex Rivera</bk-menu-label>
        <bk-menu-item icon="person">Profile</bk-menu-item>
        <bk-menu-item icon="settings">Settings</bk-menu-item>
        <bk-menu-item icon="help">Help</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item icon="logout">Sign out</bk-menu-item>
      </bk-menu>
    </bk-cluster>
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
