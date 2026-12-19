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
        component: `The admin interface of a small screen with a microcontroller. The screen stands on a desk and shows small apps as tiles. The page runs on
the screen, and the user opens it in a browser. It contains all that the user can set up: the apps and the store, then the settings (screen,
controls, network, connections, general), then the system (device, updates and backup, log). A first start asks for the Wi-Fi. All links work:
install an app in the store, and it is in the panel. Change a setting, and the page shows what it does.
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

/** The display: brightness, look, the change of the apps, the night. The preview shows the changes before the user saves them. */
export const Screen: Story = { render: () => tilewick("#/screen") };

/** Three buttons with two actions each, touch, sound, the light on the back and the sensors with their correction. */
export const Controls: Story = { render: () => tilewick("#/controls") };

/** The Wi-Fi, the address, and the network that the screen starts when the Wi-Fi is lost. */
export const Network: Story = { render: () => tilewick("#/network") };

/** The message broker, the interface for programs and the calls to other systems. */
export const Connections: Story = { render: () => tilewick("#/connections") };

/** Name, language, units, time and the password of this page. */
export const General: Story = { render: () => tilewick("#/general") };

/** The state of the board: what needs attention first, then the figures, the memory, the storage and what each app uses. */
export const Device: Story = { render: () => tilewick("#/device") };

/** The firmware with the version before, the backup and the reset. Install shows the progress. */
export const Updates: Story = { render: () => tilewick("#/updates") };

/** The last lines of the log, with a filter for the level. */
export const Log: Story = { render: () => tilewick("#/log") };

/** The first start: the screen has its own network, and asks for the Wi-Fi, a name and the first apps. */
export const FirstStart: Story = { name: "First start", render: () => tilewick("#/start") };

/** On a phone the overview is the list of the apps. The button above the heading opens the panel, and the menu contains the apps too. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => tilewick("#/apps") };

/** The store on a phone. */
export const MobileStore: Story = { name: "Mobile store", parameters: { stage: "phone" }, render: () => tilewick("#/store") };

/** A page of settings on a phone, the device that the user has at hand for the setup. */
export const MobileScreen: Story = { name: "Mobile screen", parameters: { stage: "phone" }, render: () => tilewick("#/screen") };
