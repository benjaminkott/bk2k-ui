import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-stack.js";
import "./bk-message-source.js";
import "./bk-message.js";
import "./bk-prose.js";
import "./bk-cluster.js";
import "./bk-lines.js";
import "./bk-icon.js";

type Args = { heading: string; href: string; host: string; index: number; variant: string; target?: string; rel?: string; download?: string };

const meta = {
  title: "Conversation/Message Source",
  component: "bk-message-source",
  parameters: { width: "lg" },
  args: { heading: "Release notes 2.4", href: "https://example.com/release-notes", host: "", index: 1, variant: "row" },
  argTypes: { variant: { control: "inline-radio", options: ["chip", "row"] }, target: { control: false }, rel: { control: false }, download: { control: false } },
  render: (a) => html`<bk-message-source heading=${a.heading} href=${a.href} host=${a.host || undefined} index=${a.index} variant=${a.variant}>
    Pagination gives way in steps: first the page numbers, then the first and last page.
  </bk-message-source>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A source as a row: number, heading, host and an excerpt. It is one link. */
export const Playground: Story = {};

/** `chip` (default): number and host, for a row of sources under an answer. `row`: with heading and excerpt. */
export const Variants: Story = {
  render: () => html`<bk-lines>
    <bk-cluster>
      <bk-message-source index="1" href="https://example.com/notes" heading="Release notes 2.4"></bk-message-source>
      <bk-message-source index="2" href="https://docs.example.com/guide" heading="Migration guide"><bk-icon slot="start" name="book-2"></bk-icon></bk-message-source>
    </bk-cluster>
    <bk-message-source variant="row" index="1" href="https://example.com/notes" heading="Release notes 2.4">Pagination gives way in steps.</bk-message-source>
  </bk-lines>`,
};

/** A chip and a row at rest, under the pointer, pressed and with keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-cluster>
      ${(["", "hover", "active", "focus"] as const).map((state, i) => html`<bk-message-source variant="chip" index=${i + 1} href="#notes"
        heading=${state ? `Chip, ${state}` : "Chip, at rest"} data-state=${state || nothing}></bk-message-source>`)}
    </bk-cluster>
    ${(["", "hover", "active", "focus"] as const).map((state, i) => html`<bk-message-source variant="row" index=${i + 1} href="#notes"
      heading=${state ? `Row, ${state}` : "Row, at rest"} data-state=${state || nothing}>Pagination gives way in steps.</bk-message-source>`)}
  </bk-stack>`,
};

/** Sources of an answer: the markers in the text and the list under it share the numbers. The list is a list under a heading. */
export const InAMessage: Story = {
  render: () => html`<bk-message author="Assistant">
    <bk-prose .html=${`<p>Pagination gives way in steps since 2.4 <a data-citation="1" href="https://example.com/notes" title="Release notes 2.4">1</a>. The old option names are gone <a data-citation="2" href="https://docs.example.com/guide" title="Migration guide">2</a>.</p>`}></bk-prose>
    <p class="demo-note">Sources (2)</p>
    <bk-cluster role="list" aria-label="Sources (2)">
      <bk-message-source index="1" href="https://example.com/notes" heading="Release notes 2.4"></bk-message-source>
      <bk-message-source index="2" href="https://docs.example.com/guide" heading="Migration guide"></bk-message-source>
    </bk-cluster>
  </bk-message>`,
};
