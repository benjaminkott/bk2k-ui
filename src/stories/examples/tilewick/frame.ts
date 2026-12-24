import { html, nothing, render, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { NavigateDetail } from "../../../internal/link.js";
import { themeNav } from "../theme-control.js";
import { appsPage, setupPage } from "./apps.js";
import { APPS, type App } from "./data.js";
import { devicePage } from "./device.js";
import type { SettingsOptions, Values } from "./form.js";
import { connectionsPage, controlsPage, DEFAULTS, generalPage, networkPage, screenPage } from "./settings.js";
import { startPage } from "./start.js";
import { OFFERS, offerPage, storePage, type Offer, type StoreView } from "./store.js";
import { logPage, updatesPage, type Level, type UpdateState } from "./system.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-divider.js";
import "../../../components/bk-nav-group.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-panel.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-status-dot.js";
import "../../demo-logos/bramblecart.js";
import "../../demo-logos/cinderplum.js";
import "../../demo-logos/copperlune.js";
import "../../demo-logos/fernbracket.js";
import "../../demo-logos/inkwhistle.js";
import "../../demo-logos/lanternquay.js";
import "../../demo-logos/marblefinch.js";
import "../../demo-logos/noonpetal.js";
import "../../demo-logos/paylark.js";
import "../../demo-logos/quillmarrow.js";
import "../../demo-logos/tallyway.js";
import "../../demo-logos/tidewhistle.js";
import "../../demo-logos/tilewick.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/apps.js";
import "../../../icons/set/desktop-windows.js";
import "../../../icons/set/format-list-bulleted.js";
import "../../../icons/set/link.js";
import "../../../icons/set/memory.js";
import "../../../icons/set/settings.js";
import "../../../icons/set/storefront.js";
import "../../../icons/set/terminal.js";
import "../../../icons/set/tune.js";
import "../../../icons/set/update.js";
import "../../../icons/set/wifi.js";
// end of icons

type Section = readonly [value: string, icon: string, label: string];
const CONTENT: Section[] = [["apps", "apps", "Apps"], ["store", "storefront", "Store"]];
const SETTINGS: Section[] = [["screen", "desktop-windows", "Screen"], ["controls", "tune", "Controls"], ["network", "wifi", "Network"], ["connections", "link", "Connections"], ["general", "settings", "General"]];
const SYSTEM: Section[] = [["device", "memory", "Device"], ["updates", "update", "Updates"], ["log", "terminal", "Log"]];
const PAGES: Record<string, (o: SettingsOptions) => TemplateResult> = { screen: screenPage, controls: controlsPage, network: networkPage, connections: connectionsPage, general: generalPage };

const appItems = (apps: App[], id: string | undefined) => html`
  <bk-nav-item href="#/apps" icon="format-list-bulleted" ?current=${!id}>Overview</bk-nav-item>
  <bk-nav-divider></bk-nav-divider>
  ${repeat(apps, (a) => a.id, (a) => html`<bk-nav-item href=${`#/apps/${a.id}`} icon=${a.icon} ?current=${a.id === id}>
    ${a.name}${a.state ? html`<bk-status-dot slot="end" tone=${a.state[0]} label=${a.state[1]}></bk-status-dot>` : nothing}
  </bk-nav-item>`)}`;

/** The apps of the section stand in the panel beside the sidebar. A dot marks an app that needs the user. */
const panel = (apps: App[], id: string | undefined) => html`<bk-panel slot="nav-panel" heading="Apps">
  <bk-button slot="actions" href="#/store" variant="ghost" size="sm" icon="add" label="Add app"></bk-button>
  <bk-nav label="Apps">${appItems(apps, id)}</bk-nav>
</bk-panel>`;

/** The whole app. `start` is the address that it opens with. It is its own router, so the address of the preview stays. */
export function tilewick(start: string) {
  const root = document.createElement("div");
  let apps = APPS.map((a) => ({ ...a }));
  let address = start;
  let dirty = false;
  let view: StoreView = { query: "", category: "all", updated: false };

  let saved: Values = DEFAULTS;
  let live = saved;
  let update: UpdateState = {};
  let level: Level = "all";

  const go = (to: string) => { address = to; dirty = false; live = saved; draw(); window.scrollTo({ top: 0 }); };
  const store = (id: string | undefined) => {
    const options = {
      view,
      change: (next: Partial<StoreView>) => { view = { ...view, ...next }; draw(); },
      installed: (app: string) => apps.some((a) => a.id === app),
      install: (o: Offer) => {
        apps = [...apps, { id: o.id, name: o.name, icon: o.icon, now: "Installed now", shown: true, version: o.version, memory: 40,
          access: o.access.map(([, name]) => name).join(", "), sources: [["This device", "192.0.2.40"]], tile: () => o.preview(false) }];
        draw();
      },
    };
    const offer = OFFERS.find((o) => o.id === id);
    return offer ? offerPage(offer, options) : storePage(options);
  };
  /** The installation of the firmware: a step every 200 ms until the end, and no step after the app is gone. */
  const install = () => {
    const progress = (update.progress ?? -5) + 5;
    update = progress > 100 ? { done: true } : { progress };
    draw();
    if (!update.done) setTimeout(() => { if (root.isConnected) install(); }, 200);
  };
  const page = (section: string, id: string | undefined) => {
    if (section in PAGES) return PAGES[section]({
      saved, live, dirty, go,
      edit: (changes) => { live = { ...live, ...changes }; dirty = true; draw(); },
      save: () => { saved = live; dirty = false; draw(); },
    });
    if (section === "device") return devicePage();
    if (section === "updates") return updatesPage({ update, install, go });
    if (section === "log") return logPage(level, (next) => { level = next; draw(); });
    if (section === "store") return store(id);
    const app = apps.find((a) => a.id === id);
    return app
      ? setupPage(app, {
        dirty,
        failed: app.state?.[0] === "danger",
        edit: () => { dirty = true; draw(); },
        save: () => { dirty = false; draw(); },
        remove: () => { apps = apps.filter((a) => a !== app); go("#/apps"); },
      })
      : appsPage({
        apps,
        move: (from, to) => { const list = [...apps]; list.splice(to, 0, ...list.splice(from, 1)); apps = list; draw(); },
        show: (a, shown) => { a.shown = shown; draw(); },
      });
  };
  const draw = () => {
    const [, section, id] = address.split("/");
    if (section === "start") { render(startPage(go), root); return; }
    const item = ([value, icon, label]: Section) => html`<bk-nav-item href=${`#/${value}`} icon=${icon} ?current=${value === section}>${label}
      ${value === "updates" && !update.done ? html`<bk-status-dot slot="end" tone="accent" label="Update available"></bk-status-dot>` : nothing}</bk-nav-item>`;
    render(html`<bk-shell-app class="tilewick" data-bk-scope>
      <bk-brand slot="sidebar-header" href="#/apps"><bk-icon slot="start" name="demo-tilewick-accent"></bk-icon>Tilewick</bk-brand>
      <bk-nav slot="sidebar" label="Sections">
        ${CONTENT.map(item)}
        <bk-nav-group label="Settings">${SETTINGS.map(item)}</bk-nav-group>
        <bk-nav-group label="System">${SYSTEM.map(item)}</bk-nav-group>
      </bk-nav>
      ${themeNav()}
      ${section === "apps" ? html`${panel(apps, id)}
        <!-- On a phone the menu contains the apps too, under the sections. -->
        <bk-nav slot="drawer" label="Open an app"><bk-nav-group label="Apps">${appItems(apps, id)}</bk-nav-group></bk-nav>` : nothing}
      ${page(section, id)}
    </bk-shell-app>`, root);
  };
  root.addEventListener("navigate", (e) => {
    const { hash } = new URL((e as CustomEvent<NavigateDetail>).detail.href, location.href);
    if (!hash.startsWith("#/")) return;
    e.preventDefault();
    go(hash);
  });
  draw();
  return root;
}
