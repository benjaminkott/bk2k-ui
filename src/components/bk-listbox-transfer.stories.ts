import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-listbox-transfer.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; error: string; size: string; filter: boolean; reorder: boolean; required: boolean; disabled: boolean };

const permissions = () => html`
  <option value="read" selected>Read</option>
  <option value="write" selected>Write</option>
  <option value="export">Export</option>
  <option value="billing" data-description="Invoices and plans">Billing</option>
  <option value="audit">Audit log</option>
  <option value="members">Manage members</option>
  <option value="delete" disabled>Delete workspace</option>`;

const meta = {
  title: "Forms/Listbox Transfer",
  component: "bk-listbox-transfer",
  args: { label: "Permissions", hint: "Choose what the role may do.", error: "", size: "md", filter: false, reorder: false, required: false, disabled: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  parameters: { width: "xl" },
  render: (a) => html`<bk-listbox-transfer name="permissions" label=${a.label} hint=${a.hint} error=${a.error} size=${a.size}
      ?filter=${a.filter} ?reorder=${a.reorder} ?required=${a.required} ?disabled=${a.disabled}>${permissions()}</bk-listbox-transfer>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Two lists: select rows, then use the buttons. Enter or a double click moves a row too. */
export const Playground: Story = {};

/** `size` sets the row height. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    ${["sm", "md", "lg"].map((s) => html`<bk-listbox-transfer size=${s} label=${s}>${permissions()}</bk-listbox-transfer>`)}
  </bk-stack>`,
};

/** `filter` adds a search field above each list; the buttons "all" act on what shows. */
export const Filter: Story = { args: { filter: true } };

/** `reorder` keeps the order of the chosen list. Move up and Move down below it, or Alt + ↑ and Alt + ↓, move the selected rows. */
export const Reorder: Story = {
  args: { reorder: true, label: "Columns", hint: "The order here is the order in the report." },
};

/** Hover, keyboard focus, invalid, required and disabled. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-stack>
    <bk-listbox-transfer label="Default">${permissions()}</bk-listbox-transfer>
    <bk-listbox-transfer label="Invalid" error="Something is wrong.">${permissions()}</bk-listbox-transfer>
    <bk-listbox-transfer label="Required" required>${permissions()}</bk-listbox-transfer>
    <bk-listbox-transfer label="Disabled" disabled>${permissions()}</bk-listbox-transfer>
  </bk-stack>`,
};

/** In a form: one entry per chosen value, in the order of the chosen list. */
export const InAForm: Story = {
  name: "In a form (required)",
  render: () => html`<form @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      toast(`Submitted: ${new URLSearchParams(new FormData(e.target as HTMLFormElement) as unknown as Record<string, string>).toString() || "(nothing)"}`, { tone: "success" });
    }}>
    <bk-stack>
      <bk-listbox-transfer name="permissions" label="Permissions" required filter reorder hint="Choose at least one.">${permissions()}</bk-listbox-transfer>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** Names, buttons and announcements come from the page language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-listbox-transfer label="Berechtigungen" filter reorder>${permissions()}</bk-listbox-transfer></div>`,
};
