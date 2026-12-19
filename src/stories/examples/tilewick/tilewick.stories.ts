import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { tilewick } from "./frame.js";

const meta = {
  title: "Examples/Tilewick",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The settings of a screen on a desk that shows small apps as tiles. The sidebar has three sections: the installed apps, the store
and the device. The apps stand in a panel beside the sidebar. All links work: install an app in the store, and it is in the panel.
The look is a few knobs on the root of the example (\`src/stories/examples/tilewick/bk.css\`): a quiet blue violet on cool greys,
logos of the apps in their own colours, and headings in the monospace font.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The overview manages the apps: their order, what the screen shows and which of them need the user. */
export const Apps: Story = { render: () => tilewick("#/apps") };

/** The setup of one app, with its tile as the screen shows it. */
export const Setup: Story = { render: () => tilewick("#/apps/noonpetal") };

/** The store: a search, categories, an app of the week, the updates, a ranking, and a card with a preview for each app. */
export const Store: Story = { render: () => tilewick("#/store") };

/** One app of the store: its tile, what it uses, what is new and the reviews. */
export const StoreApp: Story = { name: "Store app", render: () => tilewick("#/store/fernbracket") };

/** The whole system: what needs attention first, then the figures, then each part, the networks and the drives. */
export const Device: Story = { render: () => tilewick("#/device") };

/** On a phone the overview is the list of the apps. The button above the heading opens the panel, and the menu contains the apps too. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => tilewick("#/apps") };

/** The store on a phone. */
export const MobileStore: Story = { name: "Mobile store", parameters: { stage: "phone" }, render: () => tilewick("#/store") };
