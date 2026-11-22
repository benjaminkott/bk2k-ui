import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import { toast } from "./bk-toaster.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-toast.js";

type Args = { tone: string; heading: string; message: string; dismissible: boolean; action: boolean };

const meta = {
  title: "Feedback/Toast",
  component: "bk-toast",
  parameters: {
    docs: { description: { component: "One notification as inline content. `toast()` shows these on overlay surfaces through `<bk-toaster>`; inline, put them in a container." } },
  },
  args: { tone: "success", heading: "Published", message: "The project is live for everyone with the link.", dismissible: true, action: true },
  argTypes: { tone: { control: "select", options: ["neutral", "accent", "info", "success", "warning", "danger", "attention"] } },
  render: (a) => html`<div class="demo-w-sm">
    <bk-toast tone=${a.tone} heading=${a.heading} ?dismissible=${a.dismissible}>
      ${a.message}
      ${a.action ? html`<bk-button slot="actions" size="sm" variant="ghost">View</bk-button>` : ""}
    </bk-toast>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

const tones = [
  ["neutral", "Link copied"],
  ["success", "Project published"],
  ["warning", "Storage is 90% full"],
  ["danger", "Upload failed: file too large"],
  ["info", "A new version is available"],
  ["accent", "Shared folders are here"],
] as const;

/** Inline, e.g. a notification list in a panel. */
export const Tones: Story = {
  parameters: { width: "sm" },
  render: () => html`<div>
    <bk-stack>
      ${tones.map(([tone, text]) => html`<bk-toast tone=${tone}>${text}</bk-toast>`)}
    </bk-stack>
  </div>`,
};

/** The same content as real toasts: `toast()` puts each one on an overlay surface in the corner. */
export const AsToasts: Story = {
  name: "As toasts (toast())",
  render: () => html`<bk-cluster>
    ${tones.map(([tone, text]) => html`<bk-button @click=${() => toast(text, { tone, heading: tone === "danger" ? "Upload failed" : undefined })}>${tone}</bk-button>`)}
    <bk-button @click=${() => toast("Comment deleted", { action: { label: "Undo", onClick: () => toast("Restored", { tone: "success" }) } })}>With action</bk-button>
  </bk-cluster>`,
};

/** Action button states (hover, pressed, keyboard focus) and the dismissible variant. */
export const States: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    ${[["Rest", ""], ["Hover", "hover"], ["Pressed", "active"], ["Keyboard focus", "focus"]].map(([label, state]) => html`
      <bk-toast heading=${label} dismissible>Comment deleted.<bk-button data-state=${state || nothing} slot="actions" size="sm" variant="ghost">Undo</bk-button></bk-toast>`)}
    <bk-toast tone="danger" icon="none">No icon, not dismissible.</bk-toast>
  </bk-stack>`,
};
