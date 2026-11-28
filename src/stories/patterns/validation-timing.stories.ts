import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkErrorSummary } from "../../components/bk-error-summary.js";
import type { BkInputText } from "../../components/bk-input-text.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-checkbox.js";
import "../../components/bk-error-summary.js";
import "../../components/bk-input-text.js";
import "../../components/bk-stack.js";

const meta = {
  title: "Patterns/Validation Timing",
  parameters: {
    width: "md",
    docs: {
      description: {
        component: `When a form tells the user about an error:

- **Not while they type.** A field that is not finished is not wrong. The fields validate like native fields: the message shows after the user leaves a changed field, or on submit.
- **On submit, all at once.** \`bk-error-summary\` at the top of the form lists every invalid field as a link and takes focus, so a screen reader reads the list. Each field shows its own message inline too.
- **While they correct.** The summary and the inline message update as soon as a field is valid. The summary hides when the form is valid.
- **Server errors** go through the same path: \`setCustomValidity()\` on the field, then \`report()\` on the summary.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const fields = html`<bk-input-text name="name" label="Name" required autocomplete="name"></bk-input-text>
  <bk-input-text name="email" label="Email" type="email" required autocomplete="email" hint="We send the invoice to this address."></bk-input-text>
  <bk-checkbox name="terms" required>I accept the terms</bk-checkbox>`;

/** Submit the empty form: the summary lists both fields and takes focus; each field shows its message. Correct a field and its entry goes away. */
export const OnSubmit: StoryObj = {
  render: () => html`<form @submit=${(e: SubmitEvent) => e.preventDefault()}>
    <bk-card heading="Billing">
      <bk-stack>
        <bk-error-summary></bk-error-summary>
        ${fields}
      </bk-stack>
      <bk-button slot="footer" type="submit" variant="solid" tone="accent">Save</bk-button>
    </bk-card>
  </form>`,
};

/** The server rejects a valid-looking value: the field gets a custom message and the summary reports it. */
export const ServerErrors: StoryObj = {
  render: () => html`<form
    @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      const form = e.currentTarget as HTMLFormElement;
      const email = form.querySelector<BkInputText>("bk-input-text[name=email]")!;
      email.setCustomValidity("This email address already has an account.");
      form.querySelector<BkErrorSummary>("bk-error-summary")!.report();
    }}
    @input=${(e: Event) => (e.target as BkInputText).setCustomValidity?.("")}>
    <bk-card heading="Create an account">
      <bk-stack>
        <bk-error-summary></bk-error-summary>
        <bk-input-text name="email" label="Email" type="email" required value="alex.rivera@example.com" autocomplete="email"></bk-input-text>
      </bk-stack>
      <bk-button slot="footer" type="submit" variant="solid" tone="accent">Create account</bk-button>
    </bk-card>
  </form>`,
};
