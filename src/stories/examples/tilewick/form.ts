import { html } from "lit";
import type { BkDialog } from "../../../components/bk-dialog.js";
import "../../../components/bk-button.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-form-guard.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-switch.js";

/** The settings of the screen, by the name of the field. */
export type Values = Record<string, string | boolean>;

/** What a page of settings gets: `live` has the changes that the user did not save yet. */
export interface SettingsOptions {
  saved: Values; live: Values; dirty: boolean;
  edit: (changes: Values) => void; save: () => void; go: (to: string) => void;
}

/** The values of all fields of a form. A switch that is off has no entry in `FormData`, so this reads the elements. */
export const valuesOf = (form: HTMLFormElement): Values => Object.fromEntries([...form.elements]
  .map((e) => e as HTMLInputElement).filter((e) => e.getAttribute("name"))
  .map((e) => [e.getAttribute("name")!, e.localName === "bk-switch" ? e.checked : String(e.value)]));

/** A page of settings: one form, one Save button in the header, and a warning before changes are lost. */
export const settingsPage = (heading: string, description: string, { dirty, edit, save }: SettingsOptions, content: unknown, badge?: unknown) => html`<bk-form-guard>
  <form @input=${(e: Event) => edit(valuesOf(e.currentTarget as HTMLFormElement))} @submit=${(e: Event) => { e.preventDefault(); save(); }}>
    <bk-stack>
      <bk-page-header heading=${heading} description=${description}>
        ${badge}
        <bk-button slot="actions" type="submit" variant="solid" tone="accent" ?disabled=${!dirty}>Save</bk-button>
      </bk-page-header>
      ${content}
    </bk-stack>
  </form>
</bk-form-guard>`;

/** Opens a dialog of the page. The dialog is in the scope of the app, so it has its look. */
export const openDialog = (e: Event, name: string) =>
  (e.currentTarget as HTMLElement).closest("bk-shell-app")!.querySelector<BkDialog>(`bk-dialog[data-dialog="${name}"]`)!.show();

export const fact = (label: string, value: unknown) => html`<bk-facts-item label=${label}>${value}</bk-facts-item>`;

/** A switch in a row of settings: the text at the start, the control at the end. */
export const toggle = (v: Values, name: string, label: string, description = "") =>
  html`<bk-switch name=${name} label=${label} description=${description} label-position="start" ?checked=${!!v[name]}></bk-switch>`;
