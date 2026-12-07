import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import "./bk-overflow.js";

type Args = { size: string; variant: string; moreLabel?: string };

const actions = ["Bold", "Italic", "Underline", "Link", "Quote", "Code", "Table"];

const meta = {
  title: "Actions/Overflow",
  component: "bk-overflow",
  args: { size: "md", variant: "ghost" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["ghost", "outline"] },
    moreLabel: { control: false },
  },
  parameters: { width: "sm" },
  render: (a) => html`<bk-overflow size=${a.size} variant=${a.variant}>
    ${actions.map((name) => html`<bk-button variant="outline" size=${a.size}>${name}</bk-button>`)}
  </bk-overflow>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The items that do not fit move into the More menu, in order. Resize the story to see items leave and return. */
export const Playground: Story = {};

/** `data-overflow-priority` keeps an item in the row longer: Save stays while the others go. */
export const Priority: Story = {
  render: () => html`<bk-overflow>
    ${actions.slice(0, 4).map((name) => html`<bk-button variant="outline">${name}</bk-button>`)}
    <bk-button variant="solid" tone="accent" data-overflow-priority="2">Save</bk-button>
  </bk-overflow>`,
};

/** Filter chips above a table: the menu lists the chips that do not fit. */
export const Chips: Story = {
  render: () => html`<bk-overflow>
    ${["All", "Unpaid", "Overdue", "EU orders", "Refunded", "Archived"].map((name) => html`<bk-button variant="outline" size="sm">${name}</bk-button>`)}
  </bk-overflow>`,
};

/** A link item opens its `href` from the menu too; a disabled item shows disabled. */
export const Links: Story = {
  render: () => html`<bk-overflow>
    <bk-button variant="ghost" href="#overview">Overview</bk-button>
    <bk-button variant="ghost" href="#activity">Activity</bk-button>
    <bk-button variant="ghost" href="#members">Members</bk-button>
    <bk-button variant="ghost" disabled>Billing</bk-button>
    <bk-button variant="ghost" href="#settings">Settings</bk-button>
  </bk-overflow>`,
};

/**
 * The actions of a page header: the `menu` slot contains entries that are always in the More menu. On a narrow
 * screen the buttons move into the same menu, after a divider. `variant="outline"` matches the buttons beside it.
 */
export const MenuEntries: Story = {
  name: "Menu entries",
  render: () => html`<bk-overflow variant="outline" more-label="More page actions">
    <bk-button icon="external" href="#">View page</bk-button>
    <bk-button icon="tune">Page properties</bk-button>
    <bk-button icon="history">History</bk-button>
    <bk-menu-item slot="menu" value="copy" icon="link">Copy link</bk-menu-item>
    <bk-menu-item slot="menu" value="reload" icon="refresh">Reload</bk-menu-item>
    <bk-menu-divider slot="menu"></bk-menu-divider>
    <bk-menu-item slot="menu" value="hide" icon="visibility-off">Hide page</bk-menu-item>
  </bk-overflow>`,
};
