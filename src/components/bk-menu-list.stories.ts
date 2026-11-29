import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { MenuSelectDetail } from "./bk-menu-list.js";
import { toast } from "./bk-toast-group.js";
import "./bk-cluster.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";
import "./bk-stack.js";
import "./bk-status-dot.js";

type Args = { density: string; label: string; variant?: string };

const onSelect = (e: CustomEvent<MenuSelectDetail>) => toast(`Selected "${e.detail.value}"`);

const items = html`
  <bk-menu-item value="edit" icon="edit" shortcut="Mod+E">Edit</bk-menu-item>
  <bk-menu-item value="duplicate" icon="copy" shortcut="Mod+D">Duplicate</bk-menu-item>
  <bk-menu-item value="download" icon="download">Download</bk-menu-item>
  <bk-menu-item value="share" icon="link" disabled>Share link</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item value="delete" icon="delete" tone="danger" shortcut="⌫">Delete</bk-menu-item>`;

const meta = {
  title: "Actions/Menu List",
  component: "bk-menu-list",
  subcomponents: { BkMenuItem: "bk-menu-item", BkMenuLabel: "bk-menu-label", BkMenuDivider: "bk-menu-divider" },
  args: { density: "default", label: "Actions" },
  argTypes: { variant: { control: false }, density: { control: "inline-radio", options: ["compact", "default", "comfortable"] } },
  render: (a) => html`<div class="demo-fw-xs">
    <bk-menu-list label=${a.label} density=${a.density} @select=${onSelect}>${items}</bk-menu-list>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A list of commands, inline; change the density with the control. */
export const Playground: Story = {};

/** `density` sets the block padding of the items from --bk-row-pad-compact|default|comfortable. */
export const Density: Story = {
  render: () => html`<bk-cluster align="start">
    ${["compact", "default", "comfortable"].map((d) => html`<bk-stack><strong>${d}</strong>
      <div class="demo-fw-xs"><bk-menu-list label=${`Actions (${d})`} density=${d}>
        <bk-menu-item value="edit" icon="edit" shortcut="Mod+E">Edit</bk-menu-item>
        <bk-menu-item value="duplicate" icon="copy">Duplicate</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
      </bk-menu-list></div></bk-stack>`)}
  </bk-cluster>`,
};

/** A sidebar "actions" list: the same list a `<bk-menu>` shows in its popover, standing on its own. */
export const SidebarActions: Story = {
  name: "Sidebar actions",
  render: () => html`<div class="demo-fw-xs">
    <bk-stack>
      <strong id="project-actions">Project</strong>
      <bk-menu-list aria-labelledby="project-actions" density="compact" @select=${onSelect}>
        <bk-menu-label>Share</bk-menu-label>
        <bk-menu-item value="invite" icon="person">Invite people</bk-menu-item>
        <bk-menu-item value="copy-link" icon="link">Copy link</bk-menu-item>
        <bk-menu-label>Manage</bk-menu-label>
        <bk-menu-item value="rename" icon="edit">Rename</bk-menu-item>
        <bk-menu-item value="archive" icon="archive">Archive</bk-menu-item>
        <bk-menu-item href="https://example.com" target="_blank" icon="external">Open in new tab</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item value="delete" icon="delete" tone="danger">Delete project</bk-menu-item>
      </bk-menu-list>
    </bk-stack>
  </div>`,
};

/** Items that act as checkboxes or radios. */
export const Checkable: Story = {
  name: "Checkbox and radio items",
  render: () => html`<div class="demo-fw-xs">
    <bk-menu-list label="View options" @select=${(e: CustomEvent<MenuSelectDetail>) => toast(`${e.detail.value}: ${e.detail.item.checked ? "on" : "off"}`)}>
      <bk-menu-label>Sort by</bk-menu-label>
      <bk-menu-item type="radio" name="sort" value="name" checked>Name</bk-menu-item>
      <bk-menu-item type="radio" name="sort" value="modified">Last modified</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-label>Show</bk-menu-label>
      <bk-menu-item type="checkbox" value="hidden">Hidden files</bk-menu-item>
      <bk-menu-item type="checkbox" value="previews" checked>Previews</bk-menu-item>
    </bk-menu-list>
  </div>`,
};

/** A second line under the label (`description`, or the `description` slot for a status dot and text). */
export const Descriptions: Story = {
  name: "Two-line items",
  render: () => html`<div class="demo-fw-xs">
    <bk-menu-list label="Model" @select=${onSelect}>
      <bk-menu-item value="large" type="radio" name="model" checked description="Most capable, for complex work">Large</bk-menu-item>
      <bk-menu-item value="medium" type="radio" name="model" description="Fast and capable">Medium</bk-menu-item>
      <bk-menu-item value="small" type="radio" name="model"><bk-status-dot slot="description" tone="success"></bk-status-dot><span slot="description">Fastest, for quick answers</span>Small</bk-menu-item>
    </bk-menu-list>
  </div>`,
};

/** `current`: the entry that stands for what is open or typed in now, such as the folder in a field above the list. */
export const Current: Story = {
  render: () => html`<div class="demo-fw-xs">
    <bk-menu-list label="Recent folders" @select=${onSelect}>
      <bk-menu-item value="backoffice" icon="folder" description="/home/me/projects">backoffice</bk-menu-item>
      <bk-menu-item value="bk2k-ui" icon="folder" description="/home/me/projects" current>bk2k-ui</bk-menu-item>
      <bk-menu-item value="notes" icon="folder" description="/home/me">notes</bk-menu-item>
    </bk-menu-list>
  </div>`,
};

/** `variant="tiles"`: a grid of pictures (the items' `preview`) with captions; arrows move by tile and by row. */
export const Tiles: Story = {
  render: () => html`<bk-menu-list label="Layout" variant="tiles" @select=${onSelect}>
    <bk-menu-item value="one"><span slot="preview" class="demo-layout"><span></span></span>One</bk-menu-item>
    <bk-menu-item value="two"><span slot="preview" class="demo-layout cols-2"><span></span><span></span></span>Side by side</bk-menu-item>
    <bk-menu-item value="three"><span slot="preview" class="demo-layout cols-3"><span></span><span></span><span></span></span>Three columns</bk-menu-item>
    <bk-menu-item value="four"><span slot="preview" class="demo-layout grid-4"><span></span><span></span><span></span><span></span></span>Grid</bk-menu-item>
  </bk-menu-list>`,
};

/** Inline, a submenu opens as a panel beside its item; the keys and the pointer work as in a menu button. */
export const Submenus: Story = {
  render: () => html`<div class="demo-fw-xs">
    <bk-menu-list label="Project actions">
      <bk-menu-item value="rename" icon="edit">Rename</bk-menu-item>
      <bk-menu-item icon="folder">Move to
        <bk-menu-list slot="submenu" label="Move to">
          <bk-menu-item value="inbox" icon="inbox">Inbox</bk-menu-item>
          <bk-menu-item value="archive" icon="archive">Archive</bk-menu-item>
        </bk-menu-list>
      </bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
    </bk-menu-list>
  </div>`,
};

/** Every item state: hover, keyboard focus (inset ring), pressed, checked, disabled, danger. Pseudo states target single items. */
export const States: Story = {
  render: () => html`<div class="demo-fw-xs">
    <bk-menu-list label="States">
      <bk-menu-label>States</bk-menu-label>
      <bk-menu-item icon="edit">Rest</bk-menu-item>
      <bk-menu-item icon="edit" data-state="hover">Hover</bk-menu-item>
      <bk-menu-item icon="edit" data-state="focus">Focus visible</bk-menu-item>
      <bk-menu-item icon="edit" data-state="active">Pressed</bk-menu-item>
      <bk-menu-item type="checkbox" checked>Checked</bk-menu-item>
      <bk-menu-item icon="edit" disabled>Disabled</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item tone="danger" icon="delete">Danger</bk-menu-item>
      <bk-menu-item tone="danger" icon="delete" data-state="hover">Danger hover</bk-menu-item>
    </bk-menu-list>
  </div>`,
};
