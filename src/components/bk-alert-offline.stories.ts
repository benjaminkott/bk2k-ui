import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-alert-offline.js";
import "./bk-alert.js";
import "./bk-stack.js";
import "./bk-button.js";

type Args = { offlineLabel: string; onlineLabel: string };

const meta = {
  title: "Feedback/Alert Offline",
  component: "bk-alert-offline",
  parameters: { width: "lg" },
  args: { offlineLabel: "", onlineLabel: "" },
  render: (a) => html`<bk-stack>
    <bk-alert-offline offline-label=${a.offlineLabel || ""} online-label=${a.onlineLabel || ""}></bk-alert-offline>
    <bk-button @click=${() => window.dispatchEvent(new Event("offline"))}>Simulate: go offline</bk-button>
    <bk-button @click=${() => window.dispatchEvent(new Event("online"))}>Simulate: back online</bk-button>
  </bk-stack>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The band shows nothing while the browser is online. The buttons send the two events the browser sends. */
export const Playground: Story = {};
