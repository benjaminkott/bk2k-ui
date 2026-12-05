import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-link.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-lines.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { variant: "standalone" | "inline" | "quiet" | "title"; text: string };

const meta = {
  title: "Navigation/Link",
  component: "bk-link",
  args: { variant: "standalone", text: "See all usage" },
  argTypes: { variant: { control: "inline-radio", options: ["standalone", "inline", "quiet", "title"] } },
  render: (a) => html`<bk-link href="#" variant=${a.variant}>${a.text}</bk-link>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A link; change its tone and target with the controls. */
export const Playground: Story = {};

/**
 * `standalone` at the end of a row; `inline` inside a sentence, in the colour of the text around it;
 * `quiet` in a list of links under its caption, as in the link columns of a footer; `title` as the text of
 * a heading, as in a teaser of an article.
 */
export const Variants: Story = {
  parameters: { width: "sm" },
  argTypes: { variant: { control: false }, text: { control: false } },
  render: () => html`<bk-stack>
    <bk-item-group label="Environment">
      <bk-item icon="devices">Remote Control<bk-link slot="end" href="#" target="_blank">Open in Assistant</bk-link></bk-item>
    </bk-item-group>
    <bk-text variant="small" muted>412 requests at API prices, subagents included. <bk-link variant="inline" href="#">See all usage</bk-link></bk-text>
    <bk-lines role="navigation" aria-label="Developers" align="start">
      <bk-text variant="eyebrow">Developers</bk-text>
      <bk-link variant="quiet" href="#">Documentation</bk-link>
      <bk-link variant="quiet" href="#">API reference</bk-link>
      <bk-link variant="quiet" href="#">Examples</bk-link>
    </bk-lines>
    <bk-lines>
      <bk-text variant="small" muted>Case study · 12 August 2026</bk-text>
      <bk-text variant="h3" level="3"><bk-link variant="title" href="#">A city moves sixty sites to one installation in one year</bk-link></bk-text>
      <bk-text>The team moved one site each week. The editors kept their workflow.</bk-text>
    </bk-lines>
  </bk-stack>`,
};

/**
 * `target="_blank"`: the link shows the `external` icon after its text, and a screen reader hears "(opens in a new
 * tab)". A source link of a figure is a typical case.
 */
export const NewTab: Story = {
  parameters: { width: "sm" },
  argTypes: { variant: { control: false }, text: { control: false } },
  render: () => html`<bk-stack>
    <bk-text variant="small" muted>Prices rose 2.3 % in a year. Source: <bk-link variant="inline" href="https://example.com/prices" target="_blank">Statistics office, consumer prices</bk-link></bk-text>
    <bk-link href="https://example.com/report" target="_blank">Read the full report</bk-link>
  </bk-stack>`,
};

/**
 * Interaction states: hover makes the underline of a standalone link full, gives a quiet link the
 * text colour and its underline, and underlines a title link. Keyboard focus shows the ring.
 */
export const States: Story = {
  argTypes: { variant: { control: false }, text: { control: false } },
  render: () => html`<bk-stack>
    <bk-link href="#">Rest</bk-link>
    <bk-link href="#" data-state="hover">Hover</bk-link>
    <bk-link href="#" data-state="focus">Focus</bk-link>
    <bk-link href="#" variant="inline" data-state="focus">Inline focus</bk-link>
    <bk-link href="#" variant="quiet">Quiet rest</bk-link>
    <bk-link href="#" variant="quiet" data-state="hover">Quiet hover</bk-link>
    <bk-link href="#" variant="quiet" data-state="focus">Quiet focus</bk-link>
    <bk-text variant="h3"><bk-link href="#" variant="title">Title rest</bk-link></bk-text>
    <bk-text variant="h3"><bk-link href="#" variant="title" data-state="hover">Title hover</bk-link></bk-text>
    <bk-text variant="h3"><bk-link href="#" variant="title" data-state="focus">Title focus</bk-link></bk-text>
  </bk-stack>`,
};
