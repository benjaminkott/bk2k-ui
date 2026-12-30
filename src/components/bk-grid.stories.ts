import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-input-text.js";
import "./bk-feature.js";
import "./bk-icon-tile.js";
import "./bk-card.js";
import "./bk-button.js";
import "./bk-lines.js";
import "./bk-text.js";
import "./bk-bar.js";

const box = (t: number) => html`<bk-surface layer="sunken" padding="lg" radius="md" class="demo-center">${t}</bk-surface>`;
type Args = { min: string; cols?: number; ratio?: string; align?: string };

const meta = {
  title: "Layout/Grid",
  component: "bk-grid",
  args: { min: "sm", align: "stretch" },
  argTypes: { cols: { control: { type: "number", min: 1, max: 6 } }, ratio: { control: false },
    align: { control: "inline-radio", options: ["stretch", "start", "center", "end"] } },
  render: (a) => html`<bk-grid min=${a.min} cols=${ifDefined(a.cols)} align=${ifDefined(a.align)}>
    ${[1, 2, 3, 4, 5, 6, 7, 8].map(box)}</bk-grid>`,
} satisfies Meta<Args>;
export default meta;

export const Playground: StoryObj<Args> = {};
/** `cols="3"`: at most three columns; fewer when the items would be narrower than `min`. */
export const FixedColumns: StoryObj<Args> = { name: "Fixed columns", args: { cols: 3 } };

/** Cards share header, body and footer tracks per row; a single column keeps natural heights. */
export const CardRows: StoryObj<Args> = {
  name: "Card rows",
  parameters: { width: "2xl" },
  argTypes: { min: { control: false }, cols: { control: false }, align: { control: false } },
  render: () => html`<bk-grid>
    <bk-card heading="Draft" description="Prepare the next release.">
      <bk-lines><bk-text>Collect the changes.</bk-text><bk-text muted>Keep a record of the decisions.</bk-text></bk-lines>
      <bk-button slot="footer">Edit draft</bk-button>
    </bk-card>
    <bk-card heading="Review the changes with your project team" description="Give everyone time to check the details before publishing.">
      <bk-text>Comments and proposed corrections stay with the document so the whole team can follow the discussion.</bk-text>
      <bk-button slot="footer">Open review</bk-button>
    </bk-card>
    <bk-card heading="Publish">
      <bk-text>Publish the reviewed version.</bk-text>
      <bk-button slot="footer">Publish version</bk-button>
    </bk-card>
  </bk-grid>`,
};

/**
 * `ratio="3:2"`: a wide item beside a narrower one. The narrower one is at least `min` wide; in a
 * container without room for the row (the second grid) the items stack.
 */
export const Ratio: StoryObj<Args> = {
  argTypes: { min: { control: false }, cols: { control: false } },
  render: () => html`<bk-grid cols="1">
    <bk-grid ratio="3:2" min="sm">${[1, 2].map(box)}</bk-grid>
    <div class="demo-w-sm"><bk-grid ratio="3:2" min="sm">${[1, 2].map(box)}</bk-grid></div>
  </bk-grid>`,
};

/**
 * `reversed`: side by side, the second item stands on the start side. In the narrow grid the items stack in the
 * order of the markup. The reading order and the focus order are always the markup order.
 */
export const Reversed: StoryObj<Args> = {
  argTypes: { min: { control: false }, cols: { control: false } },
  render: () => html`<bk-grid cols="1">
    <bk-grid ratio="1:1" min="sm" reversed>${[1, 2].map(box)}</bk-grid>
    <div class="demo-w-sm"><bk-grid ratio="1:1" min="sm" reversed>${[1, 2].map(box)}</bk-grid></div>
  </bk-grid>`,
};

/**
 * `data-sticky` keeps an item in view while the page scrolls beside it: here the inputs of a calculator beside a long
 * column of results. Scroll the page. In one column the item scrolls with the others.
 */
export const Sticky: StoryObj<Args> = {
  argTypes: { min: { control: false }, cols: { control: false }, align: { control: false } },
  render: () => html`<bk-grid ratio="2:3" align="start" min="sm">
    <bk-surface data-sticky layer="sunken" padding="lg" radius="md" class="demo-center">Inputs</bk-surface>
    <bk-stack>${[1, 2, 3, 4, 5, 6, 7, 8].map(box)}</bk-stack>
  </bk-grid>`,
};

/**
 * `data-sticky="always"` keeps an item in view also in one column: the live preview of a form. It is first in the markup, and
 * `reversed` puts it at the end on a wide screen. On a narrow screen it sticks above the fields. Scroll the page.
 */
