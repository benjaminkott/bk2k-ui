import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-page-header.js";
import "../../components/bk-page-section.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Page Start",
  parameters: {
    width: "xl",
    docs: {
      description: {
        component: `The start of a page in the flow of an app: an eyebrow, the heading, an intro, then the content.
It has no band and no frame of its own.

- Use one \`bk-page-header\` at the top of the page content, and put the content after it in a \`bk-stack\`.
- The header contains the one primary action of the page in \`actions\`.
- The default look is quiet, for an app view. A larger start (a settings hub, an account page) comes from tokens
  in the bridge file of the app, not from an option. The tokens with the suffix \`-page\` set only the start of a page (level 1):
  \`--bk-page-header-heading-size-page\`, \`--bk-page-header-description-size-page\`, \`--bk-page-header-title-gap-page\`,
  \`--bk-page-header-padding-page\`. A header of level 2 over a part of the page keeps its own sizes.
- A page with several topics is a sequence of \`bk-page-section\` elements on the same background (With sections). The
  first section contains the page start.
- A page of a site (a landing page) starts with a \`bk-page-hero\` band instead.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const content = html`<bk-card>
  <bk-item-group>
    <bk-item description="Created 3 March. Last used today.">Deploy key</bk-item>
    <bk-item description="Created 12 January. Never used.">Backup script</bk-item>
  </bk-item-group>
</bk-card>`;

/** The default look: a quiet start for an app view. */
export const AppView: StoryObj = {
  name: "App view",
  render: () => html`<bk-stack>
    <bk-page-header eyebrow="Account" heading="API tokens" description="Tokens let scripts and other tools use your account. Keep them secret.">
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">New token</bk-button>
    </bk-page-header>
    ${content}
  </bk-stack>`,
};

/** A larger start from tokens only. An app sets them once in its bridge file, for every page. */
export const LargerStart: StoryObj = {
  name: "Larger start",
  render: () => html`<bk-stack>
    <bk-page-header eyebrow="Account" heading="API tokens" description="Tokens let scripts and other tools use your account. Keep them secret."
      style="--bk-page-header-heading-size-page: var(--bk-type-h1); --bk-page-header-heading-weight-page: var(--bk-weight-bold); --bk-page-header-eyebrow-color: var(--bk-accent-text); --bk-page-header-description-size-page: var(--bk-type-lead); --bk-page-header-title-gap-page: var(--bk-space-3);">
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">New token</bk-button>
    </bk-page-header>
    ${content}
  </bk-stack>`,
};

/**
 * A page with several topics: a sequence of sections on the same background. The first section contains the page start.
 * Each further topic has a head (eyebrow, heading, description). The step between topics is the section space.
 * The page heading has the size of a document heading (`--bk-type-h1`), so it stays larger than the headings of the sections.
 */
export const WithSections: StoryObj = {
  name: "With sections",
  render: () => html`<bk-page-section>
      <bk-stack>
        <bk-page-header eyebrow="Account" heading="Settings" description="Your profile and how the app looks for you."
          style="--bk-page-header-heading-size-page: var(--bk-type-h1);"></bk-page-header>
        ${content}
      </bk-stack>
    </bk-page-section>
    <bk-page-section heading="Appearance" description="The theme and the text size of the app on this device.">
      <bk-card>The controls of the appearance.</bk-card>
    </bk-page-section>
    <bk-page-section heading="Featured models" description="The models that your profile shows first.">
      <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Profile</bk-text>
      <bk-card>The list of featured models.</bk-card>
    </bk-page-section>`,
};
