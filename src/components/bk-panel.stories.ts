import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-input-text.js";
import "./bk-panel.js";
import "./bk-split.js";
import "./bk-grid.js";
import "./bk-surface.js";
import "./bk-pane.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-stack.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-lines.js";
import "./bk-text.js";

type Args = { heading: string; description: string; tone: string; collapsible: boolean; collapsed: boolean; side: string };

const elements = ["Hero", "Text & image", "Feature grid", "Testimonials", "Pricing table", "FAQ", "Call to action", "Logo wall", "Footer"];

/** The elements of a page as rows. */
const rows = (n = elements.length) => html`<bk-item-group label="Elements">${elements.slice(0, n).map((e, i) => html`<bk-item icon="dashboard">${e}
  <bk-text slot="end" variant="small" muted>${i + 1}</bk-text></bk-item>`)}</bk-item-group>`;

/** The elements of a library as tiles. */
const tiles = (note = "2 variants") => html`<bk-grid cols="2">${elements.map((e) => html`<bk-surface layer="base" bordered padding="sm" radius="md">
  <bk-lines><strong>${e}</strong><bk-text variant="small" muted>${note}</bk-text></bk-lines></bk-surface>`)}</bk-grid>`;

/** A page preview made of placeholder boxes. */
const preview = (text = false) => html`<bk-stack>
  <div class="demo-placeholder">Hero</div>
  ${text ? html`<bk-text muted>Every column scrolls on its own. The footer of a panel stays in view.</bk-text>` : nothing}
  <bk-grid cols="3" min="xs"><div class="demo-placeholder small"></div><div class="demo-placeholder small"></div><div class="demo-placeholder small"></div></bk-grid>
  ${text ? html`<div class="demo-placeholder">Text &amp; image</div>` : nothing}
</bk-stack>`;

