import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-avatar.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-icon-tile.js";
import "./bk-bar.js";
import "./bk-item.js";
import "./bk-menu.js";
import "./bk-menu-context.js";
import "./bk-menu-item.js";
import "./bk-picture.js";
import { toast } from "./bk-toast-group.js";
import type { BkItemGroup } from "./bk-item-group.js";
import "./bk-item-group.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-switch.js";
import "./bk-text.js";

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
    <bk-item-group heading="This project">
      <bk-item description="12 tools"><bk-icon slot="start" name="check-circle" tone="success" label="Connected"></bk-icon>playwright</bk-item>
      <bk-item description="needs sign-in"><bk-icon slot="start" name="key" tone="attention" label="Needs sign-in"></bk-icon>github</bk-item>
    </bk-item-group>
    <bk-item-group heading="Your account">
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
    <bk-item align="start" icon="edit" description="The draft has a section for each change that needs a line in the app, then the new parts and the fixes.">
      Release notes<span slot="end">15 min <bk-button size="sm" variant="ghost" flush="end" icon="chevron-down" label="Show the details of Release notes"></bk-button></span></bk-item>
  </bk-item-group>`,
};

/** `end-description` puts a second line under `end`. The two lines are level with the title and the first line of the description, also beside a long text. */
export const TwoLinesAtTheEnd: Story = {
  name: "Two lines at the end",
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-item-group label="Tasks" divided>
    <bk-item align="start" icon="search" href="#" description="Reads the index of the shop">Search index
      <bk-text slot="end" variant="small">4 min</bk-text><bk-text slot="end-description" variant="small" muted>Fast</bk-text></bk-item>
    <bk-item align="start" icon="edit" href="#" description="The draft follows in a few minutes. It has a section for each change that needs a line in the app, then the new parts, the fixes and the smaller changes of this version.">Release notes for the next version of the library, with all changes
      <bk-text slot="end" variant="small" tone="attention">Waits for you</bk-text><bk-text slot="end-description" variant="small" muted>Thorough</bk-text></bk-item>
    <bk-item icon="lock" href="#" description="All tests passed">Sign-in
      <bk-text slot="end" variant="small">2 h</bk-text><bk-text slot="end-description" variant="small" muted>Balanced</bk-text></bk-item>
  </bk-item-group>`,
};

/** With too little room, the controls in `end` move to a line of their own below the text. A chip stays beside it. The width of the row decides, so the app writes no media query. */
export const NarrowRows: Story = {
  name: "Narrow rows",
  parameters: { width: "sm" },
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-item-group label="Parts" surface divided>
    <bk-item description="For the front view and the side view"><bk-icon-tile slot="start" icon="inventory"></bk-icon-tile>Base plate
      <bk-chip slot="end" size="sm" tone="success">Done</bk-chip></bk-item>
    <bk-item description="For the front view and the side view"><bk-icon-tile slot="start" icon="inventory"></bk-icon-tile>Side panel
      <bk-chip slot="end" size="sm" tone="warning">2 open</bk-chip>
      <bk-button slot="end" size="sm">Add one</bk-button>
      <bk-button slot="end" size="sm" variant="ghost" icon="more-vert" label="More for Side panel"></bk-button></bk-item>
  </bk-item-group>`,
};

/** Avatars in `start`, meta text in `end`. */
export const People: Story = {
  render: () => html`<bk-item-group label="Members" divided>
    ${[["Ada Lindholm", "Owner"], ["Grace Holt", "Editor"], ["Alan Tran", "Viewer"]].map(([name, role]) => html`<bk-item description=${`${name.split(" ")[0].toLowerCase()}@example.com`}>
      <bk-avatar slot="start" name=${name} size="sm"></bk-avatar>${name}<span slot="end">${role}</span>
    </bk-item>`)}
  </bk-item-group>`,
};

/** A demo picture of any size: a sky, a hill and a sun. */
const scene = (w: number, h: number, sky: string, hill: string) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${sky}"/>` +
  `<circle cx="${w * 0.7}" cy="${h * 0.3}" r="${Math.min(w, h) * 0.14}" fill="#f4e2b8"/>` +
  `<path d="M0 ${h * 0.7} Q ${w * 0.3} ${h * 0.45} ${w * 0.6} ${h * 0.68} T ${w} ${h * 0.62} V ${h} H 0 Z" fill="${hill}"/></svg>`);
