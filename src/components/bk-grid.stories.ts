import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-grid.js";
import "./bk-surface.js";

const box = (t: number) => html`<bk-surface layer="sunken" padding="6" radius="md" class="demo-center">${t}</bk-surface>`;
type Args = { min: string; cols?: number; ratio?: string; align?: string };

const meta = {
  title: "Layout/Grid",
  component: "bk-grid",
  args: { min: "180px", align: "stretch" },
  argTypes: { cols: { control: { type: "number", min: 1, max: 6 } }, ratio: { control: false },
    align: { control: "inline-radio", options: ["stretch", "start", "center", "end"] } },
  render: (a) => html`<bk-grid min=${a.min} cols=${ifDefined(a.cols)} align=${ifDefined(a.align)}>
    ${[1, 2, 3, 4, 5, 6, 7].map(box)}<bk-surface layer="sunken" padding="3" radius="md" class="demo-center">8</bk-surface></bk-grid>`,
} satisfies Meta<Args>;
export default meta;

export const Playground: StoryObj<Args> = {};
export const FixedColumns: StoryObj<Args> = { name: "Fixed columns", args: { cols: 3 } };

/**
 * `ratio="3:2"`: a wide item beside a narrower one. The narrower one is at least `min` wide; in a
 * container without room for the row (the second grid) the items stack.
 */
export const Ratio: StoryObj<Args> = {
  argTypes: { min: { control: false }, cols: { control: false } },
  render: () => html`<bk-grid cols="1">
    <bk-grid ratio="3:2" min="200px">${[1, 2].map(box)}</bk-grid>
    <div class="demo-w-sm"><bk-grid ratio="3:2" min="200px">${[1, 2].map(box)}</bk-grid></div>
  </bk-grid>`,
};

const words = "Orders from the last quarter, grouped by region, with the refunds and the notes of the support team.".split(" ");

/** `variant="masonry"` packs items of different heights in columns, with no gaps beneath short ones. It uses `grid-lanes` where the browser has it and CSS columns elsewhere. */
export const Masonry: StoryObj<Args> = {
  argTypes: { cols: { control: false }, ratio: { control: false }, align: { control: false } },
  render: (a) => html`<bk-grid variant="masonry" min=${a.min}>
    ${[3, 12, 6, 16, 4, 9, 14, 5].map((n) => html`<bk-surface layer="sunken" padding="4" radius="md">${words.slice(0, n).join(" ")}</bk-surface>`)}
  </bk-grid>`,
};
