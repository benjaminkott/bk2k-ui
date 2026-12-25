import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import type { BkComposer, ComposerAttachDetail, ComposerDictateDetail, ComposerSendDetail, CompletionQuery } from "./bk-composer.js";
import { toast } from "./bk-toast-group.js";
import { SPOKEN, spokenLevels, startDictation, stopDictation } from "../stories/dictation.js";
import "./bk-composer.js";
import "./bk-input-text.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-spinner.js";
import "./bk-chip.js";
import "./bk-fieldset.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./bk-meter.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-stack.js";
import "./bk-text.js";
import "./bk-tooltip.js";

type Args = { placeholder: string; value: string; busy: boolean; sending: boolean; disabled: boolean; sendOn: string; hideSend: boolean; rows: number; maxRows: number; toolbar: boolean; label?: string; sendLabel?: string; stopLabel?: string; cancelLabel?: string; cancelable?: boolean; autofocus?: boolean; triggers?: string; inline?: boolean; maxlength?: number; invalid?: boolean; history?: boolean; historyKey?: string; dictation?: string; dictateLabel?: string; dictateStopLabel?: string };

const sent = (e: CustomEvent<ComposerSendDetail>) => void toast(`Sent: “${e.detail.value}”`, { tone: "success" });

const attach = html`<bk-tooltip slot="start" content="Attach files"><bk-button variant="ghost" icon="add" label="Attach files" size="sm"></bk-button></bk-tooltip>`;
const model = html`<bk-menu slot="end" placement="top-end">
  <bk-button slot="trigger" variant="ghost" size="sm" icon-end="chevron-down">Large</bk-button>
  <bk-menu-label>Model</bk-menu-label>
  ${["Large", "Medium", "Small"].map((m, i) => html`<bk-menu-item type="radio" name="model" ?checked=${i === 0}>${m}</bk-menu-item>`)}
</bk-menu>`;