const pictures: [string, string, string][] = [
  ["Plate A", "Release 3 · 9 files", scene(1200, 900, "#c9d8e4", "#5f7a52")],
  ["Plate B", "Release 1 · 4 files", scene(400, 1000, "#e4d9c9", "#7a5f52")],
  ["Plate C", "Draft · 2 files", scene(1600, 500, "#d4c9e4", "#525f7a")],
];

/**
 * An `<img>` or a `<bk-picture>` in `start` is a thumbnail of a fixed box: --bk-item-media-size sets the height,
 * --bk-item-media-ratio the width. The image covers the box, whatever its own size (here wide, tall and very wide). A
 * `<bk-picture>` takes the ratio of the box: it needs no `ratio` of its own.
 */
export const Thumbnails: Story = {
  render: () => html`<bk-stack>
    <bk-item-group label="Plates" divided>
      ${pictures.map(([name, description, src]) => html`<bk-item description=${description}><img slot="start" src=${src} alt="">${name}</bk-item>`)}
    </bk-item-group>
    <bk-item-group label="Plates in 4:3" selection="single" .values=${["Plate A"]} style="--bk-item-media-ratio: 4 / 3; --bk-item-media-size: var(--bk-control-lg)">
      ${pictures.map(([name, description, src]) => html`<bk-item value=${name} description=${description}>
        <bk-picture slot="start" src=${src} alt=""></bk-picture>${name}<bk-chip slot="end" size="sm" tone="success">Released</bk-chip>
      </bk-item>`)}
    </bk-item-group>
  </bk-stack>`,
};

/**
 * `selection="single"` or `"multiple"` on the group: a grid of rows to select (one Tab stop, ↑/↓, Space or Enter).
 * → reaches the controls in `end`. The group fires a cancelable `select` with the new `values`. In a `single` group the
 * selected row fires `select` again, so the app can open its detail again.
 */
export const Selection: Story = {
  render: () => html`<bk-stack>
    <bk-item-group label="Plan" selection="single" .values=${["team"]}>
      <bk-item value="free" icon="person" description="One project">Free</bk-item>
      <bk-item value="team" icon="group" description="Shared workspaces">Team</bk-item>
      <bk-item value="enterprise" icon="domain" description="Single sign-on and audit log">Enterprise</bk-item>
    </bk-item-group>
    <bk-item-group label="Files" selection="multiple" .values=${["report"]}>
      ${[["report", "Quarterly report.pdf", "2.4 MB"], ["slides", "Kick-off slides.pdf", "8.1 MB"], ["notes", "Meeting notes.md", "4 kB"]].map(([value, name, size]) => html`<bk-item value=${value} icon="description" description=${size}>
        ${name}<bk-button slot="end" variant="ghost" size="sm" icon="more-vert" label=${`More for ${name}`}></bk-button>
      </bk-item>`)}
    </bk-item-group>
  </bk-stack>`,
};

