import { html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { SortableReorderDetail } from "../../../components/bk-sortable.js";
import type { BkSwitch } from "../../../components/bk-switch.js";
import type { App } from "./data.js";
import { logo, stage } from "./stage.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-chip-group.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-fieldset.js";
import "../../../components/bk-form-guard.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-input-number.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-input-time.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-meter.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/drag-indicator.js";
import "../../../icons/set/edit.js";
import "../../../icons/set/more-vert.js";
import "../../../icons/set/refresh.js";
import "../../../icons/set/remove.js";
// end of icons

interface AppsOptions { apps: App[]; move: (from: number, to: number) => void; show: (app: App, shown: boolean) => void }

/** The overview manages the apps: their order, what the screen shows, what they do now. */
export const appsPage = ({ apps, move, show }: AppsOptions) => {
  const problems = apps.filter((a) => a.state).length;
  return html`<bk-stack>
    <bk-page-header heading="Apps" description="The screen shows the apps in this order. The switch takes an app out of it.">
      <bk-button slot="breadcrumbs" variant="ghost" size="sm" data-nav-panel-toggle></bk-button>
      ${problems ? html`<bk-chip slot="badges" dot tone="danger">${problems === 1 ? "1 problem" : `${problems} problems`}</bk-chip>` : nothing}
      <bk-button slot="actions" href="#/store" variant="solid" tone="accent" icon="add">Add app</bk-button>
    </bk-page-header>
    <bk-item-group label="Apps" surface divided editing @reorder=${(e: CustomEvent<SortableReorderDetail>) => move(e.detail.from, e.detail.to)}>
      ${repeat(apps, (a) => a.id, (a) => html`<bk-item href=${`#/apps/${a.id}`} description=${a.now}>
        ${logo(a.id)}
        ${a.name}
        ${a.state ? html`<bk-chip slot="end" size="sm" dot tone=${a.state[0]}>${a.state[1]}</bk-chip>` : nothing}
        <bk-switch slot="end" size="sm" aria-label=${`Show ${a.name} on the screen`} .checked=${a.shown}
          @change=${(e: Event) => show(a, (e.target as BkSwitch).checked)}></bk-switch>
        <bk-button slot="handle" variant="ghost" icon="drag-indicator" label=${`Move ${a.name}`}></bk-button>
      </bk-item>`)}
    </bk-item-group>
    <bk-stack>
      <bk-text variant="h3" level="2">On the screen now</bk-text>
      <bk-grid cols="2" min="lg">${repeat(apps.filter((a) => a.shown), (a) => a.id, (a) => html`<bk-card heading=${a.name} level="3">
        ${logo(a.id, "sm")}
        <div inert>${a.tile()}</div>
      </bk-card>`)}</bk-grid>
    </bk-stack>
  </bk-stack>`;
};

interface SetupOptions { dirty: boolean; failed: boolean; edit: () => void; save: () => void; remove: () => void }

/** The setup of one app: its settings and sources, and the tile as the screen shows it. */
export const setupPage = (a: App, { dirty, failed, edit, save, remove }: SetupOptions) => html`<bk-form-guard>
  <form @input=${edit} @submit=${(e: Event) => { e.preventDefault(); save(); }}>
    <bk-stack>
      <bk-page-header heading=${a.name} description=${a.now}>
        <bk-button slot="breadcrumbs" type="button" variant="ghost" size="sm" data-nav-panel-toggle></bk-button>
        <bk-breadcrumbs slot="breadcrumbs" nowrap><a href="#/apps">Apps</a><span>${a.name}</span></bk-breadcrumbs>
        ${logo(a.id, "lg")}
        ${a.state ? html`<bk-chip slot="badges" dot tone=${a.state[0]}>${a.state[1]}</bk-chip>` : nothing}
        <bk-button slot="actions" type="submit" variant="solid" tone="accent" ?disabled=${!dirty}>Save</bk-button>
        <bk-menu slot="actions" placement="bottom-end" @select=${(e: CustomEvent<{ value: string }>) => { if (e.detail.value === "remove") remove(); }}>
          <bk-button slot="trigger" type="button" icon="more-vert" label=${`More for ${a.name}`}></bk-button>
          <bk-menu-item value="restart" icon="refresh">Restart</bk-menu-item>
          <bk-menu-item value="remove" icon="delete" tone="danger">Remove</bk-menu-item>
        </bk-menu>
      </bk-page-header>
      ${a.state ? html`<bk-alert tone=${a.state[0]}>${a.state[2]}</bk-alert>` : nothing}
      <bk-grid ratio="1:1" min="lg">
        <bk-stack>
          <bk-card heading="Settings" level="2">
            <bk-stack>
              <bk-input-text name="title" label="Title on the screen" value=${a.name}></bk-input-text>
              <bk-input-number name="every" label="Refresh" suffix="min" min="1" value="5"></bk-input-number>
              <bk-switch name="wake" label="Wake the screen" description="The screen goes on when the app has something new." label-position="start"></bk-switch>
            </bk-stack>
          </bk-card>
          <bk-card heading="On the screen" level="2">
            <bk-stack>
              <bk-segmented name="size" label="Size of the tile" value="large" block>
                <bk-segmented-item value="small">Small</bk-segmented-item><bk-segmented-item value="large">Large</bk-segmented-item>
              </bk-segmented>
              <bk-input-number name="seconds" label="Time on the screen" hint="Empty: the time from Screen." suffix="s" min="5" max="600" step="5"></bk-input-number>
              <bk-fieldset legend="Days"><bk-chip-group name="days" label="Days" selection="multiple" .values=${["1", "2", "3", "4", "5"]}>
                ${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => html`<bk-chip value=${i + 1}>${day}</bk-chip>`)}
              </bk-chip-group></bk-fieldset>
              <bk-grid cols="2" min="2xs">
                <bk-input-time name="from" label="From" hour-cycle="h23" value="07:00"></bk-input-time><bk-input-time name="to" label="To" hour-cycle="h23" value="19:00"></bk-input-time>
              </bk-grid>
            </bk-stack>
          </bk-card>
          <bk-card heading="Sign-in" description="The screen keeps the password and never shows it" level="2">
            <bk-stack>
              <bk-input-text name="user" label="User" autocomplete="off" value="desk@example.com"></bk-input-text>
              <bk-input-text name="password" type="password" label="Password" autocomplete="off" value=${failed ? "" : "example-password"}
                error=${failed ? "The sign-in failed today at 14:26. Enter the password again." : ""}></bk-input-text>
            </bk-stack>
          </bk-card>
          <bk-card heading="Sources" level="2">
            <bk-button slot="actions" type="button" size="sm" icon="add">Add source</bk-button>
            <bk-item-group label="Sources" divided>
              ${a.sources.map(([name, address]) => html`<bk-item description=${address}>${name}
                <bk-button slot="end" type="button" variant="ghost" icon="edit" label=${`Edit ${name}`}></bk-button></bk-item>`)}
            </bk-item-group>
          </bk-card>
        </bk-stack>
        <bk-stack>
          ${stage(a.tile())}
          <bk-card heading="About the app" level="2">
            <bk-stack>
              <bk-meter label="Memory" min="0" max="96" low="72" high="86" optimum="0" value=${a.memory} show-value value-text=${`${a.memory} kB`}>of 96 kB for each app</bk-meter>
              <bk-facts layout="rows">
                <bk-facts-item label="Version">${a.version}</bk-facts-item>
                <bk-facts-item label="Uses">${a.access}</bk-facts-item>
                <bk-facts-item label="On the screen">${a.shown ? "Yes" : "No"}</bk-facts-item>
              </bk-facts>
            </bk-stack>
          </bk-card>
        </bk-stack>
      </bk-grid>
    </bk-stack>
  </form>
</bk-form-guard>`;
