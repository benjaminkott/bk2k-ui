import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-avatar.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-bar.js";
import "./bk-item.js";
import "./bk-menu.js";
import "./bk-menu-context.js";
import "./bk-menu-item.js";
import { toast } from "./bk-toast-group.js";
import type { BkItemGroup } from "./bk-item-group.js";
import "./bk-item-group.js";
import "./bk-stack.js";
import "./bk-switch.js";

type Args = { unread: boolean; title: string; description: string; icon: string; href: string; target?: string; rel?: string; download?: string; value?: string };

const meta = {
  title: "Display/Item",
  component: "bk-item",
  subcomponents: { BkItemGroup: "bk-item-group" },
  parameters: { width: "md" },
  // `value` counts only in a selectable group: the Selection story shows it.
  argTypes: { target: { control: false }, rel: { control: false }, download: { control: false }, value: { control: false } },
  args: { unread: false, title: "Security", description: "Two-factor authentication is on", icon: "lock", href: "" },
  render: (a) => html`<bk-item ?unread=${a.unread} icon=${ifDefined(a.icon || undefined)} description=${a.description} href=${ifDefined(a.href || undefined)}>
    ${a.title}
    <bk-button slot="end" size="sm">Manage</bk-button>
  </bk-item>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One row: an icon, a title, a description and a control at the end. */
export const Playground: Story = {};

/** `bk-item-group` makes a list of rows: controls in `end`, hairlines with `divided`. */
export const Settings: Story = {
  render: () => html`<bk-item-group label="Notifications" divided>
    <bk-item icon="mail" description="A summary of the week, every Monday">Email digest<bk-switch slot="end" checked aria-label="Email digest"></bk-switch></bk-item>
    <bk-item icon="notifications" description="Mentions and replies">Push notifications<bk-switch slot="end" aria-label="Push notifications"></bk-switch></bk-item>
    <bk-item icon="schedule" description="No notifications from 20:00 to 8:00">Quiet hours<bk-chip slot="end" size="sm" tone="success">On</bk-chip></bk-item>
  </bk-item-group>`,
};

/** `heading` puts a small heading above a group, for several groups in one panel. */
export const GroupHeadings: Story = {
  name: "Group headings",
  render: () => html`<bk-stack>
    <bk-item-group heading="This project" density="compact">
      <bk-item description="12 tools"><bk-icon slot="start" name="check-circle" tone="success" label="Connected"></bk-icon>playwright</bk-item>
      <bk-item description="needs sign-in"><bk-icon slot="start" name="key" tone="attention" label="Needs sign-in"></bk-icon>github</bk-item>
    </bk-item-group>
    <bk-item-group heading="Your account" density="compact">
      <bk-item description="4 tools"><bk-icon slot="start" name="check-circle" tone="success" label="Connected"></bk-icon>calendar</bk-item>
      <bk-item description="failed"><bk-icon slot="start" name="error" tone="danger" label="Failed"></bk-icon>drive</bk-item>
    </bk-item-group>
  </bk-stack>`,
};

/** `href` makes the whole row a link; the button in `end` keeps its own action. */
export const Links: Story = {
  render: () => html`<bk-item-group label="Projects">
    ${["Design review", "Quarterly report", "Onboarding"].map((name, i) => html`<bk-item href="#" icon="folder" description=${`${i + 3} artifacts · updated ${i + 1} days ago`}>
      ${name}<bk-button variant="ghost" slot="end" icon="more-vert" label=${`More for ${name}`} size="sm"></bk-button>
    </bk-item>`)}
  </bk-item-group>`,
};

/** `align="start"` keeps the icon and the end on the first line of a long description. */
export const LongText: Story = {
  name: "Long text",
  parameters: { width: "md" },
  render: () => html`<bk-item-group label="Recommendations" divided>
    <bk-item align="start" icon="schedule" description="27 times the session went on after more than an hour's break. The cache had expired, so it wrote the whole conversation again: $74.89, about $2.77 each time.">
      Long breaks write the whole conversation again<bk-chip slot="end" size="sm">$74.89</bk-chip></bk-item>
    <bk-item align="start" icon="lock" description="Every sign-in from a new device asks for a code from your authenticator app. Recovery codes let you in when the phone is lost.">
      Two-factor authentication<bk-switch slot="end" checked aria-label="Two-factor authentication"></bk-switch></bk-item>
  </bk-item-group>`,
};

/** Avatars in `start`, meta text in `end`; `density` sets the row height. */
export const People: Story = {
  render: () => html`<bk-item-group label="Members" density="compact" divided>
    ${[["Ada Lindholm", "Owner"], ["Grace Holt", "Editor"], ["Alan Tran", "Viewer"]].map(([name, role]) => html`<bk-item description=${`${name.split(" ")[0].toLowerCase()}@example.com`}>
      <bk-avatar slot="start" name=${name} size="sm"></bk-avatar>${name}<span slot="end">${role}</span>
    </bk-item>`)}
  </bk-item-group>`,
};

/**
 * `selection="single"` or `"multiple"` on the group: a grid of rows to select (one Tab stop, ↑/↓, Space or Enter).
 * → reaches the controls in `end`. The group fires a cancelable `select` with the new `values`.
 */
export const Selection: Story = {
  render: () => html`<bk-stack>
    <bk-item-group label="Plan" selection="single" .values=${["team"]}>
      <bk-item value="free" icon="person" description="One project">Free</bk-item>
      <bk-item value="team" icon="group" description="Shared workspaces">Team</bk-item>
      <bk-item value="enterprise" icon="domain" description="Single sign-on and audit log">Enterprise</bk-item>
    </bk-item-group>
    <bk-item-group label="Files" selection="multiple" density="compact" .values=${["report"]}>
      ${[["report", "Quarterly report.pdf", "2.4 MB"], ["slides", "Kick-off slides.pdf", "8.1 MB"], ["notes", "Meeting notes.md", "4 kB"]].map(([value, name, size]) => html`<bk-item value=${value} icon="description" description=${size}>
        ${name}<bk-button slot="end" variant="ghost" size="sm" icon="more-vert" label=${`More for ${name}`}></bk-button>
      </bk-item>`)}
    </bk-item-group>
  </bk-stack>`,
};

/** `unread` adds a dot and a tint; the hidden text "Unread" is part of the name of the row. */
export const Unread: Story = {
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-item-group label="Notifications">
    <bk-item unread icon="chat" href="#" description="On Backoffice, 5 min ago">Alex Rivera commented
      <bk-menu slot="end"><bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label="More for Alex Rivera commented"></bk-button><bk-menu-item value="read" icon="check">Mark as read</bk-menu-item><bk-menu-item value="remove" icon="delete" tone="danger">Remove</bk-menu-item></bk-menu>
    </bk-item>
    <bk-item icon="check-circle" href="#" description="Yesterday">Deploy finished
      <bk-menu slot="end"><bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label="More for Deploy finished"></bk-button><bk-menu-item value="unread" icon="mail">Mark as unread</bk-menu-item><bk-menu-item value="remove" icon="delete" tone="danger">Remove</bk-menu-item></bk-menu>
    </bk-item>
  </bk-item-group>`,
};

