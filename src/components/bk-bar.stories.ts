import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-text.js";
import "./bk-input-text.js";
import "./bk-segmented.js";
import "./bk-stack.js";

const meta = {
  title: "Layout/Bar",
  component: "bk-bar",
  render: () => html`<bk-bar>
    <h2 class="demo-heading">Projects</h2><bk-chip size="sm">6</bk-chip>
    <bk-button slot="end">Import</bk-button><bk-button slot="end" variant="solid" tone="accent" icon="add">New project</bk-button>
  </bk-bar>`,
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** Section header: the title at the start, actions at the end. */
export const Playground: Story = {};

/** Filters at the start, a view switch at the end. On a narrow screen the end wraps onto its own line. */
export const Toolbar: Story = {
  render: () => html`<bk-bar>
    <bk-input-text type="search" placeholder="Search projects…" aria-label="Search projects" class="demo-fw-xs"></bk-input-text>
    <bk-segmented slot="end" value="grid" aria-label="Layout" size="sm">
      <bk-segmented-item value="grid" icon="dashboard" label="Grid"></bk-segmented-item><bk-segmented-item value="list" icon="menu" label="List"></bk-segmented-item>
    </bk-segmented>
  </bk-bar>`,
};

/** Only an end: actions on their own row, for example under a form outside a card. */
export const EndOnly: Story = {
  name: "End only",
  render: () => html`<bk-bar><bk-button slot="end" variant="ghost">Cancel</bk-button><bk-button slot="end" variant="solid" tone="accent">Save</bk-button></bk-bar>`,
};

/** A list row: name at the start, size and actions at the end. */
export const Row: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-bar>
    <span>quarterly-report.pdf</span>
    <span slot="end" class="demo-note">412 KB</span>
    <bk-button variant="ghost" slot="end" icon="download" label="Download quarterly-report.pdf" size="sm"></bk-button>
  </bk-bar>`,
};

/** Content in the `start` slot keeps its width. The default content fills the space between `start` and `end`. */
export const Start: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-bar>
    <bk-button slot="start" variant="ghost" icon="chevron-left" label="Previous"></bk-button>
    <bk-input-text aria-label="Search" type="search" placeholder="Search…"></bk-input-text>
    <bk-button slot="end" variant="ghost" icon="chevron-right" label="Next"></bk-button>
  </bk-bar>`,
};

/**
 * `sticky`: the main action of a long form stays at the bottom of the visible area, above the bars of `bk-shell-app`. Scroll the
 * page: at the end of the form the bar stands under the last field.
 */
export const Sticky: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    ${Array.from({ length: 14 }, (_, i) => html`<bk-input-text label=${`Line ${i + 1}`}></bk-input-text>`)}
    <bk-bar sticky><bk-text muted>14 lines</bk-text><bk-button slot="end" variant="solid" tone="accent" icon="check">Save list</bk-button></bk-bar>
  </bk-stack>`,
};

const priorityRow = () => html`<bk-bar>
  <span class="demo-text">Add Storybook for the Lit components</span>
  <bk-chip slot="end" tone="info" data-bar-priority="2">Working</bk-chip>
  <bk-button variant="ghost" slot="end" data-bar-priority icon="terminal" label="Open a terminal" size="sm"></bk-button>
  <bk-button variant="ghost" slot="end" data-bar-priority icon="view-sidebar" label="Show the sidebar" size="sm"></bk-button>
  <bk-button variant="ghost" slot="end" icon="more-horiz" label="More actions" size="sm"></bk-button>
</bk-bar>`;

/**
 * Priority: items with `data-bar-priority` give way before the end wraps, the lowest first and
 * the last of equals first. In the narrower row the sidebar button gave way (the menu has it too);
 * in the narrowest one the terminal button and the chip gave way as well.
 */
export const Priority: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    ${priorityRow()}
    <div class="demo-w-sm">${priorityRow()}</div>
    <div class="demo-w-xs">${priorityRow()}</div>
  </bk-stack>`,
};

const uncutRow = () => html`<bk-bar>
  <bk-cluster nowrap align="baseline">
    <bk-text data-bar-uncut overflow="ellipsis" strong>backoffice-desktop</bk-text>
    <bk-text class="demo-grow" overflow="ellipsis" ellipsis="start" muted>/home/me/projects/backoffice-desktop</bk-text>
    <bk-text data-bar-priority variant="small" muted class="demo-nowrap">12 min</bk-text>
  </bk-cluster>
  <bk-chip slot="end" tone="info">Working</bk-chip>
</bk-bar>`;

/**
 * Uncut: the name has `data-bar-uncut`, so the running time gives way before the name has to end
 * in an ellipsis. The path beside it takes the room that is left and can be cut at any time.
 */
export const Uncut: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    ${uncutRow()}
    <div class="demo-w-xs">${uncutRow()}</div>
  </bk-stack>`,
};

/** Editing an existing name refits the row without resizing the bar or replacing its slotted children. */
export const DynamicContent: Story = {
  name: "Dynamic content",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-bar style="--bk-bar-start-min: 0px">
      <bk-cluster nowrap align="baseline">
        <bk-text data-bar-uncut overflow="ellipsis" strong data-document-name>Notes</bk-text>
        <bk-text data-bar-priority variant="small" muted class="demo-nowrap">Updated just now</bk-text>
      </bk-cluster>
      <bk-chip slot="end" tone="info">Draft</bk-chip>
    </bk-bar>
    <bk-button @click=${(e: Event) => {
      const name = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("[data-document-name]")!;
      name.textContent = name.textContent === "Notes" ? "Release notes for the project team" : "Notes";
    }}>Change document name</bk-button>
  </bk-stack>`,
};
