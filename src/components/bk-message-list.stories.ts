import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render } from "lit";
import { ref } from "lit/directives/ref.js";
import { repeat } from "lit/directives/repeat.js";
import type { BkComposer, ComposerSendDetail } from "./bk-composer.js";
import type { BkMessageList } from "./bk-message-list.js";
import type { BkMessageRail, MessageRailItem, MessageRailSelectDetail } from "./bk-message-rail.js";
import "./bk-message-list.js";
import "./bk-message.js";
import "./bk-message-rail.js";
import "./bk-composer.js";
import "./bk-code.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-stack.js";
import "./bk-cluster.js";
import "./bk-table.js";
import "./bk-time-relative.js";
import "./bk-chip.js";
import "./bk-avatar.js";

type Args = { label: string; pinPrompt?: boolean; jumpLabel?: string };

const today = (h: number, m: number) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

const copy = html`<bk-button variant="ghost" slot="actions" icon="copy" label="Copy" size="sm"></bk-button>`;

const copyActions = html`
  <bk-button variant="ghost" slot="actions" icon="copy" label="Copy" size="sm"></bk-button>
  <bk-button variant="ghost" slot="actions" icon="refresh" label="Retry" size="sm"></bk-button>`;

const conversation = html`
  <bk-message from="user" author="You" time=${today(14, 2)}>Let's add Storybook for the web components, please.</bk-message>
  <bk-message author="Assistant" time=${today(14, 2)}>I'll set up Storybook 10 with the web-components-vite framework, then add stories for the base components and the app with a fake API.${copy}</bk-message>
  <bk-message from="system"><bk-icon name="info"></bk-icon> Context compacted</bk-message>
  <bk-message author="Assistant">Storybook runs on port 6006:<bk-code copyable>npm run storybook</bk-code>${copy}</bk-message>
  <bk-message from="user" author="You" time=${today(14, 19)}>Looks good. Can you show the whole app as a story too, with fake data?</bk-message>
  <bk-message author="Assistant" time=${today(14, 19)}>Yes: a mock of fetch() that answers the API routes from fixtures, so the whole app renders without the server.${copy}</bk-message>`;

const meta = {
  title: "Conversation/Message List",
  component: "bk-message-list",
  subcomponents: { BkMessage: "bk-message", BkMessageRail: "bk-message-rail" },
  parameters: { width: "xl" },
  args: { label: "Conversation: Storybook setup" },
  argTypes: { label: { control: false }, pinPrompt: { control: false }, jumpLabel: { control: false } },
  render: (a) => html`<bk-message-list class="demo-frame" style="--demo-frame-height: 26rem" label=${a.label}>${conversation}</bk-message-list>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A conversation in a frame of fixed height: the log opens at the newest message and scrolls inside. */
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
    <bk-table variant="grid"><table>
      <thead><tr><th>Story</th><th>Mocked</th></tr></thead>
      <tbody><tr><td><code>ag-app</code></td><td><code>/api/sessions</code></td></tr><tr><td><code>ag-session-view</code></td><td><code>/api/session</code></td></tr></tbody>
    </table></bk-table>
    ${copyActions}
  </bk-message>`,
};

/**
 * Slots: an avatar in `start` (at the end for a user bubble), an icon and a model chip in
 * `header`, a `bk-time-relative` in `meta`. A message without `author`, `time` and these slots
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
      <bk-time-relative slot="meta" datetime=${new Date(Date.now() - 4 * 60_000).toISOString()}></bk-time-relative>
      Three decisions: the launch moves to March, the beta stays open, and pricing gets a team plan.
    </bk-message>
    <bk-message>
      <bk-avatar slot="start" name="Assistant" size="sm" decorative></bk-avatar>
      Two open points: who owns the migration guide, and when the docs freeze is.
    </bk-message>
  </bk-stack>`,
};

/**
 * The `end` slot puts the actions at the end of the header row. A dense thread, for example the comments in a side
 * panel, needs no extra row for them. They show on hover or focus, as the `actions` slot does.
 */