/**
 * Touch only: a swipe slides the row aside and shows the `swipe-end` actions. Never the only way: the same
 * actions are in the "More" menu of each row and in the context menu (right-click, long press, Shift+F10).
 */
export const SwipeActions: Story = {
  name: "Swipe actions",
  parameters: { width: "sm" },
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => {
    const act = (e: CustomEvent<{ value: string }>) => toast(e.detail.value);
    const actions = html`<bk-menu-item value="Archive" icon="archive">Archive</bk-menu-item><bk-menu-item value="Delete" icon="delete" tone="danger">Delete</bk-menu-item>`;
    return html`<bk-menu-context @select=${act}>
      <bk-item-group slot="target" label="Files" divided>
        ${["Report.pdf", "Notes.txt", "Plan.md"].map((name) => html`<bk-item icon="description" description="12 KB">${name}
          <bk-menu slot="end"><bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label=${`More for ${name}`}></bk-button>${actions}</bk-menu>
          <bk-button slot="swipe-end" variant="solid" tone="accent" label=${`Archive ${name}`} @click=${() => toast(`Archive: ${name}`)}>Archive</bk-button>
          <bk-button slot="swipe-end" variant="solid" tone="danger" label=${`Delete ${name}`} @click=${() => toast(`Delete: ${name}`)}>Delete</bk-button>
        </bk-item>`)}
      </bk-item-group>
      ${actions}
    </bk-menu-context>`;
  },
};

/** `editing` on the group: rows show a checkbox, links do not open. The app owns the Edit button and the bulk bar; focus returns to the button. */
export const EditMode: Story = {
  name: "Edit mode",
  parameters: { width: "sm" },
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => {
    const toggle = (e: Event) => {
      const btn = e.currentTarget as HTMLElement;
      const group = btn.closest("bk-stack")!.querySelector<BkItemGroup>("bk-item-group")!;
      group.editing = !group.editing;
      btn.textContent = group.editing ? "Done" : "Edit";
      group.values = [];
    };
    return html`<bk-stack>
      <bk-bar><bk-button slot="end" size="sm" @click=${toggle}>Edit</bk-button></bk-bar>
      <bk-item-group label="Favourites" selection="multiple">
        ${["Backoffice", "Onboarding", "Billing"].map((name) => html`<bk-item value=${name} href="#" icon="star">${name}</bk-item>`)}
      </bk-item-group>
    </bk-stack>`;
  },
};

/** Rows of a selectable group: hover, pressed, keyboard focus and selected. */
export const States: Story = {
  render: () => {
    const row = (label: string, selected = false) => html`<bk-item-group label=${label} selection="multiple" .values=${selected ? ["a"] : []}>
      <bk-item value="a" icon="description" description="Row of a grid">${label}</bk-item>
    </bk-item-group>`;
    return html`<bk-grid min="220px" class="demo-grid-start">
      ${row("Rest")}
      <div data-state="hover" data-state-part=".row">${row("Hover")}</div>
      <div data-state="active" data-state-part=".row">${row("Pressed")}</div>
      <div data-state="focus">${row("Keyboard focus")}</div>
      ${row("Selected", true)}
      <div data-state="focus">${row("Selected, focus", true)}</div>
    </bk-grid>`;
  },
};

/** The card gives the frame, the group the rows. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card heading="Connected apps">
    <bk-item-group label="Connected apps" divided>
      <bk-item icon="link" description="Read and write">GitHub<bk-button slot="end" size="sm" variant="ghost" tone="danger">Disconnect</bk-button></bk-item>
      <bk-item icon="link" description="Read only">Figma<bk-button slot="end" size="sm" variant="ghost" tone="danger">Disconnect</bk-button></bk-item>
    </bk-item-group>
  </bk-card>`,
};
