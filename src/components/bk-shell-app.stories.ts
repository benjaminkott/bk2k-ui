import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-alert.js";
import "./bk-alert-offline.js";
import "./bk-shell-app.js";
import "./bk-avatar.js";
import "./bk-bar.js";
import "./bk-cluster.js";
import "./bk-code.js";
import "./bk-combobox.js";
import "./bk-item.js";
import "./bk-kbd.js";
import "./bk-item-group.js";
import "./bk-logo.js";
import "./bk-stat.js";
import "./bk-text.js";
import "./bk-brand.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-input-text.js";
import "./bk-nav.js";
import "./bk-menu.js";
import "./bk-page-header.js";
import "./bk-progress.js";
import "./bk-split.js";
import "./bk-columns.js";
import "./bk-pane.js";
import "./bk-panel.js";
import "./bk-tree.js";
import "./bk-stack.js";
import "./bk-app-state.js";
import { SCREENS, stage, type Screen } from "../stories/stage.js";

type Content = "page" | "pane" | "split" | "columns";
type Args = {
  screen: Screen;
  content: Content;
  sidebarCollapsed: boolean;
  asideOpen: boolean;
  asideResizable: boolean;
  breakpoint?: string;
  asideBreakpoint?: string;
  /** Not set in a story: only the row of the control uses them. */
  asideWidth?: number;
  navPanelWidth?: number;
  navigationOpen?: boolean;
  navPlacement?: string;
  headerPlacement?: "top" | "sidebar";
  searchOpen?: boolean;
  searchShortcut?: string;
  transitions?: boolean;
  busy?: boolean;
  busyLabel?: string;
};

/** Which regions a story composes; stories differ by composition, not by switches. */
type Parts = { header?: boolean; banner?: boolean | "offline"; footer?: boolean; statusbar?: boolean };

// Story-only app styles: brand, search and content are the app's job, not the shell's.
const brand = (slot: string) => html`<bk-brand slot=${slot} href="#"><bk-logo slot="start" name="Studio" size="sm" decorative></bk-logo>Studio</bk-brand>`;
const search = html`<bk-input-text slot="header" data-header-priority size="sm" type="search" aria-label="Search" placeholder="Search projects, artifacts…"><bk-icon slot="start" name="search"></bk-icon></bk-input-text>`;
const actions = (aside = false) => html`${aside ? html`<bk-button slot="header-end" variant="ghost" icon="info" label="Details" data-aside-toggle></bk-button>` : nothing}
<bk-button slot="header-end" variant="ghost" icon="add" label="New artifact"></bk-button>
<bk-button slot="header-end" variant="ghost" icon="notifications" label="Notifications"></bk-button>
<bk-avatar slot="header-end" name="Alex Rivera" size="sm"></bk-avatar>`;

const mainNav = html`<bk-nav slot="sidebar">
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
    <bk-nav-item href="#" icon="delete">Trash</bk-nav-item>
  </bk-nav-group>
</bk-nav>`;
const footerNav = html`<bk-nav slot="sidebar-footer" label="Account"><bk-nav-item href="#" icon="settings">Settings</bk-nav-item></bk-nav>`;

const cards = [
  { title: "Design review", meta: "Updated 2 hours ago", tone: "success", status: "Published" },
  { title: "Q3 report", meta: "Updated yesterday", tone: "warning", status: "Draft" },
  { title: "Onboarding guide", meta: "Updated 3 days ago", tone: "success", status: "Published" },
  { title: "Pricing concept", meta: "Updated last week", tone: "neutral", status: "Private" },
  { title: "Brand refresh", meta: "Updated 2 weeks ago", tone: "info", status: "In review" },
  { title: "Roadmap 2027", meta: "Updated last month", tone: "neutral", status: "Private" },
] as const;

