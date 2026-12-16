import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkDrawer } from "./bk-drawer.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-checkbox.js";
import "./bk-cluster.js";
import "./bk-drawer.js";
import "./bk-input-text.js";
import "./bk-select.js";
import "./bk-stack.js";

type Args = { heading: string; description: string; placement: string; size: string; dismissible: boolean; closedby: "any" | "closerequest"; swipe: boolean };

const open = (e: Event) => ((e.target as HTMLElement).closest("bk-button")!.nextElementSibling as BkDrawer).show();

const filters = html`<bk-stack>
  <bk-input-text label="Search" type="search" placeholder="Name or tag"></bk-input-text>
  <bk-select label="Status" value="any"><option value="any">Any</option><option value="draft">Draft</option><option value="published">Published</option></bk-select>
  <bk-checkbox checked>Only my projects</bk-checkbox>
  <bk-checkbox>Include archived</bk-checkbox>
</bk-stack>`;

const meta = {
  title: "Overlays/Drawer",
  component: "bk-drawer",
  args: { heading: "Filters", description: "Narrow down the project list.", placement: "end", size: "md", dismissible: true, closedby: "any", swipe: false },
  argTypes: {
    placement: { control: "inline-radio", options: ["start", "end", "top", "bottom"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg", "full"] },
    closedby: { control: "inline-radio", options: ["any", "closerequest"] },
  },
  render: (a) => html`<bk-button icon="filter" @click=${open}>Filters</bk-button>
    <bk-drawer heading=${a.heading} description=${a.description} placement=${a.placement} size=${a.size} closedby=${a.closedby} .dismissible=${a.dismissible} ?swipe=${a.swipe}
      @close=${(e: CustomEvent) => toast(`closed with "${e.detail.returnValue}"`)}>
      ${filters}
      <bk-button slot="footer" data-close value="reset">Reset</bk-button>
      <bk-button slot="footer" data-close value="apply" variant="solid" tone="accent">Apply</bk-button>
    </bk-drawer>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A button opens a drawer at the edge of the screen. */
export const Playground: Story = {};

/** The content of a drawer is ordinary inline content; here the same filter form without the drawer. */
export const ContentInline: Story = {
  name: "Content inline",
  render: () => html`${filters}`,
  parameters: { width: "sm" },
};

/** One drawer per edge. `start`/`end` follow the writing direction. */
export const Placements: Story = {
  render: () => html`<bk-cluster>
    ${(["start", "end", "top", "bottom"] as const).map((p) => html`<span>
      <bk-button @click=${open}>${p}</bk-button>
      <bk-drawer heading=${`Drawer at ${p}`} placement=${p} size=${p === "top" || p === "bottom" ? "sm" : "md"}>
        <p>Slides in from the ${p} edge. Esc, the backdrop or the close button dismiss it.</p>
        <bk-button slot="footer" data-close variant="solid" tone="accent">Done</bk-button>
      </bk-drawer>
    </span>`)}
  </bk-cluster>`,
};

/**
 * `swipe` on `placement="bottom"` makes a bottom sheet: drag the handle or the header, swipe down to close,
 * a tap on the handle steps to the next detent, or use the arrow keys on it. The detents come from `--bk-drawer-detents`.
 */
export const BottomSheet: Story = {
  name: "Bottom sheet",
  render: () => html`<bk-button icon="filter" @click=${open}>Open the sheet</bk-button>
    <bk-drawer heading="Filters" description="Drag the handle up or down." placement="bottom" swipe>
      ${filters}
      <bk-button slot="footer" data-close variant="solid" tone="accent">Apply</bk-button>
    </bk-drawer>`,
};
