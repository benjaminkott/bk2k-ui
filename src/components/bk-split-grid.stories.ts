import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-grid.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-split-grid.js";
import type { BkSplitGrid } from "./bk-split-grid.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";

type Args = { min: number; minRow: number; cols: number; rows: number; areas: string; stackBelow: number; persistKey?: string; label?: string; fit?: number };

const names = ["Build", "Review", "Docs", "Release", "Support", "Research"];

/** One pane: a layered surface with a header and a body that fills the rest. */
const pane = (name: string, i: number, { zoom = false } = {}) => html`<bk-surface layered padding="0" class="demo-pane" ?selected=${i === 0}>
  <bk-bar class="demo-pane-head">
    <strong>${name}</strong>
    ${zoom ? html`<bk-button variant="ghost" slot="end" icon="open-in-full" label="Fill the grid with ${name}" @click=${toggleZoom}></bk-button>` : ""}
  </bk-bar>
  <bk-text class="demo-pad" muted>Session ${i + 1}</bk-text>
</bk-surface>`;

function toggleZoom(e: Event) {
  const surface = (e.currentTarget as HTMLElement).closest("bk-surface")!;
  const on = !surface.hasAttribute("data-zoomed");
  surface.parentElement!.querySelectorAll("[data-zoomed]").forEach((t) => t.removeAttribute("data-zoomed"));
  surface.toggleAttribute("data-zoomed", on);
}

const meta = {
  title: "Layout/Split Grid",
  component: "bk-split-grid",
  args: { min: 240, minRow: 160, cols: 0, rows: 0, areas: "", stackBelow: 0 },
  argTypes: {
    min: { control: { type: "range", min: 160, max: 480, step: 20 } },
    minRow: { control: { type: "range", min: 80, max: 200, step: 20 } },
    cols: { control: { type: "range", min: 0, max: 4, step: 1 } },
    rows: { control: { type: "range", min: 0, max: 4, step: 1 } },
    areas: { control: "select", options: ["", "a b, a c, a d", "a b, c d", "a b c d"] },
    stackBelow: { control: false },
    label: { control: false },
    fit: { control: false },
    persistKey: { control: false },
  },
  parameters: { width: "2xl" },
  render: (a) => html`<div class="demo-split-grid-frame">
    <bk-split-grid min=${a.min} min-row=${a.minRow} cols=${a.cols} rows=${a.rows} areas=${ifDefined(a.areas || undefined)}>
      ${names.slice(0, 4).map((n, i) => pane(n, i))}
    </bk-split-grid>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** As many columns as fit at `min`; the rest move into the next row. Drag a divider between two columns or two rows to resize them, double-click it to reset. */
export const Playground: Story = {};

/** A template: the first pane spans the rows on the left. `default-sizes` makes it the wider column. The divider between the rows runs only beside it. */
export const Areas: Story = {
  render: () => html`<div class="demo-split-grid-frame">
    <bk-split-grid min="200" areas="a b, a c" default-sizes="2 1">${names.slice(0, 3).map((n, i) => pane(n, i))}</bk-split-grid>
  </div>`,
};

/** The app offers layouts with a `bk-segmented` and sets `areas` or `cols` in `change`. The panes glide to their new place. */
export const Layouts: Story = {
  render: () => {
    const layouts: Record<string, { areas?: string; cols?: number }> = { focus: { areas: "a b, a c" }, columns: { cols: 3 }, rows: { cols: 1 } };
    const apply = (e: Event) => {
      const grid = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-split-grid") as BkSplitGrid;
      const l = layouts[(e.currentTarget as HTMLInputElement).value];
      grid.areas = l.areas;
      grid.cols = l.cols ?? 0;
    };
    return html`<bk-stack>
      <bk-segmented value="focus" aria-label="Layout" @change=${apply}>
        <bk-segmented-item value="focus" icon="view-sidebar" label="One wide, two small"></bk-segmented-item>
        <bk-segmented-item value="columns" icon="view-column" label="Columns"></bk-segmented-item>
        <bk-segmented-item value="rows" icon="view-agenda" label="Rows"></bk-segmented-item>
      </bk-segmented>
      <div class="demo-split-grid-frame">
        <bk-split-grid min="200" areas="a b, a c">${names.slice(0, 3).map((n, i) => pane(n, i))}</bk-split-grid>
      </div>
    </bk-stack>`;
  },
};

/** Two rows share the height; the third row scrolls. */
export const Rows: Story = {
  render: () => html`<div class="demo-split-grid-frame">
    <bk-split-grid min="200" cols="2" rows="2">${names.map((n, i) => pane(n, i))}</bk-split-grid>
  </div>`,
};

/** The button in a header gives its pane `data-zoomed`: it fills the grid until you press it again. */
export const Zoom: Story = {
  render: () => html`<div class="demo-split-grid-frame">
    <bk-split-grid min="200">${names.slice(0, 3).map((n, i) => pane(n, i, { zoom: true }))}</bk-split-grid>
  </div>`,
};

/** Below `stack-below` the panes stack in one column and scroll. */
export const Stacked: Story = {
  parameters: { width: "sm" },
  render: () => html`<div class="demo-split-grid-frame">
    <bk-split-grid stack-below="600">${names.slice(0, 3).map((n, i) => pane(n, i))}</bk-split-grid>
  </div>`,
};

/** A divider between columns and one between rows, under the pointer and with keyboard focus (Tab, then the arrow keys). */
export const States: Story = {
  render: () => html`<bk-grid cols="2">
    <div class="demo-split-grid-frame short">
      <bk-split-grid min="160" data-state="hover" data-state-part=".divider" resize-label="Hovered divider {index}">${names.slice(0, 2).map((n, i) => pane(n, i))}</bk-split-grid>
    </div>
    <div class="demo-split-grid-frame short">
      <bk-split-grid min="160" data-state="focus" data-state-part=".divider" resize-label="Focused divider {index}">${names.slice(0, 2).map((n, i) => pane(n, i))}</bk-split-grid>
    </div>
    <div class="demo-split-grid-frame">
      <bk-split-grid min="120" min-row="120" cols="2" data-state="hover" data-state-part=".divider.row" resize-row-label="Hovered row divider {index}">${names.slice(0, 4).map((n, i) => pane(n, i))}</bk-split-grid>
    </div>
    <div class="demo-split-grid-frame">
      <bk-split-grid min="120" min-row="120" cols="2" data-state="focus" data-state-part=".divider.row" resize-row-label="Focused row divider {index}">${names.slice(0, 4).map((n, i) => pane(n, i))}</bk-split-grid>
    </div>
  </bk-grid>`,
};

/** `persist-key` keeps the column widths in the app state, one entry for each layout. Resize a column and reload the story. */
export const Persisted: Story = {
  render: () => html`<div class="demo-split-grid-frame">
    <bk-split-grid min="200" persist-key="bk-split-grid-demo">${names.slice(0, 3).map((n, i) => pane(n, i))}</bk-split-grid>
  </div>`,
};