/** Several years of artifacts: enough to scroll on a desktop screen, so the sticky header and sidebar (and `glass`) show. */
const years = [2026, 2025, 2024, 2023, 2022];
const cardGrid = html`<bk-grid min="md">
  ${years.flatMap((y) => cards.map((c) => (y === 2026 ? c : { ...c, title: `${c.title} ${y}`, meta: "Archived" }))).map((c) => html`<bk-card href="#" heading=${c.title} level="2">
    <bk-chip slot="actions" size="sm" tone=${c.tone}>${c.status}</bk-chip>
    <bk-text variant="small" muted>${c.meta}</bk-text>
  </bk-card>`)}
</bk-grid>`;

const content = html`<bk-stack>
  <bk-page-header heading="Artifacts" description="Everything published from your projects, newest first.">
    <bk-button slot="actions" icon="filter">Filter</bk-button>
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New artifact</bk-button>
  </bk-page-header>
  <bk-grid min="sm">
    ${[["Artifacts", "48"], ["Viewers this week", "1,204"], ["Open comments", "17"]].map(([label, value]) => html`<bk-card><bk-stat label=${label} value=${value}></bk-stat></bk-card>`)}
  </bk-grid>
  ${cardGrid}
</bk-stack>`;

const aside = html`<bk-item-group slot="aside" heading="Activity" level="2">
  <bk-item description="Commented on Q3 report">Sam Okafor</bk-item>
  <bk-item description="Published Design review">Kim Larsen</bk-item>
  <bk-item description="Shared Pricing concept">You</bk-item>
</bk-item-group>`;

/** A pane as the page: the shell becomes a workspace, the page header stays and the cards scroll below it. */
const paneContent = html`<bk-pane>
  <bk-page-header slot="header" heading="Artifacts" description="A bk-pane is the page: this header stays, the cards scroll below it.">
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New artifact</bk-button>
  </bk-page-header>
  ${cardGrid}
</bk-pane>`;

/** A split as the main content: the shell becomes a workspace, the panes scroll inside. */
const splitContent = html`<bk-split sizes="24 76">
  <div class="demo-pad" data-min="xs" tabindex="0" role="region" aria-label="Files">
    <bk-item-group heading="Files" level="2">${["index.html", "styles.css", "app.ts", "README.md", "package.json"].map((f) => html`<bk-item icon="description">${f}</bk-item>`)}</bk-item-group></div>
  <div class="demo-pad" data-min="30%" tabindex="0" role="region" aria-label="Editor"><bk-code variant="plain" line-numbers verbatim>${Array.from({ length: 60 }, (_, i) => `const line${i} = render(${i});`).join("\n")}</bk-code></div>
</bk-split>`;

/** Columns as the main content: a workspace on a wide screen; below the breakpoint they flow and the shell is a page. */
const columnsContent = html`<bk-columns start-width="lg" end-width="md">
  <bk-item-group slot="start" heading="Filters" level="2">${["All artifacts", "Published", "Drafts", "Private", "In review"].map((f) => html`<bk-item icon="filter">${f}</bk-item>`)}</bk-item-group>
  <bk-stack>
    <bk-page-header heading="Artifacts" description="On a narrow screen the columns flow, and the document scrolls."></bk-page-header>
    ${cardGrid}
  </bk-stack>
  <bk-item-group slot="end" heading="Activity" level="2">${Array.from({ length: 12 }, (_, i) => html`<bk-item description="Published a new version">Entry ${i + 1}</bk-item>`)}</bk-item-group>
</bk-columns>`;

const mains: Record<Content, unknown> = { page: content, pane: paneContent, split: splitContent, columns: columnsContent };

