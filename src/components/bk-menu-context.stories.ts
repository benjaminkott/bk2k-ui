import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkMenuContext, MenuSelectDetail } from "./bk-menu-context.js";
import type { BkMenuItem } from "./bk-menu-item.js";
import { toast } from "./bk-toast-group.js";
import { anatomyItems } from "../stories/menu-anatomy.js";
import "./bk-menu-context.js";
import "./bk-button.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-kbd.js";
import "./bk-menu.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { disabled: boolean; placement?: string; variant?: string; delay?: number; closeDelay?: number };

const files = [
  { name: "Concept.pdf", icon: "description", meta: "1.2 MB · edited 2 hours ago", locked: false },
  { name: "Cover.png", icon: "image", meta: "840 KB · edited yesterday", locked: false },
  { name: "Brand guide", icon: "folder", meta: "14 files · shared with you", locked: true },
  { name: "Notes.md", icon: "description", meta: "3 KB · edited last week", locked: false },
];

/** The name of the file row the menu opened for. */
const fileOf = (menu: BkMenuContext) => menu.contextTarget?.closest("bk-item")?.dataset.name ?? "the list";

const onSelect = (e: CustomEvent<MenuSelectDetail>) => toast(`${e.detail.value}: ${fileOf(e.currentTarget as BkMenuContext)}`);

const list = (label = "Files") => html`<bk-item-group slot="target" label=${label} divided>
  ${files.map((f) => html`<bk-item href="#" icon=${f.icon} description=${f.meta} data-name=${f.name} @click=${(e: Event) => e.preventDefault()}>
    ${f.name}
  </bk-item>`)}
</bk-item-group>`;

const items = html`
  <bk-menu-item value="open" icon="external">Open</bk-menu-item>
  <bk-menu-item value="rename" icon="edit" shortcut="F2">Rename</bk-menu-item>
  <bk-menu-item value="duplicate" icon="copy" shortcut="Mod+D">Duplicate</bk-menu-item>
  <bk-menu-item value="download" icon="download">Download</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item value="delete" icon="delete" tone="danger" shortcut="Delete">Delete</bk-menu-item>`;

const meta = {
  title: "Overlays/Menu Context",
  component: "bk-menu-context",
  args: { disabled: false },
  argTypes: {
    variant: { control: false },
    // The delays belong to the hover card of a popover.
    delay: { control: false },
    closeDelay: { control: false },
   
    // Opens at the pointer or the focused element, not at a placement.
    placement: { control: false },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-menu-context ?disabled=${a.disabled} @select=${onSelect}>
    ${list()}
    ${items}
  </bk-menu-context>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Right-click a file, or long-press it on a touch screen. */
export const Playground: Story = {};

/** The same items as the menu's "Item anatomy": right-click a file. Both menus look and behave the same. */
export const ItemAnatomy: Story = {
  name: "Item anatomy",
  render: () => html`<bk-menu-context @select=${onSelect}>${list()}${anatomyItems()}</bk-menu-context>`,
};

/**
 * Tab to a file and press Shift+F10 or the ContextMenu key: the menu opens below the row with
 * the first item focused. ↑/↓ move, typing jumps, Enter chooses, Esc closes and returns focus to
 * the row.
 */
export const Keyboard: Story = {
  render: () => html`<bk-stack>
    <bk-text muted>Focus a file, then press <bk-kbd keys="Shift+F10"></bk-kbd> or the menu key <bk-kbd>≣</bk-kbd>.</bk-text>
    <bk-menu-context @select=${onSelect}>${list()}${items}</bk-menu-context>
  </bk-stack>`,
};

/**
 * The menu sets `contextTarget` before `open` fires, so the menu adapts to the row. A file shared with
 * you has no rename or delete, and checkbox items keep the menu open.
 */
export const PerRow: Story = {
  name: "Items per row",
  render: () => html`<bk-menu-context label="File actions"
      @open=${(e: Event) => {
        const menu = e.currentTarget as BkMenuContext;
        const name = menu.contextTarget?.closest("bk-item")?.dataset.name;
        const locked = files.find((f) => f.name === name)?.locked ?? false;
        for (const item of menu.querySelectorAll<BkMenuItem>("[data-owner-only]")) item.disabled = locked;
        menu.querySelector("bk-menu-label")!.textContent = name ?? "Files";
      }}
      @select=${(e: CustomEvent<MenuSelectDetail>) => {
        if (e.detail.item.type === "checkbox") e.preventDefault();
        onSelect(e);
      }}>
    ${list()}
    <bk-menu-label>Files</bk-menu-label>
    <bk-menu-item value="open" icon="external">Open</bk-menu-item>
    <bk-menu-item value="rename" icon="edit" data-owner-only>Rename</bk-menu-item>
    <bk-menu-item value="star" type="checkbox">Starred</bk-menu-item>
    <bk-menu-divider></bk-menu-divider>
    <bk-menu-item value="delete" icon="delete" tone="danger" data-owner-only>Delete</bk-menu-item>
  </bk-menu-context>`,
};

/**
 * Nested areas: the innermost context menu wins. A right-click on a file shows the file menu,
 * a right-click on the free space around the list shows the menu of the folder.
 */
export const Nested: Story = {
  render: () => html`<bk-menu-context label="Folder actions" @select=${(e: CustomEvent<MenuSelectDetail>) => toast(`${e.detail.value}: folder`)}>
    <bk-stack slot="target" class="demo-pad">
      <bk-text strong>Atlas project</bk-text>
      <bk-menu-context label="File actions" @select=${(e: CustomEvent<MenuSelectDetail>) => { e.stopPropagation(); onSelect(e); }}>
        ${list()}${items}
      </bk-menu-context>
      <bk-text muted>Right-click here for the folder menu.</bk-text>
    </bk-stack>
    <bk-menu-item value="new-folder" icon="folder">New folder</bk-menu-item>
    <bk-menu-item value="upload" icon="upload">Upload files</bk-menu-item>
    <bk-menu-divider></bk-menu-divider>
    <bk-menu-item value="refresh" icon="refresh">Refresh</bk-menu-item>
  </bk-menu-context>`,
};

/**
 * A context menu is hidden. Offer the same actions in a visible place too: here a menu button in
 * each row, with the same items.
 */
export const WithMenuButton: Story = {
  name: "With a menu button",
  render: () => html`<bk-menu-context @select=${onSelect}>
    <bk-item-group slot="target" label="Files" divided>
      ${files.slice(0, 3).map((f) => html`<bk-item href="#" icon=${f.icon} description=${f.meta} data-name=${f.name} @click=${(e: Event) => e.preventDefault()}>
        ${f.name}
        <bk-menu slot="end" placement="bottom-end" @select=${(e: CustomEvent<MenuSelectDetail>) => { e.stopPropagation(); toast(`${e.detail.value}: ${f.name}`); }}>
          <bk-button variant="ghost" slot="trigger" icon="more-vert" size="sm" label=${`More for ${f.name}`}></bk-button>
          ${items}
        </bk-menu>
      </bk-item>`)}
    </bk-item-group>
    ${items}
  </bk-menu-context>`,
};
