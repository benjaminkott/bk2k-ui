import { html, type TemplateResult } from "lit";
import { ref } from "lit/directives/ref.js";
import { applyPreset } from "../../../presets.js";
import { toast } from "../../../components/bk-toast-group.js";
import { themeMenu } from "../theme-control.js";
import { site, sites } from "./data.js";
import "../../../index.js";

export type View = "overview" | "pages" | "funnels" | "alerts";

const views: readonly (readonly [View, string, string])[] = [
  ["overview", "Overview", "space-dashboard"],
  ["pages", "Pages", "description"],
  ["funnels", "Funnels", "filter"],
  ["alerts", "Alerts", "notifications-active"],
];

/**
 * The frame of the Metrics app: a top navigation and no sidebar. The header holds the brand, the
 * views, the site of the reports, the theme and the account. The look is the preset `soft`, set on
 * the shell: the shell is the root of the example.
 */
export function metricsFrame(current: View, content: TemplateResult) {
  return html`<bk-shell-app ${ref((el) => el && applyPreset("soft", el as HTMLElement))}>
    <bk-brand slot="header" href="#"><bk-icon-tile slot="start" icon="monitoring" tone="accent" variant="solid" size="sm"></bk-icon-tile>Metrics</bk-brand>
    <bk-nav slot="nav" orientation="horizontal">
      ${views.map(([view, label, icon]) => html`<bk-nav-item href="#" icon=${icon} ?current=${view === current} count=${view === "alerts" ? "1" : ""}>${label}</bk-nav-item>`)}
    </bk-nav>
    <bk-select slot="header-end" class="demo-fw-2xs" data-header-priority size="sm" icon="language" aria-label="Site" value=${site}>
      ${sites.map((s) => html`<option value=${s}>${s}</option>`)}
    </bk-select>
    ${themeMenu({ size: "sm", slot: "header-end" })}
    <bk-button variant="ghost" slot="header-end" icon="help" label="Help" size="sm" data-header-priority @click=${() => toast("The guide opens in a new tab.")}></bk-button>
    <bk-menu slot="header-end" placement="bottom-end">
      <bk-button slot="trigger" size="sm" variant="ghost"><bk-avatar slot="start" name="Alex Rivera" size="xs" decorative></bk-avatar>Alex Rivera</bk-button>
      <bk-menu-label>alex.rivera@example.com</bk-menu-label>
      <bk-menu-item icon="person">Profile</bk-menu-item>
      <bk-menu-item icon="settings">Settings</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item icon="logout">Sign out</bk-menu-item>
    </bk-menu>
    <bk-nav slot="drawer" label="Account">
      <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
      <bk-nav-item href="#" icon="help">Help</bk-nav-item>
    </bk-nav>
    ${content}
  </bk-shell-app>`;
}
