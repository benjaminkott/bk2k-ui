import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkDialog } from "./bk-dialog.js";
import type { MenuSelectDetail } from "./bk-menu.js";
import "./bk-menu-divider.js";
import "./bk-menu-label.js";
import "./bk-status-dot.js";
import "./bk-stack.js";
import "./bk-text.js";
import { toast } from "./bk-toast-group.js";
import { anatomyItems } from "../stories/menu-anatomy.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-bar.js";
import "./bk-cluster.js";
import "./bk-dialog.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";
import "./bk-lines.js";

type Args = { placement: string; variant?: string; delay?: number; closeDelay?: number };

const onSelect = (e: CustomEvent<MenuSelectDetail>) => toast(`Selected "${e.detail.value}"`);

const items = html`
  <bk-menu-item value="edit" icon="edit" shortcut="Mod+E">Edit</bk-menu-item>
  <bk-menu-item value="duplicate" icon="copy" shortcut="Mod+D">Duplicate</bk-menu-item>
  <bk-menu-item value="download" icon="download">Download</bk-menu-item>
  <bk-menu-item value="share" icon="link" disabled>Share link</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item value="delete" icon="delete" tone="danger" shortcut="Delete">Delete</bk-menu-item>`;

const meta = {
  title: "Overlays/Menu",
  component: "bk-menu",
  subcomponents: { BkMenuItem: "bk-menu-item", BkMenuLabel: "bk-menu-label", BkMenuDivider: "bk-menu-divider" },
  args: { placement: "bottom-start" },
  argTypes: {
    variant: { control: false },
    // The delays belong to the hover card of a popover.
    delay: { control: false },
    closeDelay: { control: false },
    placement: { control: "select", options: ["bottom-start", "bottom-end", "top-start", "top-end", "end-start", "start-start"] },
   
  },
  render: (a) => html`<div class="demo-stage" style="--demo-stage-height: 280px">
    <bk-menu placement=${a.placement} @select=${onSelect}>
      <bk-button variant="ghost" slot="trigger" icon="more-vert" label="More actions"></bk-button>
      ${items}
    </bk-menu>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The menu's content inline: the <bk-menu-list> the popover shows, straight on the canvas. */
const panel = (content: unknown) => html`<div class="demo-fw-xs">
  <bk-menu-list label="Actions">${content}</bk-menu-list></div>`;

/** A trigger opens a menu; change placement with the controls. */
export const Playground: Story = {};

/**
 * Everything an item can hold: an icon, a status dot or logo at the start, a shortcut or a chip at the end, a second
 * line, a link, the current entry, a submenu, checkbox and radio items, disabled and danger. The text keeps the same
 * distance from both edges. Inline here; the button opens the same items as a menu, and the context menu shows them too.
 */
export const ItemAnatomy: Story = {
  name: "Item anatomy",
  render: () => html`<bk-cluster align="start">
    <bk-menu @select=${onSelect}>
      <bk-button slot="trigger" icon="more-vert" icon-end="chevron-down">Open the menu</bk-button>
      ${anatomyItems()}
    </bk-menu>
    <div class="demo-fw-sm"><bk-menu-list label="Parts of an item" @select=${onSelect}>${anatomyItems()}</bk-menu-list></div>
  </bk-cluster>`,
};

/** Any button can be the trigger. */
export const ButtonTrigger: Story = {
  name: "Button trigger",
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 220px">
    <bk-menu @select=${onSelect}>
      <bk-button slot="trigger" icon-end="chevron-down">Actions</bk-button>
      <bk-menu-item value="rename">Rename</bk-menu-item>
      <bk-menu-item value="move">Move to…</bk-menu-item>
      <bk-menu-item value="archive">Archive</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item href="https://example.com" target="_blank" icon="help">Help centre</bk-menu-item>
    </bk-menu>
  </div>`,
};

