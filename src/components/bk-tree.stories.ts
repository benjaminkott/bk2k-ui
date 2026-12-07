import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
import type { BkTree, TreeMoveDetail } from "./bk-tree.js";
import type { BkTreeItem } from "./bk-tree-item.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { selection: string; uncontrolled?: boolean };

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
  args: { selection: "single" },
  argTypes: {
   
    selection: { control: "inline-radio", options: ["single", "multiple"] },
    // The Playground moves the nodes itself (`uncontrolled`): a control of it would change nothing on screen.
    uncontrolled: { control: false },
  },
  parameters: { width: "sm" },
  render: (a) => html`<bk-tree aria-label="Files" uncontrolled selection=${a.selection}>${files}</bk-tree>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A tree with expandable items. */
export const Playground: Story = {};

/** A file tree in the monospace font: set `--bk-tree-item-font-family`. */
export const Files: Story = {
  render: () => html`<bk-tree aria-label="Storage" style="--bk-tree-item-font-family: var(--bk-font-mono)">${files}</bk-tree>`,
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

/** The user can't select or open a disabled item; the arrow keys skip it. */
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

/**
 * `reorderable`: drag a row before, after or into another row. On touch, press the row a moment first. Over a closed
 * folder the folder opens. With the keyboard, press Ctrl+X (⌘X on a Mac), choose a place with the arrow keys and
 * press Enter. The files are `leaf` items: nothing drops into them. "config" is `fixed`: it stays where it is.
 * This tree is `uncontrolled` (static markup): it moves the nodes itself.
 */
export const Move: Story = {
  render: () => html`<bk-tree aria-label="Files" reorderable uncontrolled>
    <bk-tree-item label="fileadmin" icon="folder" expanded>
      <bk-tree-item label="images" icon="folder">
        <bk-tree-item label="header.jpg" icon="image" leaf></bk-tree-item>
        <bk-tree-item label="team.png" icon="image" leaf></bk-tree-item>
      </bk-tree-item>
      <bk-tree-item label="downloads" icon="folder"></bk-tree-item>
      <bk-tree-item label="robots.txt" icon="description" leaf></bk-tree-item>
    </bk-tree-item>
    <bk-tree-item label="config" icon="folder" fixed>
      <bk-tree-item label="settings.php" icon="description" leaf></bk-tree-item>
    </bk-tree-item>
    <bk-tree-item label="composer.json" icon="description" leaf></bk-tree-item>
  </bk-tree>`,
};

type Page = { id: string; label: string; children: Page[] };
const pages = (): Page[] => [
  { id: "home", label: "Home", children: [
    { id: "about", label: "About us", children: [{ id: "team", label: "Team", children: [] }, { id: "jobs", label: "Jobs", children: [] }] },
    { id: "products", label: "Products", children: [] },
    { id: "contact", label: "Contact", children: [] },
  ] },
  { id: "imprint", label: "Imprint", children: [] },
];

/**
 * The app controls the tree: `move` gives the new `parent` and `index`, and the app moves the page in its data and
 * renders again. Lit keeps the nodes by `repeat` with the key of each page.
 *
 * ```js
 * const onMove = (e) => {
 *   const { item, parent, index } = e.detail;
 *   const page = remove(pages, item.value);
 *   (parent ? find(pages, parent.value).children : pages).splice(index, 0, page);
 *   update();
 * };
 * ```
 */
export const MoveLitRendered: Story = {
  name: "Move (Lit-rendered)",
  render: () => {
    const host = document.createElement("div");
    const data = pages();
    const find = (list: Page[], id: string): [Page[], number] | null => {
      for (const [k, p] of list.entries()) {
        if (p.id === id) return [list, k];
        const hit = find(p.children, id);
        if (hit) return hit;
      }
      return null;
    };
    const onMove = (e: CustomEvent<TreeMoveDetail>) => {
      const { item, parent, index } = e.detail;
      const [from, at] = find(data, item.value!)!;
      const [page] = from.splice(at, 1);
      const hit = parent && find(data, parent.value!);
      const to = hit ? hit[0][hit[1]].children : data;
      to.splice(index, 0, page);
      update();
    };
    const node = (p: Page): TemplateResult => html`<bk-tree-item value=${p.id} label=${p.label} icon="description">
      ${repeat(p.children, (c) => c.id, node)}</bk-tree-item>`;
    const outline = (list: Page[]): string => list.map((p) => (p.children.length ? `${p.label} (${outline(p.children)})` : p.label)).join(", ");
    const update = () => render(html`<bk-stack>
      <bk-tree aria-label="Pages" reorderable @move=${onMove}>${repeat(data, (p) => p.id, node)}</bk-tree>
      <bk-text variant="caption" muted>Pages in the data: ${outline(data)}</bk-text>
    </bk-stack>`, host);
    update();
    return host;
  },
};

/** Opens the field of the selected item: an app calls `rename()` from its own menu or button. */
const renameSelected = (e: Event) => (e.currentTarget as HTMLElement).closest("bk-stack")?.querySelector("bk-tree")?.selectedItem?.rename();

/**
 * `renamable`: F2 turns the label of the focused item into a text field. Enter or a click outside saves, Escape
 * cancels. The tree fires a cancelable `rename`. The button calls `rename()` on the selected item, as a menu of the app would.
 */
export const Rename: Story = {
  render: () => html`<bk-stack>
    <bk-tree aria-label="Files" renamable>
      <bk-tree-item label="reports" icon="folder" expanded>
        <bk-tree-item label="summary.pdf" icon="description" selected></bk-tree-item>
        <bk-tree-item label="budget.xlsx" icon="description"></bk-tree-item>
      </bk-tree-item>
      <bk-tree-item label="notes.md" icon="description"></bk-tree-item>
    </bk-tree>
    <bk-cluster><bk-button size="sm" icon="edit" @click=${renameSelected}>Rename selected item</bk-button></bk-cluster>
  </bk-stack>`,
};

/** Hover, pressed and keyboard focus on a row, selected and current rows; with check boxes: checked and mixed; loading; the drop line and tint, a dragged item, the rename field. */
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
    <bk-tree aria-label="Drop before"><bk-tree-item label="Drop before" icon="description" .dropPosition=${"before"}></bk-tree-item></bk-tree>
    <bk-tree aria-label="Drop into"><bk-tree-item label="Drop into" icon="folder" .dropPosition=${"into"}></bk-tree-item></bk-tree>
    <bk-tree aria-label="Drop after"><bk-tree-item label="Drop after" icon="description" .dropPosition=${"after"}></bk-tree-item></bk-tree>
    <bk-tree aria-label="Dragged"><bk-tree-item label="Dragged" icon="description" .dragging=${true}></bk-tree-item></bk-tree>
    <bk-tree aria-label="Renaming" renamable><bk-tree-item label="Renaming" icon="description" .renaming=${true}></bk-tree-item></bk-tree>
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
