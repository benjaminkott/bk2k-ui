import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkFilterBar, FilterBarItem, FilterBarRemoveDetail } from "./bk-filter-bar.js";
import "./bk-button.js";
import "./bk-filter-bar.js";
import "./bk-stack.js";

type Args = { clearLabel?: string; label?: string };

const filters: FilterBarItem[] = [
  { key: "status", label: "Status: Open, Waiting" },
  { key: "owner", label: "Owner: Alex Rivera" },
  { key: "updated", label: "Updated: last 7 days" },
];

/** The app owns the filters: it removes one in `remove` and all of them in `clear`. */
const own = (e: Event) => {
  const bar = e.currentTarget as BkFilterBar;
  if (e.type === "clear") bar.items = [];
  else bar.items = bar.items.filter((i) => i.key !== (e as CustomEvent<FilterBarRemoveDetail>).detail.key);
};

const meta = {
  title: "Display/Filter Bar",
  component: "bk-filter-bar",
  parameters: { width: "xl" },
  args: { clearLabel: "" },
  argTypes: {
    clearLabel: { control: "text" },
    label: { control: false },
  },
  render: (a) => html`<bk-filter-bar .items=${[...filters]} clear-label=${a.clearLabel || ""} @remove=${own} @clear=${own}></bk-filter-bar>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** The `start` slot holds the button that adds a filter, the `end` slot more actions; they stay when no filter is active. */
export const Slots: Story = {
  render: () => html`<bk-filter-bar .items=${filters.slice(0, 2)} @remove=${own} @clear=${own}>
    <bk-button slot="start" size="sm" icon="filter">Add filter</bk-button>
    <bk-button slot="end" size="sm" variant="ghost">Save view</bk-button>
  </bk-filter-bar>`,
};

/** A filter chip with keyboard focus; then its remove button under the pointer and pressed. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-filter-bar .items=${filters.slice(0, 2)}></bk-filter-bar>
    <bk-filter-bar .items=${filters.slice(0, 2)} data-state="focus"></bk-filter-bar>
    <bk-filter-bar .items=${filters.slice(0, 2)} data-state="hover" data-state-part=".remove"></bk-filter-bar>
    <bk-filter-bar .items=${filters.slice(0, 2)} data-state="active" data-state-part=".remove"></bk-filter-bar>
  </bk-stack>`,
};
