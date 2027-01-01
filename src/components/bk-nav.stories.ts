import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { photos } from "../stories/photos.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-icon.js";
import "./bk-nav.js";
import "./bk-picture.js";
import "./bk-item-group.js";
import "./bk-button.js";
import "./bk-input-inline.js";
import "./bk-status-dot.js";
import "./bk-logo.js";
import "./bk-card.js";
import "./bk-grid.js";
import "./bk-item.js";
import "./bk-panel.js";
import "./bk-split.js";
import "./bk-stack.js";
import "./bk-text.js";
import "../icons/set/graphic-eq.js";
import "../icons/set/photo-library.js";
import "../icons/set/subject.js";
import type { BkSplit } from "./bk-split.js";

type Args = { label: string; collapsed: boolean; orientation?: string; variant?: string; drawer?: boolean; stacked?: boolean };

const frame = (content: unknown, collapsed = false) =>
  html`<div class=${collapsed ? "demo-fit" : "demo-fw-xs"}>${content}</div>`;

const items = (a: Args) => html`<bk-nav label=${a.label} ?collapsed=${a.collapsed}>
  <bk-nav-item href="#" icon="home">Home</bk-nav-item>
  <bk-nav-item href="#" icon="inbox" count="12">Inbox</bk-nav-item>
  <bk-nav-item href="#" icon="description" current>Artifacts</bk-nav-item>
  <bk-nav-item href="#" icon="schedule">Recent</bk-nav-item>
  <bk-nav-group label="Projects" icon="folder" collapsible open>
    <bk-nav-item href="#">Design system</bk-nav-item>
    <bk-nav-item href="#" count="3">Q3 report</bk-nav-item>
    <bk-nav-item href="#">Onboarding</bk-nav-item>
  </bk-nav-group>
  <bk-nav-group label="Workspace">
    <bk-nav-item href="#" icon="person">Members</bk-nav-item>
    <bk-nav-item href="#" icon="star">Favourites</bk-nav-item>
    <bk-nav-item href="#" icon="delete" disabled>Trash</bk-nav-item>
  </bk-nav-group>
</bk-nav>`;

