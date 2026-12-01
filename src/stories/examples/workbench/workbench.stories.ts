import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { appFrame } from "./frame.js";
import { conversation, overviewPage, sideBySidePage, usagePage } from "./pages.js";

const meta = {
  title: "Examples/Workbench",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `A workspace where a person works with an assistant on several tasks: a conversation with its steps, a details
column, conversations side by side, an overview of the tasks and a usage page. Only library parts, and the look \`dense\`
(knobs of form) with its own colours. The source is in \`src/stories/examples/workbench/\`.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The main screen: a workspace. The log scrolls, the head and the composer stay. The "Details" button in the head opens the side column. */
export const Conversation: Story = { render: () => appFrame("conversation", conversation()) };

/** The same with the side column open: the plan, the facts, the last activity and the changed files. Drag its edge to resize it. */
export const ConversationWithDetails: Story = { name: "Conversation with details", render: () => appFrame("conversation", conversation({ details: true })) };

/** Three conversations side by side. Choose a layout, drag a divider, zoom one with the button in its header. */
export const SideBySide: Story = { name: "Side by side", render: () => appFrame("side-by-side", sideBySidePage()) };

/** The open tasks as cards, grouped by status. A page: the document scrolls, the toolbar stays below the header. */
export const Overview: Story = { render: () => appFrame("overview", overviewPage()) };

/** The first run: no task yet. */
export const OverviewEmpty: Story = { name: "Overview (first run)", render: () => appFrame("overview", overviewPage(true), { empty: true }) };

export const Usage: Story = { render: () => appFrame("usage", usagePage()) };

/** 820px wide: the sidebar is a drawer behind the menu button, and the details column floats over the conversation. It starts closed. */
export const Tablet: Story = {
  parameters: { stage: "tablet" },
  render: () => appFrame("conversation", conversation({ details: true })),
};

/** 390px wide: the header keeps the brand and the account, the head of the conversation its title and its buttons. */
export const Mobile: Story = {
  parameters: { stage: "phone" },
  render: () => appFrame("conversation", conversation({ details: true })),
};
