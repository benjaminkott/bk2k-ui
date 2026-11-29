import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-icon.js";
import "./bk-input-text.js";
import "./bk-panel.js";
import "./bk-split.js";
import "./bk-grid.js";
import "./bk-surface.js";
import "./bk-pane.js";
import "./bk-stack.js";

type Args = { heading: string; description: string; density: string; tone: string; collapsible: boolean; collapsed: boolean; side: string };

const css = html`<style>
  .panel-demo { height: 420px; overflow: hidden; }
  .panel-demo.wide { height: 520px; }
  .panel-demo.short { height: 260px; }
  .panel-demo.auto { height: auto; }
  .panel-demo .grow { flex: 1; }
  .panel-demo bk-split { height: 100%; }
  .muted { margin: 0 0 var(--bk-space-3); color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
  .rows { display: grid; gap: var(--bk-space-1); margin: 0; padding: 0; list-style: none; }
  .rows li {
    display: flex; align-items: center; gap: var(--bk-space-3); padding: var(--bk-space-2) var(--bk-space-3);
    border: 1px solid var(--bk-line); border-radius: var(--bk-radius-md); background: var(--bk-surface);
    font-size: var(--bk-text-sm); color: var(--bk-text);
  }
  .rows li.on { border-color: var(--bk-accent-solid); box-shadow: 0 0 0 2px var(--bk-accent-soft); }
  .rows li bk-icon { color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-sm); }
  .rows li span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rows small { color: var(--bk-text-muted); font-size: var(--bk-text-xs); }
  .stage { display: grid; gap: var(--bk-space-4); padding: var(--bk-space-2); }
  .stage.padded { padding: var(--bk-space-4); }
  .stage .hero { min-height: 160px; border-radius: var(--bk-radius-lg); background: var(--bk-surface-2); display: grid; place-items: center; color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
  .stage .cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--bk-space-3); }
  .stage .cols div { min-height: 90px; border-radius: var(--bk-radius-md); background: var(--bk-surface-2); }
  .stage p { margin: 0; color: var(--bk-text-muted); font-size: var(--bk-text-sm); line-height: var(--bk-leading); }
  .tiles bk-surface { display: grid; gap: var(--bk-space-1); font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
  .tiles b { overflow-wrap: anywhere; color: var(--bk-text); font-weight: var(--bk-weight-medium); font-size: var(--bk-text-sm); }
  .side-demo { display: flex; height: 360px; overflow: hidden; }
  .side-demo > bk-panel:first-child { width: 280px; flex: none; border-inline-end: 1px solid var(--bk-line); --bk-panel-bg: var(--bk-surface-2); }
  .side-demo .main { flex: 1; padding: var(--bk-space-6); color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
</style>`;

const elements = ["Hero", "Text & image", "Feature grid", "Testimonials", "Pricing table", "FAQ", "Call to action", "Logo wall", "Footer"];

const rows = (n = elements.length, selected = 1) => html`<ul class="rows">${elements.slice(0, n).map((e, i) => html`<li class=${i === selected ? "on" : ""}>
  <bk-icon name="dashboard"></bk-icon><span>${e}</span><small>${i + 1}</small></li>`)}</ul>`;

