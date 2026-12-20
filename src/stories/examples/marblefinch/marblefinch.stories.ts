import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { FOUND, MORE } from "./data.js";
import { marblefinch } from "./frame.js";

const meta = {
  title: "Examples/Marblefinch",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The small desktop app that belongs to a keypad. It connects the keypad with the computer and runs in the background, so a
user opens its window only to set it up, or when something does not work. The window is about 1000 px wide, and the user can make it as narrow as a phone.
A first setup asks one thing at a time. A download starts in it, and no step waits for it. The overview says first whether all is well,
and what to do if not. Then it has one row for each topic, beside a picture of the keypad. The page of the keys is the editor of a programmable
keypad: choose an action, put several steps in an order, give a press and a hold different steps, and set the icon or the picture, the name and the light for each state.
All links work. The look is a few knobs on the root of the example (\`src/stories/examples/marblefinch/bk.css\`).`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The normal case: one sentence says that all is well. The states of the topics are quiet text. */
export const Overview: Story = { render: () => marblefinch("#/overview") };

/** The keypad does not answer: the heading says it, one button helps, and only the row of this topic has a chip. */
export const OverviewProblem: Story = { name: "Overview with a problem", render: () => marblefinch("#/overview", { keypads: [{ ...FOUND[0], way: undefined }] }) };

/** The download of the setup goes on. The overview shows how far it is. */
export const OverviewDownload: Story = { name: "Overview with a download", render: () => marblefinch("#/overview", { voice: { state: "loading", loaded: 190 } }) };

/** The first step of the setup: one thing in the middle of the window. */
export const Setup: Story = { render: () => marblefinch("#/setup") };

/** The second step: a large download, or not now. The choice goes to the next step at once. */
export const SetupDownload: Story = { name: "Setup: the download", render: () => marblefinch("#/setup/voice") };

/** The last step while the download runs. The user can finish the setup and close the window. */
export const SetupDone: Story = { name: "Setup: the last step", render: () => marblefinch("#/setup/done", { keypads: [FOUND[0]], voice: { state: "loading", loaded: 60 } }) };

/** The keypad is the list: click a key to change it, drag it to move it, click a free place for a new key. A key does one step, or several in an order. */
export const Keys: Story = { render: () => marblefinch("#/keys", {}, { key: "start" }) };

/** The look of a key with two states. The keypad shows the state that the user changes. */
export const KeysLook: Story = { name: "Keys: how a key looks", render: () => marblefinch("#/keys", {}, { key: "mic", tab: "looks", side: 1 }) };

/** A key with a picture of the user. */
export const KeysPicture: Story = { name: "Keys: a picture", render: () => marblefinch("#/keys", {}, { key: "photos", tab: "looks" }) };

/** The display in its real size. Everything in a key scales with it, so the user sees what is readable on the desk. */
export const KeysRealSize: Story = { name: "Keys: the real size", render: () => marblefinch("#/keys", {}, { key: "start", real: true }) };

/** 4 × 4 keys as large as on the desk. A name is too small to read here, so the keys show only icons. */
export const KeysSmall: Story = { name: "Keys: 4 × 4 in the real size", render: () => marblefinch("#/keys", { keys: MORE, grid: 4 }, { key: "mic", tab: "looks", side: 1, real: true }) };

/** 4 × 4 keys, large to work on. */
export const KeysMany: Story = { name: "Keys: 4 × 4", render: () => marblefinch("#/keys", { keys: MORE, grid: 4 }, { key: "notes" }) };

/** 5 × 5 keys on the same display. */
export const KeysMost: Story = { name: "Keys: 5 × 5", render: () => marblefinch("#/keys", { keys: MORE, grid: 5 }, { key: "lamp", tab: "looks", side: 1 }) };

/** The same app with square corners (`--bk-radius-scale: 0`). The keys follow the look of the app. */
export const KeysSquare: Story = { name: "Keys: square corners", render: () => marblefinch("#/keys", {}, { key: "start" }, "square") };

/** No keys yet: each place of the keypad adds one. */
export const KeysEmpty: Story = { name: "Keys (first one)", render: () => marblefinch("#/keys", { keys: [] }) };

/** A topic with one switch and the download that it needs. The download stopped. */
export const Dictation: Story = { render: () => marblefinch("#/voice", { voice: { state: "failed", loaded: 190 } }) };

/** What the keypad gets from the computer: one switch for each thing. */
export const Access: Story = { render: () => marblefinch("#/access") };

/** The narrow window: the navigation is in the menu. */
export const Narrow: Story = { parameters: { stage: "phone" }, render: () => marblefinch("#/overview", { voice: { state: "loading", loaded: 190 } }) };

/** The list of the keys in the narrow window. */
export const NarrowKeys: Story = { name: "Narrow keys", parameters: { stage: "phone" }, render: () => marblefinch("#/keys") };

/** The setup in the narrow window. */
export const NarrowSetup: Story = { name: "Narrow setup", parameters: { stage: "phone" }, render: () => marblefinch("#/setup") };
