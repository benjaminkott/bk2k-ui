import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-logo-wall.js";
import "./bk-brand.js";
import "./bk-page-section.js";
import "./bk-stack.js";
import "./bk-text.js";
import "../stories/demo-logos.js";
import "./bk-icon.js";

const meta = {
  title: "Display/Logo Wall",
  component: "bk-logo-wall",
} satisfies Meta;
export default meta;
type Story = StoryObj;

const brands = () => html`
  <bk-brand><bk-icon slot="start" name="demo-thimbleoak-accent"></bk-icon>Thimbleoak</bk-brand>
  <bk-brand><bk-icon slot="start" name="demo-acme-accent"></bk-icon>Acme</bk-brand>
  <bk-brand><bk-icon slot="start" name="demo-metrics-accent"></bk-icon>Metrics</bk-brand>
  <bk-brand><bk-icon slot="start" name="demo-commons-accent"></bk-icon>Commons</bk-brand>
  <bk-brand><bk-icon slot="start" name="demo-paylark-accent"></bk-icon>Paylark</bk-brand>`;

/** The marks of five customers: muted, grey and at the size of the lead text. Each row stands in the centre. */
export const Playground: Story = {
  render: () => html`<bk-logo-wall>${brands()}</bk-logo-wall>`,
};

/** In a narrow place the row wraps. The marks keep an even space, and each row stands in the centre. */
export const Wrapped: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-logo-wall>${brands()}</bk-logo-wall>`,
};

/** A wordmark (an `svg` or an `img` with the name in it) takes the height of a mark and keeps its ratio. */
export const Wordmarks: Story = {
  render: () => html`<bk-logo-wall>
    ${["Northwind", "Southwind", "Eastwind"].map((name) => html`<svg viewBox="0 0 96 24" role="img" aria-label=${name}>
      <text x="0" y="18" fill="currentColor" font-size="18" font-weight="700" letter-spacing="-0.5">${name}</text>
    </svg>`)}
  </bk-logo-wall>`,
};

/** The usual place: a short band under the hero. A muted line above the wall says what the marks prove. */
export const InASection: Story = {
  render: () => html`<bk-page-section size="sm" align="center">
    <bk-stack>
      <bk-text variant="small" muted>More than 9,000 teams run their services here.</bk-text>
      <bk-logo-wall>${brands()}</bk-logo-wall>
    </bk-stack>
  </bk-page-section>`,
};

/** Tokens: the logos keep their colours, with a smaller space between them. */
export const Tokens: Story = {
  render: () => html`<bk-logo-wall style="--bk-logo-wall-filter: none; --bk-logo-wall-fg: var(--bk-text); --bk-logo-wall-gap: var(--bk-space-4) var(--bk-space-8)">${brands()}</bk-logo-wall>`,
};