export const ActionsInTheHeader: Story = {
  name: "Actions in the header",
  parameters: { width: "sm" },
  render: () => {
    const comment = (name: string, minutes: number, text: string) => html`<bk-message variant="plain" author=${name}>
      <bk-avatar slot="start" name=${name} size="sm" decorative></bk-avatar>
      <bk-time-relative slot="meta" datetime=${new Date(Date.now() - minutes * 60_000).toISOString()}></bk-time-relative>
      <bk-button slot="end" variant="ghost" size="sm" icon="format-quote" label="Quote"></bk-button>
      <bk-button slot="end" variant="ghost" size="sm" icon="edit" label="Edit"></bk-button>
      <bk-button slot="end" variant="ghost" size="sm" icon="delete" label="Delete"></bk-button>
      ${text}
    </bk-message>`;
    return html`<bk-message-list label="Comments">
      ${comment("Alex Rivera", 180, "The second chart needs a legend.")}
      ${comment("Sam Okafor", 95, "Added. It also shows the units now.")}
      ${comment("Alex Rivera", 12, "Thanks, looks good.")}
    </bk-message-list>`;
  },
};

/**
 * `status`: `sending` while your message is on the way; `error` when it did not arrive, with a
 * retry button (`retry` event); `streaming` while the reply streams in (typing dots, `aria-busy`).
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

/** Without a height the list grows with its messages: the page scrolls. */
export const Conversation: Story = {
  render: () => html`<bk-message-list label="Conversation">${conversation}</bk-message-list>`,
};

const replies = [
  "Done. The mock answers /api/sessions and /api/session from the fixtures, and every story renders without the server.",
  "I added a story for each state of the session card: working, waiting for you, done and ended.",
  "The composer story now shows the model menu, the approvals menu and the stop button while a turn runs.",
];

/** Writes a reply word by word into a streaming message, like an agent. Returns a function that stops it. */
function stream(list: BkMessageList, composer: BkComposer, text: string) {
  const reply = document.createElement("bk-message");
  reply.author = "Assistant";
  reply.time = new Date().toISOString();
  reply.status = "streaming";
  list.append(reply);
  composer.busy = true;
  const words = text.split(" ");
  let i = 0;
  const done = () => {
    clearInterval(timer);
    reply.status = undefined;
    composer.busy = false;
  };
  const timer = setInterval(() => {
    reply.textContent = words.slice(0, ++i).join(" ");
    if (i >= words.length) done();
  }, 90);
  return done;
}

/**
 * The list with a `bk-composer` under it. Send a message: the list adds it at the end, the reply
 * appears word by word (`status="streaming"`, the composer is `busy`; Stop ends it). The end
 * stays in view while you are at the end; scroll up and nothing moves.
 */
export const WithComposer: Story = {
  name: "With composer",
  render: () => {
    let stop: (() => void) | undefined;
    let n = 0;
    const onSend = (e: CustomEvent<ComposerSendDetail>) => {
      const composer = e.target as BkComposer;
      const list = composer.previousElementSibling as BkMessageList;
      const mine = document.createElement("bk-message");
      mine.from = "user";
      mine.author = "You";
      mine.time = new Date().toISOString();
      mine.textContent = e.detail.value;
      stop?.();
      list.append(mine);
      list.scrollToEnd();
      setTimeout(() => (stop = stream(list, composer, replies[n++ % replies.length])), 400);
    };
    return html`<bk-stack>
      <bk-message-list class="demo-frame" style="--demo-frame-height: 22rem" label="Conversation">${conversation}</bk-message-list>
      <bk-composer placeholder="Message Assistant…" @send=${onSend} @stop=${() => stop?.()}></bk-composer>
    </bk-stack>`;
  },
};

