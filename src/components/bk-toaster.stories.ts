import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toaster.js";
import "./bk-button.js";
import "./bk-cluster.js";

const meta = {
  title: "Feedback/Toaster",
  component: "bk-toaster",
  parameters: {
    docs: { description: { component: "Call `toast(message, options)`; it creates a `<bk-toaster>` on first use. Place your own `<bk-toaster position=\"top-center\">` to change the position. Each toast is a `<bk-toast>` (see Feedback/Toast) on an overlay surface." } },
  },
} satisfies Meta;
export default meta;

export const Tones: StoryObj = {
  render: () => html`<bk-cluster>
    <bk-button @click=${() => toast("Link copied")}>Neutral</bk-button>
    <bk-button @click=${() => toast("Project published", { tone: "success" })}>Success</bk-button>
    <bk-button @click=${() => toast("Storage is 90% full", { tone: "warning" })}>Warning</bk-button>
    <bk-button @click=${() => toast("Upload failed: file too large", { tone: "danger", heading: "Upload failed" })}>Danger</bk-button>
    <bk-button @click=${() => toast("A new version is available", { tone: "info" })}>Info</bk-button>
    <bk-button @click=${() => toast("Shared folders are here", { tone: "accent", heading: "New" })}>Accent</bk-button>
  </bk-cluster>`,
};

export const WithAction: StoryObj = {
  name: "With action",
  render: () => html`<bk-button @click=${() => toast("Comment deleted", { action: { label: "Undo", onClick: () => toast("Restored", { tone: "success" }) } })}>Delete comment</bk-button>`,
};

export const Sticky: StoryObj = {
  render: () => html`<bk-button @click=${() => toast("Stays until dismissed", { duration: 0 })}>Show sticky toast</bk-button>`,
};
