import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-alert.js";
import "./bk-alert-offline.js";
import "./bk-shell-app.js";
import "./bk-avatar.js";
import "./bk-brand.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-input-text.js";
import "./bk-nav.js";
import "./bk-page-header.js";
import "./bk-progress.js";
import "./bk-split.js";
import "./bk-pane.js";
import "./bk-stack.js";
import "./bk-app-state.js";
import { SCREENS, stage, type Screen } from "../stories/stage.js";

type Content = "page" | "pane" | "split";
type Args = {
  screen: Screen;
  content: Content;
  sidebarCollapsed: boolean;
  asideOpen: boolean;
  asideResizable: boolean;
  breakpoint: number;
  asideBreakpoint: number;
  navigationOpen?: boolean;
  navPlacement?: string;
  searchOpen?: boolean;
  transitions?: boolean;
};

/** Which regions a story composes; stories differ by composition, not by switches. */
type Parts = { header?: boolean; banner?: boolean | "offline"; footer?: boolean; statusbar?: boolean };

// Story-only app styles: brand, search and content are the app's job, not the shell's.
const appCss = html`<style>
  .demo-logo { flex: none; display: grid; place-items: center; width: 26px; height: 26px; border-radius: var(--bk-radius-sm); background: var(--bk-accent-solid); color: var(--bk-on-accent); font-size: var(--bk-text-sm); font-weight: var(--bk-weight-semibold); }
  .demo-search { flex: 0 1 360px; min-inline-size: var(--bk-measure-min); margin-inline-start: var(--bk-space-6); }
  .demo-actions { display: flex; align-items: center; gap: var(--bk-space-1); }
  .demo-actions bk-avatar { margin-inline-start: var(--bk-space-2); }
  .demo-stat { font-size: var(--bk-text-2xl); font-weight: var(--bk-weight-semibold); color: var(--bk-text); }
  .demo-muted { color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
  .demo-row { display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-2); }
  .demo-row-fill { inline-size: 100%; }
  .demo-link-inherit { color: inherit; }
  .demo-list { display: grid; gap: var(--bk-space-3); margin: 0; padding: 0; list-style: none; font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
  .demo-list strong { color: var(--bk-text); font-weight: var(--bk-weight-medium); }
  .demo-aside-title { margin: 0 0 var(--bk-space-4); font-size: var(--bk-text-md); font-weight: var(--bk-weight-semibold); color: var(--bk-text); }
  .demo-pane { padding: var(--bk-space-4); font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
  .demo-pane h2 { margin: 0 0 var(--bk-space-3); font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); color: var(--bk-text-muted); }
  .demo-code { margin: 0; padding: var(--bk-space-4); font: var(--bk-text-sm) / 1.7 var(--bk-font-mono); color: var(--bk-text); white-space: pre; }
  .demo-player { display: flex; align-items: center; gap: var(--bk-space-3); width: 100%; }
  .demo-player bk-progress { flex: 1; max-width: 420px; }
  .demo-player bk-progress::part(label) { display: none; }
  .demo-player strong { color: var(--bk-text); font-weight: var(--bk-weight-medium); }
</style>`;

const brand = (slot: string) => html`<bk-brand slot=${slot} href="#"><span slot="start" class="demo-logo" aria-hidden="true">B</span>Studio</bk-brand>`;
const search = html`<bk-input-text slot="header" class="demo-search" data-header-priority size="sm" type="search" aria-label="Search" placeholder="Search projects, artifacts…"><bk-icon slot="start" name="search"></bk-icon></bk-input-text>`;
const actions = (aside = false) => html`<div slot="header-end" class="demo-actions">
  ${aside ? html`<bk-button variant="ghost" icon="info" label="Details" data-aside-toggle></bk-button>` : nothing}
  <bk-button variant="ghost" icon="add" label="New artifact"></bk-button>
  <bk-button variant="ghost" icon="notifications" label="Notifications"></bk-button>
  <bk-avatar name="Alex Rivera" size="sm"></bk-avatar>
</div>`;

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
const cardGrid = html`<bk-grid min="240px">
  ${years.flatMap((y) => cards.map((c) => (y === 2026 ? c : { ...c, title: `${c.title} ${y}`, meta: "Archived" }))).map((c) => html`<bk-card href="#">
    <div slot="header" class="demo-row"><strong>${c.title}</strong><bk-chip size="sm" tone=${c.tone}>${c.status}</bk-chip></div>
    <span class="demo-muted">${c.meta}</span>
  </bk-card>`)}
</bk-grid>`;

