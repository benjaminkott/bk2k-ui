import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { InlineEditSaveDetail } from "./bk-inline-edit.js";
import "./bk-inline-edit.js";
import "./bk-button.js";
import "./bk-dialog.js";
import "./bk-stack.js";

type Args = { value: string; label: string; placeholder: string; size: string; disabledReason: string; required: boolean };

const meta = {
  title: "Forms/Inline Edit",
  component: "bk-inline-edit",
  args: { value: "Quarterly report", label: "Document name", placeholder: "Untitled", size: "md", disabledReason: "", required: true },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-inline-edit value=${a.value} label=${a.label} placeholder=${a.placeholder} size=${a.size}
    disabled-reason=${a.disabledReason} ?required=${a.required}></bk-inline-edit>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A text that turns into a field on click, with a control for each property. */
export const Playground: Story = {};

/** `size` follows the text size of the page. */
export const Sizes: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack class="demo-text">
    <bk-inline-edit value="Small, e.g. on a tab" label="Tab name" size="sm"></bk-inline-edit>
    <bk-inline-edit value="Medium, the default" label="Name"></bk-inline-edit>
    <bk-inline-edit value="Large, e.g. a page title" label="Page title" size="lg"></bk-inline-edit>
  </bk-stack>`,
};

/** The pencil shows on hover and keyboard focus (always on touch screens). Here the field is open. */
export const Editing: Story = {
  render: () => html`<bk-inline-edit value="Quarterly report" label="Document name" editing></bk-inline-edit>`,
  parameters: { width: "md" },
};

/** Async confirm: `preventDefault()`, then `done()` or `done(message)`. The name "taken" fails. */
export const AsyncSave: Story = {
  name: "Async save with error",
  render: () => {
    const onSave = (e: CustomEvent<InlineEditSaveDetail>) => {
      e.preventDefault();
      setTimeout(() => e.detail.done(e.detail.value.toLowerCase() === "taken" ? "This name is already taken." : undefined), 800);
    };
    return html`<bk-inline-edit value="Rename me to “taken”" label="Project name" @save=${onSave}></bk-inline-edit>`;
  },
  parameters: { width: "md" },
};

/** In a native heading, the text keeps the heading role. */
export const AsHeading: Story = {
  name: "As a heading",
  parameters: { width: "md" },
  render: () => html`<h2 class="demo-title">
    <bk-inline-edit value="Launch plan 2027" label="Page title"></bk-inline-edit>
  </h2>`,
};

/** Hover and keyboard focus reveal the pencil; the open field shows its focus ring. Empty, it shows its placeholder; `disabled-reason` locks it and says why. */
export const States: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack class="demo-text">
    <bk-inline-edit value="Default" label="Name"></bk-inline-edit>
    <bk-inline-edit value="" placeholder="Add a description" label="Description"></bk-inline-edit>
    <bk-inline-edit data-state="hover" value="Hover" label="Name"></bk-inline-edit>
    <bk-inline-edit data-state="focus" value="Keyboard focus" label="Name"></bk-inline-edit>
    <bk-inline-edit value="Locked title" label="Title" disabled-reason="Only owners can rename this project"></bk-inline-edit>
    <bk-inline-edit data-state="focus" editing value="Editing" label="Name"></bk-inline-edit>
  </bk-stack>`,
};

/** Esc cancels the edit, not the dialog. */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as HTMLElement & { show(): void }).show()}>Open dialog</bk-button>
    <bk-dialog heading="Project settings">
      <bk-inline-edit value="Website relaunch" label="Project name"></bk-inline-edit>
    </bk-dialog>`,
};

/** The labels of the buttons follow the language. */
export const Localized: Story = {
  parameters: { width: "md" },
  render: () => html`<div lang="de"><bk-inline-edit value="Quartalsbericht" label="Dokumentname" editing></bk-inline-edit></div>`,
};
