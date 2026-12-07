import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { copyByHand, copyByHandContent } from "../clipboard.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-code.js";
import "./bk-button-copy.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { value: string; variant: string; tone: string; size: string; disabled: boolean; label?: string; htmlFor?: string; copiedLabel?: string };

const meta = {
  title: "Actions/Button Copy",
  component: "bk-button-copy",
  args: { value: "npm install @bk2k/ui", variant: "ghost", tone: "neutral", size: "md", disabled: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft", "solid", "quiet"] },
    tone: { control: "inline-radio", options: ["neutral", "accent", "info", "success", "warning", "danger", "attention"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // `label` is the name and tooltip; it does not show on screen.
    label: { control: false },
    htmlFor: { control: false },
    copiedLabel: { control: false },
  },
  render: (a) => html`<bk-button-copy value=${a.value} variant=${a.variant} tone=${a.tone} size=${a.size} ?disabled=${a.disabled}></bk-button-copy>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A button that copies a text and confirms it. */
export const Playground: Story = {};

/** All sizes, icon only and labelled. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-cluster>${["sm", "md", "lg"].map((s) => html`<bk-button-copy value="x" size=${s} variant="outline" label=${`Copy (${s})`}></bk-button-copy>`)}</bk-cluster>
    <bk-cluster>${["sm", "md", "lg"].map((s) => html`<bk-button-copy value="x" size=${s}>Copy</bk-button-copy>`)}</bk-cluster>
  </bk-stack>`,
};

/**
 * A copy field: a read-only `bk-input-text` with a copy button in its `end` slot. Without `value` or
 * `for` the button copies the value of its parent, the field.
 */
export const CopyField: Story = {
  name: "Copy field",
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-input-text label="Share link" value="https://example.com/atlas/concept/" readonly>
      <bk-button-copy slot="end" size="sm" label="Copy link"></bk-button-copy>
    </bk-input-text>
    <bk-input-text label="API key" value="sk_live_51Hx9T2eZvKYlo2C0a1b2c3d" readonly mono>
      <bk-button-copy slot="end" size="sm" label="Copy key"></bk-button-copy>
    </bk-input-text>
  </bk-stack>`,
};

/**
 * With content in the default slot it is a labelled button; after a copy it says "Copied". `variant="solid" tone="accent"`
 * makes the copy the main action of a region.
 */
export const Labelled: Story = {
  render: () => html`<bk-cluster>
    <bk-button-copy value="https://example.com/atlas/concept/">Copy link</bk-button-copy>
    <bk-button-copy value="https://example.com/atlas/concept/" variant="ghost" size="sm">Copy</bk-button-copy>
    <bk-button-copy value="#3b82f6" variant="soft">Copy colour</bk-button-copy>
    <bk-button-copy value="Your salary keeps its value." variant="solid" tone="accent">Copy text</bk-button-copy>
  </bk-cluster>`,
};

/** `for` names an element by id: the button copies its value (inputs) or its text. */
export const ForAnElement: Story = {
  name: "For an element",
  render: () => html`<bk-cluster>
    <bk-text id="invite-code" mono>BK2K-7F3A-19QX</bk-text>
    <bk-button-copy for="invite-code" label="Copy invite code" size="sm"></bk-button-copy>
  </bk-cluster>`,
};

/**
 * Before it copies, a `copy` `ClipboardEvent` bubbles from the button. `preventDefault()` cancels
 * the copy; with `clipboardData.setData("text/plain", …)` it copies that text instead. Here a
 * listener adds the source and confirms with a toast.
 */
export const CopyEvent: Story = {
  name: "Copy event",
  render: () => html`<bk-cluster @copy=${(e: ClipboardEvent) => {
    const button = e.target as HTMLElement & { text: string };
    e.clipboardData?.setData("text/plain", `${button.text} (copied)`);
    e.preventDefault();
    toast("Copied with the source");
  }}>
    <bk-text>“Tokens are the styling API.”</bk-text>
    <bk-button-copy value="“Tokens are the styling API.”" label="Copy quote"></bk-button-copy>
  </bk-cluster>`,
};


/** A click that meets a refused clipboard: the browser rejects the copy for the next two seconds. */
const blockClipboard = {
  capture: true,
  handleEvent() {
    const write = navigator.clipboard.writeText;
    const exec = document.execCommand;
    navigator.clipboard.writeText = () => Promise.reject(new Error("The clipboard is blocked."));
    document.execCommand = () => false;
    setTimeout(() => {
      navigator.clipboard.writeText = write;
      document.execCommand = exec;
    }, 500);
  },
};

/**
 * When the browser refuses the copy, the element fires a cancelable `copyfailed`. Then a dialog shows the text for a copy
 * by hand. The text is selected, and the dialog names the copy shortcut of the platform. Click the buttons: the story
 * blocks the clipboard. The second row cancels `copyfailed`: the button shows an error mark in the danger tone for two
 * seconds, a live region says "Cannot copy.", and the app shows its own message.
 */
export const CopyFailed: Story = {
  name: "Copy failed",
  render: () => html`<bk-stack>
    <bk-cluster>
      <bk-button-copy value="npm install @bk2k/ui" @click=${blockClipboard}></bk-button-copy>
      <bk-button-copy value="npm install @bk2k/ui" variant="outline" @click=${blockClipboard}>Copy command</bk-button-copy>
    </bk-cluster>
    <bk-cluster @copyfailed=${(e: Event) => { e.preventDefault(); toast("Cannot copy. Select the text and copy it.", { tone: "danger" }); }}>
      <bk-button-copy value="npm install @bk2k/ui" @click=${blockClipboard}></bk-button-copy>
      <bk-button-copy value="npm install @bk2k/ui" variant="outline" @click=${blockClipboard}>Copy command (cancelled)</bk-button-copy>
    </bk-cluster>
  </bk-stack>`,
};

/**
 * The copy by hand of `@bk2k/ui/clipboard.js`. `copyByHandContent()` is the content of its dialog: a read-only field
 * with the text, and the copy shortcut of the platform as the hint. A focus selects the whole text. `copyByHand()` opens
 * it in a dialog, and `copyTextOrByHand()` opens the dialog only when the browser refuses the copy.
 */
export const CopyByHand: Story = {
  name: "Copy by hand",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    ${copyByHandContent("https://example.com/share/7f3a9c")}
    <bk-cluster>
      <bk-button @click=${() => copyByHand("https://example.com/share/7f3a9c")}>Open the dialog</bk-button>
    </bk-cluster>
  </bk-stack>`,
};

/** Every state: hover, keyboard focus, pressed, disabled. */
export const States: Story = {
  render: () => html`<bk-cluster>
    <bk-button-copy value="x" label="Rest"></bk-button-copy>
    <bk-button-copy value="x" label="Hover" data-state="hover"></bk-button-copy>
    <bk-button-copy value="x" label="Focus" data-state="focus"></bk-button-copy>
    <bk-button-copy value="x" label="Pressed" data-state="active"></bk-button-copy>
    <bk-button-copy value="x" label="Disabled" disabled></bk-button-copy>
    <bk-button-copy value="x" variant="outline" data-state="hover">Copy</bk-button-copy>
    <bk-button-copy value="x" variant="outline" data-state="focus">Copy</bk-button-copy>
    <bk-button-copy value="x" variant="outline" disabled>Copy</bk-button-copy>
  </bk-cluster>`,
};