/** `hide-check` on the group removes the check and its room at the end of each row. The tint shows the selected row. Use it in a narrow list beside a detail. */
export const HiddenCheck: Story = {
  name: "Hidden check",
  parameters: { width: "sm" },
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-item-group label="Records" selection="single" hide-check .values=${["report"]}>
    ${[["report", "Quarterly report for the finance team", "9 files"], ["slides", "Slides for the first meeting", "2 files"], ["notes", "Notes", "1 file"]].map(([value, name, size]) => html`<bk-item value=${value} overflow="ellipsis" description=${size}>${name}</bk-item>`)}
  </bk-item-group>`,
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
 * `surface` gives the group a surface of its own: one element for a bordered list of rows. With `divided`, the rows
 * fill the width between the lines. Without it, rows with a tint keep a gap to the border and to each other. The text
 * of the rows starts at the same distance from the border in each case.
 */
export const Surface: Story = {
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-stack>
    <bk-item-group label="Sessions" surface divided>
      <bk-item href="#" icon="desktop-windows" description="Started today">Laptop</bk-item>
      <bk-item href="#" icon="devices" description="Started yesterday">Phone</bk-item>
      <bk-item href="#" icon="language" description="Started last week">Browser</bk-item>
    </bk-item-group>
    <bk-item-group label="Notifications" surface divided>
      <bk-item icon="mail" description="A summary of the week, every Monday">Email digest<bk-switch slot="end" checked aria-label="Email digest"></bk-switch></bk-item>
      <bk-item icon="notifications" description="Mentions and replies">Push notifications<bk-switch slot="end" aria-label="Push notifications"></bk-switch></bk-item>
    </bk-item-group>
    <bk-item-group label="Plan" surface selection="single" .values=${["team"]}>
      <bk-item value="free" icon="person" description="One project">Free</bk-item>
      <bk-item value="team" icon="group" description="Shared workspaces">Team</bk-item>
      <bk-item value="enterprise" icon="shield" description="Single sign-on and audit log">Enterprise</bk-item>
    </bk-item-group>
  </bk-stack>`,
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

/** A `handle` in an `editing` group moves the row. It stays beside the `end` content: in a narrow list both move below the title together. */
export const Reordering: Story = {
  parameters: { width: "md" },
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-item-group label="Apps" surface divided editing uncontrolled>
    ${["Paylark", "Tallyway", "Lemonwave"].map((name) => html`<bk-item>${name}
      <bk-switch slot="end" checked>Show in the menu</bk-switch>
      <bk-button slot="handle" variant="ghost" icon="drag-indicator" label=${`Move ${name}`}></bk-button></bk-item>`)}
  </bk-item-group>`,
};

/** Rows of a selectable group: hover, pressed, keyboard focus and selected. */
export const States: Story = {
  render: () => {
    const row = (label: string, selected = false) => html`<bk-item-group label=${label} selection="multiple" .values=${selected ? ["a"] : []}>
      <bk-item value="a" icon="description" description="Row of a grid">${label}</bk-item>
    </bk-item-group>`;
    return html`<bk-grid min="sm" align="start">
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

/** One item in each cell of a divided grid: the parts of a record, each with its state and its action. The rows of two neighbours share one middle line, also when one has more lines. The spinner of a running part is as large as the icons. */
export const InAGrid: Story = {
  name: "In a grid",
  parameters: { width: "2xl" },
  argTypes: { unread: { control: false }, title: { control: false }, description: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-grid variant="divided" cols="2" min="lg" role="group" aria-label="State of the record">
    <bk-item description="37 files changed since release 14"><bk-icon slot="start" name="warning" tone="warning" label="Needs something"></bk-icon>Source
      <bk-button slot="end" size="sm">Show changes</bk-button></bk-item>
    <bk-item description="Writes file 7 of 10"><bk-spinner slot="start" label="Running"></bk-spinner>Files
      <bk-button slot="end" size="sm">Show the job</bk-button></bk-item>
    <bk-item description="8 of 8 pass, 2 days ago"><bk-icon slot="start" name="check-circle" tone="success" label="Good"></bk-icon>Checks
      <bk-button slot="end" size="sm">Run again</bk-button></bk-item>
    <bk-item description="0 of 15 pictures are photos, and the text for the page has no introduction yet"><bk-icon slot="start" name="error" tone="danger" label="Failed"></bk-icon>Page
      <bk-button slot="end" size="sm">Open the texts</bk-button></bk-item>
  </bk-grid>`,
};
