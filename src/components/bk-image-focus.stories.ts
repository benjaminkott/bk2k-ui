import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { photos } from "../stories/photos.js";
import "./bk-grid.js";
import "./bk-image-focus.js";
import type { BkImageFocus } from "./bk-image-focus.js";
import "./bk-stage.js";

type Args = { x: number; y: number; width: number; height: number; status: string; movable: boolean; label: string };

const picture = html`<img src=${photos.ceramics.src} alt=${photos.ceramics.alt}>`;

const meta = {
  title: "Display/Image Focus",
  component: "bk-image-focus",
  parameters: { width: "md" },
  args: { x: 62, y: 60, width: 8, height: 12, status: "locked", movable: true, label: "" },
  argTypes: {
    x: { control: { type: "range", min: 0, max: 100 } },
    y: { control: { type: "range", min: 0, max: 100 } },
    width: { control: { type: "range", min: 2, max: 60 } },
    height: { control: { type: "range", min: 2, max: 60 } },
    status: { control: "inline-radio", options: ["idle", "seeking", "locked", "failed"] },
  },
  render: (a) => html`<bk-stage ratio="3/2">${picture}<bk-image-focus slot="overlay" .x=${a.x} .y=${a.y} width=${a.width} height=${a.height}
    status=${a.status} ?movable=${a.movable} label=${ifDefined(a.label || undefined)}></bk-image-focus></bk-stage>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Drag the frame, or focus it and use the arrow keys. */
export const Playground: Story = {};

/** After a move, the app starts the focus of the camera and sets the status. */
export const FocusesAfterAMove: Story = {
  render: () => html`<bk-stage ratio="3/2">${picture}<bk-image-focus slot="overlay" x="62" y="60" status="locked" movable
    @input=${(e: Event) => { (e.target as BkImageFocus).status = "idle"; }}
    @change=${(e: Event) => {
      const frame = e.target as BkImageFocus;
      frame.status = "seeking";
      setTimeout(() => { frame.status = "locked"; }, 500);
    }}></bk-image-focus></bk-stage>`,
};

/** One element for each area: a point, a wide zone, several faces. */
export const Areas: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="xs">
    <bk-stage ratio="3/2">${picture}<bk-image-focus slot="overlay" x="50" y="50"></bk-image-focus></bk-stage>
    <bk-stage ratio="3/2">${picture}<bk-image-focus slot="overlay" x="50" y="60" width="40" height="34"></bk-image-focus></bk-stage>
    <bk-stage ratio="3/2">${picture}<bk-image-focus slot="overlay" x="38" y="48" width="14" height="21" status="locked" label="Cup 1"></bk-image-focus><bk-image-focus slot="overlay" x="62" y="58" width="14" height="21" label="Cup 2"></bk-image-focus></bk-stage>
  </bk-grid>`,
};

/** What the camera does, and the keyboard focus of a frame that the user can move. */
export const States: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="xs">${(["idle", "seeking", "locked", "failed"] as const).map((status) => html`<bk-stage ratio="3/2">${picture}<bk-image-focus slot="overlay" x="62" y="60" status=${status}></bk-image-focus></bk-stage>`)}
    <bk-stage ratio="3/2">${picture}<bk-image-focus slot="overlay" x="62" y="60" movable data-state="focus" data-state-part="[part=frame]"></bk-image-focus></bk-stage></bk-grid>`,
};

/** The component tokens change the corners. */
export const Tokens: Story = {
  render: () => html`<bk-stage ratio="3/2">${picture}<bk-image-focus slot="overlay" x="62" y="60" width="16" height="24"
    style="--bk-image-focus-color: var(--bk-warning-solid); --bk-image-focus-line: var(--bk-space-1); --bk-image-focus-corner: 40%"></bk-image-focus></bk-stage>`,
};