const meta = {
  title: "Navigation/Nav",
  component: "bk-nav",
  subcomponents: { BkNavItem: "bk-nav-item", BkNavGroup: "bk-nav-group", BkNavDivider: "bk-nav-divider" },
  args: { label: "", collapsed: false },
  // `drawer` is set by bk-shell-app while the nav sits in its drawer.
  argTypes: { orientation: { control: false }, variant: { control: false }, drawer: { control: false }, stacked: { control: false } },
  render: (a) => frame(items(a), a.collapsed),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A navigation with items and groups; collapse it to a rail with the control. */
export const Playground: Story = {};

const row = (variant: string, label: string) => html`<bk-nav orientation="horizontal" variant=${variant} label=${label}>
  <bk-nav-item href="#" current>Overview</bk-nav-item>
  <bk-nav-item href="#" count="4">Issues</bk-nav-item>
  <bk-nav-group label="Insights">
    <bk-nav-item href="#">Activity</bk-nav-item>
    <bk-nav-item href="#">Contributors</bk-nav-item>
  </bk-nav-group>
  <bk-nav-item href="#">Settings</bk-nav-item>
</bk-nav>`;

/**
 * The mark of the current item in a horizontal nav. `underline` (the default) puts a bar at the bottom
 * edge of the header. `pills` and `solid` fill the item, `text` only colours it. A vertical nav ignores
 * `variant`.
 */
export const Variants: Story = {
  render: () => html`<bk-stack>
    ${row("underline", "Underline")}
    ${row("pills", "Pills")}
    ${row("solid", "Solid")}
    ${row("text", "Text")}
  </bk-stack>`,
};

/** Icons only; labels become tooltips, section headings dividers, counts dots. The "Projects" group (it has an icon) opens its items in a flyout on hover, focus or click. */
export const Rail: Story = { args: { collapsed: true } };

/**
 * An item without an icon shows the first letter of its label in the rail, in the size and colour of an
 * icon. The tooltip and the accessible name keep the whole label. The nav warns in the console: give each
 * item an icon, because two labels can start with the same letter.
 */
export const RailWithoutIcons: Story = {
  name: "Rail without icons",
  argTypes: { collapsed: { control: false } },
  render: (a) => html`<bk-cluster align="start">
    ${frame(html`<bk-nav label=${a.label || "Projects"}>
      <bk-nav-item href="#" icon="home">Home</bk-nav-item>
      <bk-nav-item href="#" current>Design system</bk-nav-item>
      <bk-nav-item href="#" count="3">Quarterly report</bk-nav-item>
      <bk-nav-item href="#">Onboarding</bk-nav-item>
      <bk-nav-item href="#">évaluation</bk-nav-item>
    </bk-nav>`)}
    ${frame(html`<bk-nav label="Projects, rail" collapsed>
      <bk-nav-item href="#" icon="home">Home</bk-nav-item>
      <bk-nav-item href="#" current>Design system</bk-nav-item>
      <bk-nav-item href="#" count="3">Quarterly report</bk-nav-item>
      <bk-nav-item href="#">Onboarding</bk-nav-item>
      <bk-nav-item href="#">évaluation</bk-nav-item>
    </bk-nav>`, true)}
  </bk-cluster>`,
};

/**
 * `stacked` puts the label below the icon: a narrow rail for the sections of an editor. Each item names its `panel`. A click opens the panel beside the rail with the
 * content of the section, and a click on the open one closes it. The panel is a pane of a `bk-split`, so the user can also change its width. Below it, the same
 * items as a bar for the bottom of a phone.
 */
export const Stacked: Story = {
  render: () => {
    const sections = [["files", "photo-library", "My media", 0], ["words", "subject", "Text", 0], ["sound", "graphic-eq", "Sound", 2]] as const;
    const host = document.createElement("div");
    let open: string | undefined = "files";
    const pane = () => host.querySelector<HTMLElement>("#section-panel")!, split = () => host.querySelector<BkSplit>("bk-split")!;
    const choose = (id: string) => { open = open === id ? undefined : id; split().toggle(pane(), !!open); draw(); };
    // The user can also close the pane with its divider.
    const resized = () => { const closed = pane().hasAttribute("data-collapsed"); if (closed === !!open) { open = closed ? undefined : "files"; draw(); } };
    let last = "files";
    const items = () => sections.map(([id, icon, label, count]) => html`<bk-nav-item icon=${icon} panel="section-panel" ?expanded=${open === id} .count=${count || undefined} @click=${() => choose(id)}>${label}</bk-nav-item>`);
    const draw = () => {
      last = open ?? last;
      render(html`<bk-stack>
        <div class="demo-rail">
          <bk-nav stacked label="Sections">${items()}</bk-nav>
          <bk-split sizes="35 65" @change=${resized}>
            <bk-panel id="section-panel" data-min="xs" data-collapsible="toggle" heading=${sections.find(([id]) => id === last)![2]}><bk-text muted>The content of the section.</bk-text></bk-panel>
            <bk-panel heading="Picture"><bk-text muted>The rest of the editor.</bk-text></bk-panel>
          </bk-split>
        </div>
        <div class="demo-w-sm"><bk-nav stacked orientation="horizontal" label="Sections, phone">${items()}</bk-nav></div>
      </bk-stack>`, host);
    };
    draw();
    return host;
  },
};

/** Groups that open and close. */
export const Groups: Story = {
  name: "Collapsible groups",
  render: () => frame(html`<bk-nav label="Docs">
    <bk-nav-group label="Getting started" collapsible open>
      <bk-nav-item href="#">Installation</bk-nav-item>
      <bk-nav-item href="#" current>Theming</bk-nav-item>
    </bk-nav-group>
    <bk-nav-group label="Components" collapsible>
      <bk-nav-item href="#">Button</bk-nav-item>
      <bk-nav-item href="#">Dialog</bk-nav-item>
    </bk-nav-group>
  </bk-nav>`),
};

/**
 * Groups nest. "Projects" links to its own page and holds one group per project: the name of a
 * linked group goes to its page, the chevron in front shows its items. A closed group summarises
 * its items in `end` (here: a status dot). Point at a row or Tab to it for its `actions`.
 * "Archived" has no page of its own: it is a row of the tree all the same, with its chevron in
 * front, so it lines up with the other groups.
 * Collapse the nav (control `collapsed`): "Projects" becomes one rail button, its count a dot, and
 * its flyout shows the whole tree.
 */
export const Nested: Story = {
  name: "Nested groups",
  render: (a) => frame(html`<bk-nav label="Projects" ?collapsed=${a.collapsed}>
    <bk-nav-item href="#" icon="home">Home</bk-nav-item>
    <bk-nav-group label="Projects" icon="folder" href="#" count="2">
      <bk-nav-group label="Website" href="#" collapsible open current>
        <bk-button slot="actions" icon="edit" label="Rename Website" size="sm" variant="ghost"></bk-button>
        <bk-button slot="actions" icon="delete" label="Delete Website" size="sm" variant="ghost"></bk-button>
        <bk-nav-item href="#"><bk-status-dot slot="start" tone="attention" label="Needs review"></bk-status-dot>Landing page</bk-nav-item>
        <bk-nav-item href="#"><bk-status-dot slot="start" tone="success" label="Done"></bk-status-dot>Pricing</bk-nav-item>
      </bk-nav-group>
      <bk-nav-group label="Mobile app" href="#" collapsible>
        <bk-status-dot slot="end" tone="attention" label="Needs review"></bk-status-dot>
        <bk-button slot="actions" icon="edit" label="Rename Mobile app" size="sm" variant="ghost"></bk-button>
        <bk-button slot="actions" icon="delete" label="Delete Mobile app" size="sm" variant="ghost"></bk-button>
        <bk-nav-item href="#"><bk-status-dot slot="start" tone="attention" label="Needs review"></bk-status-dot>Sign-in</bk-nav-item>
      </bk-nav-group>
      <bk-nav-item icon="add">New project</bk-nav-item>
      <bk-nav-group label="Archived" collapsible>
        <bk-nav-item href="#"><bk-status-dot slot="start" label="Archived"></bk-status-dot>Old blog</bk-nav-item>
      </bk-nav-group>
    </bk-nav-group>
    <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
  </bk-nav>`, a.collapsed),
};

/**
 * A nested group is a plain menu group out of the box. The tokens `--bk-nav-group-bg`, `-shadow`, `-padding`, `-inset`
 * and `-spacing` give it a surface; its padding and inset come off the indent, so the items stay under its name. These
 * values bring the card look of 0.6.2 back.
 */
export const NestedWithASurface: Story = {
  name: "Nested groups with a surface",
  render: (a) => frame(html`<bk-nav label="Projects" ?collapsed=${a.collapsed} style="--bk-nav-group-bg: var(--bk-surface); --bk-nav-group-shadow: var(--bk-layer-raised-shadow); --bk-nav-group-padding: var(--bk-row-spacing); --bk-nav-group-inset: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); --bk-nav-group-spacing: var(--bk-space-2)">
    <bk-nav-item href="#" icon="home">Home</bk-nav-item>
    <bk-nav-group label="Projects" icon="folder" href="#" count="2">
      <bk-nav-group label="Website" href="#" collapsible open current>
        <bk-nav-item href="#"><bk-status-dot slot="start" tone="attention" label="Needs review"></bk-status-dot>Landing page</bk-nav-item>
        <bk-nav-item href="#"><bk-status-dot slot="start" tone="success" label="Done"></bk-status-dot>Pricing</bk-nav-item>
      </bk-nav-group>
      <bk-nav-group label="Mobile app" href="#" collapsible>
        <bk-nav-item href="#"><bk-status-dot slot="start" tone="attention" label="Needs review"></bk-status-dot>Sign-in</bk-nav-item>
      </bk-nav-group>
    </bk-nav-group>
    <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
  </bk-nav>`, a.collapsed),
};

/** A picture for each entry, for example the cover of an album. It keeps off the edges of the row in each state. */
export const Pictures: Story = {
  render: (a) => frame(html`<bk-nav label="Albums" ?collapsed=${a.collapsed}>${(["coast", "dining", "ceramics"] as const).map((key, i) => html`<bk-nav-item href="#" description=${["Today", "12 December", "3 December"][i]} count=${[14, 7, 4][i]} ?current=${!i}
    data-state=${ifDefined(["", "hover", "active"][i] || undefined)}><bk-picture slot="start" ratio="1" src=${photos[key].src} alt="" style="--bk-picture-width: var(--bk-control-md); --bk-picture-radius: var(--bk-radius-sm)"></bk-picture>${["Coast", "Table", "Cups"][i]}</bk-nav-item>`)}</bk-nav>`, a.collapsed),
};

/**
 * A group that is a place of its own, for example a team with its projects: a logo in `start` and a second line for the
 * state of the whole group. The chevron is at the end, and the items are in line under the name. A group without
 * `collapsible` has nothing to unfold. Collapse the nav (control `collapsed`): each group is its logo, a click opens its
 * page, and its flyout has the name, the state and the items.
 */
export const GroupsWithALogo: Story = {
  name: "Groups with a logo and a second line",
  render: (a) => frame(html`<bk-nav label="Teams" ?collapsed=${a.collapsed}>
    <bk-nav-item href="#" icon="home">Home</bk-nav-item>
    <bk-nav-group label="Teams">
      <bk-nav-group label="Website" description="1 to review · 2 in progress" href="#" collapsible open current count="1" rail-count>
        <bk-logo slot="start" size="md" name="Website"></bk-logo>
        <bk-nav-item href="#" description="In progress"><bk-status-dot slot="start" tone="info"></bk-status-dot>Landing page</bk-nav-item>
        <bk-nav-item href="#" description="Done"><bk-status-dot slot="start" tone="success"></bk-status-dot>Pricing</bk-nav-item>
      </bk-nav-group>
      <bk-nav-group label="Mobile app" description="In progress" href="#" collapsible>
        <bk-logo slot="start" size="md" name="Mobile app"></bk-logo>
        <bk-nav-item href="#" description="In progress"><bk-status-dot slot="start" tone="info"></bk-status-dot>Sign-in</bk-nav-item>
      </bk-nav-group>
      <bk-nav-group label="Docs" description="Done" href="#"><bk-logo slot="start" size="md" name="Docs"></bk-logo></bk-nav-group>
      <bk-nav-item icon="add">New team</bk-nav-item>
    </bk-nav-group>
  </bk-nav>`, a.collapsed),
};

/**
 * Rename in place: `editing` makes the heading plain content, so a `<bk-input-inline editing>` in the
 * `label` slot is a field there; the chevron and the items stay. Enter saves, Esc cancels.
 */
export const Renaming: Story = {
  name: "Rename in place",
  argTypes: { collapsed: { control: false } },
  render: () => frame(html`<bk-nav label="Projects">
    <bk-nav-group label="Projects" icon="folder" href="#">
      <bk-nav-group label="Website" href="#" collapsible open editing>
        <bk-input-inline slot="label" size="sm" editing value="Website" label="Rename group"></bk-input-inline>
        <bk-nav-item href="#">Landing page</bk-nav-item>
      </bk-nav-group>
      <bk-nav-group label="Mobile app" href="#" collapsible></bk-nav-group>
    </bk-nav-group>
  </bk-nav>`),
};

/**
 * Drag and drop: rows drag as links do, and the app reads the drag. While it is over a target the
 * app sets `drop` there: `into` outlines a group or row that takes it, `before` and `after` draw a
 * line where a moved row lands.
 */
export const DropTargets: Story = {
  name: "Drop targets",
  argTypes: { collapsed: { control: false } },
  render: () => frame(html`<bk-nav label="Projects">
    <bk-nav-group label="Projects" icon="folder" href="#">
      <bk-nav-group label="Website" href="#" collapsible drop="into"></bk-nav-group>
      <bk-nav-group label="Mobile app" href="#" collapsible drop="after"></bk-nav-group>
      <bk-nav-group label="Docs" href="#" collapsible></bk-nav-group>
      <bk-nav-item icon="add" drop="into">Drop for a new project</bk-nav-item>
    </bk-nav-group>
  </bk-nav>`),
};

/**
 * `count` is something new that waits for the user: a badge, and a dot in the rail. `total` is how many things an item
 * contains: a quiet number that the rail does not show. Collapse the nav (control `collapsed`) to compare them.
 */
export const CountAndTotal: Story = {
  name: "Count and total",
  render: (a) => frame(html`<bk-nav label="Library" ?collapsed=${a.collapsed}>
    <bk-nav-item href="#" icon="inbox" count="4">New arrivals</bk-nav-item>
    <bk-nav-item href="#" icon="book-2" total="1284" current>All entries</bk-nav-item>
    <bk-nav-item href="#" icon="star" total="36">Favourites</bk-nav-item>
    <bk-nav-item href="#" icon="folder" total="7">Drafts</bk-nav-item>
  </bk-nav>`, a.collapsed),
};

/**
 * `rail-count`: the rail shows the number of `count`, not a dot. Use it for what waits for the user, beside logos
 * that have a dot for their state.
 */
export const RailCount: Story = {
  name: "Rail count",
  args: { collapsed: true },
  render: (a) => frame(html`<bk-nav label="Projects" ?collapsed=${a.collapsed}>
    <bk-nav-item href="#" icon="inbox" count="2" rail-count current>Inbox</bk-nav-item>
    <bk-nav-item href="#" count="1" rail-count><bk-logo slot="start" size="md">Alpha</bk-logo>Alpha project</bk-nav-item>
    <bk-nav-item href="#" count="12" rail-count><bk-logo slot="start" size="md">Beta</bk-logo>Beta project</bk-nav-item>
  </bk-nav>`, a.collapsed),
};

/** Own content in the `start` and `end` slots of an item. */
export const CustomSlots: Story = {
  name: "Start and end slots",
  render: () => frame(html`<bk-nav label="Teams">
    <bk-nav-item href="#"><span slot="start" class="demo-monogram">DS</span>Design system<bk-chip slot="end" size="sm" tone="success">New</bk-chip></bk-nav-item>
    <bk-nav-item href="#" icon="monitoring" target="_blank">Status page</bk-nav-item>
  </bk-nav>`),
};

/** A two-line item: a visual (here a logo) is centred over both lines, a small icon stays on the first line. */
export const TwoLines: Story = {
  name: "Two lines",
  render: () => frame(html`<bk-nav label="Sessions">
    <bk-nav-item href="#" description="Working on the release"><bk-logo slot="start" size="md">Alpha</bk-logo>Alpha project</bk-nav-item>
    <bk-nav-item href="#" icon="home" description="Waiting for review">Beta project</bk-nav-item>
  </bk-nav>`),
};

/**
 * `hint` is a short extra text. A tooltip shows it on hover and keyboard focus, and a screen reader announces it as
 * the description. In the rail the tooltip shows it under the label. A tooltip never shows on a touch screen: put
 * information that the user needs into `description`. A link with `target="_blank"` shows the `external` icon.
 */
export const Hints: Story = {
  name: "Hints and new tabs",
  argTypes: { collapsed: { control: false } },
  render: () => html`<bk-cluster align="start">
    ${[false, true].map((collapsed) => frame(html`<bk-nav label=${collapsed ? "Tools in the rail" : "Tools"} ?collapsed=${collapsed}>
      <bk-nav-item href="#" icon="image" hint="Text to image" current>Create</bk-nav-item>
      <bk-nav-item href="#" icon="edit" hint="Image to image">Edit</bk-nav-item>
      <bk-nav-item href="#" icon="photo-library" hint="All your images">Library</bk-nav-item>
      <bk-nav-item href="https://example.com" icon="help" target="_blank">Help</bk-nav-item>
    </bk-nav>`, collapsed))}
  </bk-cluster>`,
};

/**
 * A tab row: the current item is underlined, a group becomes a dropdown of links (APG disclosure navigation).
 * "Insights" has `href`: its name is a link to its own page, and the chevron after it opens the dropdown.
 * "Help" has no `href`: the whole button opens the dropdown.
 */
export const Horizontal: Story = {
  render: () => html`<bk-nav orientation="horizontal" label="Project">
    <bk-nav-item href="#" current>Overview</bk-nav-item>
    <bk-nav-item href="#" count="4">Issues</bk-nav-item>
    <bk-nav-group label="Help">
      <bk-nav-item href="#">Documentation</bk-nav-item>
      <bk-nav-item href="#">Contact</bk-nav-item>
    </bk-nav-group>
    <bk-nav-group label="Insights" href="#insights">
      <bk-nav-item href="#" icon="schedule">Activity</bk-nav-item>
      <bk-nav-item href="#" icon="person">Contributors</bk-nav-item>
    </bk-nav-group>
    <bk-nav-divider></bk-nav-divider>
    <bk-nav-item href="#">Settings</bk-nav-item>
  </bk-nav>`,
};

/**
 * A horizontal row that is wider than its container scrolls sideways. The items fade out on the side that hides more items. On
 * load the current item is in view. Tab moves through all items, and the row scrolls to the focused link.
 */
export const HorizontalScroll: Story = {
  name: "Horizontal row that scrolls",
  parameters: { width: "xs" },
  render: () => html`<bk-nav orientation="horizontal" label="Views">
    <bk-nav-item href="#">Overview</bk-nav-item>
    <bk-nav-item href="#">Sessions</bk-nav-item>
    <bk-nav-item href="#">Questions</bk-nav-item>
    <bk-nav-item href="#" current>Clients</bk-nav-item>
    <bk-nav-item href="#">Feedback</bk-nav-item>
    <bk-nav-item href="#">Log</bk-nav-item>
  </bk-nav>`,
};

/**
 * `<bk-nav-divider>` draws a hairline between zones of the nav: across in a vertical nav and in
 * the rail, upright in a horizontal one. It is decoration and stays out of the list of links; use a
 * `<bk-nav-group>` with a label when the zones need names.
 */
export const Dividers: Story = {
  render: () => html`<bk-cluster align="start">
    ${frame(html`<bk-nav label="Workspace">
      <bk-nav-item href="#" icon="home" current>Home</bk-nav-item>
      <bk-nav-item href="#" icon="inbox" count="12">Inbox</bk-nav-item>
      <bk-nav-divider></bk-nav-divider>
      <bk-nav-item href="#" icon="person">Members</bk-nav-item>
      <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
    </bk-nav>`)}
    ${frame(html`<bk-nav label="Workspace, rail" collapsed>
      <bk-nav-item href="#" icon="home" current>Home</bk-nav-item>
      <bk-nav-item href="#" icon="inbox" count="12">Inbox</bk-nav-item>
      <bk-nav-divider></bk-nav-divider>
      <bk-nav-item href="#" icon="person">Members</bk-nav-item>
      <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
    </bk-nav>`, true)}
  </bk-cluster>`,
};

/**
 * A group with a `panel` slot in a horizontal nav is a mega menu: a wide panel with columns of links and a featured card.
 * It opens on hover, click or Enter; Esc closes it. "Products" has `href`: its name is a link, and the chevron opens the panel.
 */
export const MegaMenu: Story = {
  name: "Mega menu",
  parameters: { width: "2xl" },
  render: () => html`<bk-nav orientation="horizontal" label="Site">
    <bk-nav-group label="Products" href="#products">
      <bk-grid slot="panel" min="sm">
        <bk-item-group heading="Build">
          <bk-item href="#forms" description="Fields and validation">Forms</bk-item>
          <bk-item href="#charts" description="Lines, bars and sparklines">Charts</bk-item>
        </bk-item-group>
        <bk-item-group heading="Run">
          <bk-item href="#hosting" description="Deploy from a branch">Hosting</bk-item>
          <bk-item href="#monitoring" description="Uptime and alerts">Monitoring</bk-item>
        </bk-item-group>
        <bk-card heading="New: Workflows" href="#workflows">Automate the steps between your tools.</bk-card>
      </bk-grid>
    </bk-nav-group>
    <bk-nav-group label="Resources">
      <bk-nav-item href="#docs">Documentation</bk-nav-item>
      <bk-nav-item href="#guides">Guides</bk-nav-item>
    </bk-nav-group>
    <bk-nav-item href="#pricing">Pricing</bk-nav-item>
  </bk-nav>`,
};

/** Hover, pressed, focus, current and disabled items. */
export const States: Story = {
  render: () => html`<bk-cluster align="start">
    <bk-nav label="States" class="demo-fw-xs">
      <bk-nav-item href="#a" icon="home">Default</bk-nav-item>
      <bk-nav-item href="#b" icon="inbox" count="4" data-state="hover">Hover</bk-nav-item>
      <bk-nav-item href="#c" icon="star" data-state="active">Pressed</bk-nav-item>
      <bk-nav-item href="#d" icon="search" data-state="focus">Focus (keyboard)</bk-nav-item>
      <bk-nav-item href="#e" icon="folder" count="2" current>Current</bk-nav-item>
      <bk-nav-item href="#f" icon="lock" disabled data-state="hover" data-state-still>Disabled</bk-nav-item>
      <bk-nav-group label="Group" icon="dashboard" collapsible open data-state="focus">
        <bk-nav-item href="#g">Child</bk-nav-item>
      </bk-nav-group>
    </bk-nav>
  </bk-cluster>`,
};
