import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toaster.js";
import "./bk-cluster.js";
import "./bk-code.js";
import "./bk-copy-button.js";
import "./bk-input.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { value: string; variant: string; size: string; disabled: boolean; label?: string; htmlFor?: string; copiedLabel?: string };

const meta = {
  title: "Actions/Copy Button",
  component: "bk-copy-button",
  args: { value: "npm install @bk2k/ui", variant: "ghost", size: "md", disabled: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft", "solid", "quiet"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // `label` is the name and tooltip; it does not show on screen.
    label: { control: false },
    htmlFor: { control: false },
    copiedLabel: { control: false },
  },
  render: (a) => html`<bk-copy-button value=${a.value} variant=${a.variant} size=${a.size} ?disabled=${a.disabled}></bk-copy-button>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A button that copies a text and confirms it. */
export const Playground: Story = {};

/** All sizes, icon only and labelled. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-cluster>${["sm", "md", "lg"].map((s) => html`<bk-copy-button value="x" size=${s} variant="outline" label=${`Copy (${s})`}></bk-copy-button>`)}</bk-cluster>
    <bk-cluster>${["sm", "md", "lg"].map((s) => html`<bk-copy-button value="x" size=${s}>Copy</bk-copy-button>`)}</bk-cluster>
  </bk-stack>`,
};

/**
 * A copy field: a read-only `bk-input` with a copy button in its `end` slot. Without `value` or
 * `for` the button copies the value of its parent, the field.
 */
export const CopyField: Story = {
  name: "Copy field",
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-input label="Share link" value="https://example.com/atlas/concept/" readonly>
      <bk-copy-button slot="end" size="sm" label="Copy link"></bk-copy-button>
    </bk-input>
    <bk-input label="API key" value="sk_live_51Hx9T2eZvKYlo2C0a1b2c3d" readonly mono>
      <bk-copy-button slot="end" size="sm" label="Copy key"></bk-copy-button>
    </bk-input>
  </bk-stack>`,
};

/** With content in the default slot it is a labelled button; after a copy it says "Copied". */
export const Labelled: Story = {
  render: () => html`<bk-cluster>
    <bk-copy-button value="https://example.com/atlas/concept/">Copy link</bk-copy-button>
    <bk-copy-button value="https://example.com/atlas/concept/" variant="ghost" size="sm">Copy</bk-copy-button>
    <bk-copy-button value="#3b82f6" variant="soft">Copy colour</bk-copy-button>
  </bk-cluster>`,
};

/** `for` names an element by id: its value (inputs) or its text is copied. */
export const ForAnElement: Story = {
  name: "For an element",
  render: () => html`<bk-cluster>
    <bk-text id="invite-code" mono>BK2K-7F3A-19QX</bk-text>
    <bk-copy-button for="invite-code" label="Copy invite code" size="sm"></bk-copy-button>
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
    <bk-copy-button value="“Tokens are the styling API.”" label="Copy quote"></bk-copy-button>
  </bk-cluster>`,
};

/** Every state: hover, keyboard focus, pressed, disabled. */
export const States: Story = {
  render: () => html`<bk-cluster>
    <bk-copy-button value="x" label="Rest"></bk-copy-button>
    <bk-copy-button value="x" label="Hover" data-state="hover"></bk-copy-button>
    <bk-copy-button value="x" label="Focus" data-state="focus"></bk-copy-button>
    <bk-copy-button value="x" label="Pressed" data-state="active"></bk-copy-button>
    <bk-copy-button value="x" label="Disabled" disabled></bk-copy-button>
    <bk-copy-button value="x" variant="outline" data-state="hover">Copy</bk-copy-button>
    <bk-copy-button value="x" variant="outline" data-state="focus">Copy</bk-copy-button>
    <bk-copy-button value="x" variant="outline" disabled>Copy</bk-copy-button>
  </bk-cluster>`,
};
