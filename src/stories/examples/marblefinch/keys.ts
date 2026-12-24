import { html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { CommandSelectDetail } from "../../../components/bk-command-menu.js";
import type { BkInputFile } from "../../../components/bk-input-file.js";
import type { SortableReorderDetail } from "../../../components/bk-sortable.js";
import { ACTIONS, actionOf, ICONS, LIGHTS, PROGRAMS, SOURCES, type Grid, type Key, type Look, type Step } from "./data.js";
import type { App } from "./frame.js";
import { keyPicture, lookOf, nameOf, padEditor, padPicture, NAMES_UP_TO } from "./pad.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-combobox.js";
import "../../../components/bk-command-menu.js";
import "../../../components/bk-dialog.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-file.js";
import "../../../components/bk-input-number.js";
import "../../../components/bk-input-shortcut.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-kbd.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-select.js";
import "../../../components/bk-spinner.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-swatch-group.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-tabs.js";
import "../../../components/bk-tabs-item.js";
import "../../../components/bk-tabs-panel.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/arrow-back.js";
import "../../../icons/set/close.js";
import "../../../icons/set/copy.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/description.js";
import "../../../icons/set/drag-indicator.js";
import "../../../icons/set/edit.js";
import "../../../icons/set/grid.js";
import "../../../icons/set/image.js";
import "../../../icons/set/play-arrow.js";
// end of icons

const GRIDS: Grid[] = [3, 4, 5];

/** The first empty place. */
export const empty = (keys: Key[]) => { let at = 0; while (keys.some((k) => k.at === at)) at++; return at; };

/** Divides the display again. A key keeps its row and its column. A key that has no place any more goes to the first empty one. */
function divide(app: App, grid: Grid) {
  const { keys, grid: old } = app.state;
  const fits = (k: Key) => Math.floor(k.at / old) < grid && k.at % old < grid;
  const next = keys.filter(fits).map((k) => ({ ...k, at: Math.floor(k.at / old) * grid + (k.at % old) }));
  for (const k of keys.filter((x) => !fits(x))) next.push({ ...k, at: empty(next) });
  app.set({ grid, keys: next });
}

const value = (e: Event) => (e.target as HTMLInputElement).value;

/** "Play, Screenshot, Photos and 2 more": what the user recognises, not only a number. */
export function summary(keys: Key[]) {
  const names = [...keys].sort((a, b) => a.at - b.at).slice(0, 3).map((k) => nameOf(lookOf(k))).join(", ");
  return !names ? "No keys yet" : keys.length > 3 ? `${names} and ${keys.length - 3} more` : names;
}

const detail = ({ action, target }: Step) => action === "shortcut" ? html`<bk-kbd size="sm" keys=${target}></bk-kbd>` : action === "wait" ? `${target} seconds` : target || actionOf(action).description;

/** Changes one key. */
const change = (app: App, k: Key, to: Partial<Key>) => app.set({ keys: app.state.keys.map((x) => (x.id === k.id ? { ...k, ...to } : x)) });

/** The steps of a press or of a hold, in their order. */
function steps(app: App, k: Key) {
  const list = app.ui.hold ? "hold" : "press";
  const all = k[list];
  const move = ({ detail: d }: CustomEvent<SortableReorderDetail>) => {
    const next = [...all];
    next.splice(d.to, 0, ...next.splice(d.from, 1));
    change(app, k, { [list]: next });
  };
  return html`<bk-stack>
    <bk-segmented block size="sm" aria-label="When" value=${list} @change=${(e: Event) => app.show({ hold: value(e) === "hold" })}>
      <bk-segmented-item value="press">Press</bk-segmented-item><bk-segmented-item value="hold">Hold</bk-segmented-item>
    </bk-segmented>
    ${all.length
      ? html`<bk-item-group label="Steps" divided ?editing=${all.length > 1} @reorder=${move}>${repeat(all, (s) => s.id, (s, i) => {
          const a = actionOf(s.action);
          return html`<bk-item>
            ${app.ui.running === i ? html`<bk-spinner slot="start"></bk-spinner>` : html`<bk-icon slot="start" name=${a.icon}></bk-icon>`}
            ${a.name}<span slot="description">${detail(s)}</span>
            ${a.field ? html`<bk-button slot="end" variant="ghost" size="sm" icon="edit" label=${`Edit step ${i + 1}: ${a.name}`} @click=${() => app.show({ flow: { list, step: { ...s } } })}></bk-button>` : nothing}
            <bk-button slot="end" variant="ghost" size="sm" icon="close" label=${`Remove step ${i + 1}: ${a.name}`} @click=${() => change(app, k, { [list]: all.filter((x) => x !== s) })}></bk-button>
            ${all.length > 1 ? html`<bk-button slot="handle" variant="ghost" size="sm" icon="drag-indicator" label=${`Move step ${i + 1}: ${a.name}`}></bk-button>` : nothing}
          </bk-item>`;
        })}</bk-item-group>`
      : html`<bk-text variant="small" muted>${app.ui.hold ? "Nothing happens yet when you hold the key. Use it for a second action." : "The key does nothing yet."}</bk-text>`}
    <bk-cluster><bk-button size="sm" icon="add" @click=${() => app.show({ flow: { list } })}>Add a step</bk-button>
      ${all.length ? html`<bk-button variant="ghost" size="sm" icon="play-arrow" ?disabled=${app.ui.running !== undefined} @click=${() => app.run(k)}>Try it</bk-button>` : nothing}</bk-cluster>
  </bk-stack>`;
}

/** The look of the key, one for each state. A change shows on the keypad at once. */
function look(app: App, k: Key) {
  const side = k.two ? app.ui.side : 0;
  const l = k.looks[side];
  const set = (to: Partial<Look>) => change(app, k, { looks: k.looks.map((x, i) => (i === side ? { ...x, ...to } : x)) as Key["looks"] });
  const picture = (e: Event) => { const [file] = (e.target as BkInputFile).files; if (file) set({ image: URL.createObjectURL(file) }); };
  return html`<bk-stack>
    <bk-switch label="Two states" description="The key looks different while it is on." .checked=${k.two}
      @change=${(e: Event) => { const two = (e.target as HTMLInputElement).checked; change(app, k, { two, on: two && k.on }); app.show({ side: two ? 1 : 0 }); }}></bk-switch>
    ${k.two ? html`<bk-segmented block size="sm" aria-label="State" value=${String(side)} @change=${(e: Event) => app.show({ side: value(e) === "1" ? 1 : 0 })}>
        <bk-segmented-item value="0">Off</bk-segmented-item><bk-segmented-item value="1">On</bk-segmented-item>
      </bk-segmented>
      ${side ? html`<bk-select label="The key is on" .value=${k.source} @change=${(e: Event) => change(app, k, { source: value(e) })}>${SOURCES.map(([id, name]) => html`<option value=${id}>${name}</option>`)}</bk-select>` : nothing}` : nothing}
    <bk-input-text label="Name" maxlength="16" .value=${l.name} @input=${(e: Event) => set({ name: value(e) })}></bk-input-text>
    <bk-switch label="Show the name on the key" description=${app.state.grid > NAMES_UP_TO ? `With ${app.state.grid} × ${app.state.grid} keys the display shows only icons.` : "Without it the icon is larger."} ?disabled=${app.state.grid > NAMES_UP_TO}
      .checked=${k.named && app.state.grid <= NAMES_UP_TO} @change=${(e: Event) => change(app, k, { named: (e.target as HTMLInputElement).checked })}></bk-switch>
    ${l.image ? nothing : html`<bk-swatch-group label="Light" clearable none-label="No light" .value=${LIGHTS.find(([id]) => id === l.light)?.[1] ?? ""} @change=${(e: Event) => set({ light: LIGHTS.find(([, colour]) => colour === value(e))?.[0] ?? "" })}>
      ${LIGHTS.map(([, colour, name]) => html`<option value=${colour}>${name}</option>`)}</bk-swatch-group>`}
    ${l.image
      ? html`<bk-item-group label="Picture" surface><bk-item description="Fills the whole key">
          <bk-icon slot="start" name="image"></bk-icon>Your picture<bk-button slot="end" size="sm" @click=${() => set({ image: undefined })}>Use an icon</bk-button></bk-item></bk-item-group>`
      : html`<bk-combobox label="Icon" layout="grid" .value=${l.icon} @change=${(e: Event) => set({ icon: value(e) })}>
          ${ICONS.map(([icon, name]) => html`<option value=${icon} data-icon=${icon}>${name}</option>`)}</bk-combobox>
        <bk-input-file size="sm" label="Or a picture" accept="image/*" @change=${picture}></bk-input-file>`}
  </bk-stack>`;
}

/** What the chosen key does and how it looks. Each change works at once: there is nothing to save. */
function inspector(app: App) {
  const { keys } = app.state;
  const k = keys.find((x) => x.id === app.ui.key);
  if (!k) return html`<bk-empty-state size="sm" icon="add" heading="Your first key">Click a place on the keypad and choose what the key does. You can change how it looks after that.</bk-empty-state>`;
  const now = k.two ? k.looks[app.ui.side] : lookOf(k);
  const name = nameOf(now);
  return html`<bk-card heading=${name} level="2">
    ${keyPicture(now)}
    <bk-button slot="actions" variant="ghost" size="sm" icon="copy" label="Duplicate the key" ?disabled=${keys.length >= app.state.grid ** 2} @click=${() => app.copy(k)}></bk-button>
    <bk-button slot="actions" variant="ghost" size="sm" icon="delete" label="Delete the key" @click=${() => app.remove(k)}></bk-button>
    <bk-tabs value=${app.ui.tab} label="Settings of the key" @change=${(e: Event) => { if (e.target === e.currentTarget) app.show({ tab: value(e) as "does" | "looks" }); }}>
      <bk-tabs-item value="does">What it does</bk-tabs-item><bk-tabs-item value="looks">How it looks</bk-tabs-item>
      <bk-tabs-panel value="does">${steps(app, k)}</bk-tabs-panel>
      <bk-tabs-panel value="looks">${look(app, k)}</bk-tabs-panel>
    </bk-tabs>
  </bk-card>`;
}

/** The display, large to work on it, or as large as it is on the desk. A change shows in both. */
function stage(app: App) {
  const { keys, grid } = app.state;
  const { real } = app.ui;
  // The real size shows the chosen key in the state that the user changes, as the large one does.
  const shown = keys.map((k) => (k.id === app.ui.key && k.two ? { ...k, on: app.ui.side === 1 } : k));
  const full = GRIDS.filter((n) => n ** 2 < keys.length);
  return html`<bk-stack data-sticky>
    <bk-bar>
      <bk-segmented size="sm" aria-label="Keys on the display" value=${String(grid)} @change=${(e: Event) => divide(app, Number(value(e)) as Grid)}>
        ${GRIDS.map((n) => html`<bk-segmented-item value=${String(n)} ?disabled=${full.includes(n)}>${n} × ${n}</bk-segmented-item>`)}
      </bk-segmented>
      <bk-segmented slot="end" size="sm" aria-label="Size of the display" value=${real ? "real" : "large"} @change=${(e: Event) => app.show({ real: value(e) === "real" })}>
        <bk-segmented-item value="large">Large</bk-segmented-item><bk-segmented-item value="real">Real size</bk-segmented-item>
      </bk-segmented>
    </bk-bar>
    ${real ? padPicture(app, shown, `The display in its real size: ${summary(keys)}`, { real }) : padEditor(app)}
    ${real || full.length ? html`<bk-text variant="small" muted align="center">${real ? "About as large as on the 4-inch display." : `${full.at(-1)} × ${full.at(-1)} has no room for ${keys.length} keys.`}</bk-text>` : nothing}
    ${real || !keys.length ? nothing : html`<bk-text variant="small" muted align="center"><bk-kbd size="sm" keys="Delete"></bk-kbd> deletes the chosen key, <bk-kbd size="sm" keys="Mod+Z"></bk-kbd> brings it back.</bk-text>`}
  </bk-stack>`;
}

/** The keypad itself is the list: the user sees what is on the desk, and changes it there. */
export function keysPage(app: App) {
  const { keys, allowed } = app.state;
  return html`<bk-stack>
    <bk-page-header heading="Keys" description=${keys.length ? "Click a key to change it. Drag it to move it." : "Put on the keypad what you do often."}></bk-page-header>
    ${allowed ? nothing : html`<bk-alert tone="warning" heading="The keys are off">The keypad may not press keys on this computer.
      <bk-button slot="actions" size="sm" @click=${() => app.set({ allowed: true })}>Switch on</bk-button></bk-alert>`}
    <bk-grid class="editor" ratio="1:1" align="start">${stage(app)}${inspector(app)}</bk-grid>
  </bk-stack>`;
}

/** The dialog of one step: first the action, then the one field that the action needs. An action without a field is ready at once. */
export function stepDialog(app: App) {
  const { flow } = app.ui;
  if (!flow) return nothing;
  const { step, list, at } = flow;
  const a = step && actionOf(step.action);
  const known = step && app.state.keys.some((k) => [...k.press, ...k.hold].some((s) => s.id === step.id));
  const pick = (e: CustomEvent<CommandSelectDetail>) => {
    const next = { id: app.id(), action: e.detail.item.id, target: "" };
    if (actionOf(next.action).field) app.show({ flow: { list, at, step: next } });
    else app.finish(next);
  };
  const set = (e: Event) => app.show({ flow: { list, at, step: { ...step!, target: value(e) } } });
  const field = !step ? nothing : {
    shortcut: html`<bk-input-shortcut label="Shortcut" hint="Click here and press the keys together." required single-key clearable .value=${step.target} @change=${set}></bk-input-shortcut>`,
    program: html`<bk-combobox label="Program" placeholder="Search…" required .value=${step.target} @change=${set}>${PROGRAMS.map((p) => html`<option>${p}</option>`)}</bk-combobox>`,
    website: html`<bk-input-text label="Address" placeholder="example.com" required .value=${step.target} @input=${set}></bk-input-text>`,
    text: html`<bk-input-text label="Text" required .value=${step.target} @input=${set}></bk-input-text>`,
    command: html`<bk-input-text label="Command" hint="It runs with your rights on this computer." required .value=${step.target} @input=${set}></bk-input-text>`,
    wait: html`<bk-input-number label="Seconds" min="1" max="60" required .value=${step.target} @change=${set}></bk-input-number>`,
  }[a!.field!];
  const ask = list === "new" ? "What does the new key do?" : "What happens next?";
  return html`<bk-dialog data-dialog="step" size=${a ? "sm" : "md"} ?bare=${!a} heading=${a ? a.name : ask} description=${a ? a.description : nothing} @close=${() => app.show({ flow: undefined })}>
    ${a
      ? html`<form id="step" @submit=${(e: Event) => { e.preventDefault(); app.finish(step!); }}>${field}</form>
        <bk-bar slot="footer">
          ${known ? nothing : html`<bk-button variant="ghost" icon="arrow-back" @click=${() => app.show({ flow: { list, at } })}>Other action</bk-button>`}
          <bk-button slot="end" type="submit" form="step" variant="solid" tone="accent">${known ? "Save" : list === "new" ? "Add key" : "Add step"}</bk-button>
        </bk-bar>`
      : html`<bk-command-menu autofocus placeholder=${ask} .items=${(list === "new" ? ACTIONS.filter((x) => x.group !== "Order") : ACTIONS).map(({ id, name, group, icon, description, keywords }) => ({ id, label: name, group, icon, description, keywords }))} @select=${pick}></bk-command-menu>`}
  </bk-dialog>`;
}
