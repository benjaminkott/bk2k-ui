import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-checkbox-group.js";
import "./bk-cluster.js";
import "./bk-error-summary.js";
import "./bk-input-text.js";
import "./bk-radio-group.js";
import "./bk-stack.js";
import "./bk-text.js";
import type { BkErrorSummary } from "./bk-error-summary.js";
import type { BkInputText } from "./bk-input-text.js";

type Args = { heading: string; level: number };

const signup = (heading = "", level = 2) => html`<form @submit=${(e: SubmitEvent) => {
  e.preventDefault();
  const out = (e.currentTarget as HTMLFormElement).querySelector("output")!;
  out.textContent = "Sent: " + new URLSearchParams(new FormData(e.currentTarget as HTMLFormElement) as unknown as Record<string, string>).toString();
}}>
  <bk-stack>
    <bk-error-summary heading=${heading} level=${level}></bk-error-summary>
    <bk-input-text id="signup-name" name="name" label="Full name" autocomplete="name" required></bk-input-text>
    <bk-input-text id="signup-email" name="email" type="email" label="Email" autocomplete="email" required></bk-input-text>
    <bk-radio-group id="signup-plan" name="plan" label="Plan" orientation="horizontal" required>
      <bk-radio value="solo">Solo</bk-radio><bk-radio value="team">Team</bk-radio>
    </bk-radio-group>
    <bk-checkbox-group id="signup-topics" name="topics" label="Topics" description="Choose at least two." min="2">
      <bk-checkbox value="design">Design</bk-checkbox><bk-checkbox value="code">Code</bk-checkbox><bk-checkbox value="ops">Operations</bk-checkbox>
    </bk-checkbox-group>
    <bk-cluster>
      <bk-button type="submit" variant="solid" tone="accent">Create account</bk-button>
      <bk-button type="reset">Reset</bk-button>
    </bk-cluster>
    <bk-text variant="small" muted><output></output></bk-text>
  </bk-stack>
</form>`;

const meta = {
  title: "Forms/Error Summary",
  component: "bk-error-summary",
  args: { heading: "", level: 2 },
  argTypes: { level: { control: false } },
  parameters: { width: "md" },
  render: (a) => signup(a.heading, a.level),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Submit the empty form: the summary lists the invalid fields and takes focus. Each link focuses its field; the list updates while you correct the fields. */
export const Playground: Story = {};

/** The summary after a failed submit. `report()` shows it without a submit, for example for errors from the server set with `setCustomValidity()`. */
export const Shown: Story = {
  play: async ({ canvasElement }) => {
    const summary = canvasElement.querySelector<BkErrorSummary>("bk-error-summary")!;
    await customElements.whenDefined("bk-input-text");
    const email = canvasElement.querySelector<BkInputText>("#signup-email")!;
    email.value = "ada@example.org";
    await email.updateComplete;
    email.setCustomValidity("An account with this email exists already.");
    summary.report();
  },
};

/** With `for`, the summary can stand outside the form, for example at the top of the page. The default slot adds an error that belongs to no field. */
export const OutsideTheForm: Story = {
  name: "Outside the form",
  render: () => html`<bk-stack>
    <bk-error-summary for="login-form">
      <p class="demo-flush">Too many attempts. Wait a minute before you try again.</p>
    </bk-error-summary>
    <form id="login-form" @submit=${(e: SubmitEvent) => e.preventDefault()}>
      <bk-stack>
        <bk-input-text name="user" label="Username" required></bk-input-text>
        <bk-input-text name="password" type="password" label="Password" required></bk-input-text>
        <bk-cluster><bk-button type="submit" variant="solid" tone="accent">Sign in</bk-button></bk-cluster>
      </bk-stack>
    </form>
  </bk-stack>`,
};
