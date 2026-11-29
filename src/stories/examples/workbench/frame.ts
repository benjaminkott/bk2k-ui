import { html, nothing, type TemplateResult } from "lit";
import { ref } from "lit/directives/ref.js";
import { applyPreset, presets } from "../../../presets.js";
import { toast } from "../../../components/bk-toast-group.js";
import { themeMenu } from "../theme-control.js";
import { statusText, statusTone, tasks, user, type Task, type TaskStatus } from "./data.js";
import "../../../index.js";

export type Page = "conversation" | "tiles" | "overview" | "usage";

interface FrameOptions {
  /** The first run: no conversations yet. */
  empty?: boolean;
}

/**
 * The look of the app: the preset `graphite`, set on the shell. It is knobs only. One base colour
 * comes on top: `--bk-attention`. Without it the tone `attention` is the accent, and a task that
 * waits for the user looks like a task that is done (teal beside green).
 */
const look = ref((el) => {
  if (el) applyPreset({ ...presets.graphite.tokens, "--bk-attention": "oklch(0.6 0.17 300)" }, el as HTMLElement);
});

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
  return html`<bk-shell-app ${look}>
    <bk-brand slot="header" href="#"><bk-icon-tile slot="start" icon="build" tone="accent" variant="solid" size="sm"></bk-icon-tile>Workbench</bk-brand>
    <bk-input-text slot="header" class="demo-header-search" data-header-priority="2" type="search" size="sm" placeholder="Search tasks and files" aria-label="Search">
      <bk-kbd slot="end" keys="Mod+K" size="sm"></bk-kbd>
    </bk-input-text>
    <bk-cluster slot="header-end" nowrap>
      <bk-meter data-header-priority="1" variant="ring" value=${opts.empty ? 0 : 64} max="100" low="70" high="90" optimum="0" label="Budget of this week" show-value></bk-meter>
      <bk-button data-header-priority="3" size="sm" variant="solid" tone="accent" icon="add" @click=${newTask}>New task</bk-button>
      ${themeMenu({ size: "sm" })}
      <bk-menu placement="bottom-end">
        <bk-button slot="trigger" size="sm" variant="ghost" icon-end="chevron-down"><bk-avatar name=${user} size="xs"></bk-avatar></bk-button>
        <bk-menu-label>${user}</bk-menu-label>
        <bk-menu-item icon="person">Profile</bk-menu-item>
        <bk-menu-item icon="key">Access tokens</bk-menu-item>
        <bk-menu-item icon="keyboard" shortcut="Mod+/">Shortcuts</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item icon="logout">Sign out</bk-menu-item>
      </bk-menu>
    </bk-cluster>
    <bk-nav slot="sidebar" label="Tasks">
      <bk-nav-item icon="add" @click=${newTask}>New task</bk-nav-item>
      <bk-nav-item href="#" icon="space-dashboard" ?current=${current === "overview"} count=${opts.empty ? nothing : tasks.length}>Overview</bk-nav-item>
      <bk-nav-item href="#" icon="view-column" ?current=${current === "tiles"}>Side by side</bk-nav-item>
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