const banner = html`<bk-alert slot="banner" banner tone="warning">You see the workspace as <strong>Sam Okafor</strong>. <a href="#">Return to your account</a></bk-alert>`;
const footer = html`<span slot="footer">© 2026 Studio · Imprint · Privacy</span>`;
const player = html`<bk-bar slot="statusbar">
  <bk-button variant="ghost" icon="arrow-forward" label="Play"></bk-button>
  <span><strong>Weekly sync</strong> · Recording</span>
  <bk-progress class="demo-grow demo-w-md" value="38" label="Playback position" hide-label></bk-progress>
  <span slot="end">12:04 / 31:40</span>
</bk-bar>`;
const editorStatus = html`<bk-bar slot="statusbar"><span>main · 2 changes</span><span slot="end">Ln 12, Col 4 · UTF-8 · TypeScript</span></bk-bar>`;

const shell = (a: Args, p: Parts = {}) => {
  const header = p.header ?? true;
  return html`<bk-shell-app ?sidebar-collapsed=${a.sidebarCollapsed} ?aside-open=${a.asideOpen} ?aside-resizable=${a.asideResizable} ?busy=${!!a.busy} breakpoint=${ifDefined(a.breakpoint || undefined)} aside-breakpoint=${ifDefined(a.asideBreakpoint || undefined)} header-placement=${ifDefined(a.headerPlacement)}>
    ${p.banner === "offline" ? html`<bk-alert-offline slot="banner"></bk-alert-offline>` : p.banner ? banner : nothing}
    ${header ? html`${brand("header")}${search}${actions(true)}` : brand("sidebar-header")}
    ${mainNav}${header ? nothing : footerNav}
    ${mains[a.content]}${aside}
    ${p.footer ? footer : nothing}
    ${p.statusbar ? (a.content === "split" ? editorStatus : player) : nothing}
  </bk-shell-app>`;
};

const demo = { table: { category: "demo" } };

