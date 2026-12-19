import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, type TemplateResult } from "lit";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-input-text.js";
import "../../components/bk-link.js";
import "../../components/bk-shell-centered.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";
import "../../components/bk-time-countdown.js";
import "../demo-logos.js";

const SCREENS = ["not-found", "server-error", "maintenance", "coming-soon"] as const;
type Screen = (typeof SCREENS)[number];
type Args = { screen: Screen };

const meta = {
  title: "Patterns/Error Pages",
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `A page that has no content to show (BUILDING.md, "Error pages"). It is one message in \`bk-shell-centered\`, on the app background.

- The message is a \`bk-empty-state\`. The heading says what happened, the text says what the user can do, and the action leads out.
- **Not found (404)**: offer a search and a way to the start page.
- **Server error (500)**: say that the fault is on the server side, not the user's. Offer to try again and show a reference that support can use.
- **Maintenance**: say when the service returns. A \`bk-time-countdown\` shows the time that is left.
- **Coming soon**: say what comes and when. Offer one action, for example a notification.
- Do not write error codes as the heading. A code is a small detail below the text.
- Use the \`screen\` control to see each page.`,
      },
    },
  },
  args: { screen: "not-found" },
  argTypes: { screen: { control: "select", options: [...SCREENS] } },
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const returnAt = new Date(Date.now() + 47 * 60_000);

const screens: Record<Screen, () => TemplateResult> = {
  "not-found": () => html`<bk-stack align="center">
    <bk-empty-state icon="search-off" heading="We cannot find this page" level="1">
      The link may be old, or the page has moved. Search for what you need, or go back to the start.
      <bk-input-text slot="actions" type="search" aria-label="Search the site" placeholder="Search the site" clearable></bk-input-text>
      <bk-button slot="actions" variant="solid" tone="accent" icon="home">Back to the start</bk-button>
    </bk-empty-state>
    <bk-text variant="caption" muted>Error 404</bk-text>
  </bk-stack>`,
  "server-error": () => html`<bk-stack align="center">
    <bk-empty-state icon="cloud-off" heading="Something went wrong on our side" level="1">
      Your data is safe. We know about the problem and work on it. Try again in a few minutes.
      <bk-button slot="actions" variant="solid" tone="accent" icon="refresh">Try again</bk-button>
      <bk-button slot="actions" variant="ghost" href="mailto:support@example.com">Contact support</bk-button>
    </bk-empty-state>
    <bk-text variant="caption" muted mono>Error 500 · Reference 7f3a-91c2</bk-text>
  </bk-stack>`,
  maintenance: () => html`<bk-empty-state icon="build" heading="We are doing maintenance" level="1">
    Paylark is offline while we update the service. We expect it back in
    <bk-time-countdown to=${returnAt.toISOString()} format="text"></bk-time-countdown>.
    <bk-button slot="actions" variant="solid" tone="accent" href="#" icon="monitoring">View the status page</bk-button>
  </bk-empty-state>`,
  "coming-soon": () => html`<bk-empty-state icon="hourglass-top" heading="Reports are coming in January" level="1">
    We build a new way to see how your team works. Tell us your email and we write to you when it is ready.
    <bk-input-text slot="actions" type="email" aria-label="Email" placeholder="you@example.com"></bk-input-text>
    <bk-button slot="actions" variant="solid" tone="accent" icon="notifications">Notify me</bk-button>
  </bk-empty-state>`,
};

const view = (a: Args) => html`<bk-shell-centered>
  <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-paylark-accent"></bk-icon>Paylark</bk-brand>
  ${screens[a.screen]()}
  <span slot="footer"><bk-link href="#" variant="quiet">Help</bk-link> · <bk-link href="#" variant="quiet">Privacy</bk-link></span>
</bk-shell-centered>`;

/** The four pages: 404, 500, maintenance and coming soon. Use the `screen` control. */
export const Playground: Story = { render: view };

/** On a phone the message takes the width of the screen. */
export const Phone: Story = {
  parameters: { stage: "phone" },
  render: view,
};