const meta = {
  title: "Containers/Panel",
  component: "bk-panel",
  args: { heading: "Content", description: "9 elements on this page", density: "default", tone: "", collapsible: false, collapsed: false, side: "start" },
  argTypes: {
    density: { control: "inline-radio", options: ["compact", "default", "comfortable"] },
    side: { control: "inline-radio", options: ["start", "end"] },
    tone: { control: "select", options: ["", "neutral", "accent", "info", "success", "warning", "danger", "attention"] },
  },
  parameters: { docs: { story: { height: "460px" } } },
  render: (a) => html`${css}<bk-surface class="panel-demo demo-w-md" layer="base" bordered padding="0">
    <bk-panel heading=${a.heading} description=${a.description} density=${a.density} tone=${a.tone || nothing} ?collapsible=${a.collapsible} ?collapsed=${a.collapsed} side=${a.side}>
      <bk-button variant="ghost" slot="actions" size="sm" icon="add" label="Add element"></bk-button>
      <bk-button variant="ghost" slot="actions" size="sm" icon="more-horiz" label="More"></bk-button>
      ${rows()}
    </bk-panel>
  </bk-surface>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `tone` tints the header: the panel's meaning is in its head (a session that waits for you, a failed job). */
export const Tones: Story = {
  render: () => html`${css}<bk-grid cols="3">
    ${(["attention", "danger", "success"] as const).map((t) => html`<bk-surface class="panel-demo short" layer="base" bordered padding="0">
      <bk-panel heading=${`Tone: ${t}`} description="The header carries the tint" tone=${t}>
        <bk-button variant="ghost" slot="actions" size="sm" icon="more-horiz" label="More"></bk-button>
        ${rows(3)}
      </bk-panel>
    </bk-surface>`)}
  </bk-grid>`,
};

export const ToolbarAndFooter: Story = {
  name: "Toolbar and footer",
  render: () => html`${css}<bk-surface class="panel-demo demo-w-md" layer="base" bordered padding="0">
    <bk-panel heading="Element library" description="Drag an element onto the page">
      <bk-button variant="ghost" slot="actions" size="sm" icon="filter" label="Filter"></bk-button>
      <bk-input-text slot="toolbar" size="sm" icon="search" placeholder="Search elements" label="" aria-label="Search elements" class="grow"></bk-input-text>
      <bk-grid class="tiles" cols="2">${elements.map((e) => html`<bk-surface layer="base" bordered padding="3" radius="md"><b>${e}</b>Section · 2 variants</bk-surface>`)}</bk-grid>
      <bk-bar slot="footer">
        <bk-button variant="ghost" size="sm">Reset</bk-button>
        <bk-button slot="end" size="sm">Cancel</bk-button><bk-button slot="end" size="sm" variant="solid" tone="accent">Insert</bk-button>
      </bk-bar>
    </bk-panel>
  </bk-surface>`,
};

export const Compact: Story = {
  args: { density: "compact", heading: "Outline", description: "" },
};

/** A studio layout in three columns: content list | preview | element library, with collapsible side strips. */
export const Workspace: Story = {
  name: "Workspace in bk-split (collapsible strips)",
  parameters: {
    layout: "padded",
    docs: { description: { story: "Three panels in a `<bk-split>`. The side panels are `collapsible`: collapsing turns them into a 44px strip with the heading written vertically, and the preview gets the room. Click the strip (or its button) to expand; dragging the divider of a collapsed panel open expands it too." } },
  },
  render: () => html`${css}<bk-surface class="panel-demo wide" layer="base" bordered padding="0">
    <bk-split sizes="24 48 28">
      <bk-panel heading="Content" description="Home · 9 elements" collapsible density="compact" data-min="220">
        <bk-button variant="ghost" slot="actions" size="sm" icon="add" label="Add element"></bk-button>
        ${rows()}
      </bk-panel>
      <bk-panel heading="Preview" description="Desktop · 1280px" density="compact" data-min="320">
        <bk-chip slot="actions" size="sm" tone="success">Saved</bk-chip>
        <bk-button variant="ghost" slot="actions" size="sm" icon="external" label="Open in new tab"></bk-button>
        <div class="stage">
          <div class="hero">Hero</div>
          <p>Every column scrolls on its own; the footer of a panel stays in view.</p>
          <div class="cols"><div></div><div></div><div></div></div>
          <div class="hero">Text &amp; image</div>
        </div>
      </bk-panel>
      <bk-panel heading="Library" description="Drag onto the page" collapsible side="end" density="compact" data-min="240">
        <bk-input-text slot="toolbar" size="sm" icon="search" placeholder="Search" aria-label="Search the library" class="grow"></bk-input-text>
        <bk-grid class="tiles" cols="2">${elements.map((e) => html`<bk-surface layer="base" bordered padding="3" radius="md"><b>${e}</b>2 variants</bk-surface>`)}</bk-grid>
      </bk-panel>
    </bk-split>
  </bk-surface>`,
};

export const CollapsedStrips: Story = {
  name: "Collapsed strips",
  render: () => html`${css}<bk-surface class="panel-demo wide" layer="base" bordered padding="0">
    <bk-split sizes="24 48 28">
      <bk-panel heading="Content" collapsible collapsed density="compact" data-min="220">${rows()}</bk-panel>
      <bk-panel heading="Preview" description="Desktop · 1280px"><div class="stage"><div class="hero">Hero</div><div class="cols"><div></div><div></div><div></div></div></div></bk-panel>
      <bk-panel heading="Library" collapsible collapsed side="end" density="compact" data-min="240"><bk-grid class="tiles" cols="2">${elements.map((e) => html`<bk-surface layer="base" bordered padding="3" radius="md"><b>${e}</b>2 variants</bk-surface>`)}</bk-grid></bk-panel>
    </bk-split>
  </bk-surface>`,
};

/**
 * A split that is too narrow for the minimum sizes (`data-min`) of its panes: the first collapsible
 * panel gives way by itself and comes back when there is room. A panel that you open stays open,
 * and the next panel gives way to it.
 */
export const GivesWay: Story = {
  name: "Gives way in a narrow split",
  parameters: { width: "xl" },
  render: () => html`${css}<bk-surface class="panel-demo wide" layer="base" bordered padding="0">
    <bk-split sizes="24 48 28">
      <bk-panel heading="Content" description="Home · 9 elements" collapsible density="compact" data-min="220">${rows()}</bk-panel>
      <bk-panel heading="Preview" description="Desktop · 1280px" density="compact" data-min="320">
        <div class="stage"><div class="hero">Hero</div><div class="cols"><div></div><div></div><div></div></div></div>
      </bk-panel>
      <bk-panel heading="Library" description="Drag onto the page" collapsible side="end" density="compact" data-min="240">
        <bk-grid class="tiles" cols="2">${elements.map((e) => html`<bk-surface layer="base" bordered padding="3" radius="md"><b>${e}</b>2 variants</bk-surface>`)}</bk-grid>
      </bk-panel>
    </bk-split>
  </bk-surface>`,
};

export const SideColumn: Story = {
  name: "Side column (flex)",
  parameters: { docs: { description: { story: "Outside a split, a collapsed panel becomes as narrow as its strip (`--bk-panel-strip-width`)." } } },
  render: () => html`${css}<bk-surface class="side-demo" layer="base" bordered padding="0">
    <bk-panel heading="Filters" collapsible density="compact">
      <p class="muted">Collapse me: the main area takes the room.</p>${rows(5, -1)}
    </bk-panel>
    <div class="main">Main area</div>
  </bk-surface>`,
};

/** A `<bk-split>` (or `<bk-columns>`, `<bk-pane>`, a child with `flex: 1`) fills the body edge to edge and scrolls inside: no body padding, no scrollbar gutter. */
export const Filling: Story = {
  render: () => html`${css}<bk-surface class="panel-demo" layer="base" bordered padding="0">
    <bk-panel heading="Session" description="A log beside its details">
      <bk-split sizes="2 1">
        <bk-pane label="Log"><bk-stack class="stage padded"><p>Every column scrolls on its own.</p>${rows()}</bk-stack></bk-pane>
        <bk-pane label="Details"><bk-stack class="stage padded">${rows(4, -1)}</bk-stack></bk-pane>
      </bk-split>
    </bk-panel>
  </bk-surface>`,
};

/** `busy` covers the panel with a veil and a spinner and blocks it while its data reloads. */
export const Busy: Story = {
  parameters: { width: "sm" },
  render: () => html`${css}<bk-surface class="panel-demo auto" layer="base" bordered padding="0">
    <bk-panel heading="Orders" description="128 matches">
    <bk-stack>
      <span>Rows stay in view while they reload.</span>
      <bk-button @click=${(e: Event) => {
        const panel = (e.currentTarget as HTMLElement).closest("bk-panel")!;
        panel.busy = true;
        setTimeout(() => { panel.busy = false; }, 2000);
      }}>Reload</bk-button>
    </bk-stack>
  </bk-panel>
  </bk-surface>`,
};

export const States: Story = {
  render: () => html`${css}<bk-grid cols="3">
    ${(["compact", "default", "comfortable"] as const).map((d) => html`<bk-surface class="panel-demo short" layer="base" bordered padding="0">
      <bk-panel heading=${`Density: ${d}`} description="Toggle has hover / focus" density=${d} collapsible>
        <bk-button variant="ghost" slot="actions" size="sm" icon="add" label="Add element" data-state=${d === "default" ? "hover" : d === "comfortable" ? "focus" : "active"}></bk-button>
        ${rows(3)}
      </bk-panel>
    </bk-surface>`)}
  </bk-grid>`,
};

/** `persist-key` keeps the collapsed state (localStorage `bk:panel:<key>`); `toggle` is a non-bubbling ToggleEvent. */
export const Persisted: Story = {
  render: () => html`${css}<bk-surface class="side-demo" layer="base" bordered padding="0">
    <bk-panel heading="Outline" collapsible persist-key="storybook-panel" @toggle=${(e: ToggleEvent) => console.info("panel toggle", e.newState)}>${rows(4)}</bk-panel>
    <div class="main">Collapse the panel and reload the story.</div>
  </bk-surface>`,
};