export const StickyPreview: StoryObj<Args> = {
  name: "Sticky preview",
  argTypes: { min: { control: false }, cols: { control: false }, align: { control: false } },
  render: () => html`<bk-grid ratio="2:3" align="start" min="sm" reversed>
    <div data-sticky="always"><bk-surface layer="sunken" padding="lg" radius="md" class="demo-center">Preview</bk-surface></div>
    <bk-stack>${Array.from({ length: 16 }, (_, i) => i + 1).map((n) => html`<bk-input-text label=${`Line ${n}`}></bk-input-text>`)}</bk-stack>
  </bk-grid>`,
};

const tile = (t: number, span?: number, rows?: number) => html`<bk-surface layer="sunken" padding="lg" radius="md" class="demo-center"
  data-span=${ifDefined(span)} data-rows=${ifDefined(rows)}>${t}</bk-surface>`;
const bento = () => html`<bk-grid min="md" style="--bk-grid-row: 7.5rem">
  ${tile(1, 2, 2)}${tile(2)}${tile(3, undefined, 2)}${tile(4)}${tile(5, 2)}${tile(6)}${tile(7)}</bk-grid>`;

/**
 * A bento grid: `data-span` makes an item wider by columns, `data-rows` higher by rows, and
 * `--bk-grid-row` gives the rows a height. The narrow grid below has one column: there every item
 * takes one cell. The items keep the order of the markup.
 */
export const Spans: StoryObj<Args> = {
  argTypes: { min: { control: false }, cols: { control: false }, align: { control: false } },
  render: () => html`<bk-stack>${bento()}<div class="demo-w-sm">${bento()}</div></bk-stack>`,
};

const words = "Orders from the last quarter, grouped by region, with the refunds and the notes of the support team.".split(" ");

/** `variant="masonry"` packs items of different heights in columns, with no gaps beneath short ones. It uses `grid-lanes` where the browser has it and CSS columns elsewhere. */
export const Masonry: StoryObj<Args> = {
  argTypes: { cols: { control: false }, ratio: { control: false }, align: { control: false } },
  render: (a) => html`<bk-grid variant="masonry" min=${a.min}>
    ${[3, 12, 6, 16, 4, 9, 14, 5].map((n) => html`<bk-surface layer="sunken" radius="md">${words.slice(0, n).join(" ")}</bk-surface>`)}
  </bk-grid>`,
};

const features = [["bolt", "Fast builds"], ["visibility", "Previews"], ["history", "Rollbacks"], ["shield", "Access control"], ["bar-chart", "Metrics"]];
const divided = (n: number, min: string) => html`<bk-grid variant="divided" min=${min}>
  ${features.slice(0, n).map(([icon, name]) => html`<bk-feature heading=${name}>
    <bk-icon-tile slot="media" icon=${icon} variant="outline"></bk-icon-tile>One sentence about what the feature does for the team.
  </bk-feature>`)}</bk-grid>`;

/**
 * `variant="divided"`: the cells stand in one frame, with one hairline between two cells, also across the rows. The
 * last row of the first grid is incomplete: its empty cell stays blank. The second grid is narrow and has two columns.
 */
export const Divided: StoryObj<Args> = {
  argTypes: { min: { control: false }, cols: { control: false }, align: { control: false } },
  render: () => html`<bk-stack>${divided(5, "lg")}<div class="demo-w-md">${divided(3, "sm")}</div></bk-stack>`,
};

/** CSS minimum changes update the span limits too; no min attribute or resize handler is needed. */
export const Tokens: StoryObj<Args> = {
  parameters: { width: "2xl" },
  argTypes: { min: { control: false }, cols: { control: false }, align: { control: false } },
  render: () => html`<bk-grid cols="1">
    <bk-grid style="--bk-grid-min: var(--bk-width-panel)">
      <bk-surface data-span="2"><bk-lines><bk-text variant="h3">Project overview</bk-text><bk-text>Read the current release and the decisions behind it.</bk-text></bk-lines></bk-surface>
      <bk-surface><bk-lines><bk-text variant="h3">Review</bk-text><bk-text>Collect feedback from the project team.</bk-text></bk-lines></bk-surface>
      <bk-surface><bk-lines><bk-text variant="h3">Publish</bk-text><bk-text>Prepare the next version.</bk-text></bk-lines></bk-surface>
    </bk-grid>
    <bk-bar><bk-button slot="end" @click=${(e: Event) => {
      const grid = (e.currentTarget as HTMLElement).closest("bk-grid")!.querySelector("bk-grid")!;
      const wide = grid.toggleAttribute("data-wide");
      grid.style.setProperty("--bk-grid-min", wide ? "var(--bk-width-narrow)" : "var(--bk-width-panel)");
    }}>Change minimum column width</bk-button></bk-bar>
  </bk-grid>`,
};
