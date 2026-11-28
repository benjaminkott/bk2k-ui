import { html, nothing, type TemplateResult } from "lit";
import { ref } from "lit/directives/ref.js";
import { applyPreset } from "../../../presets.js";
import { toast } from "../../../components/bk-toast-group.js";
import { themeMenu } from "../theme-control.js";
import { site } from "./data.js";
import "../../../index.js";
import "../../../components/bk-shell-app.js";

export type Module = "editor" | "media" | "history";

interface FrameOptions {
  /** A notice above the header: a `bk-alert banner`. */
  banner?: TemplateResult;
  /** The content of the status bar. */
  statusbar?: TemplateResult;
}

/** The look of the app: the preset "ink", only knobs and base colours. The element becomes a scope root. */
const look = ref((el) => {
  if (el) applyPreset("ink", el as HTMLElement);
});

/**
 * The frame of every screen: a header with the brand, the modules as a top nav, the website, the
 * theme and the account. No sidebar: the editor needs the width for its three columns. The toaster
 * stands in the scope, so the toasts take the look of the app. `lang` gives dates and times the
 * format of the editors (day before month, 24 hours).
 */
export function pagesFrame(current: Module, content: TemplateResult, opts: FrameOptions = {}) {
  const item = (module: Module | "", label: string, icon: string) =>
    html`<bk-nav-item href="#" icon=${icon} ?current=${current === module}>${label}</bk-nav-item>`;
  return html`<div lang="en-GB" ${look}>
    <bk-shell-app>
      ${opts.banner ?? nothing}
      <bk-brand slot="header" href="#">
        <bk-icon-tile slot="start" icon="account-tree" variant="solid" tone="accent" size="sm"></bk-icon-tile>Pages
      </bk-brand>
      <bk-nav slot="nav" orientation="horizontal" label="Modules">
        ${item("editor", "Editor", "edit-note")}
        ${item("media", "Media", "photo-library")}
        ${item("history", "History", "history")}
        ${item("", "Users", "group")}
        ${item("", "Settings", "settings")}
      </bk-nav>
      <bk-cluster slot="header-end" nowrap>
        <bk-chip data-header-priority="1" icon="language">${site.domain}</bk-chip>
        <bk-tooltip content="Search" data-header-priority="2">
          <bk-button variant="ghost" icon="search" label="Search" size="sm" @click=${() => toast("Search is not part of this example")}></bk-button>
        </bk-tooltip>
        ${themeMenu({ size: "sm" })}
        <bk-menu placement="bottom-end">
          <bk-button slot="trigger" variant="ghost" size="sm" icon="person" collapse>Alex Rivera</bk-button>
          <bk-menu-label>Alex Rivera · Editor</bk-menu-label>
          <bk-menu-item icon="person">Profile</bk-menu-item>
          <bk-menu-item icon="keyboard">Shortcuts</bk-menu-item>
          <bk-menu-item icon="help">Help</bk-menu-item>
          <bk-menu-divider></bk-menu-divider>
          <bk-menu-item icon="logout">Sign out</bk-menu-item>
        </bk-menu>
      </bk-cluster>
      ${content}
      ${opts.statusbar ?? nothing}
    </bk-shell-app>
    <bk-toast-group></bk-toast-group>
  </div>`;
}
