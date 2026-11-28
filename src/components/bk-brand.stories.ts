import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-brand.js";
import "./bk-cluster.js";
import "./bk-icon.js";

type Args = { name: string; href: string; collapsed: boolean };

const meta = {
  title: "Navigation/Brand",
  component: "bk-brand",
  args: { name: "Studio", href: "#", collapsed: false },
  render: (a) => html`<bk-brand href=${a.href} ?collapsed=${a.collapsed}><bk-icon slot="start" name="deployed-code"></bk-icon>${a.name}</bk-brand>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The brand mark with its name. */
export const Playground: Story = {};

/** Without `href` the brand is plain text, as in a footer. */
export const Text: Story = {
  render: () => html`<bk-brand><bk-icon slot="start" name="deployed-code"></bk-icon>Studio</bk-brand>`,
};

/** The rail of a collapsed `bk-app-shell`: only the mark shows, the name still names the link. */
export const Collapsed: Story = {
  render: () => html`<bk-brand href="#" collapsed><bk-icon slot="start" name="deployed-code"></bk-icon>Studio</bk-brand>`,
};

/** The name may hold more than text. */
export const Suffix: Story = {
  render: () => html`<bk-brand href="#"><bk-icon slot="start" name="deployed-code"></bk-icon>Acme <span class="demo-muted">Insights</span></bk-brand>`,
};

/** Hover and keyboard focus of a linked brand. */
export const States: Story = {
  render: () => html`<bk-cluster>
    ${["hover", "active", "focus"].map((state) => html`<bk-brand href="#" data-state=${state}><bk-icon slot="start" name="deployed-code"></bk-icon>${state}</bk-brand>`)}
  </bk-cluster>`,
};
