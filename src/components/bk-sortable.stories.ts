import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { repeat } from "lit/directives/repeat.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-grid.js";
import "./bk-button.js";
import "./bk-item.js";
import "./bk-kbd.js";
import "./bk-sortable.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import type { SortableReorderDetail } from "./bk-sortable.js";


type Args = { orientation: string; group?: string; handle?: string; label?: string; uncontrolled?: boolean; disabled?: boolean; swap?: boolean };

const tasks = [
  { title: "Write the brief", meta: "Today", tone: "warning" },
  { title: "Review the design", meta: "Tomorrow", tone: "neutral" },
  { title: "Ship the release", meta: "Friday", tone: "neutral" },
  { title: "Collect feedback", meta: "Next week", tone: "neutral" },
];

const row = (t: (typeof tasks)[number]) => html`<bk-surface padding="sm" data-sortable-label=${t.title}>
  <bk-item>${t.title}<bk-chip slot="end" size="sm" tone=${t.tone}>${t.meta}</bk-chip></bk-item>
</bk-surface>`;

const handleRow = (t: (typeof tasks)[number]) => html`<bk-surface padding="sm" data-sortable-label=${t.title}>
  <bk-item>
    <bk-button slot="start" data-sortable-handle icon="drag-indicator" size="sm" variant="ghost" label="Move ${t.title}"></bk-button>
    ${t.title}<bk-chip slot="end" size="sm" tone=${t.tone}>${t.meta}</bk-chip>
  </bk-item>
</bk-surface>`;

