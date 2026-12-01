import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-stack.js";
import "./bk-message-citation.js";
import "./bk-prose.js";

type Args = { index: number; href?: string; heading?: string; host?: string; target?: string; rel?: string };

const meta = {
  title: "Conversation/Message Citation",
  component: "bk-message-citation",
  parameters: { width: "lg" },
  args: { index: 1 },
  argTypes: { href: { control: false }, heading: { control: false }, host: { control: false }, target: { control: false }, rel: { control: false } },
  render: (a) => html`<p>Pagination gives way in steps<bk-message-citation index=${a.index} href="https://example.com/notes" heading="Release notes 2.4"></bk-message-citation>.</p>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A marker in a line of text. Hover or focus shows the source; Enter follows the link. */
export const Playground: Story = {};

/** The marker at rest, under the pointer and with keyboard focus. Hover and focus show the source. */
export const States: Story = {
  render: () => html`<bk-stack>
    <p>At rest<bk-message-citation index="1" href="https://example.com/notes" heading="Release notes 2.4"></bk-message-citation>.</p>
    <p>Hover<bk-message-citation index="2" href="https://example.com/notes" heading="Release notes 2.4" data-state="hover"></bk-message-citation>.</p>
    <p>Focus<bk-message-citation index="3" href="https://example.com/notes" heading="Release notes 2.4" data-state="focus"></bk-message-citation>.</p>
  </bk-stack>`,
};

/** `bk-prose` turns a link with `data-citation` into a marker: its `href`, its `title` as the heading. */
export const InProse: Story = {
  name: "In prose",
  render: () => html`<bk-prose .html=${`<p>The beta stays open <a data-citation="1" href="https://example.com/notes" title="Meeting notes">1</a>, and pricing gets a team plan <a data-citation="2" href="https://example.com/pricing" title="Pricing page">2</a>.</p>`}></bk-prose>`,
};