const meta = {
  title: "Page/Shell App",
  component: "bk-shell-app",
  parameters: { layout: "fullscreen" },
  args: {
    screen: "full", content: "page", sidebarCollapsed: false, asideOpen: false, asideResizable: false, busy: false,
  },
  argTypes: {
    screen: { ...demo, control: "inline-radio", options: SCREENS, description: "Space the app runs in: the whole preview, a tablet's (820×1180) or a phone's (390×844) size." },
    content: { ...demo, control: "inline-radio", options: ["page", "pane", "split", "columns"], description: "Main content: ordinary content (a page, the document scrolls), a `bk-pane`, a `bk-split` or a `bk-columns` (a workspace)." },
    // Only below the breakpoint, where the menu button opens it: see the Mobile story.
    navigationOpen: { control: false },
    // Only on a phone: see the "Mobile, bottom nav" story.
    navPlacement: { control: false },
    // Only with the region in view: see the "With aside" story and the story of the `nav-panel` slot.
    asideWidth: { control: false },
    navPanelWidth: { control: false },
    // Search and page transitions: see Patterns / Mobile Header.
    searchOpen: { control: false },
    // The shortcut of a header search: see the "Search at the end" story.
    searchShortcut: { control: false },
    transitions: { control: false },
    // The announcement of `busy`: a screen reader reads it, the screen does not show it.
    busyLabel: { control: false },
  },
  render: (a) => stage(shell(a), a.screen),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Every control changes the app on the screen; `screen` shows the breakpoints, `content` page versus workspace. */
export const Playground: Story = {};

/** `sidebar-collapsed`: the sidebar is a rail of icons; each item shows its label in a tooltip. */
export const Collapsed: Story = { args: { sidebarCollapsed: true } };

/** `sidebar-fixed`: a sidebar that never collapses. The shell shows no collapse button, and the items need no icon. Below the breakpoint the sidebar is a drawer. */
export const FixedSidebar: Story = {
  name: "Fixed sidebar",
  render: (a) => stage(html`<bk-shell-app sidebar-fixed>
    ${brand("header")}
    <bk-nav slot="sidebar" label="Project">
      ${["Overview", "Files", "Photos", "Releases"].map((t, i) => html`<bk-nav-item href="#" ?current=${!i}>${t}</bk-nav-item>`)}
    </bk-nav>
    <bk-page-header heading="Overview"><bk-button slot="actions" variant="ghost" icon="more-horiz" label="More"></bk-button></bk-page-header>
  </bk-shell-app>`, a.screen),
};

/** No header content, no header: brand in `sidebar-header`, Settings in `sidebar-footer`, and the shell puts its collapse toggle at the bottom of the sidebar. Below the breakpoint a header with the menu button appears anyway. */
export const NoHeader: Story = { name: "No header", render: (a) => stage(shell(a, { header: false }), a.screen) };

/** Without a header and with a collapsed sidebar: the collapse toggle stays at the bottom of the rail. */
export const NoHeaderCollapsed: Story = { name: "No header, collapsed", args: { sidebarCollapsed: true }, render: (a) => stage(shell(a, { header: false }), a.screen) };

/** A list longer than the sidebar: it shows the current item on load and when another one becomes current. A folded group stands in for an item in it. The buttons play the router. */
export const LongSidebar: Story = {
  name: "Long sidebar",
  render: (a) => {
    const go = (href: string) => (e: Event) => {
      for (const item of (e.currentTarget as HTMLElement).closest("bk-shell-app")!.querySelectorAll<HTMLElement & { current: boolean; href?: string }>("bk-nav-item, bk-nav-group")) item.current = item.href === href;
    };
    const entries = Array.from({ length: 40 }, (_, i) => html`<bk-nav-item href=${`#project-${i + 1}`} icon="folder" ?current=${i === 29}>Project ${i + 1}</bk-nav-item>`);
    return stage(html`<bk-shell-app ?sidebar-collapsed=${a.sidebarCollapsed}>
      ${brand("header")}
      <bk-nav slot="sidebar" label="Projects">${entries}
        <bk-nav-group label="Archive" icon="archive" collapsible><bk-nav-item href="#archived" icon="folder">Old project</bk-nav-item></bk-nav-group>
      </bk-nav>
      <bk-stack>
        <bk-page-header heading="Projects" description="Open one from here: the sidebar shows its entry."></bk-page-header>
        <bk-cluster>
          <bk-button @click=${go("#project-1")}>Project 1</bk-button>
          <bk-button @click=${go("#project-40")}>Project 40</bk-button>
          <bk-button @click=${go("#archived")}>Old project</bk-button>
        </bk-cluster>
      </bk-stack>
    </bk-shell-app>`, a.screen);
  },
};

/** A placed toggle: any element with `data-sidebar-toggle` collapses the rail on wide screens and opens the drawer on narrow ones; the shell then adds none of its own. Here it sits in the sidebar header, next to the brand. */
export const PlacedToggle: Story = {
  name: "Placed toggle",
  render: (a) => stage(html`<bk-shell-app ?sidebar-collapsed=${a.sidebarCollapsed}>
    <bk-bar slot="sidebar-header">${brand("")}<bk-button slot="end" variant="ghost" data-sidebar-toggle></bk-button></bk-bar>
    ${mainNav}${footerNav}${content}
  </bk-shell-app>`, a.screen),
};

/** The footer row of the sidebar: a `<bk-nav>` in `sidebar-footer` with Settings and a menu for the appearance (a `<bk-nav-item>` as the trigger of a `<bk-menu>` of radio items). The shell puts its collapse toggle in the same row: icon and label in a line with the items, only the icon with a tooltip in the rail. */
export const FooterRow: Story = {
  name: "Footer row",
  render: (a) => stage(html`<bk-shell-app ?sidebar-collapsed=${a.sidebarCollapsed}>
    ${brand("sidebar-header")}${mainNav}
    <bk-nav slot="sidebar-footer" label="Account">
      <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
      <bk-menu label="Appearance">
        <bk-nav-item slot="trigger" icon="contrast">Appearance</bk-nav-item>
        <bk-menu-item type="radio" value="system" checked>System</bk-menu-item>
        <bk-menu-item type="radio" value="light">Light</bk-menu-item>
        <bk-menu-item type="radio" value="dark">Dark</bk-menu-item>
      </bk-menu>
    </bk-nav>
    ${content}
  </bk-shell-app>`, a.screen),
};

/** `aside-open` with a `data-aside-toggle` button (the info icon) in the header: a second inset panel. With `aside-resizable` its inner edge drags (or focus it and use ←/→, Home/End; Enter or a double click goes back to the default width). Below `aside-breakpoint` (1200px) it opens as an overlay from the right: see the Tablet story. */
export const WithAside: Story = { name: "With aside", args: { asideOpen: true, asideResizable: true }, render: (a) => stage(shell(a, { footer: true }), a.screen) };

/** A `bk-pane` as the main content makes the shell a workspace: the page header stays in view, the content scrolls below it, the document doesn't scroll. */
export const PaneAsPage: Story = { name: "Workspace: pane as page", args: { content: "pane", asideOpen: true } };

/** A `bk-split` as the main content: the shell fills the screen, the split fills the panel and its panes scroll inside; the status bar stays at the bottom. */
export const Workspace: Story = { name: "Workspace: split", args: { content: "split" }, render: (a) => stage(shell(a, { header: false, statusbar: true }), a.screen) };

/**
 * A `bk-columns` as the main content: on a wide screen the shell is a workspace and each column scrolls on its own.
 * Below the breakpoint of the shell (switch `screen` to phone) the columns flow with the drawer, the shell is a page,
 * the document scrolls and the header stays in view.
 */
export const Columns: Story = { name: "Workspace: columns", args: { content: "columns" } };

/** The folder tree of the module "Artifacts": the navigation panel beside the sidebar. */
const navPanel = html`<bk-panel slot="nav-panel" heading="Folders">
  <bk-button slot="actions" variant="ghost" size="sm" icon="add" label="New folder"></bk-button>
  <bk-tree aria-label="Folders">
    <bk-tree-item label="All artifacts" icon="folder" expanded>
      <bk-tree-item label="Design system" icon="folder" expanded>
        <bk-tree-item label="Tokens" icon="folder"></bk-tree-item>
        <bk-tree-item label="Components" icon="folder-open" current></bk-tree-item>
      </bk-tree-item>
      <bk-tree-item label="Q3 report" icon="folder"></bk-tree-item>
      <bk-tree-item label="Onboarding" icon="folder"></bk-tree-item>
    </bk-tree-item>
  </bk-tree>
</bk-panel>`;

/**
 * A second level of navigation: the sidebar contains the modules, and the `nav-panel` slot the navigation of the current
 * module (here a folder tree). The button with `data-nav-panel-toggle` before the heading hides and shows the column.
 * On a phone the panel is a drawer of its own.
 */
export const NavPanel: Story = {
  name: "Navigation panel",
  render: (a) => stage(html`<bk-shell-app ?sidebar-collapsed=${a.sidebarCollapsed}>
    ${brand("header")}${actions()}${mainNav}${footerNav}${navPanel}
    <bk-pane>
      <bk-page-header slot="header" heading="Components" description="The artifacts of the folder Design system › Components.">
        <bk-button slot="start" variant="ghost" data-nav-panel-toggle></bk-button>
        <bk-button slot="actions" variant="solid" tone="accent" icon="add">New artifact</bk-button>
      </bk-page-header>
      ${cardGrid}
    </bk-pane>
  </bk-shell-app>`, a.screen),
};

/** A `<bk-alert banner>` in `banner`, a player in the `statusbar` and the `footer` closing the panel. */
export const Regions: Story = { name: "All regions", render: (a) => stage(shell(a, { banner: true, statusbar: true, footer: true }), a.screen) };

/** The offline notice by composition: a `<bk-alert-offline>` in the `banner` slot (it shows while the browser is offline; this story sends the event). */
export const OfflineBanner: Story = {
  name: "Offline banner",
  render: (a) => stage(shell(a, { banner: "offline" }), a.screen),
  play: () => { window.dispatchEvent(new Event("offline")); },
};

/** No sidebar: a horizontal `bk-nav` in the `nav` slot, groups as dropdowns. Tokens cap the frame at 1280px and make the header translucent (scroll to see the blur). */
export const TopNav: Story = {
  name: "Top nav",
  render: () => stage(html`<bk-shell-app style="--bk-app-frame-width: 1280px; --bk-app-header-bg: var(--bk-surface-glass); --bk-app-header-backdrop: var(--bk-glass)">
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal">
      <bk-nav-item href="#" current>Overview</bk-nav-item>
      <bk-nav-item href="#" count="12">Inbox</bk-nav-item>
      <bk-nav-group label="Projects">
        <bk-nav-item href="#" icon="folder">Design system</bk-nav-item>
        <bk-nav-item href="#" icon="folder" count="3">Q3 report</bk-nav-item>
        <bk-nav-item href="#" icon="folder">Onboarding</bk-nav-item>
      </bk-nav-group>
      <bk-nav-item href="#">Members</bk-nav-item>
    </bk-nav>
    ${actions()}
    ${content}
  </bk-shell-app>`),
};

/** `--bk-app-nav-align: center` (a global knob; here on the shell to show it): the nav stands in the middle of the header, the brand at the start, the actions at the end. Make the window narrower: when the brand or the actions would touch the nav, the nav follows the brand again, and then it moves into the drawer. */
export const CentredNav: Story = {
  name: "Centred nav",
  render: (a) => stage(html`<bk-shell-app style="--bk-app-nav-align: center">
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal">
      <bk-nav-item href="#" current>Overview</bk-nav-item>
      <bk-nav-item href="#">Pricing</bk-nav-item>
      <bk-nav-group label="Resources">
        <bk-nav-item href="#" icon="description">Docs</bk-nav-item>
        <bk-nav-item href="#" icon="schedule">Changelog</bk-nav-item>
      </bk-nav-group>
      <bk-nav-item href="#">Contact</bk-nav-item>
    </bk-nav>
    ${actions()}
    ${content}
  </bk-shell-app>`, a.screen),
};

/** `nav-placement="below"`: the nav of an app with many entries is a second row of the header, under the brand, the search and the actions. The sticky header holds both rows. When the nav does not fit its row, it moves into the drawer. */
export const NavBelow: Story = {
  name: "Nav below the header",
  render: (a) => stage(html`<bk-shell-app nav-placement="below">
    ${brand("header")}
    <bk-input-text slot="header" data-header-search size="sm" type="search" aria-label="Search" placeholder="Search projects, artifacts…"><bk-icon slot="start" name="search"></bk-icon></bk-input-text>
    <bk-nav slot="nav" orientation="horizontal">
      <bk-nav-item href="#" current>Overview</bk-nav-item>
      <bk-nav-item href="#" count="12">Inbox</bk-nav-item>
      <bk-nav-item href="#">Artifacts</bk-nav-item>
      <bk-nav-divider></bk-nav-divider>
      <bk-nav-group label="Projects">
        <bk-nav-item href="#" icon="folder">Design system</bk-nav-item>
        <bk-nav-item href="#" icon="folder" count="3">Q3 report</bk-nav-item>
        <bk-nav-item href="#" icon="folder">Onboarding</bk-nav-item>
      </bk-nav-group>
      <bk-nav-group label="Explore">
        <bk-grid slot="panel" min="sm">
          <bk-item href="#" icon="star" description="What the team likes">Favourites</bk-item>
          <bk-item href="#" icon="schedule" description="Opened in the last days">Recent</bk-item>
          <bk-item href="#" icon="person" description="People in the workspace">Members</bk-item>
        </bk-grid>
      </bk-nav-group>
      <bk-nav-divider></bk-nav-divider>
      <bk-nav-item href="#">Reports</bk-nav-item>
      <bk-nav-item href="#">Members</bk-nav-item>
      <bk-nav-item href="#">Settings</bk-nav-item>
    </bk-nav>
    ${actions()}
    ${content}
  </bk-shell-app>`, a.screen),
};

/** A search at the end of the header: the field stands in `header-end`, before the actions. On a wide screen it gets narrower first when the header has no room. On a phone (the screen control) it is an icon first in the end region. Mod+K (⌘K on a Mac) moves the focus into it; `<bk-kbd slot="end" shortcut="header-search">` shows the keys. The field is a `bk-combobox type="search"`: suggestions, no chevron. */
export const SearchAtTheEnd: Story = {
  name: "Search at the end",
  render: (a) => stage(html`<bk-shell-app>
    ${brand("header")}
    <bk-combobox slot="header-end" data-header-search type="search" size="sm" aria-label="Search" placeholder="Search projects, artifacts…">
      <bk-kbd slot="end" size="sm" shortcut="header-search"></bk-kbd>
      <option value="design">Design system</option><option value="q3">Q3 report</option><option value="onboarding">Onboarding</option>
    </bk-combobox>
    ${actions()}
    ${mainNav}
    ${content}
  </bk-shell-app>`, a.screen),
};

/**
 * A long text at the end of the header: `bk-text overflow="ellipsis"` gets shorter before the brand and the buttons. The header
 * is a size container, so a button with `collapse` shows only its icon in a narrow header. Switch `screen` to compare.
 */
export const HeaderText: Story = {
  name: "Header: long text and collapse",
  args: { screen: "phone" },
  render: (a) => stage(html`<bk-shell-app>${brand("header")}
    <bk-text slot="header-end" variant="small" muted overflow="ellipsis">backoffice.example.com · 192.0.2.10:8080 · updated at 14:02:11</bk-text>
    <bk-button slot="header-end" variant="outline" icon="add" collapse="sm" label="New artifact">New artifact</bk-button>
    ${content}
  </bk-shell-app>`, a.screen),
};

/**
 * `header-placement="sidebar"`: the brand and the search are at the top of the sidebar, and there is no header row. The
 * search field takes the full width of the sidebar. Collapse the sidebar (`sidebarCollapsed`): the rail shows a search icon,
 * and the icon or Mod+K (⌘K on a Mac) expands the sidebar and moves the focus into the field. On a phone (the screen
 * control) the same elements form the header with the menu button and the search icon.
 */
export const HeaderInSidebar: Story = {
  name: "Header in the sidebar",
  render: (a) => stage(html`<bk-shell-app header-placement="sidebar" ?sidebar-collapsed=${a.sidebarCollapsed}>
    ${brand("header")}
    <bk-input-text slot="header" data-header-search type="search" aria-label="Search" placeholder="Search…">
      <bk-icon slot="start" name="search"></bk-icon>
      <bk-kbd slot="end" size="sm" shortcut="header-search"></bk-kbd>
    </bk-input-text>
    <bk-button slot="header-end" variant="ghost" icon="notifications" label="Notifications"></bk-button>
    ${mainNav}${footerNav}
    ${content}
  </bk-shell-app>`, a.screen),
};

/** The frame of a public site: a top nav and no sidebar; the nav moves into the drawer on a phone. */
export const Site: Story = {
  render: (a) => stage(html`<bk-shell-app>
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal">
      <bk-nav-item href="#" current>Product</bk-nav-item>
      <bk-nav-item href="#">Pricing</bk-nav-item>
      <bk-nav-item href="#">Docs</bk-nav-item>
    </bk-nav>
    <bk-button slot="header-end" variant="solid" tone="accent">Sign in</bk-button>
    ${content}
    ${footer}
  </bk-shell-app>`, a.screen),
};

/**
 * `busy` while the app loads the next page: `<main>` is `aria-busy` at once, and a thin bar moves along the top edge.
 * The bar waits for `--bk-loading-delay` and stays at least `--bk-loading-min`. Choose a link of the page header:
 * the story keeps the shell busy for two seconds.
 */
export const Busy: Story = {
  name: "Loading a page",
  render: (a) => {
    const load = (e: Event) => {
      e.preventDefault();
      const shell = (e.currentTarget as HTMLElement).closest("bk-shell-app")!;
      shell.busy = true;
      setTimeout(() => (shell.busy = false), 2000);
    };
    return stage(html`<bk-shell-app>
      ${brand("header")}${actions(true)}${mainNav}
      <bk-stack>
        <bk-page-header heading="Artifacts" description="Open the next page: the bar at the top shows that it loads.">
          <bk-button slot="actions" href="#" @click=${load}>Next page</bk-button>
        </bk-page-header>
        ${cardGrid}
      </bk-stack>
    </bk-shell-app>`, a.screen);
  },
};

/** 820px wide: below `breakpoint` the sidebar is a drawer behind the menu button, below `aside-breakpoint` the aside an overlay (the info icon opens it). */
export const Tablet: Story = { args: { screen: "tablet", asideOpen: true } };

/** The shell measures its own width: on a 390px phone the sidebar becomes a drawer behind the menu button. */
export const Mobile: Story = { args: { screen: "phone" } };

/** Top-nav app on a phone: the horizontal nav moves into the drawer (vertical), together with the `drawer` slot. */
export const MobileTopNav: Story = {
  name: "Mobile, top nav",
  render: () => stage(html`<bk-shell-app>
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal">
      <bk-nav-item href="#" icon="home" current>Overview</bk-nav-item>
      <bk-nav-item href="#" icon="inbox" count="12">Inbox</bk-nav-item>
      <bk-nav-group label="Projects" icon="folder" collapsible open>
        <bk-nav-item href="#">Design system</bk-nav-item>
        <bk-nav-item href="#">Q3 report</bk-nav-item>
      </bk-nav-group>
    </bk-nav>
    <bk-nav slot="drawer" label="Account"><bk-nav-item href="#" icon="settings">Settings</bk-nav-item><bk-nav-item href="#" icon="logout">Sign out</bk-nav-item></bk-nav>
    ${actions()}
    ${content}
  </bk-shell-app>`, "phone"),
};

/** `nav-placement="bottom"`: on a phone the `nav` becomes a bar at the bottom (icon over label); the menu button still opens the drawer with the rest. Wide screens keep the nav in the header. */
export const MobileBottomNav: Story = {
  name: "Mobile, bottom nav",
  render: () => stage(html`<bk-shell-app nav-placement="bottom">
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal">
      <bk-nav-item href="#" icon="home" current>Home</bk-nav-item>
      <bk-nav-item href="#" icon="inbox" count="3">Inbox</bk-nav-item>
      <bk-nav-item href="#" icon="folder">Projects</bk-nav-item>
      <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
    </bk-nav>
    <bk-nav slot="drawer" label="Account"><bk-nav-item href="#" icon="settings">Preferences</bk-nav-item><bk-nav-item href="#" icon="logout">Sign out</bk-nav-item></bk-nav>
    ${actions()}
    ${content}
  </bk-shell-app>`, "phone"),
};

/** Inside a `bk-app-state`: collapse the sidebar or toggle the details panel and reload; both come back from the app's state (entries `app-shell:shell` and `app-shell:shell.aside`, stored as `bk:bk-storybook:…`). */
export const Persisted: Story = {
  name: "Persisted state",
  render: () => stage(html`<bk-app-state storage-key="bk-storybook"><bk-shell-app persist-key="shell">${brand("header")}${actions(true)}${mainNav}${aside}
    <bk-page-header heading="Remembered" description="Collapse the sidebar or toggle the details panel and reload: both come back from the app state."></bk-page-header>
  </bk-shell-app></bk-app-state>`),
};
