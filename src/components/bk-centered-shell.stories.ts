import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-brand.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-centered-shell.js";
import "./bk-empty-state.js";
import "./bk-input.js";
import "./bk-stack.js";

const brand = html`<bk-brand slot="header" href="#">bk2k Studio</bk-brand>`;
const footer = html`<span slot="footer">© 2026 bk2k · Imprint · Privacy</span>`;
const signIn = html`<bk-card heading="Sign in">
  <bk-stack>
    <bk-input label="Email" type="email" required></bk-input>
    <bk-input label="Password" type="password" required></bk-input>
    <bk-button variant="solid" tone="accent">Sign in</bk-button>
  </bk-stack>
</bk-card>`;

const meta = {
  title: "Page/Centered Shell",
  component: "bk-centered-shell",
  parameters: { layout: "fullscreen", stage: "full" },
  render: () => html`<bk-centered-shell>${brand}${signIn}${footer}</bk-centered-shell>`,
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** One thing to do: brand on top, the content centred, small print at the bottom. The card is the content's, the shell has no surface. */
export const Playground: Story = {};

/** With a `media` slot the shell splits in two from 900px up. */
export const WithMedia: Story = {
  name: "With media",
  render: () => html`<bk-centered-shell>${brand}${signIn}${footer}
    <div slot="media" class="demo-media-claim">Publish a page in a minute.</div>
  </bk-centered-shell>`,
};

/** An error page: the content stands on the app background. */
export const ErrorPage: Story = {
  name: "Error page",
  render: () => html`<bk-centered-shell>${brand}
    <bk-empty-state heading="Page not found" icon="search">
      The link may be old, or the page has moved.
      <bk-button slot="actions" variant="solid" tone="accent">Back to the start</bk-button>
    </bk-empty-state>
    ${footer}
  </bk-centered-shell>`,
};

/** On a phone the media area goes away and the padding gets tighter. */
export const Mobile: Story = {
  parameters: { stage: "phone" },
  render: () => html`<bk-centered-shell>${brand}${signIn}${footer}
    <div slot="media" class="demo-media-claim">Publish a page in a minute.</div>
  </bk-centered-shell>`,
};
