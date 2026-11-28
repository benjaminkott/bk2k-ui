import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-tree.js";
import "./bk-tree-item.js";
import "./bk-grid.js";

type Args = { density: string };

const files = html`
  <bk-tree-item label="fileadmin" icon="folder" expanded>
    <span slot="end">3</span>
    <bk-tree-item label="images" icon="folder" expanded>
      <span slot="end">2</span>
      <bk-tree-item label="header.jpg" icon="image"><span slot="end">412 kB</span></bk-tree-item>
      <bk-tree-item label="team.png" icon="image" selected><span slot="end">1.2 MB</span></bk-tree-item>
    </bk-tree-item>
    <bk-tree-item label="downloads" icon="folder">
      <span slot="end">1</span>
      <bk-tree-item label="price-list.pdf" icon="description"><span slot="end">88 kB</span></bk-tree-item>
    </bk-tree-item>
    <bk-tree-item label="robots.txt" icon="description"><span slot="end">1 kB</span></bk-tree-item>
  </bk-tree-item>
  <bk-tree-item label="config" icon="folder">
    <span slot="end">2</span>
    <bk-tree-item label="LocalConfiguration.php" icon="description"><span slot="end">6 kB</span></bk-tree-item>
    <bk-tree-item label="PackageStates.php" icon="description"><span slot="end">3 kB</span></bk-tree-item>
  </bk-tree-item>
  <bk-tree-item label="composer.json" icon="description"><span slot="end">2 kB</span></bk-tree-item>`;

const meta = {
  title: "Navigation/Tree",
  component: "bk-tree",
  subcomponents: { BkTreeItem: "bk-tree-item" },
  args: { density: "default" },
  argTypes: { density: { control: "inline-radio", options: ["compact", "default", "comfortable"] } },
  parameters: { width: "sm" },
  render: (a) => html`<bk-tree aria-label="Files" density=${a.density}>${files}</bk-tree>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A tree with expandable items. */
export const Playground: Story = {};

/** The three densities. */
export const Density: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid cols="3">
    ${(["compact", "default", "comfortable"] as const).map((d) => html`<bk-tree aria-label="Files, ${d}" density=${d}>${files}</bk-tree>`)}
  </bk-grid>`,
};

/** A file tree in the monospace font: set `--bk-tree-item-font-family`. */
export const Files: Story = {
  render: () => html`<bk-tree aria-label="Storage" density="compact" style="--bk-tree-item-font-family: var(--bk-font-mono)">${files}</bk-tree>`,
};

/** Items with `href` are real links; `current` marks the page you are on. */
export const Navigation: Story = {
  render: () => html`<bk-tree aria-label="Pages">
    <bk-tree-item label="Home" icon="home" href="#home" expanded>
      <bk-tree-item label="About us" href="#about" expanded>
        <bk-tree-item label="Team" href="#team" current></bk-tree-item>
        <bk-tree-item label="Jobs" href="#jobs"></bk-tree-item>
      </bk-tree-item>
      <bk-tree-item label="Products" href="#products">
        <bk-tree-item label="Hardware" href="#hardware"></bk-tree-item>
        <bk-tree-item label="Software" href="#software"></bk-tree-item>
      </bk-tree-item>
      <bk-tree-item label="Contact" href="#contact"></bk-tree-item>
    </bk-tree-item>
    <bk-tree-item label="Settings" icon="settings" href="#settings"></bk-tree-item>
  </bk-tree>`,
};

/** A disabled item can't be selected or opened; the arrow keys skip it. */
export const Disabled: Story = {
  render: () => html`<bk-tree aria-label="Projects">
    <bk-tree-item label="Website" icon="folder" expanded>
      <bk-tree-item label="Drafts" icon="description"></bk-tree-item>
      <bk-tree-item label="Archive" icon="description" disabled></bk-tree-item>
      <bk-tree-item label="Published" icon="description"></bk-tree-item>
    </bk-tree-item>
  </bk-tree>`,
};

/**
 * With `persist-key` the tree keeps the branches the user opened (entry `tree:<persist-key>` in the
 * app state). Open or close a branch and reload the page. Give items a `value` when their labels can
 * repeat or change; else the tree uses `id`, `href` or the path of labels.
 */
export const Persisted: Story = {
  render: () => html`<bk-tree aria-label="Files" persist-key="storybook-tree">${files}</bk-tree>`,
};
