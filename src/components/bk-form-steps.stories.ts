import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toast-group.js";
import "./bk-form-steps.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-checkbox.js";
import "./bk-dialog.js";
import "./bk-fieldset.js";
import "./bk-input-text.js";
import "./bk-radio.js";
import "./bk-radio-group.js";
import "./bk-steps.js";

type Args = { shortcuts: boolean };

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  toast(`Submitted: ${JSON.stringify(Object.fromEntries(new FormData(e.target as HTMLFormElement)))}`);
};

const flow = html`<bk-steps slot="progress" label="Progress" orientation="horizontal">
    <bk-steps-item heading="Team size"></bk-steps-item>
    <bk-steps-item heading="Platform"></bk-steps-item>
    <bk-steps-item heading="Contact"></bk-steps-item>
  </bk-steps>
  <form @submit=${submit}>
    <bk-fieldset data-step legend="What is your team size?">
      <bk-radio-group name="size" label="Team size" variant="card" required>
        <bk-radio value="small">1. Only me</bk-radio>
        <bk-radio value="medium">2. 2 to 10 people</bk-radio>
        <bk-radio value="large">3. More than 10 people</bk-radio>
      </bk-radio-group>
    </bk-fieldset>
    <bk-fieldset data-step data-when="size=large" legend="Which platform do you use?">
      <bk-input-text name="platform" label="Platform" hint="Only asked of large teams." required></bk-input-text>
    </bk-fieldset>
    <bk-fieldset data-step legend="Where can we reach you?">
      <bk-input-text name="email" label="Email" type="email" required enterkeyhint="done"></bk-input-text>
    </bk-fieldset>
  </form>`;

const meta = {
  title: "Forms/Form Steps",
  component: "bk-form-steps",
  parameters: { width: "md" },
  args: { shortcuts: true },
  render: (a) => html`<bk-form-steps ?shortcuts=${a.shortcuts}>${flow}</bk-form-steps>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One question per step. Next checks the step, Back goes back, the last step submits the whole form once. Step 2 shows only for large teams (`data-when`). With `shortcuts` the number keys pick a card. */
export const Playground: Story = {};

/** Cancel the `step` event to keep the user on a step, for example while a server checks the answer. */
export const CheckedOnTheServer: Story = {
  name: "Checked on the server",
  render: () => {
    let checked = false;
    return html`<bk-form-steps @step=${(e: CustomEvent) => {
      if (e.detail.direction !== "next" || checked) { checked = false; return; }
      e.preventDefault();
      const el = e.currentTarget as HTMLElement & { goTo(i: number): boolean };
      toast("Checking…");
      setTimeout(() => { checked = true; toast("Looks good"); el.goTo(e.detail.to); }, 600);
    }}>${flow}</bk-form-steps>`;
  },
};

/** In a card the flow gets its surface from the card: the element adds none. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card heading="Get started"><bk-form-steps shortcuts>${flow}</bk-form-steps></bk-card>`,
};

/** The steps work in a dialog too: the focus moves to the first field of each step. */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as HTMLElement & { show(): void }).show()}>Start</bk-button>
    <bk-dialog heading="Get started"><bk-form-steps>${flow}</bk-form-steps></bk-dialog>`,
};

/** Back, Next, Submit and the progress follow the language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-form-steps>${flow}</bk-form-steps></div>`,
};