const meta = {
  title: "Containers/Panel",
  component: "bk-panel",
  args: { heading: "Content", description: "9 elements on this page", tone: "", collapsible: false, collapsed: false, side: "start" },
  argTypes: {
   
    side: { control: "inline-radio", options: ["start", "end"] },
    tone: { control: "select", options: ["", "neutral", "accent", "info", "success", "warning", "danger", "attention"] },
  },
  parameters: { docs: { story: { height: "460px" } } },
  render: (a) => html`<bk-surface class="demo-fill-frame demo-w-md" layer="base" bordered padding="none">
    <bk-panel heading=${a.heading} description=${a.description} tone=${a.tone || nothing} ?collapsible=${a.collapsible} ?collapsed=${a.collapsed} side=${a.side}>
      <bk-button variant="ghost" slot="actions" size="sm" icon="add" label="Add element"></bk-button>
      <bk-button variant="ghost" slot="actions" size="sm" icon="more-horiz" label="More"></bk-button>
      ${rows()}
    </bk-panel>
  </bk-surface>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `tone` tints the header, for a panel whose meaning is in its head: a session that waits for you, a failed job. */
export const Tones: Story = {
  render: () => html`<bk-grid cols="3" min="xs">
    ${(["attention", "danger", "success"] as const).map((t) => html`<bk-surface class="demo-fill-frame short" layer="base" bordered padding="none">
      <bk-panel heading=${`Tone: ${t}`} description="The header carries the tint" tone=${t}>
        <bk-button variant="ghost" slot="actions" size="sm" icon="more-horiz" label="More"></bk-button>
        ${rows(3)}
      </bk-panel>
    </bk-surface>`)}
  </bk-grid>`,
};

/** Expanded headings stay complete; actions wrap as a group when the panel becomes narrow. */
export const LongHeader: Story = {
  name: "Long header",
  parameters: { width: "md" },
  render: () => html`<bk-panel lang="de" heading="Änderungen für die Zusammenarbeit im gesamten Projektteam"
      description="Prüfen Sie die Dokumente und die Rückmeldungen aller Beteiligten vor der Veröffentlichung." collapsible>
    <bk-button slot="actions" size="sm">Vorschau öffnen</bk-button>
    <bk-button slot="actions" size="sm">Änderungen überprüfen</bk-button>
    <bk-lines><bk-text>Die aktuelle Fassung ist zur Prüfung bereit.</bk-text><bk-text muted>Alle Rückmeldungen bleiben beim Dokument.</bk-text></bk-lines>
    <bk-bar slot="footer"><bk-text>Die Änderungen sind noch nicht veröffentlicht.</bk-text><bk-button slot="end">Änderungen speichern</bk-button></bk-bar>
  </bk-panel>`,
};

/** The header ends in line with the content. A filled button ends on the edge of the content. The icon of a ghost button does too: its padding is outside of the content. */
export const HeaderEnd: Story = {
  name: "Header end",
  parameters: { width: "lg" },
  render: () => html`<bk-stack>${[
    html`<bk-button slot="actions" size="sm" variant="solid" tone="accent">Release</bk-button>`,
    html`<bk-button slot="actions" size="sm" variant="solid" tone="accent">Release</bk-button>
      <bk-menu slot="actions" placement="bottom-end"><bk-button slot="trigger" size="sm" variant="ghost" icon="more-vert" label="More actions"></bk-button>
        <bk-menu-item value="copy">Copy</bk-menu-item></bk-menu>`,
  ].map((actions) => html`<bk-panel heading="Record" description="Release 14, 2 days ago">${actions}<div class="demo-placeholder small"></div></bk-panel>`)}</bk-stack>`,
};

/** The `toolbar` slot is a row under the header. The `footer` slot stays in view under the body. */
export const ToolbarAndFooter: Story = {
  name: "Toolbar and footer",
  render: () => html`<bk-surface class="demo-fill-frame demo-w-md" layer="base" bordered padding="none">
    <bk-panel heading="Element library" description="Drag an element onto the page">
      <bk-button variant="ghost" slot="actions" size="sm" icon="filter" label="Filter"></bk-button>
      <bk-input-text slot="toolbar" size="sm" icon="search" placeholder="Search elements" label="" aria-label="Search elements"></bk-input-text>
      ${tiles("Section · 2 variants")}
      <bk-bar slot="footer">
        <bk-button variant="ghost" size="sm">Reset</bk-button>
        <bk-button slot="end" size="sm">Cancel</bk-button><bk-button slot="end" size="sm" variant="solid" tone="accent">Insert</bk-button>
      </bk-bar>
    </bk-panel>
  </bk-surface>`,
};

/**
 * Three panels in a `<bk-split>`: a content list, a preview and a library. The side panels are `collapsible`:
 * a collapsed panel is a strip with its heading, and the preview gets the room. Select the strip or its button
 * to expand the panel. A drag on the divider of a collapsed panel expands it too.
 */
export const Workspace: Story = {
  name: "Workspace in a split",
  parameters: { layout: "padded" },
  render: () => html`<bk-surface class="demo-fill-frame tall" layer="base" bordered padding="none">
    <bk-split sizes="24 48 28">
      <bk-panel heading="Content" description="Home · 9 elements" collapsible data-min="sm">
        <bk-button variant="ghost" slot="actions" size="sm" icon="add" label="Add element"></bk-button>
        ${rows()}
      </bk-panel>
      <bk-panel heading="Preview" description="Desktop · 1280px" data-min="lg">
        <bk-chip slot="actions" size="sm" tone="success">Saved</bk-chip>
        <bk-button variant="ghost" slot="actions" size="sm" icon="external" label="Open in new tab"></bk-button>
        ${preview(true)}
      </bk-panel>
      <bk-panel heading="Library" description="Drag onto the page" collapsible side="end" data-min="md">
        <bk-input-text slot="toolbar" size="sm" icon="search" placeholder="Search" aria-label="Search the library"></bk-input-text>
        ${tiles()}
      </bk-panel>
    </bk-split>
  </bk-surface>`,
};

/** Collapsed side panels are strips with the heading written along them. Select a strip to expand the panel. */
export const CollapsedStrips: Story = {
  name: "Collapsed strips",
  render: () => html`<bk-surface class="demo-fill-frame tall" layer="base" bordered padding="none">
    <bk-split sizes="24 48 28">
      <bk-panel heading="Content" collapsible collapsed data-min="sm">${rows()}</bk-panel>
      <bk-panel heading="Preview" description="Desktop · 1280px">${preview()}</bk-panel>
      <bk-panel heading="Library" collapsible collapsed side="end" data-min="md">${tiles()}</bk-panel>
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
  render: () => html`<bk-surface class="demo-fill-frame tall" layer="base" bordered padding="none">
    <bk-split sizes="24 48 28">
      <bk-panel heading="Content" description="Home · 9 elements" collapsible data-min="sm">${rows()}</bk-panel>
      <bk-panel heading="Preview" description="Desktop · 1280px" data-min="lg">
        ${preview()}
      </bk-panel>
      <bk-panel heading="Library" description="Drag onto the page" collapsible side="end" data-min="md">
        ${tiles()}
      </bk-panel>
    </bk-split>
  </bk-surface>`,
};