const content = html`<bk-stack>
  <bk-page-header heading="Artifacts" description="Everything published from your projects, newest first.">
    <bk-button slot="actions" icon="filter">Filter</bk-button>
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New artifact</bk-button>
  </bk-page-header>
  <bk-grid min="200px">
    ${[["Artifacts", "48"], ["Viewers this week", "1,204"], ["Open comments", "17"]].map(([label, value]) => html`<bk-card>
      <div class="demo-muted">${label}</div><div class="demo-stat">${value}</div></bk-card>`)}
  </bk-grid>
  ${cardGrid}
</bk-stack>`;

const aside = html`<div slot="aside">
  <h2 class="demo-aside-title">Activity</h2>
  <ul class="demo-list">
    <li><strong>Anna</strong> commented on Q3 report</li>
    <li><strong>Jonas</strong> published Design review</li>
    <li><strong>You</strong> shared Pricing concept</li>
  </ul>
</div>`;

/** A pane as the page: the shell becomes a workspace, the page header stays and the cards scroll below it. */
const paneContent = html`<bk-pane>
  <bk-page-header slot="header" heading="Artifacts" description="A bk-pane is the page: this header stays, the cards scroll below it.">
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New artifact</bk-button>
  </bk-page-header>
  ${cardGrid}
</bk-pane>`;

/** A split as the main content: the shell becomes a workspace, the panes scroll inside. */
const splitContent = html`<bk-split sizes="24 76">
  <div class="demo-pane" data-min="180" tabindex="0" role="region" aria-label="Files"><h2>Files</h2>
    <ul class="demo-list">${["index.html", "styles.css", "app.ts", "README.md", "package.json"].map((f) => html`<li>${f}</li>`)}</ul></div>
  <div data-min="30%" tabindex="0" role="region" aria-label="Editor"><pre class="demo-code">${Array.from({ length: 60 }, (_, i) => `${String(i + 1).padStart(3)}  const line${i} = render(${i});`).join("\n")}</pre></div>
</bk-split>`;

const mains: Record<Content, unknown> = { page: content, pane: paneContent, split: splitContent };

const banner = html`<bk-alert slot="banner" banner tone="warning">You are viewing the workspace as <strong>Anna Becker</strong>. <a href="#" class="demo-link-inherit">Stop impersonating</a></bk-alert>`;
const footer = html`<span slot="footer">© 2026 Studio · Imprint · Privacy</span>`;
const player = html`<div slot="statusbar" class="demo-player">
  <bk-button variant="ghost" icon="arrow-forward" label="Play"></bk-button>
  <span><strong>Weekly sync</strong> · Recording</span>
  <bk-progress value="38" label="Playback position"></bk-progress>
  <span>12:04 / 31:40</span>
</div>`;
const editorStatus = html`<div slot="statusbar" class="demo-row demo-row-fill"><span>main · 2 changes</span><span>Ln 12, Col 4 · UTF-8 · TypeScript</span></div>`;

