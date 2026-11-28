import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-tree.js";
import "./bk-tree-item.js";
import type { BkTree } from "./bk-tree.js";
import type { BkTreeItem } from "./bk-tree-item.js";
import "./bk-grid.js";

type Args = { density: string; selection: string };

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
  args: { density: "default", selection: "single" },
  argTypes: {
    density: { control: "inline-radio", options: ["compact", "default", "comfortable"] },
    selection: { control: "inline-radio", options: ["single", "multiple"] },
  },
  parameters: { width: "sm" },
  render: (a) => html`<bk-tree aria-label="Files" density=${a.density} selection=${a.selection}>${files}</bk-tree>`,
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

/** `selection="multiple"`: a check box per item; a branch is checked when all items below it are, mixed when some are. */
export const MultipleSelection: Story = {
  name: "Multiple selection",
  render: () => html`<bk-tree aria-label="Files to export" selection="multiple">
    <bk-tree-item label="images" icon="folder" expanded>
      <bk-tree-item label="header.jpg" icon="image" selected></bk-tree-item>
      <bk-tree-item label="team.png" icon="image"></bk-tree-item>
    </bk-tree-item>
    <bk-tree-item label="downloads" icon="folder" expanded>
      <bk-tree-item label="price-list.pdf" icon="description" selected></bk-tree-item>
    </bk-tree-item>
    <bk-tree-item label="robots.txt" icon="description"></bk-tree-item>
  </bk-tree>`,
};

/** A fake server: the children of a folder arrive a second after it opens. */
const loadChildren = (e: Event) => {
  const item = e.target as BkTreeItem;
  if (!item.expanded || item.childItems.length || item.loading) return;
  item.loading = true;
  setTimeout(() => {
    for (const name of ["notes.md", "summary.pdf"]) {
      const child = document.createElement("bk-tree-item");
      child.label = name;
      child.icon = "description";
      item.append(child);
    }
    item.loading = false;
  }, 1000);
};

/** `has-children` shows the expander before the children are there; opening fires `toggle`, the app appends them and sets `loading` meanwhile. */
export const LazyChildren: Story = {
  name: "Lazy children",
  render: () => html`<bk-tree aria-label="Remote files" @toggle=${loadChildren}>
    <bk-tree-item label="2024" icon="folder" has-children></bk-tree-item>
    <bk-tree-item label="2025" icon="folder" has-children></bk-tree-item>
    <bk-tree-item label="Loading now" icon="folder" has-children expanded loading></bk-tree-item>
  </bk-tree>`,
};

/** A fake server: 20 more items a second after the end comes into view, 80 in all. */
const loadMore = (e: CustomEvent<{ count: number }>) => {
  const tree = e.target as BkTree;
  if (e.detail.count >= 80) {
    e.preventDefault();
    return;
  }
  tree.loading = true;
  setTimeout(() => {
    for (let i = 1; i <= 20; i++) {
      const item = document.createElement("bk-tree-item");
      item.label = `Page ${e.detail.count + i}`;
      item.icon = "description";
      tree.append(item);
    }
    tree.loading = false;
  }, 1000);
};

/** `loadmore` fires when the end of the tree comes into view; `loading` shows a skeleton row while the next items load. */
export const LoadMore: Story = {
  name: "Load more",
  render: () => html`<bk-tree aria-label="Pages" @loadmore=${loadMore}>
    ${Array.from({ length: 20 }, (_, i) => html`<bk-tree-item label="Page ${i + 1}" icon="description"></bk-tree-item>`)}
  </bk-tree>`,
};

/** Hover, pressed and keyboard focus on a row, selected and current rows; with check boxes: checked and mixed; loading. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="180px" class="demo-grid-start">
    <bk-tree aria-label="Rest"><bk-tree-item label="Rest" icon="description"></bk-tree-item></bk-tree>
    <bk-tree aria-label="Hover" data-state="hover" data-state-part=".row"><bk-tree-item label="Hover" icon="description"></bk-tree-item></bk-tree>
    <bk-tree aria-label="Pressed" data-state="active" data-state-part=".row"><bk-tree-item label="Pressed" icon="description"></bk-tree-item></bk-tree>
    <bk-tree aria-label="Focus" data-state="focus"><bk-tree-item label="Keyboard focus" icon="description"></bk-tree-item></bk-tree>
    <bk-tree aria-label="Selected"><bk-tree-item label="Selected" icon="description" selected></bk-tree-item></bk-tree>
    <bk-tree aria-label="Check box" selection="multiple"><bk-tree-item label="Unchecked" icon="description"></bk-tree-item></bk-tree>
    <bk-tree aria-label="Check box hover" selection="multiple" data-state="hover" data-state-part=".row"><bk-tree-item label="Hover" icon="description"></bk-tree-item></bk-tree>
    <bk-tree aria-label="Check box focus" selection="multiple" data-state="focus"><bk-tree-item label="Keyboard focus" icon="description"></bk-tree-item></bk-tree>
    <bk-tree aria-label="Checked" selection="multiple"><bk-tree-item label="Checked" icon="description" selected></bk-tree-item></bk-tree>
    <bk-tree aria-label="Mixed" selection="multiple"><bk-tree-item label="Mixed" icon="folder" expanded>
      <bk-tree-item label="On" selected></bk-tree-item><bk-tree-item label="Off"></bk-tree-item>
    </bk-tree-item></bk-tree>
    <bk-tree aria-label="Loading item"><bk-tree-item label="Loading" icon="folder" has-children expanded loading></bk-tree-item></bk-tree>
    <bk-tree aria-label="Loading tree" loading><bk-tree-item label="More below" icon="description"></bk-tree-item></bk-tree>
  </bk-grid>`,
};

/**
 * With `persist-key` the tree keeps the branches the user opened (entry `tree:<persist-key>` in the
 * app state). Open or close a branch and reload the page. Give items a `value` when their labels can
 * repeat or change; else the tree uses `id`, `href` or the path of labels.
 */
export const Persisted: Story = {
  render: () => html`<bk-tree aria-label="Files" persist-key="storybook-tree">${files}</bk-tree>`,
};