/** Outside a split, a collapsed panel is as narrow as its strip (`--bk-panel-strip-width`). */
export const SideColumn: Story = {
  name: "Side column",
  render: () => html`<bk-surface class="demo-panel-side" layer="base" bordered padding="none">
    <bk-panel heading="Filters" collapsible>
      <bk-stack><bk-text muted>Collapse the panel: the main area takes the room.</bk-text>${rows(5)}</bk-stack>
    </bk-panel>
    <bk-text class="demo-grow demo-pad-lg" muted>Main area</bk-text>
  </bk-surface>`,
};

/** A `<bk-split>` (or `<bk-columns>`, `<bk-pane>`, a child with `flex: 1`) fills the body edge to edge and scrolls inside: no body padding, no scrollbar gutter. */
export const Filling: Story = {
  render: () => html`<bk-surface class="demo-fill-frame" layer="base" bordered padding="none">
    <bk-panel heading="Session" description="A log beside its details">
      <bk-split sizes="2 1">
        <bk-pane label="Log"><bk-stack class="demo-pad"><bk-text muted>Every column scrolls on its own.</bk-text>${rows()}</bk-stack></bk-pane>
        <bk-pane label="Details"><div class="demo-pad">${rows(4)}</div></bk-pane>
      </bk-split>
    </bk-panel>
  </bk-surface>`,
};

/** `busy` covers the panel with a veil and a spinner and blocks it while its data reloads. */
export const Busy: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-surface class="demo-clip" layer="base" bordered padding="none">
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

/** The collapse button of a panel under the pointer, pressed and with keyboard focus. */
export const States: Story = {
  render: () => html`<bk-grid cols="3" min="xs">
    ${(["hover", "active", "focus"] as const).map((d) => html`<bk-surface class="demo-fill-frame short" layer="base" bordered padding="none">
      <bk-panel heading=${`Collapse button: ${d}`} collapsible data-state=${d} data-state-part="button[part='control']">${rows(3)}</bk-panel>
    </bk-surface>`)}
  </bk-grid>`,
};

/** `persist-key` keeps the collapsed state in the app state. Collapse the panel and reload the story. */
export const Persisted: Story = {
  render: () => html`<bk-surface class="demo-panel-side" layer="base" bordered padding="none">
    <bk-panel heading="Outline" collapsible persist-key="storybook-panel" @toggle=${(e: ToggleEvent) => console.info("panel toggle", e.newState)}>${rows(4)}</bk-panel>
    <bk-text class="demo-grow demo-pad-lg" muted>Collapse the panel and reload the story.</bk-text>
  </bk-surface>`,
};