const long = html`
  <bk-message from="user" author="You" time=${today(14, 2)}>Let's add Storybook for the web components, please.</bk-message>
  ${Array.from({ length: 4 }, (_, i) => html`<bk-message author="Assistant">Step ${i + 1}: set up a part of Storybook, with the stories the app needs and a fake API for the views that load data.</bk-message>`)}
  <bk-message from="user" author="You" time=${today(14, 19)}>Looks good. Can you show the whole app as a story too, with fake data?</bk-message>
  ${Array.from({ length: 6 }, (_, i) => html`<bk-message author="Assistant">Part ${i + 1} of the app story: a mock of fetch() answers one more API route from fixtures, so another view renders without the server.</bk-message>`)}`;

/**
 * `pin-prompt`: the question the visible part answers stays as a bar on top while it is scrolled
 * away; a click goes back to it. Scroll up: a floating button jumps back to the latest message and
 * counts the messages that came meanwhile.
 */
export const PinnedPrompt: Story = {
  name: "Pinned prompt and jump to latest",
  render: () => html`<bk-message-list class="demo-frame" style="--demo-frame-height: 22rem" pin-prompt label="Conversation">${long}</bk-message-list>`,
};

const questions = [
  "Which stories does the web component library need first?",
  "Add a story for each state of the session card. The states are working, waiting for you, done and ended. Use the fixtures of the fake API, so each story renders without the server and shows the same data in each run.",
  "Can the export contain the time zone of each order?",
  "Run the image tests again, please.",
  "The table is too wide on a tablet. Find the column that needs the space and propose a shorter format.",
  "Write the release notes.",
];

/** A conversation as an app keeps it: the user writes, the assistant answers with a few paragraphs. */
const talk = (count: number, freshAt = -1) => Array.from({ length: count }, (_, i) => ({
  id: `talk-${i + 1}`,
  text: questions[i % questions.length],
  time: new Date(Date.UTC(2026, 10, 16, 8) + i * 47 * 60_000).toISOString(),
  fresh: i === freshAt,
  paragraphs: 1 + (i * 5) % 4,
}));
type Turn = ReturnType<typeof talk>[number];

const turnItems = (turns: Turn[]): MessageRailItem[] => turns.map(({ id, text, time, fresh }) => ({ id, text, time, ...(fresh ? { gap: true, note: "A fresh session took over" } : {}) }));

const turnMessages = (turns: Turn[]) => repeat(turns, (turn) => turn.id, (turn) => html`
  ${turn.fresh ? html`<bk-message from="system"><bk-icon name="info"></bk-icon> A fresh session took over</bk-message>` : nothing}
  <bk-message id=${turn.id} from="user" author="You" time=${turn.time}>${turn.text}</bk-message>
  <bk-message author="Assistant" time=${turn.time}>${Array.from({ length: turn.paragraphs }, (_, k) => html`<p>Part ${k + 1} of the answer: the fixtures supply the data, the view renders without the server, and the check compares the result with the last run.</p>`)}</bk-message>`);

const withRail = (turns: Turn[]) => html`<bk-message-list class="demo-frame" style="--demo-frame-height: 34rem; --bk-message-list-padding: var(--bk-space-4) var(--bk-space-8)" pin-prompt label="Conversation">
  <bk-message-rail slot="rail" .items=${turnItems(turns)}></bk-message-rail>
  ${turnMessages(turns)}
</bk-message-list>`;

/**
 * `<bk-message-rail slot="rail">`: a dash for each message of the user in the margin before the text. The long dash is the
 * place of the reader. Move the pointer over the strip to read a message, and click to go to it. Drag along the strip to
 * move through the conversation: it follows the pointer, and Escape goes back. With the keyboard, Tab goes to the strip, the arrow keys move between the dashes and Enter goes to the message. The rail is hidden in a
 * narrow list and on a touch screen.
 */
export const Rail: Story = {
  name: "Rail",
  parameters: { width: "2xl" },
  render: () => withRail(talk(14)),
};

