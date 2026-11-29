import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-form-guard.js";
import "./bk-button.js";
import "./bk-dialog.js";
import "./bk-input-text.js";
import "./bk-stack.js";

type Args = { heading: string; message: string; discardLabel: string; keepLabel: string; disabled: boolean };

const meta = {
  title: "Forms/Form Guard",
  component: "bk-form-guard",
  parameters: { width: "sm" },
  args: { heading: "", message: "", discardLabel: "", keepLabel: "", disabled: false },
  render: (a) => html`<bk-form-guard heading=${ifDefined(a.heading || undefined)} message=${ifDefined(a.message || undefined)}
      discard-label=${ifDefined(a.discardLabel || undefined)} keep-label=${ifDefined(a.keepLabel || undefined)} ?disabled=${a.disabled}>
    <form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Saved"); }}>
      <bk-stack>
        <bk-input-text name="name" label="Display name" value="Alex Rivera" hint="Change it, then reload the page or press Escape in the dialog story."></bk-input-text>
        <bk-button type="submit" variant="solid" tone="accent">Save</bk-button>
      </bk-stack>
    </form>
  </bk-form-guard>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Change the field: while the form is dirty the page asks before it unloads. Save or reset clears the state. */
export const Playground: Story = {};

/** Esc, the backdrop and the close button ask before the dialog closes while its form is dirty. A discard resets the form. */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as HTMLElement & { show(): void }).show()}>Edit profile</bk-button>
    <bk-dialog heading="Edit profile">
      <bk-form-guard>
        <form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Saved"); ((e.target as HTMLElement).closest("bk-dialog") as HTMLElement & { close(): void }).close(); }}>
          <bk-stack>
            <bk-input-text name="name" label="Display name" value="Alex Rivera"></bk-input-text>
            <bk-input-text name="email" label="Email" type="email" value="alex@example.com"></bk-input-text>
            <bk-button type="submit" variant="solid" tone="accent">Save</bk-button>
          </bk-stack>
        </form>
      </bk-form-guard>
    </bk-dialog>`,
};

/** The question follows the language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-form-guard>
    <form><bk-input-text name="name" label="Anzeigename" value="Alex Rivera"></bk-input-text></form>
  </bk-form-guard></div>`,
};
