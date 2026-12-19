import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, type TemplateResult } from "lit";
import "../../components/bk-alert.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-checkbox.js";
import "../../components/bk-divider.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-input-code.js";
import "../../components/bk-input-text.js";
import "../../components/bk-link.js";
import "../../components/bk-shell-centered.js";
import "../../components/bk-stack.js";
import "../../components/bk-switch.js";
import "../../components/bk-text.js";
import "../demo-logos.js";

const SCREENS = ["sign-in", "sign-up", "forgot-password", "two-factor", "magic-link", "sso", "session-expired", "account-suspended"] as const;
type Screen = (typeof SCREENS)[number];
type Args = { screen: Screen };

const meta = {
  title: "Patterns/Sign In",
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The screens of access (BUILDING.md, "Sign in and access screens"). All of them are one task without navigation, so they use \`bk-shell-centered\`.

- A form is a \`bk-card\` with a heading. A message (sent, expired, suspended) is a \`bk-empty-state\` on the app background.
- Each screen has one primary action. The other ways out are \`bk-link\`s or ghost buttons.
- The code of the second factor is a \`bk-input-code\`. It fires \`change\` when the last box is full.
- An error says what went wrong and what the user can do. It does not say which part of the credentials is wrong.
- Use the \`screen\` control to see each screen.`,
      },
    },
  },
  args: { screen: "sign-in" },
  argTypes: { screen: { control: "select", options: [...SCREENS] } },
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const screens: Record<Screen, () => TemplateResult> = {
  "sign-in": () => html`<bk-card heading="Sign in" description="Welcome back to Paylark." level="1">
    <form>
      <bk-stack>
        <bk-input-text name="email" type="email" label="Email" autocomplete="username" required></bk-input-text>
        <bk-input-text name="password" type="password" label="Password" autocomplete="current-password" required>
          <bk-link slot="label-end" href="#">Forgot password?</bk-link>
        </bk-input-text>
        <bk-checkbox name="remember">Keep me signed in</bk-checkbox>
        <bk-button variant="solid" tone="accent" type="submit" block>Sign in</bk-button>
        <bk-divider>or</bk-divider>
        <bk-button block icon="key">Sign in with single sign-on</bk-button>
      </bk-stack>
    </form>
    <bk-text slot="footer" variant="small" muted>No account yet? <bk-link href="#" variant="inline">Create an account</bk-link></bk-text>
  </bk-card>`,
  "sign-up": () => html`<bk-card heading="Create your account" description="Free for 30 days. No card needed." level="1">
    <form>
      <bk-stack>
        <bk-input-text name="name" label="Full name" autocomplete="name" required></bk-input-text>
        <bk-input-text name="email" type="email" label="Work email" autocomplete="email" required></bk-input-text>
        <bk-input-text name="password" type="password" label="Password" autocomplete="new-password" hint="Use at least 12 characters." required></bk-input-text>
        <bk-checkbox name="terms" required>I accept the <bk-link href="#" variant="inline">terms of use</bk-link></bk-checkbox>
        <bk-button variant="solid" tone="accent" type="submit" block>Create account</bk-button>
      </bk-stack>
    </form>
    <bk-text slot="footer" variant="small" muted>Already have an account? <bk-link href="#" variant="inline">Sign in</bk-link></bk-text>
  </bk-card>`,
  "forgot-password": () => html`<bk-card heading="Reset your password" description="Enter your email. We send you a link to choose a new password." level="1">
    <form>
      <bk-stack>
        <bk-input-text name="email" type="email" label="Email" autocomplete="username" required></bk-input-text>
        <bk-button variant="solid" tone="accent" type="submit" block>Send reset link</bk-button>
        <bk-button variant="ghost" icon="arrow-back" block>Back to sign in</bk-button>
      </bk-stack>
    </form>
  </bk-card>`,
  "two-factor": () => html`<bk-card heading="Enter your code" description="Open your authenticator app and enter the 6-digit code for Paylark." level="1">
    <form>
      <bk-stack>
        <bk-input-code name="code" label="Verification code" length="6" required></bk-input-code>
        <bk-checkbox name="trust">Trust this device for 30 days</bk-checkbox>
        <bk-button variant="solid" tone="accent" type="submit" block>Verify</bk-button>
        <bk-button variant="ghost" block>Use a recovery code</bk-button>
      </bk-stack>
    </form>
  </bk-card>`,
  "magic-link": () => html`<bk-empty-state icon="mail" heading="Check your email" level="1">
    We sent a sign-in link to alex.rivera@example.com. The link works for 15 minutes.
    <bk-button slot="actions" variant="solid" tone="accent">Open email app</bk-button>
    <bk-button slot="actions" variant="ghost">Send the link again</bk-button>
  </bk-empty-state>`,
  sso: () => html`<bk-card heading="Choose how to sign in" description="Your organisation uses single sign-on." level="1">
    <bk-stack>
      <bk-button block icon="key">Continue with Northwind Directory</bk-button>
      <bk-button block icon="key">Continue with Harbor Identity</bk-button>
      <bk-divider>or</bk-divider>
      <bk-input-text type="email" label="Work email" hint="We find your organisation from the domain." autocomplete="username"></bk-input-text>
      <bk-button variant="solid" tone="accent" block>Continue</bk-button>
    </bk-stack>
  </bk-card>`,
  "session-expired": () => html`<bk-empty-state icon="lock" heading="Your session expired" level="1">
    You were signed out after 30 minutes without activity. Your changes are saved. Sign in to continue.
    <bk-button slot="actions" variant="solid" tone="accent">Sign in again</bk-button>
  </bk-empty-state>`,
  "account-suspended": () => html`<bk-stack>
    <bk-empty-state icon="block" heading="Your account is suspended" level="1">
      An administrator of your organisation suspended this account on December 3. You cannot sign in until they restore it.
      <bk-button slot="actions" variant="solid" tone="accent" href="mailto:support@example.com">Contact support</bk-button>
      <bk-button slot="actions" variant="ghost">Sign out</bk-button>
    </bk-empty-state>
    <bk-alert tone="info" variant="soft">Your data stays safe while the account is suspended.</bk-alert>
  </bk-stack>`,
};

const view = (a: Args) => html`<bk-shell-centered>
  <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-paylark-accent"></bk-icon>Paylark</bk-brand>
  ${screens[a.screen]()}
  <span slot="footer"><bk-link href="#" variant="quiet">Help</bk-link> · <bk-link href="#" variant="quiet">Privacy</bk-link></span>
</bk-shell-centered>`;

/** Email and password, with the way to reset the password, single sign-on and the link to sign up. */
export const Playground: Story = { render: view };

/** The same screens on a phone: the column takes the width and the padding gets tighter. */
export const Phone: Story = {
  parameters: { stage: "phone" },
  render: view,
};
