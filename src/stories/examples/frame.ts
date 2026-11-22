import { html, type TemplateResult } from "lit";
import { themeMenu } from "./theme-control.js";
import { toast } from "../../components/bk-toaster.js";
import "../../index.js";
import "../../components/bk-app-shell.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-nav-group.js";

export type Page = "dashboard" | "projects" | "project" | "gallery" | "settings";

/**
 * The app frame every example shares: shell with brand, search, theme switcher, notifications and
 * a user menu in the header, and the main navigation in the sidebar.
 */
export function appFrame(current: Page, content: TemplateResult, opts: { collapsed?: boolean } = {}) {
  const item = (page: Page, label: string, icon: string, count?: number) =>
    html`<bk-nav-item href="#" icon=${icon} ?current=${current === page} count=${count ?? ""}>${label}</bk-nav-item>`;
  return html`<style>
      /* Narrow screens: search behind a button. Container query for the Mobile story's frame, media query for real phones. */
      .ex-brand-mark {
        display: grid; place-items: center; inline-size: 28px; block-size: 28px; flex: none;
        border-radius: var(--bk-radius-md); background: var(--bk-accent-solid); color: var(--bk-on-accent); font-weight: 700;
      }
      .ex-search { inline-size: min(320px, 40vw); }
      .ex-user { all: unset; cursor: pointer; border-radius: 50%; margin-inline-start: var(--bk-space-1); display: inline-grid; }
      .ex-search-btn { display: none; }
      @container (max-width: 640px) { .ex-search { display: none; } .ex-search-btn { display: inline-flex; } }
      @media (max-width: 640px) { .ex-search { display: none; } .ex-search-btn { display: inline-flex; } }
    </style>
    <bk-app-shell ?sidebar-collapsed=${opts.collapsed}>
    <bk-cluster slot="header" nowrap>
      <bk-brand><span slot="start" class="ex-brand-mark">b</span>bk2k Studio</bk-brand>
      <bk-input class="ex-search" type="search" clearable size="sm" placeholder="Search…" aria-label="Search">
        <bk-kbd slot="end" keys="Mod+K"></bk-kbd>
      </bk-input>
    </bk-cluster>
    <bk-cluster slot="header-end" nowrap>
      <bk-icon-button class="ex-search-btn" icon="search" label="Search" size="sm"></bk-icon-button>
      ${themeMenu({ size: "sm" })}
      <bk-tooltip content="Notifications"><bk-icon-button icon="notifications" label="Notifications" size="sm" @click=${() => toast("No new notifications")}></bk-icon-button></bk-tooltip>
      <bk-menu placement="bottom-end">
        <button slot="trigger" class="ex-user">
          <bk-avatar name="Alex Rivera" size="sm" status="online"></bk-avatar></button>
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
  </bk-app-shell>`;
}