/** Items that act as checkboxes or radios. */
export const Checkable: Story = {
  name: "Checkbox and radio items",
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 300px">
    <bk-menu label="View options" @select=${(e: CustomEvent<MenuSelectDetail>) => {
      e.preventDefault(); // keep the menu open while toggling
      toast(`${e.detail.value}: ${e.detail.item.checked ? "on" : "off"}`);
    }}>
      <bk-button slot="trigger" icon="settings" icon-end="chevron-down">View</bk-button>
      <bk-menu-label>Sort by</bk-menu-label>
      <bk-menu-item type="radio" name="sort" value="name" checked>Name</bk-menu-item>
      <bk-menu-item type="radio" name="sort" value="modified">Last modified</bk-menu-item>
      <bk-menu-item type="radio" name="sort" value="size">Size</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-label>Show</bk-menu-label>
      <bk-menu-item type="checkbox" value="hidden">Hidden files</bk-menu-item>
      <bk-menu-item type="checkbox" value="previews" checked>Previews</bk-menu-item>
    </bk-menu>
  </div>`,
};

/**
 * `filter`: a search field above a long list. Typing filters by label, description and section name
 * (every word must match) and hides sections left empty; Enter chooses the first match. The `footer`
 * stays in view while the items scroll. A section label takes a picture (`start`, in the items' icon
 * column) and a note (`end`). An item's `start` (here a status dot) is centred in the same column.
 */
export const FilterAndFooter: Story = {
  name: "Filter and footer",
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 420px">
    <bk-menu filter filter-label="Filter by project or name" @select=${onSelect}>
      <bk-button slot="trigger" icon="add">Add session</bk-button>
      <bk-menu-label><bk-icon slot="start" name="folder"></bk-icon>backoffice<span slot="end"><bk-icon name="terminal"></bk-icon>WSL</span></bk-menu-label>
      <bk-menu-item value="ada" description="Fix the flaky page tree tests"><bk-status-dot slot="start" tone="info"></bk-status-dot>Ada</bk-menu-item>
      <bk-menu-item value="bert" description="Write the release notes"><bk-status-dot slot="start" tone="success"></bk-status-dot>Bert</bk-menu-item>
      <bk-menu-item value="cleo" description="Slim the side view"><bk-status-dot slot="start" tone="attention"></bk-status-dot>Cleo</bk-menu-item>
      <bk-menu-label><bk-icon slot="start" name="folder"></bk-icon>bk2k-ui<span slot="end"><bk-icon name="terminal"></bk-icon>WSL</span></bk-menu-label>
      <bk-menu-item value="dora" icon="chat-bubble" description="Nested navigation">Dora</bk-menu-item>
      <bk-menu-item value="emil" icon="chat-bubble" description="Menu filter and tiles">Emil</bk-menu-item>
      <bk-menu-item value="finn" icon="chat-bubble" description="Diff view">Finn</bk-menu-item>
      <bk-menu-label><bk-icon slot="start" name="folder"></bk-icon>storefront<span slot="end"><bk-icon name="desktop-windows"></bk-icon>Windows</span></bk-menu-label>
      <bk-menu-item value="greta" icon="chat-bubble" description="Backend module lookup">Greta</bk-menu-item>
      <bk-menu-item value="hugo" icon="chat-bubble" description="Playwright e2e">Hugo</bk-menu-item>
      <bk-text slot="footer" variant="small" muted>Sessions join the open group.</bk-text>
    </bk-menu>
  </div>`,
};

/**
 * The `header` slot: who is signed in, above the items of an account menu. It is plain text, not an item: the keyboard
 * skips it. A long email address ends with an ellipsis.
 */
export const Header: Story = {
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 320px">
    <bk-menu @select=${onSelect}>
      <bk-button slot="trigger" icon="person" label="Account"></bk-button>
      <bk-lines slot="header">
        <bk-text strong>Alex Rivera</bk-text>
        <bk-text variant="small" muted overflow="ellipsis">alex.rivera.backoffice-admin@example.com</bk-text>
      </bk-lines>
      <bk-menu-item value="profile" icon="person">Profile</bk-menu-item>
      <bk-menu-item value="settings" icon="settings">Settings</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item value="sign-out" icon="logout">Sign out</bk-menu-item>
    </bk-menu>
  </div>`,
};

/** `variant="tiles"`: the choices as pictures (each item's `preview`), for example a layout picker. A heading spans the row above them. */
export const Tiles: Story = {
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 200px">
    <bk-menu variant="tiles" @select=${onSelect}>
      <bk-button slot="trigger" icon-end="chevron-down">Layout</bk-button>
      <bk-menu-label>Layout</bk-menu-label>
      <bk-menu-item value="one"><span slot="preview" class="demo-layout"><span></span></span>One</bk-menu-item>
      <bk-menu-item value="two"><span slot="preview" class="demo-layout cols-2"><span></span><span></span></span>Side by side</bk-menu-item>
      <bk-menu-item value="three"><span slot="preview" class="demo-layout cols-3"><span></span><span></span><span></span></span>Three columns</bk-menu-item>
      <bk-menu-item value="four"><span slot="preview" class="demo-layout grid-4"><span></span><span></span><span></span><span></span></span>Grid</bk-menu-item>
    </bk-menu>
  </div>`,
};

