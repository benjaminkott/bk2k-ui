import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { SortableReorderDetail } from "../../components/bk-sortable.js";
import type { StatusDotTone } from "../../components/bk-status-dot.js";
import type { BkSwitch } from "../../components/bk-switch.js";
import type { NavigateDetail } from "../../internal/link.js";
import "../demo-logos.js";
import "../../components/bk-alert.js";
import "../../components/bk-brand.js";
import "../../components/bk-breadcrumbs.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chip.js";
import "../../components/bk-facts.js";
import "../../components/bk-facts-item.js";
import "../../components/bk-form-guard.js";
import "../../components/bk-grid.js";
import "../../components/bk-icon-tile.js";
import "../../components/bk-input-number.js";
import "../../components/bk-input-text.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-menu.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-meter.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-divider.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-page-header.js";
import "../../components/bk-panel.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-stack.js";
import "../../components/bk-status-dot.js";
import "../../components/bk-switch.js";

const meta = {
  title: "Patterns/Sections And Records",
  parameters: {
    docs: {
      description: {
        component: `An app with a few sections, where one section contains a few records that the user sets up one by one (BUILDING.md,
"Sections and records"):

- The \`sidebar\` contains the sections. The \`nav-panel\` contains the records of the current section.
- The overview page manages the records: their order, what shows, what they do now. The panel only opens them.
- The button that shows and hides the panel is the first item in the \`breadcrumbs\` of each page of the section, also of the overview.
- On a phone the overview is the list. The trail goes back to it, and the button opens the panel as a drawer.
- A section without records has no panel (Settings).
- A record in the panel has a status dot only when it needs the user.

\`Examples/Tilewick\` is a whole app with this structure.`,
      },
    },
  },
} satisfies Meta;
export default meta;

interface App { id: string; name: string; icon: string; now: string; shown: boolean; state?: [StatusDotTone & ("warning" | "danger"), string, string] }
const APPS: App[] = [
  { id: "paylark", name: "Paylark", icon: "demo-paylark", now: "The next pay run is on 28 May", shown: true },
  { id: "tallyway", name: "Tallyway", icon: "demo-tallyway", now: "12 invoices are open, 2 are late", shown: true },
  { id: "noonpetal", name: "Noonpetal", icon: "demo-noonpetal", now: "The sign-in is no longer valid", shown: true,
    state: ["danger", "Error", "Noonpetal refused the sign-in. Enter the password again."] },
  { id: "inkwhistle", name: "Inkwhistle", icon: "demo-inkwhistle", now: "148 documents, 3 are new", shown: false },
  { id: "bramblecart", name: "Bramblecart", icon: "demo-bramblecart", now: "No value for 10 minutes", shown: true,
    state: ["warning", "Waiting", "Bramblecart has sent no value for 10 minutes."] },
];
const SECTIONS = [["apps", "apps", "Apps"], ["settings", "settings", "Settings"]] as const;

