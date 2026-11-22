import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkComposer, ComposerSendDetail } from "./bk-composer.js";
import type { BkMessageList } from "./bk-message-list.js";
import "./bk-message-list.js";
import "./bk-message.js";
import "./bk-composer.js";
import "./bk-code.js";
import "./bk-icon.js";
import "./bk-icon-button.js";
import "./bk-stack.js";

type Args = { label: string; pinPrompt?: boolean; jumpLabel?: string };

const today = (h: number, m: number) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

const copy = html`<bk-icon-button slot="actions" icon="copy" label="Copy" size="sm"></bk-icon-button>`;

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
  subcomponents: { BkMessage: "bk-message" },
  parameters: { width: "xl" },
  args: { label: "Conversation: Storybook setup" },
  argTypes: { label: { control: false }, pinPrompt: { control: false }, jumpLabel: { control: false } },
  render: (a) => html`<bk-message-list class="demo-frame" style="--demo-frame-height: 26rem" label=${a.label}>${conversation}</bk-message-list>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A conversation in a frame of fixed height: the log opens at the newest message and scrolls inside. */
export const Playground: Story = {};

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
 * The list with a `bk-composer` under it. Send a message: it is added at the end, the reply is
 * written word by word (`status="streaming"`, the composer is `busy`; Stop ends it). The end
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