const meta = {
  title: "Drag & Drop/Sortable",
  component: "bk-sortable",
  args: { orientation: "vertical" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal", "grid"] },
    group: { control: false },
    handle: { control: false },
    label: { control: false },
    uncontrolled: { control: false },
    disabled: { control: false },
    // It changes what a drop does. The story "Swap" shows it.
    swap: { control: false },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-sortable uncontrolled label="Tasks" orientation=${a.orientation}>${tasks.map(row)}</bk-sortable>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Drag a row, or focus it with Tab and press Space. The stories set `move`: static markup, so the element moves the nodes. */
export const Playground: Story = {};

/** The handle starts a drag; a click on it opens a menu of the same moves (Move up, Move down, to top, to bottom), so no drag is needed. The rest of the row stays free for clicks and text selection. On touch the handle drags at once, a row without a handle after a long press. */
export const WithHandles: Story = {
  name: "With handles",
  render: () => html`<bk-sortable uncontrolled label="Tasks">${tasks.map(handleRow)}</bk-sortable>`,
};

/** Items in a row sort with the same keys and pointer. */
export const Horizontal: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-sortable uncontrolled orientation="horizontal" label="Filters">
    ${["Design", "Engineering", "Marketing", "Sales", "Support"].map((t) => html`<bk-chip>${t}</bk-chip>`)}
  </bk-sortable>`,
};

/** Arrow keys move in both directions: Left/Right by one place, Up/Down by one row. */
export const Grid: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-sortable uncontrolled orientation="grid" label="Photos" style="--bk-sortable-min: 240px">
    ${["Harbour", "Dunes", "Forest", "Glacier", "Canyon", "Meadow"].map((t, i) => html`<bk-card heading=${t} level="3">
      <bk-text variant="caption" muted>Photo ${i + 1}</bk-text>
    </bk-card>`)}
  </bk-sortable>`,
};

/** `swap`: fixed places, as on a keypad. The moved item and the item at its new place change places, and no other item moves. An item with `data-sortable-empty` is an empty place. */
export const Swap: Story = {
  name: "Swap (fixed places)",
  render: () => html`<bk-sortable uncontrolled swap orientation="grid" label="Places" style="--bk-sortable-min: 100px">
    ${["Mail", "Notes", "Music", "Files", "", "Photos", "", "", "Clock"].map((t) => t
      ? html`<bk-surface layer="raised" padding="lg"><bk-text align="center">${t}</bk-text></bk-surface>`
      : html`<bk-surface layer="sunken" padding="lg" data-sortable-empty></bk-surface>`)}
  </bk-sortable>`,
};

/**
 * Lists with the same `group` exchange items. With the keyboard, Left/Right move a picked-up item
 * to the list before or after (Up/Down for horizontal lists). An empty list keeps its drop area
 * with `--bk-sortable-min-block-size`.
 */
export const TwoLists: Story = {
  name: "Two lists (group)",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid cols="2">
    <bk-stack>
      <bk-text variant="eyebrow" level="3">To do</bk-text>
      <bk-sortable uncontrolled group="board" label="To do" style="--bk-sortable-min-block-size: var(--bk-control-lg)">${tasks.slice(0, 3).map(handleRow)}</bk-sortable>
    </bk-stack>
    <bk-stack>
      <bk-text variant="eyebrow" level="3">Done</bk-text>
      <bk-sortable uncontrolled group="board" label="Done" style="--bk-sortable-min-block-size: var(--bk-control-lg)">${tasks.slice(3).map(handleRow)}</bk-sortable>
    </bk-stack>
  </bk-grid>`,
};

/**
 * Reordering without a pointer. Tab to a handle, press Space or Enter to pick the item up, move
 * it with the arrow keys (Home/End: first and last place), press Space or Enter to drop it or
 * Escape to cancel. A live region announces every step; the handle describes the keys.
 */
export const Keyboard: Story = {
  render: () => html`<bk-stack>
    <bk-text muted><bk-kbd keys="Space"></bk-kbd> pick up · <bk-kbd keys="ArrowUp"></bk-kbd> <bk-kbd keys="ArrowDown"></bk-kbd> move ·
      <bk-kbd keys="Space"></bk-kbd> drop · <bk-kbd keys="Escape"></bk-kbd> cancel</bk-text>
    <bk-sortable uncontrolled label="Tasks">${tasks.map(handleRow)}</bk-sortable>
  </bk-stack>`,
};

/** Items with `data-sortable-disabled` cannot be picked up and keep their place. */
export const FixedItems: Story = {
  name: "Fixed items",
  render: () => html`<bk-sortable uncontrolled label="Pages">
    <bk-surface padding="sm" data-sortable-disabled data-sortable-label="Home"><bk-item icon="home">Home<bk-chip slot="end" size="sm" icon="lock">Fixed</bk-chip></bk-item></bk-surface>
    ${["About", "Blog", "Contact"].map((t) => html`<bk-surface padding="sm" data-sortable-label=${t}><bk-item icon="description">${t}</bk-item></bk-surface>`)}
  </bk-sortable>`,
};

/**
 * The usual case in an app: Lit renders the items from data, so the element must not move the
 * nodes (no `move`). The `reorder` handler changes the data and renders again; `repeat` keeps
 * each node with its item.
 *
 * ```js
 * const onReorder = (e) => {
 *   const [item] = tasks.splice(e.detail.from, 1);
 *   tasks.splice(e.detail.to, 0, item);
 *   update();
 * };
 * html`<bk-sortable @reorder=${onReorder}>${repeat(tasks, (t) => t.title, row)}</bk-sortable>`;
 * ```
 */
export const LitRendered: Story = {
  name: "Lit-rendered",
  render: () => {
    const host = document.createElement("div");
    const list = [...tasks];
    const onReorder = (e: CustomEvent<SortableReorderDetail>) => {
      const [item] = list.splice(e.detail.from, 1);
      list.splice(e.detail.to, 0, item);
      update();
    };
    const update = () => render(html`<bk-stack>
      <bk-sortable label="Tasks" @reorder=${onReorder}>${repeat(list, (t) => t.title, handleRow)}</bk-sortable>
      <bk-text variant="caption" muted>Order in the data: ${list.map((t) => t.title).join(" → ")}</bk-text>
    </bk-stack>`, host);
    update();
    return host;
  },
};
