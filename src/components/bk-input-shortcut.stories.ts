import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-input-shortcut.js";
import "./bk-input-text.js";
import "./bk-stack.js";

type Args = {
  label: string; hint: string; error: string; value: string; placeholder: string; size: string; singleKey: boolean;
  clearable: boolean; required: boolean; disabled: boolean; readonly: boolean;
};

const meta = {
  title: "Forms/Input Shortcut",
  component: "bk-input-shortcut",
  parameters: { width: "xs" },
  args: {
    label: "Shortcut", hint: "Press the keys together.", error: "", value: "Ctrl+Shift+M", placeholder: "", size: "md",
    singleKey: false, clearable: true, required: false, disabled: false, readonly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // It changes which keys the field accepts. Nothing on screen shows it.
    singleKey: { control: false },
  },
  render: (a) => html`<bk-input-shortcut label=${a.label} hint=${a.hint} error=${a.error} value=${a.value}
      placeholder=${ifDefined(a.placeholder || undefined)} size=${a.size} ?single-key=${a.singleKey} ?clearable=${a.clearable}
      ?required=${a.required} ?disabled=${a.disabled} ?readonly=${a.readonly}
      @change=${(e: Event) => toast(`Value: ${(e.target as HTMLInputElement).value || "(empty)"}`)}></bk-input-shortcut>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Click the field and press the keys. Backspace empties it. Tab and Escape leave it. */
export const Playground: Story = {};

/** `size` sets the height of the box and the size of the keycaps. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-shortcut size="sm" label="Small" value="Ctrl+K"></bk-input-shortcut>
    <bk-input-shortcut label="Medium" value="Ctrl+K"></bk-input-shortcut>
    <bk-input-shortcut size="lg" label="Large" value="Ctrl+K"></bk-input-shortcut>
  </bk-stack>`,
};

/** `single-key` also accepts one key without a modifier: a letter, F5, Space. Then Backspace is a key too, and Tab reaches the clear button. */
export const SingleKey: Story = {
  name: "Single key",
  render: () => html`<bk-input-shortcut label="Key" single-key clearable value="F5" hint="One key is enough."></bk-input-shortcut>`,
};

/** Default, hover, focus, empty, invalid, disabled, read-only and required. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="sm" align="start">
    <bk-input-shortcut label="Default" value="Ctrl+Shift+M"></bk-input-shortcut>
    <bk-input-shortcut data-state="hover" label="Hover" value="Ctrl+Shift+M"></bk-input-shortcut>
    <bk-input-shortcut data-state="focus" label="Focus" value="Ctrl+Shift+M"></bk-input-shortcut>
    <bk-input-shortcut label="Empty"></bk-input-shortcut>
    <bk-input-shortcut label="Invalid" value="Ctrl+P" error="“Print” uses these keys already."></bk-input-shortcut>
    <bk-input-shortcut label="Disabled" value="Ctrl+Shift+M" disabled></bk-input-shortcut>
    <bk-input-shortcut label="Read-only" value="Ctrl+Shift+M" readonly></bk-input-shortcut>
    <bk-input-shortcut label="Required" required></bk-input-shortcut>
  </bk-grid>`,
};

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  toast(`Submitted: ${new URLSearchParams(new FormData(e.target as HTMLFormElement) as unknown as Record<string, string>).toString()}`, { tone: "success" });
};

/** The form receives the keys under the name of the field (`keys=Ctrl+Shift+M`). */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-input-text name="name" label="Name" value="Mute the microphone"></bk-input-text>
      <bk-input-shortcut name="keys" label="Shortcut" required clearable></bk-input-shortcut>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Save</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** The names of the keys follow the language of the page. The value stays the same. */
export const Localized: Story = {
  render: () => html`<bk-stack lang="de">
    <bk-input-shortcut label="Tastenkürzel" value="Ctrl+Shift+Delete"></bk-input-shortcut>
    <bk-input-shortcut label="Tastenkürzel"></bk-input-shortcut>
  </bk-stack>`,
};
