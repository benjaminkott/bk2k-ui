import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { InputInlineSaveDetail } from "./bk-input-inline.js";
import "./bk-input-inline.js";
import "./bk-button.js";
import "./bk-dialog.js";
import "./bk-stack.js";
import "./bk-badge.js";
import "./bk-select.js";
import "./bk-input-date.js";
import "./bk-input-text.js";

type Args = { value: string; label: string; placeholder: string; size: string; disabledReason: string; required: boolean };

const meta = {
  title: "Forms/Input Inline",
  component: "bk-input-inline",
  args: { value: "Quarterly report", label: "Document name", placeholder: "Untitled", size: "md", disabledReason: "", required: true },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-input-inline value=${a.value} label=${a.label} placeholder=${a.placeholder} size=${a.size}
    disabled-reason=${a.disabledReason} ?required=${a.required}></bk-input-inline>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A text that turns into a field on click, with a control for each property. */
export const Playground: Story = {};

/** `size` follows the text size of the page. */
export const Sizes: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack class="demo-text">
    <bk-input-inline value="Small, for example on a tab" label="Tab name" size="sm"></bk-input-inline>
    <bk-input-inline value="Medium, the default" label="Name"></bk-input-inline>
    <bk-input-inline value="Large, for example a page title" label="Page title" size="lg"></bk-input-inline>
  </bk-stack>`,
};

/** The pencil shows on hover and keyboard focus (always on touch screens). Here the field is open. */
export const Editing: Story = {
  render: () => html`<bk-input-inline value="Quarterly report" label="Document name" editing></bk-input-inline>`,
  parameters: { width: "md" },
};

/** `--bk-input-inline-edit-opacity: 1` shows the pencil always, where the name is the only thing to edit and nothing else says so. */
export const PencilAlways: Story = {
  name: "Pencil always visible",
  render: () => html`<bk-input-inline style="--bk-input-inline-edit-opacity: 1" value="Quarterly report" label="Document name"></bk-input-inline>`,
  parameters: { width: "md" },
};

/** Async confirm: `preventDefault()`, then `done()` or `done(message)`. The name "taken" fails. */
export const AsyncSave: Story = {
  name: "Async save with error",
  render: () => {
    const onSave = (e: CustomEvent<InputInlineSaveDetail>) => {
      e.preventDefault();
      setTimeout(() => e.detail.done(e.detail.value.toLowerCase() === "taken" ? "This name is already taken." : undefined), 800);
    };
    return html`<bk-input-inline value="Rename me to “taken”" label="Project name" @save=${onSave}></bk-input-inline>`;
  },
  parameters: { width: "md" },
};

/** In a native heading, the text keeps the heading role. */
export const AsHeading: Story = {
  name: "As a heading",
  parameters: { width: "md" },
  render: () => html`<h2 class="demo-title">
    <bk-input-inline value="Launch plan 2027" label="Page title"></bk-input-inline>
  </h2>`,
};

/** Slot a form control in `edit` and the read view in `display` to edit any field in place: a status, a date, a description. Check or Enter saves, Esc or the cross cancels. */
export const AnyField: Story = {
  name: "Any field",
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-input-inline label="Status" value="open">
      <bk-badge slot="display" tone="success">Open</bk-badge>
      <bk-select slot="edit" aria-label="Status"><option value="open">Open</option><option value="in-progress">In progress</option><option value="closed">Closed</option></bk-select>
    </bk-input-inline>
    <bk-input-inline label="Due date" value="2026-12-01">
      <bk-input-date slot="edit" aria-label="Due date"></bk-input-date>
    </bk-input-inline>
    <bk-input-inline label="Description" value="Draft the quarterly report.">
      <bk-input-text slot="edit" aria-label="Description" multiline autogrow></bk-input-text>
    </bk-input-inline>
  </bk-stack>`,
};

/** Hover tints the text where the field opens and shows the pencil; the open field keeps the look of the text. `disabled-reason` locks it and says why. */
export const States: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack class="demo-text">
    <bk-input-inline value="Default" label="Name"></bk-input-inline>
    <bk-input-inline value="" placeholder="Empty: add a description" label="Description"></bk-input-inline>
    <bk-input-inline data-state="hover" data-state-part=".text" value="Hover on the text" label="Name"></bk-input-inline>
    <bk-input-inline data-state="hover" value="Hover on the pencil" label="Name"></bk-input-inline>
    <bk-input-inline data-state="focus" value="Keyboard focus on the pencil" label="Name"></bk-input-inline>
    <bk-input-inline data-state="hover" value="Locked, hover on the pencil" label="Title" disabled-reason="Only owners can rename this project"></bk-input-inline>
    <bk-input-inline editing value="Editing" label="Name"></bk-input-inline>
    <bk-input-inline editing value="" placeholder="Editing, empty" label="Description"></bk-input-inline>
  </bk-stack>`,
};

/** Esc cancels the edit, not the dialog. */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as HTMLElement & { show(): void }).show()}>Open dialog</bk-button>
    <bk-dialog heading="Project settings">
      <bk-input-inline value="Website relaunch" label="Project name"></bk-input-inline>
    </bk-dialog>`,
};

/** The labels of the button and the field follow the language. */
export const Localized: Story = {
  parameters: { width: "md" },
  render: () => html`<div lang="de"><bk-input-inline value="Quartalsbericht" label="Dokumentname" editing></bk-input-inline></div>`,
};