/**
 * `scrollToMessage(id, { highlight: true })` goes to a message and marks it for about two seconds, for example after a click on
 * a search hit. `highlight(id)` marks a message that is already in view. The rail marks a message in the same way.
 */
export const JumpToAMessage: Story = {
  name: "Jump to a message",
  parameters: { width: "2xl" },
  render: () => {
    const turns = talk(14);
    const listOf = (e: Event) => (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-message-list") as BkMessageList;
    const reply = (list: BkMessageList) => list.querySelector(`[id="${turns[5].id}"]`)!.nextElementSibling!;
    return html`<bk-stack>
      <bk-cluster>
        <bk-button @click=${(e: Event) => listOf(e).scrollToMessage(turns[3].id, { highlight: true })}>Go to a question</bk-button>
        <bk-button @click=${(e: Event) => listOf(e).scrollToMessage(reply(listOf(e)), { highlight: true })}>Go to a reply</bk-button>
        <bk-button @click=${(e: Event) => listOf(e).highlight(listOf(e).querySelector("bk-message:last-of-type")!)}>Mark the last message</bk-button>
      </bk-cluster>
      ${withRail(turns)}
    </bk-stack>`;
  },
};

/** An item with `gap` starts after a gap, for example where a fresh session took over. Its `note` is a line of the tooltip. */
export const RailWithAGap: Story = {
  name: "Rail with a gap",
  parameters: { width: "2xl" },
  render: () => withRail(talk(18, 7)),
};

/**
 * Many messages: the dashes move closer together, but not closer than `--bk-message-rail-distance-min`. The strip shows the
 * part around the current place and fades at an end that hides more. A drag near such an end moves the strip on. The wheel
 * over the strip scrolls the conversation. The accessibility panel checks this story only when you start it there: a
 * check of 600 messages blocks the page for some seconds. `make a11y` checks the story.
 */
export const RailWithManyMessages: Story = {
  name: "Rail with many messages",
  parameters: { width: "2xl", a11y: { test: "off" } },
  render: () => withRail(talk(300, 268)),
};

/**
 * The list contains only the last page, and the rail has the items of all messages. For a message that is not in the list,
 * `select` has `loaded: false`. The app loads the pages, and the rail goes to the message when it comes into the list.
 */
export const RailThatLoadsPages: Story = {
  name: "Rail that loads pages",
  parameters: { width: "2xl" },
  render: () => {
    const turns = talk(60, 34);
    let from = 50;
    const load = (e: CustomEvent<MessageRailSelectDetail>) => {
      if (e.detail.loaded) return;
      const list = (e.currentTarget as BkMessageRail).parentElement as BkMessageList;
      from = Math.min(from, Math.floor(turns.findIndex((turn) => turn.id === e.detail.id) / 10) * 10);
      setTimeout(() => render(turnMessages(turns.slice(from)), list, { renderBefore: list.querySelector(".end") as HTMLElement }), 400);
    };
    const first = (el?: Element) => {
      if (el) render(turnMessages(turns.slice(from)), el as HTMLElement, { renderBefore: el.querySelector(".end") as HTMLElement });
    };
    return html`<bk-message-list class="demo-frame" style="--demo-frame-height: 34rem; --bk-message-list-padding: var(--bk-space-4) var(--bk-space-8)" pin-prompt label="Conversation" ${ref(first)}>
      <bk-message-rail slot="rail" .items=${turnItems(turns)} @select=${load}></bk-message-rail>
      <span class="end" hidden></span>
    </bk-message-list>`;
  },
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
      <bk-button variant="ghost" slot="actions" icon="edit" label="Edit" size="sm" data-reveal="false"></bk-button>
    </bk-message>
    <bk-message from="user" author="Retry, hover" time=${today(10, 4)} status="error" data-state="hover">Not sent.</bk-message>
  </bk-stack>`,
};