/** An item with a nested `bk-menu-list` in its `submenu` slot opens it beside the item: → or Enter, hover with hover intent; ← or Esc close it. */
export const Submenus: Story = {
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 280px">
    <bk-menu @select=${onSelect}>
      <bk-button slot="trigger" icon="more-vert" label="Actions"></bk-button>
      <bk-menu-item value="open" icon="folder-open">Open</bk-menu-item>
      <bk-menu-item icon="send">Share
        <bk-menu-list slot="submenu" label="Share">
          <bk-menu-item value="share-email" icon="mail">By email</bk-menu-item>
          <bk-menu-item value="share-link" icon="link">Copy link</bk-menu-item>
          <bk-menu-item icon="folder">Move to
            <bk-menu-list slot="submenu" label="Move to">
              <bk-menu-item value="move-inbox" icon="inbox">Inbox</bk-menu-item>
              <bk-menu-item value="move-archive" icon="archive">Archive</bk-menu-item>
            </bk-menu-list>
          </bk-menu-item>
        </bk-menu-list>
      </bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
    </bk-menu>
  </div>`,
};

/**
 * `disabled-reason` turns an item off and says why under the label. The arrow keys reach the item, so a screen reader
 * reads the reason. The keyboard skips an item with `disabled`.
 */
export const DisabledReason: Story = {
  name: "Disabled with a reason",
  render: () => panel(html`
    <bk-menu-item icon="edit">Rename</bk-menu-item>
    <bk-menu-item icon="terminal" disabled-reason="Not available on this device yet.">Open in a terminal</bk-menu-item>
    <bk-menu-item icon="code" disabled>Open in the editor</bk-menu-item>
    <bk-menu-divider></bk-menu-divider>
    <bk-menu-item icon="delete" tone="danger" disabled-reason="Only the owner can delete the project.">Delete</bk-menu-item>`),
};

/** Every item state inline: hover, keyboard focus (inset ring), pressed, checked, disabled, danger. */
export const States: Story = {
  render: () => html`<bk-cluster align="start">
    ${panel(html`
      <bk-menu-label>States</bk-menu-label>
      <bk-menu-item>Rest</bk-menu-item>
      <bk-menu-item data-state="hover">Hover</bk-menu-item>
      <bk-menu-item data-state="focus">Focus visible</bk-menu-item>
      <bk-menu-item data-state="active">Pressed</bk-menu-item>
      <bk-menu-item type="checkbox" checked>Checked</bk-menu-item>
      <bk-menu-item disabled>Disabled</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item tone="danger" icon="delete">Danger</bk-menu-item>
      <bk-menu-item tone="danger" icon="delete" data-state="hover">Danger hover</bk-menu-item>`)}
    <bk-cluster>
      <bk-button variant="ghost" data-state="hover" icon="more-vert" label="Hovered trigger"></bk-button>
      <bk-button variant="ghost" data-state="focus" icon="more-vert" label="Focused trigger"></bk-button>
    </bk-cluster>
  </bk-cluster>`,
};

/** A menu in the header of a card. */
export const InACard: Story = {
  name: "Inside a clipping card",
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 300px">
    <bk-card class="demo-w-sm demo-clip" heading="Design review">
      <bk-menu slot="actions" placement="bottom-end" @select=${onSelect}>
        <bk-button variant="ghost" slot="trigger" icon="more-vert" label="Card actions"></bk-button>
        ${items}
      </bk-menu>
      The card clips its content (overflow: hidden); the menu opens in the top layer and isn't cut off.
    </bk-card>
  </div>`,
};

/** A menu inside a dialog opens above it. */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as BkDialog).show()}>Open dialog</bk-button>
    <bk-dialog heading="Team members" description="People with access to this project.">
      <bk-bar>
        <span>alex@example.com</span>
        <bk-menu slot="end" id="dialog-menu" placement="bottom-end" @select=${onSelect}>
          <bk-button slot="trigger" size="sm" variant="ghost" icon-end="chevron-down">Editor</bk-button>
          <bk-menu-item type="radio" name="role" value="viewer">Viewer</bk-menu-item>
          <bk-menu-item type="radio" name="role" value="editor" checked>Editor</bk-menu-item>
          <bk-menu-divider></bk-menu-divider>
          <bk-menu-item value="remove" icon="delete" tone="danger">Remove</bk-menu-item>
        </bk-menu>
      </bk-bar>
      <bk-button slot="footer" data-close variant="solid" tone="accent">Done</bk-button>
    </bk-dialog>`,
};
