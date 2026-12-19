import { html, type TemplateResult } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { themeMenu } from "../theme-control.js";
import { site, sites } from "./data.js";
import "../../../index.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../demo-logos.js";

export type View = "overview" | "pages" | "funnels" | "alerts";

const views: readonly (readonly [View, string, string])[] = [
  ["overview", "Overview", "space-dashboard"],
  ["pages", "Pages", "description"],
  ["funnels", "Funnels", "filter"],
  ["alerts", "Alerts", "notifications-active"],
];

/**
 * The frame of the Metrics app: a top navigation and no sidebar. The header holds the brand, the
 * views, the site of the reports, the theme and the account. The look is in bk.css, on the shell:
 * the shell is the root of the example.
 */
export function metricsFrame(current: View, content: TemplateResult) {
  return html`<bk-shell-app class="metrics" data-bk-scope>
    <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-metrics-accent"></bk-icon>Metrics</bk-brand>
    <bk-nav slot="nav" orientation="horizontal" variant="solid">
      ${views.map(([view, label, icon]) => html`<bk-nav-item href="#" icon=${icon} ?current=${view === current} count=${view === "alerts" ? "1" : ""}>${label}</bk-nav-item>`)}
    </bk-nav>
    <bk-select slot="header-end" class="mx-filter-wide" data-header-priority size="sm" icon="language" aria-label="Site" value=${site}>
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
