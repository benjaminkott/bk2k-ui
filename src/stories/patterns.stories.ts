import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "../components/bk-toast-group.js";
import "../components/bk-button.js";
import "../components/bk-card.js";
import "../components/bk-checkbox.js";
import "../components/bk-cluster.js";
import "../components/bk-empty-state.js";
import "../components/bk-input-text.js";
import "../components/bk-select.js";
import "../components/bk-stack.js";
import "../components/bk-switch.js";

const meta = {
  title: "Patterns/Composition",
  parameters: { docs: { description: { component: "Whole screens composed only from library primitives, as a reference for apps." } } },
} satisfies Meta;
export default meta;

export const SettingsForm: StoryObj = {
  name: "Settings form",
  parameters: { width: "md" },
  render: () => html`<form @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      toast(`Saved: ${JSON.stringify(Object.fromEntries(new FormData(e.target as HTMLFormElement)))}`, { tone: "success" });
    }}>
    <bk-card>
      <bk-stack slot="header"><strong class="demo-large">Profile</strong><span class="demo-note">How others see you.</span></bk-stack>
      <bk-stack>
        <bk-input-text name="name" label="Name" required value="Alex"></bk-input-text>
        <bk-input-text name="email" label="Email" type="email" required placeholder="you@example.com"></bk-input-text>
        <bk-select name="lang" label="Language" value="de"><option value="en">English</option><option value="de">Deutsch</option></bk-select>
        <bk-switch name="digest" checked>Weekly digest</bk-switch>
        <bk-checkbox name="terms" required>I accept the terms</bk-checkbox>
      </bk-stack>
      <bk-button slot="footer" type="reset" variant="ghost">Reset</bk-button>
      <bk-button slot="footer" type="submit" variant="solid" tone="accent">Save</bk-button>
    </bk-card>
  </form>`,
};

export const EmptyList: StoryObj = {
  name: "Empty list in a card",
  parameters: { width: "lg" },
  render: () => html`<bk-card padding="none">
    <bk-empty-state icon="inbox" heading="Inbox zero">New comments on your artifacts show up here.
      <bk-button slot="actions" icon="refresh">Refresh</bk-button>
    </bk-empty-state>
  </bk-card>`,
};
