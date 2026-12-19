import { html, nothing, render } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { NavigateDetail } from "../../../internal/link.js";
import { themeMenu } from "../theme-control.js";
import { appsPage, setupPage } from "./apps.js";
import { APPS, type App } from "./data.js";
import { devicePage } from "./device.js";
import { OFFERS, offerPage, storePage, type Offer, type StoreView } from "./store.js";
import "../../../index.js";
import "../../demo-logos.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";

const SECTIONS = [["apps", "apps", "Apps"], ["store", "storefront", "Store"], ["device", "desktop-windows", "Device"]] as const;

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

  const go = (to: string) => { address = to; dirty = false; draw(); window.scrollTo({ top: 0 }); };
  const store = (id: string | undefined) => {
    const options = {
      view,
      change: (next: Partial<StoreView>) => { view = { ...view, ...next }; draw(); },
      installed: (app: string) => apps.some((a) => a.id === app),
      install: (o: Offer) => {
        apps = [...apps, { id: o.id, name: o.name, icon: o.icon, now: "Installed now", shown: true, version: o.version, memory: 0.4,
          access: o.access.map(([, name]) => name).join(", "), sources: [["This device", "192.0.2.40"]], tile: () => o.preview(false) }];
        draw();
      },
    };
    const offer = OFFERS.find((o) => o.id === id);
    return offer ? offerPage(offer, options) : storePage(options);
  };
  const page = (section: string, id: string | undefined) => {
    if (section === "device") return devicePage();
    if (section === "store") return store(id);
    const app = apps.find((a) => a.id === id);
    return app
      ? setupPage(app, {
        dirty,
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
    render(html`<bk-shell-app class="tilewick" data-bk-scope>
      <bk-brand slot="sidebar-header" href="#/apps"><bk-icon slot="start" name="demo-tilewick-accent"></bk-icon>Tilewick</bk-brand>
      <bk-nav slot="sidebar" label="Sections">
        ${SECTIONS.map(([value, icon, label]) => html`<bk-nav-item href=${`#/${value}`} icon=${icon} ?current=${value === section}>${label}</bk-nav-item>`)}
      </bk-nav>
      ${themeMenu({ slot: "sidebar-footer" })}
      ${section === "apps" ? html`${panel(apps, id)}
        <!-- On a phone the menu contains the apps too, under the sections. -->
        <bk-nav slot="drawer" label="Apps"><bk-nav-group label="Apps">${appItems(apps, id)}</bk-nav-group></bk-nav>` : nothing}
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
