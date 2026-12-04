import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-empty-state.js";
import "./bk-pane.js";
import "./bk-spinner.js";
import "./bk-stack.js";

type Args = { icon: string; heading: string; text: string; variant: string; size: string };

const meta = {
  title: "Feedback/Empty State",
  component: "bk-empty-state",
  args: { icon: "folder", heading: "No projects yet", text: "Projects group your artifacts and decide who can see them.", variant: "plain", size: "md" },
  argTypes: { variant: { control: "inline-radio", options: ["plain", "dashed"] }, size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-empty-state icon=${a.icon} heading=${a.heading} variant=${a.variant} size=${a.size}>
    ${a.text}
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New project</bk-button>
    <bk-button slot="actions">Import</bk-button>
  </bk-empty-state>`,
} satisfies Meta<Args>;
export default meta;

/** An empty state with an icon, a heading, a text and an action. */
export const Playground: StoryObj<Args> = {};
/** `sm` fits a panel or a narrow column, `md` a list or a pane, `lg` a page that is only this state. */
export const Sizes: StoryObj<Args> = {
  argTypes: { size: { control: false } },
  render: () => html`<bk-stack>
    <bk-empty-state size="sm" icon="search" heading="No matches">Nothing matches the search.</bk-empty-state>
    <bk-empty-state icon="search" heading="No matches">Nothing matches the search.</bk-empty-state>
    <bk-empty-state size="lg" icon="search-off" heading="This page is not here">Check the address, or start again from the home page.</bk-empty-state>
  </bk-stack>`,
};
/** The state of a search without results. */
export const NoResults: StoryObj<Args> = {
  name: "No results",
  render: () => html`<bk-empty-state icon="search" heading="No matches">Nothing matches “zebra”. Try a shorter search.</bk-empty-state>`,
};
/** The dashed variant invites a drop or an upload. */
export const Dashed: StoryObj<Args> = { args: { variant: "dashed", icon: "upload", heading: "Drop files here" } };
/** The state while content loads. */
export const Loading: StoryObj<Args> = {
  render: () => html`<bk-empty-state heading="Loading projects"><bk-spinner slot="icon" size="lg"></bk-spinner></bk-empty-state>`,
};

/** In a container that is taller than it (here a `bk-pane` in a frame with a height) it sits in the middle. */
export const InTheMiddle: StoryObj<Args> = {
  name: "In the middle",
  argTypes: { icon: { control: false }, heading: { control: false }, text: { control: false }, variant: { control: false } },
  render: () => html`<div class="demo-frame"><bk-pane>
    <bk-empty-state icon="terminal" heading="The shell has exited.">
      <bk-button slot="actions" variant="solid" tone="accent" icon="refresh">Start a new one</bk-button>
    </bk-empty-state>
  </bk-pane></div>`,
};