/** The recipe of BUILDING.md. `start` is the address that the demo opens with. */
const app = (start: string) => () => {
  const root = document.createElement("div");
  let apps = APPS.map((m) => ({ ...m }));
  let address = start;
  let dirty = false;

  const overview = () => html`<bk-stack>
    <bk-page-header heading="Apps" description="The screen shows the apps in this order. The switch takes an app out of it.">
      <bk-button slot="breadcrumbs" variant="ghost" size="sm" data-nav-panel-toggle></bk-button>
    </bk-page-header>
    <bk-item-group label="Apps" surface divided editing @reorder=${(e: CustomEvent<SortableReorderDetail>) => {
      const list = [...apps];
      list.splice(e.detail.to, 0, ...list.splice(e.detail.from, 1));
      apps = list;
      draw();
    }}>
      ${repeat(apps, (m) => m.id, (m) => html`<bk-item href=${`#/apps/${m.id}`} description=${m.now}>
        <bk-icon-tile slot="start" icon=${m.icon}></bk-icon-tile>
        ${m.name}
        ${m.state ? html`<bk-chip slot="end" size="sm" dot tone=${m.state[0]}>${m.state[1]}</bk-chip>` : nothing}
        <bk-switch slot="end" size="sm" aria-label=${`Show ${m.name} on the screen`} .checked=${m.shown}
          @change=${(e: Event) => { m.shown = (e.target as BkSwitch).checked; draw(); }}></bk-switch>
        <bk-button slot="handle" variant="ghost" icon="drag-indicator" label=${`Move ${m.name}`}></bk-button>
      </bk-item>`)}
    </bk-item-group>
  </bk-stack>`;

  const record = (m: App) => html`<bk-form-guard>
    <form @input=${() => { dirty = true; draw(); }} @submit=${(e: Event) => { e.preventDefault(); dirty = false; draw(); }}>
      <bk-stack>
        <bk-page-header heading=${m.name} description=${m.now}>
          <bk-button slot="breadcrumbs" variant="ghost" size="sm" data-nav-panel-toggle></bk-button>
          <bk-breadcrumbs slot="breadcrumbs" nowrap><a href="#/apps">Apps</a><span>${m.name}</span></bk-breadcrumbs>
          <bk-icon-tile slot="start" size="lg" icon=${m.icon}></bk-icon-tile>
          ${m.state ? html`<bk-chip slot="badges" dot tone=${m.state[0]}>${m.state[1]}</bk-chip>` : nothing}
          <bk-button slot="actions" type="submit" variant="solid" tone="accent" ?disabled=${!dirty}>Save</bk-button>
          <bk-menu slot="actions" placement="bottom-end">
            <bk-button slot="trigger" type="button" icon="more-vert" label=${`More for ${m.name}`}></bk-button>
            <bk-menu-item value="restart" icon="refresh">Restart</bk-menu-item>
            <bk-menu-item value="remove" icon="delete" tone="danger">Remove</bk-menu-item>
          </bk-menu>
        </bk-page-header>
        ${m.state ? html`<bk-alert tone=${m.state[0]}>${m.state[2]}</bk-alert>` : nothing}
        <bk-grid ratio="2:1">
          <bk-stack>
            <bk-card heading="Settings" level="2">
              <bk-stack>
                <bk-input-text name="title" label="Title on the screen" value=${m.name}></bk-input-text>
                <bk-input-number name="every" label="Refresh" suffix="min" min="1" value="5"></bk-input-number>
              </bk-stack>
            </bk-card>
            <bk-card heading="Sources" level="2">
              <bk-button slot="actions" type="button" size="sm" icon="add">Add source</bk-button>
              <bk-item-group label="Sources" divided>
                ${[["Office", "192.0.2.10"], ["Workshop", "192.0.2.24"]].map(([name, address]) => html`<bk-item description=${address}>${name}
                  <bk-button slot="end" type="button" variant="ghost" icon="edit" label=${`Edit ${name}`}></bk-button></bk-item>`)}
              </bk-item-group>
            </bk-card>
          </bk-stack>
          <bk-card heading="About the app" level="2">
            <bk-stack>
              <bk-meter label="Memory" min="0" max="8" value="1.4" show-value value-text="1.4 MB">of 8 MB</bk-meter>
              <bk-facts layout="rows">
                <bk-facts-item label="Version">1.0.0</bk-facts-item>
                <bk-facts-item label="Permissions">Network: only the addresses of its sources</bk-facts-item>
              </bk-facts>
            </bk-stack>
          </bk-card>
        </bk-grid>
      </bk-stack>
    </form>
  </bk-form-guard>`;

  const settings = () => html`<bk-stack>
    <bk-page-header heading="Settings" description="They apply to all apps."></bk-page-header>
    <bk-card heading="Screen" level="2"><bk-stack>
      <bk-switch label="Switch off at night" description="From 22:00 to 06:00." label-position="start" checked></bk-switch>
      <bk-switch label="Show the time" description="At the top of each page." label-position="start"></bk-switch>
    </bk-stack></bk-card>
  </bk-stack>`;

  const panel = (id: string | undefined) => html`<bk-panel slot="nav-panel" heading="Apps">
    <bk-button slot="actions" variant="ghost" size="sm" icon="add" label="Add app"></bk-button>
    <bk-nav label="Apps">
      <bk-nav-item href="#/apps" icon="format-list-bulleted" ?current=${!id}>Overview</bk-nav-item>
      <bk-nav-divider></bk-nav-divider>
      ${repeat(apps, (m) => m.id, (m) => html`<bk-nav-item href=${`#/apps/${m.id}`} icon=${m.icon} ?current=${m.id === id}>
        ${m.name}${m.state ? html`<bk-status-dot slot="end" tone=${m.state[0]} label=${m.state[1]}></bk-status-dot>` : nothing}
      </bk-nav-item>`)}
    </bk-nav>
  </bk-panel>`;

  const draw = () => {
    const [, section, id] = address.split("/");
    const current = apps.find((m) => m.id === id);
    render(html`<bk-shell-app>
      <bk-brand slot="sidebar-header" href="#/apps"><bk-icon slot="start" name="demo-backoffice-accent"></bk-icon>Backoffice</bk-brand>
      <bk-nav slot="sidebar" label="Sections">
        ${SECTIONS.map(([value, icon, label]) => html`<bk-nav-item href=${`#/${value}`} icon=${icon} ?current=${value === section}>${label}</bk-nav-item>`)}
      </bk-nav>
      ${section === "apps" ? panel(current?.id) : nothing}
      ${section === "settings" ? settings() : current ? record(current) : overview()}
    </bk-shell-app>`, root);
  };
  // The demo is its own router: a link changes the address of the demo, not the address of the page.
  root.addEventListener("navigate", (e) => {
    const { href } = (e as CustomEvent<NavigateDetail>).detail;
    const hash = new URL(href, location.href).hash;
    if (!hash.startsWith("#/")) return;
    e.preventDefault();
    address = hash;
    dirty = false;
    draw();
  });
  draw();
  return root;
};

/** The overview manages the records. The panel beside it opens them. */
export const Overview: StoryObj = { parameters: { stage: "full" }, render: app("#/apps") };

/** A record: the button of the panel is before the trail, \`Save\` and the menu are the actions. */
export const Record: StoryObj = { parameters: { stage: "full" }, render: app("#/apps/noonpetal") };

/** On a phone the overview is the list of the records. The panel is a drawer for a change from one record to the next. */
export const Phone: StoryObj = { parameters: { stage: "phone" }, render: app("#/apps/noonpetal") };