const shell = (a: Args, p: Parts = {}) => {
  const header = p.header ?? true;
  return html`${appCss}
  <bk-shell-app ?sidebar-collapsed=${a.sidebarCollapsed} ?aside-open=${a.asideOpen} ?aside-resizable=${a.asideResizable} breakpoint=${a.breakpoint} aside-breakpoint=${a.asideBreakpoint}>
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
    screen: "full", content: "page", sidebarCollapsed: false, asideOpen: false, asideResizable: false, breakpoint: 900, asideBreakpoint: 1200,
  },
  argTypes: {
    screen: { ...demo, control: "inline-radio", options: SCREENS, description: "Space the app runs in: the whole preview, a tablet's (820×1180) or a phone's (390×844) size." },
    content: { ...demo, control: "inline-radio", options: ["page", "pane", "split"], description: "Main content: ordinary content (a page, the document scrolls), a `bk-pane` or a `bk-split` (a workspace)." },
    // Only below the breakpoint, where the menu button opens it: see the Mobile story.
    navigationOpen: { control: false },
    // Only on a phone: see the "Mobile, bottom nav" story.
    navPlacement: { control: false },
    // Search and page transitions: see Patterns / Mobile Header.
    searchOpen: { control: false },
    transitions: { control: false },
  },
  render: (a) => stage(shell(a), a.screen),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Every control changes the app on the screen; `screen` shows the breakpoints, `content` page versus workspace. */
export const Playground: Story = {};

export const Collapsed: Story = { args: { sidebarCollapsed: true } };

/** No header content, no header: brand in `sidebar-header`, Settings in `sidebar-footer`, and the shell puts its collapse toggle at the bottom of the sidebar. Below the breakpoint a header with the menu button appears anyway. */
export const NoHeader: Story = { name: "No header", render: (a) => stage(shell(a, { header: false }), a.screen) };

export const NoHeaderCollapsed: Story = { name: "No header, collapsed", args: { sidebarCollapsed: true }, render: (a) => stage(shell(a, { header: false }), a.screen) };

/** A placed toggle: any element with `data-sidebar-toggle` collapses the rail on wide screens and opens the drawer on narrow ones; the shell then adds none of its own. Here it sits in the sidebar header, next to the brand. */
export const PlacedToggle: Story = {
  name: "Placed toggle",
  render: (a) => stage(html`${appCss}<bk-shell-app ?sidebar-collapsed=${a.sidebarCollapsed}>
    <div slot="sidebar-header" class="demo-row demo-row-fill">${brand("")}<bk-button variant="ghost" data-sidebar-toggle></bk-button></div>
    ${mainNav}${footerNav}${content}
  </bk-shell-app>`, a.screen),
};

/** `aside-open` with a `data-aside-toggle` button (the info icon) in the header: a second inset panel. With `aside-resizable` its inner edge drags (or focus it and use ←/→, Home/End; Enter or a double click goes back to the default width). Below `aside-breakpoint` (1200px) it opens as an overlay from the right: see the Tablet story. */
export const WithAside: Story = { name: "With aside", args: { asideOpen: true, asideResizable: true }, render: (a) => stage(shell(a, { footer: true }), a.screen) };

/** A `bk-pane` as the main content makes the shell a workspace: the page header stays in view, the content scrolls below it, the document doesn't scroll. */
export const PaneAsPage: Story = { name: "Workspace: pane as page", args: { content: "pane", asideOpen: true } };

/** A `bk-split` as the main content: the shell fills the screen, the split fills the panel and its panes scroll inside; the status bar stays at the bottom. */
export const Workspace: Story = { name: "Workspace: split", args: { content: "split" }, render: (a) => stage(shell(a, { header: false, statusbar: true }), a.screen) };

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
  render: () => stage(html`${appCss}<bk-shell-app style="--bk-app-frame-width: 1280px; --bk-app-header-bg: var(--bk-surface-glass); --bk-app-header-backdrop: var(--bk-glass)">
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

/** The frame of a public site: a top nav and no sidebar; the nav moves into the drawer on a phone. */
export const Site: Story = {
  render: (a) => stage(html`${appCss}<bk-shell-app>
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

/** 820px wide: below `breakpoint` the sidebar is a drawer behind the menu button, below `aside-breakpoint` the aside an overlay (the info icon opens it). */
export const Tablet: Story = { args: { screen: "tablet", asideOpen: true } };

/** The shell measures its own width: on a 390px phone the sidebar becomes a drawer behind the menu button. */
export const Mobile: Story = { args: { screen: "phone" } };

/** Top-nav app on a phone: the horizontal nav moves into the drawer (vertical), together with the `drawer` slot. */
export const MobileTopNav: Story = {
  name: "Mobile, top nav",
  render: () => stage(html`${appCss}<bk-shell-app>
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
  render: () => stage(html`${appCss}<bk-shell-app nav-placement="bottom">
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
  render: () => stage(html`${appCss}<bk-app-state storage-key="bk-storybook"><bk-shell-app persist-key="shell">${brand("header")}${actions(true)}${mainNav}${aside}
    <bk-page-header heading="Remembered" description="Collapse the sidebar or toggle the details panel and reload: both come back from the app state."></bk-page-header>
  </bk-shell-app></bk-app-state>`),
};
