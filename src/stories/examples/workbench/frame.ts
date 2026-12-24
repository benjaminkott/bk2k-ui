import { html, nothing, type TemplateResult } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { themeMenu } from "../theme-control.js";
import { statusText, statusTone, tasks, user, type Task, type TaskStatus } from "./data.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../../components/bk-avatar.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-kbd.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-menu-label.js";
import "../../../components/bk-meter.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-group.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-spinner.js";
import "../../../components/bk-status-dot.js";
import "../../demo-logos/backoffice.js";
import "../../demo-logos/docs-site.js";
import "../../demo-logos/storefront.js";
import "../../demo-logos/workbench.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/chevron-down.js";
import "../../../icons/set/extension.js";
import "../../../icons/set/key.js";
import "../../../icons/set/keyboard.js";
import "../../../icons/set/logout.js";
import "../../../icons/set/monitoring.js";
import "../../../icons/set/person.js";
import "../../../icons/set/search.js";
import "../../../icons/set/settings.js";
import "../../../icons/set/space-dashboard.js";
import "../../../icons/set/view-column.js";
// end of icons

export type Page = "conversation" | "side-by-side" | "overview" | "usage";

interface FrameOptions {
  /** The first run: no conversations yet. */
  empty?: boolean;
}

const newTask = () => void toast("A new task starts here");

/** The mark of a conversation in the navigation: a spinner while it runs, else a dot in the tone of its status. */
const mark = (t: Task) => (t.status === "running"
  ? html`<bk-spinner slot="start" label=${statusText.running}></bk-spinner>`
  : html`<bk-status-dot slot="start" tone=${statusTone[t.status]} ?pulse=${t.status === "attention"} label=${statusText[t.status]}></bk-status-dot>`);

const conversations = (status: TaskStatus, current: boolean) => {
  const list = tasks.filter((t) => t.status === status);
  return html`<bk-nav-group label=${statusText[status]} count=${status === "done" ? nothing : list.length}>
    ${list.map((t, i) => html`<bk-nav-item href="#" description=${t.note} ?current=${current && status === "attention" && i === 0}>${mark(t)}${t.title}</bk-nav-item>`)}
  </bk-nav-group>`;
};

/**
 * The frame of the Workbench: brand, search and account in the header, the views and the
 * conversations in the sidebar. The budget, the search and the "New task" button give way while
 * the header has no room (`data-header-priority`). The drawer of a narrow screen has a search of
 * its own, "New task" is in the navigation, and the budget is on the usage page.
 */
export function appFrame(current: Page, content: TemplateResult, opts: FrameOptions = {}) {
  return html`<bk-shell-app class="workbench" data-bk-scope>
    <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-workbench-accent"></bk-icon>Workbench</bk-brand>
    <bk-input-text slot="header" data-header-priority="2" type="search" size="sm" placeholder="Search tasks and files" aria-label="Search">
      <bk-kbd slot="end" keys="Mod+K" size="sm"></bk-kbd>
    </bk-input-text>
    <bk-meter slot="header-end" data-header-priority="1" variant="ring" value=${opts.empty ? 0 : 64} max="100" low="70" high="90" optimum="0" label="Budget of this week" show-value></bk-meter>
    <bk-button slot="header-end" data-header-priority="3" size="sm" variant="solid" tone="accent" icon="add" @click=${newTask}>New task</bk-button>
    ${themeMenu({ size: "sm", slot: "header-end" })}
    <bk-menu slot="header-end" placement="bottom-end">
      <bk-button slot="trigger" size="sm" variant="ghost" icon-end="chevron-down"><bk-avatar name=${user} size="xs"></bk-avatar></bk-button>
      <bk-menu-label>${user}</bk-menu-label>
      <bk-menu-item icon="person">Profile</bk-menu-item>
      <bk-menu-item icon="key">Access tokens</bk-menu-item>
      <bk-menu-item icon="keyboard" shortcut="Mod+/">Shortcuts</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item icon="logout">Sign out</bk-menu-item>
    </bk-menu>
    <bk-nav slot="sidebar" label="Tasks">
      <bk-nav-item icon="add" @click=${newTask}>New task</bk-nav-item>
      <bk-nav-item href="#" icon="space-dashboard" ?current=${current === "overview"} count=${opts.empty ? nothing : tasks.length}>Overview</bk-nav-item>
      <bk-nav-item href="#" icon="view-column" ?current=${current === "side-by-side"}>Side by side</bk-nav-item>
      <bk-nav-item href="#" icon="monitoring" ?current=${current === "usage"}>Usage</bk-nav-item>
      ${opts.empty ? nothing : (["attention", "running", "done"] as const).map((s) => conversations(s, current === "conversation"))}
    </bk-nav>
    <bk-input-text slot="drawer" type="search" size="sm" placeholder="Search tasks and files" aria-label="Search"></bk-input-text>
    <bk-nav slot="sidebar-footer" label="Workspace">
      <bk-nav-item href="#" icon="extension">Connections</bk-nav-item>
      <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
    </bk-nav>
    ${content}
  </bk-shell-app>`;
}
