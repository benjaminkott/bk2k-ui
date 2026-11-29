import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-input-code.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; error: string; value: string; length: number; size: string; inputmode: string; required: boolean; disabled: boolean };

const meta = {
  title: "Forms/Input Code",
  component: "bk-input-code",
  parameters: { width: "sm" },
  args: { label: "Verification code", hint: "Enter the 6-digit code from your authenticator app.", error: "", value: "", length: 6, size: "md", inputmode: "numeric", required: false, disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    inputmode: { control: "inline-radio", options: ["numeric", "text"] },
    error: { control: "text" },
  },
  render: (a) => html`<bk-input-code label=${a.label} hint=${a.hint} error=${ifDefined(a.error || undefined)} value=${a.value} length=${a.length} size=${a.size} inputmode=${a.inputmode}
    ?required=${a.required} ?disabled=${a.disabled}
    @change=${(e: Event) => toast(`Code: ${(e.target as HTMLInputElement).value}`)}></bk-input-code>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One box for each character. Paste a code and it spreads over the boxes. */
export const Playground: Story = {};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-code label="Small" size="sm" length="4" value="12"></bk-input-code>
    <bk-input-code label="Medium" size="md" length="4" value="12"></bk-input-code>
    <bk-input-code label="Large" size="lg" length="4" value="12"></bk-input-code>
  </bk-stack>`,
};

/** `length` sets the number of boxes; `inputmode="text"` accepts letters and digits. */
export const Length: Story = {
  args: { label: "Recovery code", hint: "Letters and digits.", length: 8, inputmode: "text", size: "sm" },
};

/** Hover and focus (keyboard) on a box, an error, and a disabled field. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-input-code label="Hover" value="123" data-state="hover"></bk-input-code>
    <bk-input-code label="Focus" value="123" data-state="focus" data-state-part="input[tabindex='0']"></bk-input-code>
    <bk-input-code label="Error" value="123456" error="The code is not valid."></bk-input-code>
    <bk-input-code label="Disabled" value="123" disabled></bk-input-code>
  </bk-stack>`,
};

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  toast(`Submitted: ${new FormData(e.target as HTMLFormElement).get("otp") ?? "(nothing)"}`);
};

/** In a form: a code that is not complete blocks the submit. */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-input-code name="otp" label="Verification code" required></bk-input-code>
      <bk-cluster><bk-button type="submit" variant="solid" tone="accent">Verify</bk-button><bk-button type="reset">Reset</bk-button></bk-cluster>
    </bk-stack>
  </form>`,
};

/** The names of the boxes follow the page language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-input-code label="Bestätigungscode"></bk-input-code></div>`,
};
