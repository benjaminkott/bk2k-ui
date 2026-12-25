import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-accordion.js";
import "./bk-accordion-item.js";
import "./bk-chip.js";
import "./bk-code.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-switch.js";

type Args = { multiple: boolean; variant: "divided" | "plain" };

const meta = {
  title: "Display/Accordion",
  component: "bk-accordion",
  subcomponents: { BkAccordionItem: "bk-accordion-item" },
  parameters: { width: "lg" },
  args: { multiple: false, variant: "divided" },
  render: (a) => html`<bk-accordion ?multiple=${a.multiple} variant=${a.variant}>
    <bk-accordion-item heading="Is it accessible?" open>Yes. The button sits in a heading, carries aria-expanded and controls a labelled region; the arrow keys move between the buttons.</bk-accordion-item>
    <bk-accordion-item heading="Can I theme it?">Every value reads a --bk-accordion-* token that falls back to the global tokens.</bk-accordion-item>
    <bk-accordion-item heading="Does it remember what was open?">Give an item a persist-key and the open state is kept in the app state.</bk-accordion-item>
  </bk-accordion>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `multiple`: items open independently. */
export const Multiple: Story = { args: { multiple: true } };

/** Icons in `start`, a count in `end`, a disabled item, and form content in a panel. */
export const RichItems: Story = {
  name: "Rich items",
  render: () => html`<bk-accordion>
    <bk-accordion-item heading="Profile" open>
      <bk-icon slot="start" name="person"></bk-icon>
      <bk-stack>
        <bk-input-text label="Display name" value="Alex"></bk-input-text>
        <bk-switch checked>Show my status</bk-switch>
      </bk-stack>
    </bk-accordion-item>
    <bk-accordion-item heading="Notifications">
      <bk-icon slot="start" name="notifications"></bk-icon>
      <bk-chip slot="end" size="sm" tone="accent">3</bk-chip>
      Mentions, replies and weekly digests.
    </bk-accordion-item>
    <bk-accordion-item heading="Billing" disabled>
      <bk-icon slot="start" name="lock"></bk-icon>
      Managed by your organisation.
    </bk-accordion-item>
  </bk-accordion>`,
};

/** A single item on its own is a disclosure. */
export const SingleItem: Story = {
  name: "Single item",
  render: () => html`<bk-accordion-item heading="Advanced options">Retries, timeouts and the webhook secret.</bk-accordion-item>`,
};

/**
 * `variant="card"` on an item: a whole card that opens, for a column of side cards (environment,
 * cost, files). The `<bk-surface>` gives the frame; the summary sits in `end`. A list inside the
 * content keeps the row look.
 */
export const Cards: Story = {
  parameters: { width: "sm" },
  argTypes: { multiple: { control: false }, variant: { control: false }, },
  render: () => html`<bk-stack>
    <bk-surface layer="raised" padding="none">
      <bk-accordion-item variant="card" heading="Cost" open><bk-chip slot="end" size="sm">$3.84</bk-chip>
        412 requests at API prices, subagents included.</bk-accordion-item>
    </bk-surface>
    <bk-surface layer="raised" padding="none">
      <bk-accordion-item variant="card" heading="Background tasks" open><bk-chip slot="end" size="sm">1 running</bk-chip>
        <bk-accordion variant="plain">
          <bk-accordion-item heading="Start the dev server" description="npm run dev"><bk-icon slot="start" name="terminal"></bk-icon>
            <bk-code wrap>VITE ready in 412 ms</bk-code></bk-accordion-item>
        </bk-accordion>
      </bk-accordion-item>
    </bk-surface>
    <bk-surface layer="raised" padding="none">
      <bk-accordion-item variant="card" heading="Outputs"><bk-chip slot="end" size="sm">3</bk-chip>Three files.</bk-accordion-item>
    </bk-surface>
  </bk-stack>`,
};

/**
 * A list of rows that open: `variant="plain"` without hairlines.
 * Each row has a `description` line and a stop button in `actions`, beside the disclosure button.
 */
export const Rows: Story = {
  parameters: { width: "sm" },
  argTypes: { multiple: { control: false }, variant: { control: false } },
  render: () => html`<bk-accordion variant="plain" multiple>
    <bk-accordion-item heading="Start the dev server" description="npm run dev" open>
      <bk-icon slot="start" name="terminal"></bk-icon>
      <bk-button slot="actions" variant="ghost" size="sm" icon="stop-circle" label="Stop this task"></bk-button>
      <bk-code wrap>VITE ready in 412 ms
Local: http://localhost:5173/</bk-code>
    </bk-accordion-item>
    <bk-accordion-item heading="Watch the build" description="npx vite build --watch">
      <bk-icon slot="start" name="terminal"></bk-icon>
      <bk-button slot="actions" variant="ghost" size="sm" icon="stop-circle" label="Stop this task"></bk-button>
      <bk-code wrap>built in 1.2 s</bk-code>
    </bk-accordion-item>
    <bk-accordion-item heading="Run the unit tests" description="Completed · 412 passed">
      <bk-icon slot="start" name="check"></bk-icon>
      <bk-code wrap>Tests 412 passed (412)</bk-code>
    </bk-accordion-item>
  </bk-accordion>`,
};

/** Closed items use `hidden="until-found"`: press Ctrl+F and search for "reset link", or follow a `#fragment` link, and the item opens. */
export const FindInPage: Story = {
  name: "Find in page",
  render: () => html`<bk-accordion multiple>
    <bk-accordion-item heading="How do I reset my password?">Use the reset link on the sign-in page. The reset link is valid for one hour.</bk-accordion-item>
    <bk-accordion-item heading="Where do I find my invoices?">Open Billing and choose Invoices.</bk-accordion-item>
  </bk-accordion>`,
};

/** The header of an item at rest, under the pointer, pressed and with keyboard focus; then a disabled item, which does not react. */
export const States: Story = {
  render: () => html`<bk-accordion multiple>
    <bk-accordion-item heading="At rest">Content</bk-accordion-item>
    <bk-accordion-item heading="Hover" data-state="hover">Content</bk-accordion-item>
    <bk-accordion-item heading="Pressed" data-state="active">Content</bk-accordion-item>
    <bk-accordion-item heading="Focus" data-state="focus">Content</bk-accordion-item>
    <bk-accordion-item heading="Disabled, hover" disabled data-state="hover" data-state-part="button[part='trigger']" data-state-still>Content</bk-accordion-item>
  </bk-accordion>`,
};

/** In a surface without padding, the rows reach the edges. The border of the surface is the line above the first and below the last item. */
export const InASurface: Story = {
  name: "In a surface",
  render: () => html`<bk-surface padding="none">
    <bk-accordion>
      <bk-accordion-item heading="How do I reset my password?" open>Use the reset link on the sign-in page.</bk-accordion-item>
      <bk-accordion-item heading="Where do I find my invoices?">Open Billing and choose Invoices.</bk-accordion-item>
      <bk-accordion-item heading="Can I change my plan?">You can change it at any time.</bk-accordion-item>
    </bk-accordion>
  </bk-surface>`,
};
