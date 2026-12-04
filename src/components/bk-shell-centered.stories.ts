import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-brand.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-shell-centered.js";
import "./bk-empty-state.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-text.js";

const brand = html`<bk-brand slot="header" href="#">Studio</bk-brand>`;
const footer = html`<span slot="footer">© 2026 Studio · Imprint · Privacy</span>`;
const signIn = html`<bk-card heading="Sign in">
  <bk-stack>
    <bk-input-text label="Email" type="email" required></bk-input-text>
    <bk-input-text label="Password" type="password" required></bk-input-text>
    <bk-button variant="solid" tone="accent">Sign in</bk-button>
  </bk-stack>
</bk-card>`;

const meta = {
  title: "Page/Shell Centered",
  component: "bk-shell-centered",
  parameters: { layout: "fullscreen", stage: "full" },
  render: () => html`<bk-shell-centered>${brand}${signIn}${footer}</bk-shell-centered>`,
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** One thing to do: brand on top, the content centred, small print at the bottom. The card is the content's, the shell has no surface. */
export const Playground: Story = {};

/** With a `media` slot the shell splits in two from 900px up. A claim stands in the middle of the media area; a picture or a video fills it. */
export const WithMedia: Story = {
  name: "With media",
  render: () => html`<bk-shell-centered>${brand}${signIn}${footer}
    <bk-text slot="media" variant="h1" level="2">Publish a page in a minute.</bk-text>
  </bk-shell-centered>`,
};

/** An error page: the content stands on the app background. */
export const ErrorPage: Story = {
  name: "Error page",
  render: () => html`<bk-shell-centered>${brand}
    <bk-empty-state heading="Page not found" icon="search">
      The link may be old, or the page has moved.
      <bk-button slot="actions" variant="solid" tone="accent">Back to the start</bk-button>
    </bk-empty-state>
    ${footer}
  </bk-shell-centered>`,
};

/** On a phone the media area goes away and the padding gets tighter. */
export const Mobile: Story = {
  parameters: { stage: "phone" },
  render: () => html`<bk-shell-centered>${brand}${signIn}${footer}
    <bk-text slot="media" variant="h1" level="2">Publish a page in a minute.</bk-text>
  </bk-shell-centered>`,
};
