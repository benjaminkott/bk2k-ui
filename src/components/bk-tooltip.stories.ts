import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-tooltip.js";

type Args = { content: string; placement: string; delay: number; offset: number; open: boolean; shortcut: string };

const meta = {
  title: "Overlays/Tooltip",
  component: "bk-tooltip",
  args: { content: "Copies a link anyone on the team can open", placement: "top", delay: 400, offset: 6, open: true, shortcut: "" },
  argTypes: { placement: { control: "select", options: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "right"] } },
  render: (a) => html`<div class="demo-tooltip-stage demo-tooltip-stage-wide">
    <bk-tooltip content=${a.content} placement=${a.placement} delay=${a.delay} offset=${a.offset} ?open=${a.open} shortcut=${a.shortcut || nothing}>
      <bk-button variant="ghost" icon="link" label="Copy link"></bk-button>
    </bk-tooltip>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A tooltip on an icon button; change its text, placement and offset with the controls. */
export const Playground: Story = {};

/** Tooltips on a row of icon buttons. */
export const Toolbar: Story = {
  name: "Toolbar (hover or Tab through)",
  render: () => html`<div class="demo-tooltip-stage">
    <bk-cluster>
      <bk-tooltip content="Edit"><bk-button variant="ghost" icon="edit" label="Edit"></bk-button></bk-tooltip>
      <bk-tooltip content="Duplicate"><bk-button variant="ghost" icon="copy" label="Duplicate"></bk-button></bk-tooltip>
      <bk-tooltip content="Download as PDF"><bk-button variant="ghost" icon="download" label="Download"></bk-button></bk-tooltip>
      <bk-tooltip content="Moves it to the trash for 30 days"><bk-button variant="ghost" icon="delete" label="Delete"></bk-button></bk-tooltip>
    </bk-cluster>
  </div>`,
};

/** `for` connects a tooltip to a button elsewhere. */
export const ForAttribute: Story = {
  name: "for= an element elsewhere",
  render: () => html`<div class="demo-tooltip-stage">
    <bk-button id="save-version" variant="solid" tone="accent" icon="upload">Save</bk-button>
    <bk-tooltip for="save-version" content="Saves a new version; recipients always see the latest" placement="bottom-start" open></bk-tooltip>
  </div>`,
};

/** The `content` slot takes markup. */
export const RichContent: Story = {
  name: "Rich content",
  render: () => html`<div class="demo-tooltip-stage">
    <bk-tooltip placement="right" open>
      <bk-button icon="refresh">Sync</bk-button>
      <span slot="content">Last synced <strong>2 minutes ago</strong></span>
    </bk-tooltip>
  </div>`,
};

/** `shortcut`: the keys of the action as keycaps after the text, for the platform (⌘K on a Mac, Ctrl K elsewhere). */
export const Shortcut: Story = {
  render: () => html`<bk-cluster>
    <bk-tooltip content="Search" shortcut="Mod+K"><bk-button variant="ghost" icon="search" label="Search"></bk-button></bk-tooltip>
    <bk-tooltip content="New session" shortcut="Ctrl+Shift+N"><bk-button variant="ghost" icon="add" label="New session"></bk-button></bk-tooltip>
  </bk-cluster>`,
};

