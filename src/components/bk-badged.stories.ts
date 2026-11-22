import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-avatar.js";
import "./bk-badged.js";
import "./bk-bar.js";
import "./bk-cluster.js";
import "./bk-icon.js";
import "./bk-icon-tile.js";

const meta = {
  title: "Display/Badged",
  component: "bk-badged",
  render: () => html`<bk-badged title="Anton, an Assistant session">
    <bk-avatar name="Anton" shape="square"></bk-avatar>
    <bk-icon slot="badge" name="smart-toy" size="sm"></bk-icon>
  </bk-badged>`,
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** An agent on the corner of a project's picture. */
export const Playground: Story = {};

/** Any visual takes a badge: an avatar, an icon tile, at every size. */
export const Visuals: Story = {
  render: () => html`<bk-cluster>
    <bk-badged><bk-avatar name="Mia Lorenz" size="sm"></bk-avatar><bk-icon slot="badge" name="lock"></bk-icon></bk-badged>
    <bk-badged><bk-avatar name="Mia Lorenz"></bk-avatar><bk-icon slot="badge" name="star" size="sm"></bk-icon></bk-badged>
    <bk-badged><bk-icon-tile icon="folder" tone="accent"></bk-icon-tile><bk-icon slot="badge" name="cloud-done" size="sm"></bk-icon></bk-badged>
    <bk-badged><bk-icon-tile icon="description" size="lg"></bk-icon-tile><bk-icon slot="badge" name="code" size="md"></bk-icon></bk-badged>
  </bk-cluster>`,
};

/** In a row the badged visual keeps the badge's room: the title never runs under the badge. */
export const InARow: Story = {
  name: "In a row",
  parameters: { width: "md" },
  render: () => html`<bk-bar>
    <bk-badged><bk-avatar name="backoffice" shape="square"></bk-avatar><bk-icon slot="badge" name="terminal" size="sm"></bk-icon></bk-badged>
    <span class="demo-text">Add Storybook for the Lit components</span>
  </bk-bar>`,
};

/** Tokens: a plate further out and rounder. */
export const Tokens: Story = {
  render: () => html`<bk-badged style="--bk-badged-offset-inline: var(--bk-space-2); --bk-badged-offset-block: var(--bk-space-1-5); --bk-badged-radius: var(--bk-radius-full)">
    <bk-avatar name="Anton" size="lg"></bk-avatar><bk-icon slot="badge" name="bolt" size="sm"></bk-icon>
  </bk-badged>`,
};
