import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-surface.js";
import "./bk-text.js";
import "./bk-tiles.js";
import type { BkTiles, TilesReorderDetail } from "./bk-tiles.js";

type Args = { min: number; cols: number; rows: number; areas: string; stackBelow: number; persistKey?: string; label?: string; fit?: number };

const names = ["Build", "Review", "Docs", "Release", "Support", "Research"];

/** One tile: a layered surface with a header that moves it and a body that fills the rest. */
const tile = (name: string, i: number, { zoom = false } = {}) => html`<bk-surface layered padding="0" class="demo-tile" data-tiles-label=${name} ?selected=${i === 0}>
  <bk-bar class="demo-tile-head" data-tiles-handle>
    <strong>${name}</strong>
    ${zoom ? html`<bk-button variant="ghost" slot="end" icon="open-in-full" label="Fill the tiles with ${name}" @click=${toggleZoom}></bk-button>` : ""}
  </bk-bar>
  <bk-text class="demo-pad" muted>Session ${i + 1}. Drag the header onto another tile to move it.</bk-text>
</bk-surface>`;

/** Static markup: the story moves the nodes itself (an app changes its data and renders again). */
function move(e: CustomEvent<TilesReorderDetail>) {
  const el = e.currentTarget as BkTiles;
  const list = el.tiles;
  const [item] = list.splice(e.detail.from, 1);
  list.splice(e.detail.to, 0, item);
  el.append(...list);
}

function toggleZoom(e: Event) {
  const surface = (e.currentTarget as HTMLElement).closest("bk-surface")!;
  const on = !surface.hasAttribute("data-zoomed");
  surface.parentElement!.querySelectorAll("[data-zoomed]").forEach((t) => t.removeAttribute("data-zoomed"));
  surface.toggleAttribute("data-zoomed", on);
}

const meta = {
  title: "Layout/Tiles",
  component: "bk-tiles",
  args: { min: 240, cols: 0, rows: 0, areas: "", stackBelow: 0 },
  argTypes: {
    min: { control: { type: "range", min: 160, max: 480, step: 20 } },
    cols: { control: { type: "range", min: 0, max: 4, step: 1 } },
    rows: { control: { type: "range", min: 0, max: 4, step: 1 } },
    areas: { control: "select", options: ["", "a b, a c, a d", "a b, c d", "a b c d"] },
    stackBelow: { control: false },
    label: { control: false },
    fit: { control: false },
    persistKey: { control: false },
  },
  parameters: { width: "2xl" },
  render: (a) => html`<div class="demo-tiles-frame">
    <bk-tiles min=${a.min} cols=${a.cols} rows=${a.rows} areas=${ifDefined(a.areas || undefined)} @reorder=${move}>
      ${names.slice(0, 4).map((n, i) => tile(n, i))}
    </bk-tiles>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** As many columns as fit at `min`; the rest move into the next row. Drag a divider between two columns to resize them, double-click it to reset. A click on a tile's handle opens a menu of moves and Wider / Narrower, so no drag is needed. */
export const Playground: Story = {};

/** A template: the first tile spans the rows on the left. `default-sizes` makes it the wider column. */
export const Areas: Story = {
  render: () => html`<div class="demo-tiles-frame">
    <bk-tiles min="200" areas="a b, a c" default-sizes="2 1" @reorder=${move}>${names.slice(0, 3).map((n, i) => tile(n, i))}</bk-tiles>
  </div>`,
};

/** Two rows share the height; the third row scrolls. */
export const Rows: Story = {
  render: () => html`<div class="demo-tiles-frame">
    <bk-tiles min="200" cols="2" rows="2" @reorder=${move}>${names.map((n, i) => tile(n, i))}</bk-tiles>
  </div>`,
};

/** The button in a header gives its tile `data-zoomed`: it fills the tiles until you press it again. */
export const Zoom: Story = {
  render: () => html`<div class="demo-tiles-frame">
    <bk-tiles min="200" @reorder=${move}>${names.slice(0, 3).map((n, i) => tile(n, i, { zoom: true }))}</bk-tiles>
  </div>`,
};

/** Below `stack-below` the tiles stack in one column and scroll. */
export const Stacked: Story = {
  parameters: { width: "sm" },
  render: () => html`<div class="demo-tiles-frame">
    <bk-tiles stack-below="600" @reorder=${move}>${names.slice(0, 3).map((n, i) => tile(n, i))}</bk-tiles>
  </div>`,
};

/** A focusable handle moves its tile by keyboard: Space, the arrow keys, Space. */
export const KeyboardHandles: Story = {
  name: "Keyboard handles",
  render: () => html`<div class="demo-tiles-frame">
    <bk-tiles min="200" @reorder=${move}>${names.slice(0, 4).map((n, i) => html`<bk-surface layered padding="0" class="demo-tile" data-tiles-label=${n}>
      <bk-bar class="demo-tile-head">
        <bk-button variant="ghost" data-tiles-handle icon="drag-indicator" label="Move ${n}"></bk-button><strong>${n}</strong>
      </bk-bar>
      <bk-text class="demo-pad" muted>Tile ${i + 1}</bk-text>
    </bk-surface>`)}</bk-tiles>
  </div>`,
};

/** `data-tiles-span="2"` makes a tile span two columns. Focus a handle and press Shift+Right or Shift+Left to change the span; the menu has the same steps. */
export const Spans: Story = {
  render: () => html`<div class="demo-tiles-frame">
    <bk-tiles min="200" cols="3" persist-key="bk-tiles-spans" @reorder=${move}>${names.slice(0, 5).map((n, i) => html`<bk-surface layered padding="0" class="demo-tile" id=${`tile-${i}`}
      data-tiles-span=${ifDefined(i === 0 ? "2" : undefined)} data-tiles-label=${n}>
      <bk-bar class="demo-tile-head">
        <bk-button variant="ghost" data-tiles-handle icon="drag-indicator" label="Move ${n}"></bk-button><strong>${n}</strong>
      </bk-bar>
      <bk-text class="demo-pad" muted>Tile ${i + 1}</bk-text>
    </bk-surface>`)}</bk-tiles>
  </div>`,
};
