import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-listbox-columns.js";
import "./bk-listbox-item.js";
import "./bk-select-cascade.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; error: string; placeholder?: string; size: string; clearable: boolean; required: boolean; disabled: boolean };

const places = () => html`
  <bk-listbox-item value="de" label="Germany">
    <bk-listbox-item value="by" label="Bavaria">
      <bk-listbox-item value="muc" label="Munich"></bk-listbox-item>
      <bk-listbox-item value="nue" label="Nuremberg"></bk-listbox-item>
    </bk-listbox-item>
    <bk-listbox-item value="sn" label="Saxony">
      <bk-listbox-item value="dre" label="Dresden"></bk-listbox-item>
      <bk-listbox-item value="lej" label="Leipzig"></bk-listbox-item>
    </bk-listbox-item>
  </bk-listbox-item>
  <bk-listbox-item value="fr" label="France">
    <bk-listbox-item value="idf" label="Ile-de-France">
      <bk-listbox-item value="par" label="Paris"></bk-listbox-item>
    </bk-listbox-item>
    <bk-listbox-item value="occ" label="Occitania" disabled></bk-listbox-item>
  </bk-listbox-item>
  <bk-listbox-item value="at" label="Austria">
    <bk-listbox-item value="vie" label="Vienna"></bk-listbox-item>
  </bk-listbox-item>`;

const meta = {
  title: "Forms/Select Cascade",
  component: "bk-select-cascade",
  subcomponents: { BkListboxColumns: "bk-listbox-columns", BkListboxItem: "bk-listbox-item" },
  args: { label: "Location", hint: "Country, region, city.", error: "", placeholder: "Choose a location…", size: "md", clearable: false, required: false, disabled: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-select-cascade class="demo-w-sm" name="location" label=${a.label} hint=${a.hint} error=${a.error} placeholder=${ifDefined(a.placeholder)}
      size=${a.size} ?clearable=${a.clearable} ?required=${a.required} ?disabled=${a.disabled}>${places()}</bk-select-cascade>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A select whose popup shows one level at a time. The value is the chosen leaf; the box shows the whole path. */
export const Playground: Story = {};

/** `size` sets the height of the box. */
export const Sizes: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    ${["sm", "md", "lg"].map((s) => html`<bk-select-cascade size=${s} aria-label=${s} placeholder="Choose a location…">${places()}</bk-select-cascade>`)}
  </bk-stack>`,
};

/** `selected` on a leaf chooses it at the start. */
export const Preselected: Story = {
  render: () => html`<bk-select-cascade class="demo-w-sm" label="Location" name="location">
    <bk-listbox-item value="de" label="Germany"><bk-listbox-item value="by" label="Bavaria"><bk-listbox-item value="muc" label="Munich" selected></bk-listbox-item></bk-listbox-item></bk-listbox-item>
    <bk-listbox-item value="at" label="Austria"><bk-listbox-item value="vie" label="Vienna"></bk-listbox-item></bk-listbox-item>
  </bk-select-cascade>`,
};

/** The columns without the field: inline content that fits a panel or a card. Left and Right move between the columns. */
export const Columns: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-listbox-columns label="Location" hint="Right opens the next column, Left goes back." value="muc"
    @change=${(e: Event) => toast(`Chose ${(e.target as HTMLElement & { path: string[] }).path.join(" / ")}`)}>${places()}</bk-listbox-columns>`,
};

/** Hover, keyboard focus, invalid, required and disabled. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="260px" class="demo-grid-start">
    <bk-select-cascade label="Default" placeholder="Choose…">${places()}</bk-select-cascade>
    <bk-select-cascade data-state="hover" label="Hover" placeholder="Choose…">${places()}</bk-select-cascade>
    <bk-select-cascade data-state="focus" label="Focus" placeholder="Choose…">${places()}</bk-select-cascade>
    <bk-select-cascade label="Invalid" error="Something is wrong." placeholder="Choose…">${places()}</bk-select-cascade>
    <bk-select-cascade label="Required" required placeholder="Choose…">${places()}</bk-select-cascade>
    <bk-select-cascade label="Disabled" disabled placeholder="Choose…">${places()}</bk-select-cascade>
  </bk-grid>`,
};

/** In a form: the form gets the leaf under `name`. */
export const InAForm: Story = {
  name: "In a form (required)",
  render: () => html`<form class="demo-w-sm" @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      toast(`Submitted: ${new URLSearchParams(new FormData(e.target as HTMLFormElement) as unknown as Record<string, string>).toString()}`, { tone: "success" });
    }}>
    <bk-stack>
      <bk-select-cascade name="location" label="Location" required hint="Choose a city.">${places()}</bk-select-cascade>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** The name of a column and the back button come from the page language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-select-cascade class="demo-w-sm" label="Standort" placeholder="Standort wählen…">${places()}</bk-select-cascade></div>`,
};
