import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-fieldset.js";
import "./bk-input-rating.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; error: string; value: number; max: number; step: number; size: string; icon: string; readonly: boolean; required: boolean; disabled: boolean };

const meta = {
  title: "Forms/Input Rating",
  component: "bk-input-rating",
  parameters: { width: "sm" },
  args: { label: "Your rating", hint: "", error: "", value: 3, max: 5, step: 1, size: "md", icon: "star", readonly: false, required: false, disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    step: { control: "inline-radio", options: [1, 0.5] },
    error: { control: false },
  },
  render: (a) => html`<bk-input-rating label=${a.label} hint=${a.hint} error=${ifDefined(a.error || undefined)} value=${a.value} max=${a.max} step=${a.step} size=${a.size} icon=${a.icon}
    ?readonly=${a.readonly} ?required=${a.required} ?disabled=${a.disabled}
    @change=${(e: Event) => toast(`Rating: ${(e.target as HTMLInputElement).value}`)}></bk-input-rating>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Pick a number of stars with the pointer or the arrow keys. */
export const Playground: Story = {};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-rating label="Small" size="sm" value="3"></bk-input-rating>
    <bk-input-rating label="Medium" size="md" value="3"></bk-input-rating>
    <bk-input-rating label="Large" size="lg" value="3"></bk-input-rating>
  </bk-stack>`,
};

/** `step="0.5"` allows half stars. */
export const HalfSteps: Story = {
  name: "Half steps",
  args: { value: 3.5, step: 0.5 },
};

/** `max` sets the number of stars. */
export const Max: Story = {
  args: { value: 7, max: 10, size: "sm" },
};

/** `readonly` shows a value, also with halves: an average of many ratings. */
export const ReadOnly: Story = {
  name: "Read-only",
  render: () => html`<bk-stack>
    <bk-input-rating label="Average" value="4.5" step="0.5" readonly></bk-input-rating>
    <bk-input-rating label="Reviewers" value="2" readonly size="sm"></bk-input-rating>
  </bk-stack>`,
};

/** Hover and focus (keyboard) on a star, a required field with an error, and a disabled one. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-input-rating label="Hover" value="2" data-state="hover" data-state-part=".zone[aria-label='4 of 5']"></bk-input-rating>
    <bk-input-rating label="Focus" value="2" data-state="focus" data-state-part=".zone[tabindex='0']"></bk-input-rating>
    <bk-input-rating label="Required" required error="Select one of these options."></bk-input-rating>
    <bk-input-rating label="Disabled" value="3" disabled></bk-input-rating>
  </bk-stack>`,
};

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  toast(`Submitted: ${new URLSearchParams(new FormData(e.target as HTMLFormElement) as unknown as Record<string, string>).toString() || "(nothing)"}`);
};

/** In a form: the rating is a form value, `required` blocks the submit while it is empty. */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-input-rating name="rating" label="How was it?" required hint="Choose at least one star."></bk-input-rating>
      <bk-cluster><bk-button type="submit" variant="solid" tone="accent">Send</bk-button><bk-button type="reset">Reset</bk-button></bk-cluster>
    </bk-stack>
  </form>`,
};

/** Group name and value names come from the page language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-input-rating label="Ihre Bewertung" value="3"></bk-input-rating></div>`,
};
