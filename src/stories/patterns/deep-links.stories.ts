import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-app-state.js";
import "../../components/bk-stack.js";
import "../../components/bk-tabs.js";
import "../../components/bk-tabs-item.js";
import "../../components/bk-tabs-panel.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Deep Links",
  parameters: {
    docs: {
      description: {
        component: `State that a person may want to share, reload or step back through belongs in the address: the tab of a settings page, the page of a list, the filters of a table.

Put \`persist-scope="url"\` on an element with \`persist-key\`: \`<bk-tabs persist-key="tab" persist-scope="url">\` writes \`?tab=paid\`. A link restores it before the first render, and Back and Forward step through it. For your own keys use \`urlAdapter({ keys: ["page", "filters"], history: "push" })\` with \`app.useAdapter()\`. Other parameters of the address stay as they are.`,
      },
    },
  },
} satisfies Meta;
export default meta;

/** Choose a tab: the address gets `?tab=…` (look at the address bar in the Canvas tab, which opens this story alone). */
export const TabsInTheUrl: StoryObj = {
  name: "Tabs in the URL",
  parameters: { width: "md" },
  render: () => html`<bk-app-state storage-key="deep-links-demo">
    <bk-tabs persist-key="tab" persist-scope="url">
      <bk-tabs-item value="all">All</bk-tabs-item>
      <bk-tabs-item value="paid">Paid</bk-tabs-item>
      <bk-tabs-item value="open">Open</bk-tabs-item>
      <bk-tabs-panel value="all"><bk-stack><bk-text>All 128 orders.</bk-text></bk-stack></bk-tabs-panel>
      <bk-tabs-panel value="paid"><bk-stack><bk-text>The 96 orders that are paid.</bk-text></bk-stack></bk-tabs-panel>
      <bk-tabs-panel value="open"><bk-stack><bk-text>The 32 orders that wait for payment.</bk-text></bk-stack></bk-tabs-panel>
    </bk-tabs>
  </bk-app-state>`,
};