const meta = {
  title: "Conversation/Composer",
  component: "bk-composer",
  parameters: { width: "xl" },
  args: { placeholder: "Message Assistant…", value: "", busy: false, sending: false, disabled: false, sendOn: "enter", hideSend: false, rows: 1, maxRows: 12, toolbar: true },
  argTypes: {
    sendOn: { control: "inline-radio", options: ["enter", "mod-enter"] },
    rows: { control: { type: "number", min: 1, max: 6 } },
    maxRows: { control: { type: "number", min: 1, max: 20 } },
    toolbar: { description: "Fill the `start` and `end` slots (attach, model)." },
    label: { control: false }, sendLabel: { control: false }, stopLabel: { control: false }, cancelLabel: { control: false },
    cancelable: { control: false }, autofocus: { control: false }, triggers: { control: false },
    inline: { control: false }, maxlength: { control: false }, history: { control: false }, historyKey: { control: false },
    dictation: { control: false }, dictateLabel: { control: false }, dictateStopLabel: { control: false },
  },
  render: (a) => html`<bk-composer placeholder=${a.placeholder} .value=${a.value} ?busy=${a.busy} ?sending=${a.sending} ?disabled=${a.disabled}
    send-on=${a.sendOn} ?hide-send=${a.hideSend} rows=${a.rows} max-rows=${a.maxRows} @send=${sent} @stop=${() => toast("Stopped", { tone: "warning" })}>
    ${a.toolbar ? html`${attach}${model}` : nothing}
  </bk-composer>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const COMMANDS = [
  { value: "/review", label: "/review", description: "Review the changes on this branch", icon: "search", group: "Commands" },
  { value: "/resume", label: "/resume", description: "Continue an earlier conversation", icon: "history", group: "Commands" },
  { value: "/clear", label: "/clear", description: "Start over with an empty context", icon: "delete", group: "Commands" },
  { value: "/release-notes", label: "/release-notes", description: "Write the notes for a release", icon: "description", group: "Skills", badge: "project" },
];
const SESSIONS = [
  { value: "@fix-login", label: "fix-login", meta: "Assistant · web", status: "attention" as const, description: "Needs you" },
  { value: "@docs-sync", label: "docs-sync", meta: "Codex · docs", status: "info" as const, description: "Working" },
];
const FILES = ["src/components/bk-composer.ts", "src/components/bk-menu.ts", "src/tokens.ts", "USAGE.md"];
const complete = ({ trigger, query, start }: CompletionQuery) => {
  const q = query.toLowerCase();
  if (trigger === "/") return start === 0 ? COMMANDS.filter((c) => c.value.slice(1).startsWith(q)) : [];
  return [
    ...SESSIONS.filter((x) => x.label.includes(q)).map((x) => ({ ...x, group: "Sessions" })),
    ...FILES.filter((f) => f.toLowerCase().includes(q)).map((f) => ({ value: `@${f}`, label: f.split("/").at(-1)!, description: f, icon: "description", group: "Files" })),
  ];
};

const PEOPLE = [
  { value: "@alex", label: "Alex Rivera", meta: "alex@example.com", avatar: "" },
  { value: "@kim", label: "Kim Tanaka", meta: "kim@example.com", avatar: "" },
  { value: "@sam", label: "Sam Okafor", meta: "sam@example.com", avatar: "" },
];
const people = ({ query }: CompletionQuery) => PEOPLE.filter((p) => `${p.label} ${p.value}`.toLowerCase().includes(query.toLowerCase()));

/** A message composer with attach, send and stop. */
export const Playground: Story = {};

/** Only the field and the send button: Enter sends, Shift+Enter starts a new line. */
export const Basic: Story = {
  render: () => html`<bk-composer placeholder="Write a message…" @send=${sent}></bk-composer>`,
};

/** `optional`: the message may stay empty, so the send button is on from the start (a first message that can be left out). */
export const Optional: Story = {
  render: () => html`<bk-composer optional placeholder="What should Assistant do? (optional)" send-label="Start" @send=${sent}></bk-composer>`,
};

/**
 * The toolbar: an attach button and a mode choice in `start`, the context used and a model menu in
 * `end`, chips of attached files in `header`.
 */
export const Toolbar: Story = {
  render: () => html`<bk-composer placeholder="Message Assistant…" @send=${sent}>
    <bk-chip slot="header" size="sm" icon="image" removable>screenshot.png</bk-chip>
    <bk-chip slot="header" size="sm" icon="description" removable>api.ts</bk-chip>
    ${attach}
    <bk-segmented slot="start" aria-label="Mode" value="ask" size="sm">
      <bk-segmented-item value="ask">Ask</bk-segmented-item>
      <bk-segmented-item value="edit">Edit</bk-segmented-item>
      <bk-segmented-item value="plan">Plan</bk-segmented-item>
    </bk-segmented>
    <bk-text slot="end" variant="small" muted>24 %</bk-text>
    ${model}
  </bk-composer>`,
};

/** `busy`: a reply is being written. The stop button fires `stop`; you can still add a message to the running turn. */
export const Busy: Story = {
  render: () => html`<bk-composer busy placeholder="Add to the running turn…" @send=${sent} @stop=${() => toast("Stopped", { tone: "warning" })}>
    ${attach}${model}
  </bk-composer>`,
};

/**
 * `sending`: the app saves the message. The send button shows a spinner and nothing sends a second time. Here `send` is
 * cancelled, so the text stays until the save is done; then the page empties `value`. `maxlength` limits the text.
 */
export const Sending: Story = {
  render: () => {
    const save = (e: CustomEvent<ComposerSendDetail>) => {
      e.preventDefault();
      const composer = e.currentTarget as BkComposer;
      composer.sending = true;
      setTimeout(() => {
        composer.sending = false;
        composer.value = "";
        void toast("Comment saved", { tone: "success" });
      }, 1500);
    };
    return html`<bk-stack>
      <bk-composer send-on="mod-enter" maxlength="5000" rows="2" placeholder="Write a comment. Ctrl+Enter sends." @send=${save}></bk-composer>
      <bk-composer sending send-on="mod-enter" rows="2" .value=${"The second chart needs a legend."}></bk-composer>
    </bk-stack>`;
  },
};

/**
 * `hide-send`: no send button, for a box whose text another control uses. Enter starts a new line. A toolbar with
 * nothing in it takes no space; `busy` still shows the stop button.
 */
export const HideSend: Story = {
  name: "Without the send button",
  render: () => html`<bk-stack>
    <bk-composer hide-send rows="3" label="Description" placeholder="Describe the picture…"></bk-composer>
    <bk-composer hide-send label="Description" placeholder="Describe the picture…">${attach}${model}</bk-composer>
    <bk-composer hide-send busy label="Description" .value=${"A lighthouse in the fog"} @stop=${() => toast("Stopped", { tone: "warning" })}></bk-composer>
  </bk-stack>`,
};

/**
 * The `above` slot is a strip at the top of the box, with a surface of its own and a line to the field: the state of the
 * running turn, a queue, a notice. It belongs to the box and has its border and corners.
 */
export const Above: Story = {
  name: "A strip above the field",
  render: () => html`<bk-composer busy placeholder="Add to the running turn…" @send=${sent} @stop=${() => toast("Stopped", { tone: "warning" })}>
    <bk-bar slot="above">
      <bk-cluster nowrap><bk-spinner label="Working"></bk-spinner><span>Runs the checkout tests · step 3 of 5</span></bk-cluster>
      <bk-button slot="end" size="sm" variant="ghost" icon-end="chevron-down" @click=${() => toast("The plan opens here")}>Plan</bk-button>
    </bk-bar>
    ${attach}${model}
  </bk-composer>`,
};

/** `send-on="mod-enter"`: Enter starts a new line, Ctrl+Enter (⌘+Enter) sends. For long texts such as a review. */
export const ModEnter: Story = {
  name: "Send with Ctrl+Enter",
  render: () => html`<bk-composer send-on="mod-enter" rows="3" placeholder="Write a review. Ctrl+Enter sends." @send=${sent}></bk-composer>`,
};

/** A long draft grows the field up to `max-rows` lines, then it scrolls. */
export const LongDraft: Story = {
  name: "Long draft",
  render: () => html`<bk-composer max-rows="5" .value=${"Please check the build:\n1. Run make check\n2. Run make a11y\n3. Run make visual\n4. Look at each changed screenshot\n5. Commit when all pass\n6. Push"} @send=${sent}>${attach}</bk-composer>`,
};

/** Disabled: also from a disabled `bk-fieldset` around it. Disable the toolbar items too: the composer does not change its slotted controls. */
export const Disabled: Story = {
  render: () => html`<bk-composer disabled placeholder="The session has ended">
    <bk-button variant="ghost" slot="start" icon="add" label="Attach files" size="sm" disabled></bk-button>
  </bk-composer>`,
};

/**
 * `triggers="/@"` with a `completions` function: type `/` at the start for commands, `@` anywhere
 * for sessions and files. ↑/↓ move, Enter or Tab choose, Esc closes; the field keeps focus. A command
 * that is typed out Enter sends. Rows can carry `meta`, a `badge` and a `status` dot.
 */
export const Completion: Story = {
  render: () => html`<bk-composer placeholder="Type / for commands, @ for files" triggers="/@" .completions=${complete} @send=${sent}></bk-composer>`,
};

/**
 * `inline`: the completions show in the box, under the field, and the box grows with them. For a composer in a place
 * where a popup has no room, such as a frame that is as large as its content. Type `@` to mention a person.
 */
export const InlineCompletions: Story = {
  name: "Completions in the box",
  render: () => html`<bk-composer inline send-on="mod-enter" placeholder="Write a comment, @ mentions a person" triggers="@" .completions=${people} @send=${sent}></bk-composer>`,
};

/** Paste a picture or drop files on the box: `attach` fires; the page shows them as chips in `header`. With `attached` the message sends without text too. */
export const Attachments: Story = {
  render: () => {
    const onAttach = (e: CustomEvent<ComposerAttachDetail>) => {
      const composer = e.currentTarget as BkComposer;
      for (const file of e.detail.files) {
        const chip = document.createElement("bk-chip");
        Object.assign(chip, { slot: "header", removable: true });
        chip.textContent = file.name;
        chip.addEventListener("remove", () => chip.remove());
        composer.append(chip);
      }
    };
    return html`<bk-composer attached placeholder="Paste a screenshot or drop files here" @attach=${onAttach} @send=${sent}>
      <bk-chip slot="header" removable icon="image" @remove=${(e: Event) => (e.currentTarget as Element).remove()}>screenshot.png</bk-chip>
      ${attach}
    </bk-composer>`;
  },
};

const TOKEN_PEOPLE = PEOPLE.map((p) => ({ ...p, token: true }));
const tokenPeople = ({ query }: CompletionQuery) => TOKEN_PEOPLE.filter((p) => `${p.label} ${p.value}`.toLowerCase().includes(query.toLowerCase()));

/**
 * Tokens: a completion with `token: true` stays one unit. Type `@` and choose a person: the mention is tinted,
 * Backspace next to it removes it whole, and the arrow keys step over it. `send` lists the tokens with their place.
 */
export const MentionTokens: Story = {
  name: "Mentions as tokens",
  render: () => html`<bk-composer placeholder="@ mentions a person" triggers="@" .completions=${tokenPeople}
    @send=${(e: CustomEvent<ComposerSendDetail>) => void toast(`Sent with ${e.detail.tokens.map((t) => t.label).join(", ") || "no mentions"}`, { tone: "success" })}></bk-composer>`,
};

/** `history`: send a few messages, then ↑ in the empty field recalls them and ↓ goes back to the draft. `history-key` keeps them in the app state. */
export const History: Story = {
  render: () => html`<bk-composer history placeholder="Send a message, then press ↑" @send=${sent}></bk-composer>`,
};

/**
 * `dictation`: the microphone button starts a recording. The text shows in italics while the user speaks, with a waveform
 * in the toolbar. The stop button keeps the text in the field for a check, and the send button sends it at once.
 * The story starts in a recording. Stop it, then press the microphone button: the page plays an invented recording.
 * An app uses the microphone and a speech model, and sets `dictation`, `value` and `levels` in the same way.
 */
export const Dictation: Story = {
  render: () => html`<bk-composer placeholder="Message Assistant…" dictation="recording" .value=${SPOKEN.slice(0, 13).join(" ")}
      .levels=${spokenLevels(400)}
      @dictate=${(e: CustomEvent<ComposerDictateDetail>) => (e.detail.active ? startDictation : stopDictation)(e.currentTarget as BkComposer)}
      @send=${(e: CustomEvent<ComposerSendDetail>) => { stopDictation(e.currentTarget as BkComposer); sent(e); }}>
    ${attach}${model}
  </bk-composer>`,
};

/** The states of `dictation`: the app offers it, waits for the microphone, records before the first word, and waits for the last words. */
export const DictationStates: Story = {
  name: "Dictation states",
  render: () => html`<bk-stack>
    <bk-composer dictation="ready" placeholder="Ready">${attach}${model}</bk-composer>
    <bk-composer dictation="starting" placeholder="Starting">${attach}${model}</bk-composer>
    <bk-composer dictation="recording" placeholder="Listening…" .levels=${spokenLevels(30, 5)}>${attach}${model}</bk-composer>
    <bk-composer dictation="finishing" .value=${SPOKEN.join(" ")} .levels=${spokenLevels(400)}>${attach}${model}</bk-composer>
  </bk-stack>`,
};

/**
 * A box for one task: `cancelable` shows a Cancel button, and Esc fires `cancel`. The app closes the box on `cancel`.
 * The first box edits a comment: `send-label="Save"`, and the `header` slot shows the text that the comment is about.
 * Reply opens a second box with `autofocus`. Quote opens it with a quote of the comment: `setRangeText()` adds the text.
 */
export const Cancelable: Story = {
  name: "Edit and reply",
  render: () => {
    const comment = "The second chart needs a legend.";
    let box: BkComposer | undefined;
    const open = (e: Event) => {
      if (box?.isConnected) return box;
      // The row of the Reply and Quote buttons: the box takes its place while it is open.
      const row = (e.currentTarget as HTMLElement).parentElement!;
      box = document.createElement("bk-composer");
      Object.assign(box, { autofocus: true, cancelable: true, sendOn: "mod-enter", placeholder: "Write a reply. Ctrl+Enter sends.", sendLabel: "Reply" });
      const close = () => {
        box!.replaceWith(row);
        row.querySelector<HTMLElement>("bk-button")?.focus();
      };
      box.addEventListener("send", (ev) => (sent(ev as CustomEvent<ComposerSendDetail>), close()));
      box.addEventListener("cancel", close);
      row.replaceWith(box);
      return box;
    };
    const quote = async (e: Event) => {
      const reply = open(e);
      await reply.updateComplete;
      const end = reply.value.length;
      reply.setRangeText(`${end ? "\n\n" : ""}> ${comment}\n\n`, end, end, "end");
      reply.focus();
    };
    return html`<bk-stack>
      <bk-composer cancelable send-on="mod-enter" send-label="Save" rows="2" .value=${comment}
          @send=${(e: CustomEvent<ComposerSendDetail>) => void toast(`Saved: “${e.detail.value}”`, { tone: "success" })}
          @cancel=${() => toast("Edit cancelled")}>
        <bk-text slot="header" variant="small" muted>On “Revenue by region”</bk-text>
      </bk-composer>
      <bk-cluster>
        <bk-button size="sm" @click=${open}>Reply</bk-button>
        <bk-button size="sm" variant="ghost" icon="format-quote" @click=${quote}>Quote</bk-button>
      </bk-cluster>
    </bk-stack>`;
  },
};

/** Hover on the box, focus in the field (border and halo), keyboard focus on the send button (only the button rings). */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-composer placeholder="Rest"></bk-composer>
    <bk-composer cancelable placeholder="Cancelable"></bk-composer>
    <bk-composer placeholder="Hover" data-state="hover"></bk-composer>
    <bk-composer placeholder="Focus in the field" data-state="focus"></bk-composer>
    <bk-composer .value=${"Keyboard focus on Send"} data-state="focus" data-state-part="button[aria-label='Send']"></bk-composer>
  </bk-stack>`,
};

/**
 * A prompt in a larger form, with `hide-send`: the button of the form sends, and Ctrl+Enter (⌘+Enter) does the same.
 * `required` works as on a `<textarea>`: submit the empty form to see the message.
 */
export const InAForm: Story = {
  render: () => html`<form @submit=${(e: SubmitEvent) => {
    e.preventDefault();
    void toast(`Generated from “${new FormData(e.target as HTMLFormElement).get("prompt")}”`, { tone: "success" });
  }}>
    <bk-stack>
      <bk-composer hide-send required name="prompt" rows="3" label="Prompt" placeholder="Describe the picture…"></bk-composer>
      <bk-input-text label="File name" name="file" value="lighthouse"></bk-input-text>
      <bk-cluster><bk-button type="submit" variant="solid" tone="accent">Generate</bk-button></bk-cluster>
    </bk-stack>
  </form>`,
};
