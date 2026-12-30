import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render, type TemplateResult } from "lit";
import "../../components/bk-alert.js";
import "../../components/bk-button.js";
import "../../components/bk-chip.js";
import "../../components/bk-chip-group.js";
import "../../components/bk-dialog.js";
import "../../components/bk-icon-tile.js";
import "../../components/bk-spinner.js";
import "../../components/bk-stack.js";
import "../../components/bk-status-dot.js";
import "../../components/bk-steps.js";
import "../../components/bk-steps-item.js";
import type { BkButton } from "../../components/bk-button.js";
import type { BkChipGroup } from "../../components/bk-chip-group.js";
import type { BkDialog } from "../../components/bk-dialog.js";

const STATES = ["disconnected", "choosing", "connecting", "connected", "no-answer", "unsupported"] as const;
type State = (typeof STATES)[number];
type Args = { state: State };

const meta = {
  title: "Patterns/Device Connection",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `The connection to a device: a row that shows the state, and one dialog for the way to it (BUILDING.md, "Connection to a device").

- **Row.** A soft \`bk-alert live\` with a \`bk-status-dot\` in the \`icon\` slot, one line of text and one small action.
- **Dialog.** One \`bk-dialog\` for all states. \`--bk-dialog-height\` keeps its height, so the buttons stay in place. A higher text scrolls in the body.
- **States.** Not connected, choosing in the list of the browser, connecting, connected, no answer, unsupported browser. Each state has one heading, one text and at most one primary action.
- **Announcement.** The row announces each new state, also while the dialog is open. The dialog needs no live region of its own.
- Use the \`state\` control, the chips or the buttons in the dialog to go through the states.`,
      },
    },
  },
  args: { state: "disconnected" },
  argTypes: { state: { control: "select", options: [...STATES] } },
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

interface View { icon: string; heading: string; text: string; body?: TemplateResult; actions: TemplateResult }

/** The content of the dialog for one state. `go` changes the state. */
function view(state: State, go: (state: State) => unknown): View {
  const button = (label: string, to: State, main = false) => html`<bk-button slot="footer" variant=${main ? "solid" : "ghost"} tone=${main ? "accent" : "neutral"} @click=${() => go(to)}>${label}</bk-button>`;
  switch (state) {
    case "choosing": return {
      icon: "search", heading: "Choose the printer in the list", text: "The browser shows the list beside the address bar. Select the printer, then select Pair.",
      actions: html`${button("Cancel", "disconnected")}`,
    };
    case "connecting": return {
      icon: "sync", heading: "Connecting to Office printer", text: "This takes a few seconds.", body: html`<bk-spinner size="lg"></bk-spinner>`,
      actions: html`${button("Cancel", "disconnected")}`,
    };
    case "connected": return {
      icon: "check", heading: "Office printer is connected", text: "It is ready to print. Battery: 80 %.",
      actions: html`${button("Disconnect", "disconnected")}<bk-button slot="footer" data-close variant="solid" tone="accent">Done</bk-button>`,
    };
    case "no-answer": return {
      icon: "warning", heading: "Office printer does not answer", text: "The browser found the printer, but the connection failed.",
      body: html`<bk-steps variant="guide" label="What you can do">
        <bk-steps-item heading="Check the light" description="The printer switches itself off after some time."></bk-steps-item>
        <bk-steps-item heading="Close the app on your phone" description="The printer talks to one device only."></bk-steps-item>
      </bk-steps>`,
      actions: html`${button("Choose another printer", "choosing")}${button("Try again", "connecting", true)}`,
    };
    case "unsupported": return {
      icon: "block", heading: "This browser cannot reach the printer", text: "Open the app in a browser with Web Bluetooth, on a computer or on an Android phone.",
      actions: html`<bk-button slot="footer" data-close>Close</bk-button>`,
    };
    default: return {
      icon: "printer", heading: "Connect your printer", text: "You do this once for each visit.",
      body: html`<bk-steps variant="guide" label="How to connect">
        <bk-steps-item heading="Switch the printer on" description="Hold its button until the light is on."></bk-steps-item>
        <bk-steps-item heading="Choose it in the list of the browser" description="Its name is on the back."></bk-steps-item>
      </bk-steps>`,
      actions: html`${button("Search for the printer", "choosing", true)}`,
    };
  }
}

const ROWS: Record<State, { tone: string; text: string; action?: string }> = {
  disconnected: { tone: "warning", text: "No printer connected", action: "Connect" },
  choosing: { tone: "info", text: "Waiting for your choice…" },
  connecting: { tone: "info", text: "Connecting to Office printer…" },
  connected: { tone: "success", text: "Office printer connected", action: "Details" },
  "no-answer": { tone: "danger", text: "Office printer does not answer", action: "Try again" },
  unsupported: { tone: "neutral", text: "Not possible in this browser", action: "Details" },
};

const NAMES: Record<State, string> = {
  disconnected: "Not connected", choosing: "Choosing", connecting: "Connecting", connected: "Connected", "no-answer": "No answer", unsupported: "Unsupported browser",
};
/** The story acts as the browser and the printer: after a moment the next state follows. */
const NEXT: Partial<Record<State, State>> = { choosing: "connecting", connecting: "connected" };

/**
 * The row and its dialog. The button of the row opens the dialog. The buttons in the dialog change the state, and the dialog
 * keeps its height. The chips show each state.
 */
export const Playground: Story = {
  render: ({ state }) => {
    const root = document.createElement("div");
    let timer = 0;
    const dialog = () => root.querySelector<BkDialog>("bk-dialog")!;
    const set = (next: State) => { clearTimeout(timer); state = next; draw(); };
    const go = async (next: State) => {
      set(next);
      const after = NEXT[next];
      if (after) timer = window.setTimeout(() => { if (root.isConnected) void go(after); }, 2000);
      // The button that had the focus is gone: the first action of the new state gets it.
      const first = dialog().querySelector<BkButton>("[slot=footer]");
      await first?.updateComplete;
      if (dialog().open && !dialog().contains(document.activeElement)) first?.focus();
    };
    const draw = () => {
      const row = ROWS[state];
      const now = view(state, go);
      render(html`<bk-stack>
        <bk-alert variant="soft" tone=${row.tone} live>
          <bk-status-dot slot="icon" tone=${row.tone} ?pulse=${row.tone === "info"}></bk-status-dot><span>${row.text}</span>
          ${row.action ? html`<bk-button slot="actions" size="sm" @click=${() => void dialog().show()}>${row.action}</bk-button>` : nothing}
        </bk-alert>
        <bk-chip-group label="State" selection="single" .value=${state} @change=${(e: Event) => {
          const value = (e.currentTarget as BkChipGroup).value as State | undefined;
          if (value) set(value);
        }}>${STATES.map((s) => html`<bk-chip value=${s}>${NAMES[s]}</bk-chip>`)}</bk-chip-group>
        <bk-dialog heading=${now.heading} description=${now.text} style="--bk-dialog-height: 24rem" @close=${(e: Event) => {
          if (e.target === e.currentTarget && NEXT[state]) set("disconnected");
        }}>
          <bk-icon-tile slot="start" icon=${now.icon}></bk-icon-tile>
          ${now.body ?? nothing}${now.actions}
        </bk-dialog>
      </bk-stack>`, root);
    };
    draw();
    return root;
  },
};
