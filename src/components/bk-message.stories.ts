import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-message.js";
import "./bk-avatar.js";
import "./bk-chip.js";
import "./bk-code.js";
import "./bk-icon.js";
import "./bk-icon-button.js";
import "./bk-relative-time.js";
import "./bk-stack.js";
import "./bk-table.js";
import "./bk-tooltip.js";

type Args = { from: string; variant: string; author: string; time: string; status: string; statusText: string; content: string; actions: boolean; retryLabel?: string };

/** Today at the given time, so the header shows only the time. */
const today = (h: number, m: number) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

const copyActions = html`
  <bk-icon-button slot="actions" icon="copy" label="Copy" size="sm"></bk-icon-button>
  <bk-icon-button slot="actions" icon="refresh" label="Retry" size="sm"></bk-icon-button>`;

const meta = {
  title: "Conversation/Message",
  component: "bk-message",
  parameters: { width: "xl" },
  args: {
    from: "assistant", variant: "auto", author: "Assistant", time: today(14, 19), status: "", statusText: "",
    content: "Yes: a mock of fetch() that answers the API routes from fixtures, so the whole app renders without the server.", actions: true,
  },
  argTypes: {
    from: { control: "inline-radio", options: ["user", "assistant", "system"] },
    variant: { control: "inline-radio", options: ["auto", "bubble", "plain"] },
    status: { control: "inline-radio", options: ["", "sending", "streaming", "error"] },
    content: { description: "Text of the default slot." },
    actions: { description: "Fill the `actions` slot (copy, retry)." },
    retryLabel: { control: false },
  },
  render: (a) => html`<bk-message from=${a.from} variant=${a.variant} author=${a.author} time=${a.time}
    status=${a.status || nothing} status-text=${a.statusText || nothing}>${a.content}${a.actions ? copyActions : nothing}</bk-message>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/**
 * `variant="auto"` (default): your messages are bubbles at the end of the row, the other side
 * writes plain over the full width, as chat apps with an agent do. `bubble` puts every message in
 * a bubble (a messenger); `plain` puts none in one (a transcript).
 */
export const Variants: Story = {
  render: () => html`<bk-stack>
    ${(["auto", "bubble", "plain"] as const).map((v) => html`
      <bk-message from="user" variant=${v} author="You" time=${today(14, 19)}>Can you show the whole app as a story, with fake data? (${v})</bk-message>
      <bk-message variant=${v} author="Assistant" time=${today(14, 19)}>Yes: a mock of fetch() answers the API routes from fixtures. (${v})</bk-message>`)}
  </bk-stack>`,
};

/** `from="system"`: a note of the app between the messages, centred and quiet. */
export const System: Story = {
  render: () => html`<bk-stack>
    <bk-message author="Assistant" time=${today(14, 2)}>I read the components and the API client.</bk-message>
    <bk-message from="system"><bk-icon name="info"></bk-icon> Context compacted</bk-message>
    <bk-message author="Assistant">Storybook runs on port 6006.</bk-message>
  </bk-stack>`,
};

/** The content takes any markup: paragraphs, lists, inline code, `bk-code`, tables. Blocks get one gap between them. */
export const RichContent: Story = {
  name: "Rich content",
  render: () => html`<bk-message author="Assistant" time=${today(14, 22)}>
    <p>Gern. Plan:</p>
    <ol>
      <li>Install <strong>Storybook 10</strong> with <code>@storybook/web-components-vite</code></li>
      <li>Write a story per component</li>
      <li>Mock <code>/api/*</code> so stories run without the server</li>
    </ol>
    <bk-code copyable>npm run storybook</bk-code>
    <bk-table density="compact" variant="grid"><table>
      <thead><tr><th>Story</th><th>Mocked</th></tr></thead>
      <tbody><tr><td><code>ag-app</code></td><td><code>/api/sessions</code></td></tr><tr><td><code>ag-session-view</code></td><td><code>/api/session</code></td></tr></tbody>
    </table></bk-table>
    ${copyActions}
  </bk-message>`,
};

/**
 * Slots: an avatar in `start` (at the end for a user bubble), an icon and a model chip in
 * `header`, a `bk-relative-time` in `meta`. A message without `author`, `time` and these slots
 * has no header: the next message of the same author.
 */
export const Slots: Story = {
  render: () => html`<bk-stack>
    <bk-message from="user" author="Ada Lindholm" time=${today(9, 30)}>
      <bk-avatar slot="start" name="Ada Lindholm" size="sm" decorative></bk-avatar>
      Please summarise last week's meeting notes.
    </bk-message>
    <bk-message author="Assistant">
      <bk-avatar slot="start" name="Assistant" size="sm" decorative></bk-avatar>
      <span slot="header">Assistant</span><bk-chip slot="header" size="sm">Large</bk-chip>
      <bk-relative-time slot="meta" datetime=${new Date(Date.now() - 4 * 60_000).toISOString()}></bk-relative-time>
      Three decisions: the launch moves to March, the beta stays open, and pricing gets a team plan.
    </bk-message>
    <bk-message>
      <bk-avatar slot="start" name="Assistant" size="sm" decorative></bk-avatar>
      Two open points: who owns the migration guide, and when the docs freeze is.
    </bk-message>
  </bk-stack>`,
};

/**
 * `status`: `sending` while your message is on the way; `error` when it did not arrive, with a
 * retry button (`retry` event); `streaming` while the reply is written (typing dots, `aria-busy`).
 */
export const Status: Story = {
  render: () => html`<bk-stack>
    <bk-message from="user" author="You" time=${today(14, 30)} status="sending">Run the image tests again, please.</bk-message>
    <bk-message from="user" author="You" time=${today(14, 31)} status="error">And then open a pull request.</bk-message>
    <bk-message from="user" author="You" time=${today(14, 32)} status="error" status-text="Offline: the message is kept">Thanks!</bk-message>
    <bk-message author="Assistant" time=${today(14, 33)} status="streaming">The GD patch builds and 41 of 42 image tests pass. The one failing</bk-message>
    <bk-message author="Assistant" status="streaming"></bk-message>
  </bk-stack>`,
};

/**
 * The actions show while the message is hovered or holds focus, and always on touch screens. An
 * action with `data-reveal="false"` always shows.
 */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-message author="At rest" time=${today(10, 0)}>The actions are hidden.${copyActions}</bk-message>
    <bk-message author="Hover" time=${today(10, 1)} data-state="hover">Hover shows the actions.${copyActions}</bk-message>
    <bk-message author="Keyboard focus" time=${today(10, 2)} data-state="focus">Focus on an action shows the row.${copyActions}</bk-message>
    <bk-message from="user" author="Always shown" time=${today(10, 3)}>A pinned action stays.
      <bk-icon-button slot="actions" icon="edit" label="Edit" size="sm" data-reveal="false"></bk-icon-button>
    </bk-message>
    <bk-message from="user" author="Retry, hover" time=${today(10, 4)} status="error" data-state="hover">Not sent.</bk-message>
  </bk-stack>`,
};
