import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-brand.js";
import "./bk-stack.js";
import "./bk-icon.js";
import "../stories/demo-logos.js";

type Args = { name: string; href: string; collapsed: boolean };

const meta = {
  title: "Navigation/Brand",
  component: "bk-brand",
  args: { name: "Studio", href: "#", collapsed: false },
  render: (a) => html`<bk-brand href=${a.href} ?collapsed=${a.collapsed}><bk-icon slot="start" name="bolt"></bk-icon>${a.name}</bk-brand>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The brand mark with its name. */
export const Playground: Story = {};

/** Without `href` the brand is plain text, as in a footer. */
export const Text: Story = {
  render: () => html`<bk-brand><bk-icon slot="start" name="bolt"></bk-icon>Studio</bk-brand>`,
};

/** The rail of a collapsed `bk-shell-app`: only the mark shows, the name still names the link. */
export const Collapsed: Story = {
  render: () => html`<bk-brand href="#" collapsed><bk-icon slot="start" name="bolt"></bk-icon>Studio</bk-brand>`,
};

/** The name can hold more than text. */
export const Suffix: Story = {
  render: () => html`<bk-brand href="#"><bk-icon slot="start" name="bolt"></bk-icon>Acme <span class="demo-muted">Insights</span></bk-brand>`,
};

/**
 * A logo of its own: a registered icon, an inline svg or an image in `start`. Parts in `currentColor` follow the text in
 * both themes; brand colours stay fixed. A wide logo keeps its ratio. A wordmark holds the name: it
 * gets the name as `aria-label` (or `alt`), and the default slot stays empty.
 */
export const CustomLogo: Story = {
  render: () => html`<bk-stack align="start">
    <bk-brand href="#"><bk-icon slot="start" name="demo-metrics-accent"></bk-icon>Metrics</bk-brand>
    <bk-brand href="#"><bk-icon slot="start" name="demo-thimbleoak-accent"></bk-icon>Thimbleoak</bk-brand>
    <bk-brand href="#"><bk-icon slot="start" name="demo-acme-accent"></bk-icon>Acme</bk-brand>
    <bk-brand href="#"><svg slot="start" viewBox="0 0 88 24" role="img" aria-label="Northwind">
      <path fill="currentColor" d="M2 20V4h3l7 10V4h3v16h-3L5 10v10z" />
      <text x="16" y="19" fill="currentColor" font-size="17" font-weight="600" letter-spacing="-0.5">orthwind</text>
    </svg></bk-brand>
  </bk-stack>`,
};

/** Hover, press and keyboard focus of a linked brand. A logo has no fill under the pointer: only the focus ring shows. */
export const States: Story = {
  render: () => html`<bk-stack align="start">
    ${["hover", "active"].map((state) => html`<bk-brand href="#" data-state=${state} data-state-still><bk-icon slot="start" name="bolt"></bk-icon>${state}</bk-brand>`)}
    <bk-brand href="#" data-state="focus"><bk-icon slot="start" name="bolt"></bk-icon>focus</bk-brand>
  </bk-stack>`,
};
