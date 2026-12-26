import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { photos } from "../stories/photos.js";
import "./bk-button.js";
import "./bk-grid.js";
import "./bk-panel.js";
import "./bk-stage.js";

type Args = { ratio: string; label: string };

const photo = (p: { src: string; alt: string }) => html`<img src=${p.src} alt=${p.alt}>`;

const meta = {
  title: "Layout/Stage",
  component: "bk-stage",
  args: { ratio: "16/9", label: "Preview" },
  argTypes: {
    ratio: { control: "inline-radio", options: ["16/9", "4/3", "1", "9/16"] },
    label: { control: false },
  },
  render: (a) => html`<div class="demo-fill-frame"><bk-stage ratio=${a.ratio} label=${a.label}>${photo(photos.coast)}</bk-stage></div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The frame is as large as the space allows. Change the ratio: the frame stays in the middle and whole. */
export const Playground: Story = {};

/** Three ratios in equal boxes. A picture with another ratio stays whole on the background of the frame. */
export const Ratios: Story = {
  render: () => html`<bk-grid min="xs">${["16/9", "1", "9/16"].map((ratio) => html`
    <div class="demo-fill-frame short"><bk-stage ratio=${ratio} label=${ratio}>${photo(photos.boats)}</bk-stage></div>`)}</bk-grid>`,
};

/** Without a height of the container, the width and the ratio give the height. */
export const WithoutHeight: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stage label="Preview">${photo(photos.walk)}</bk-stage>`,
};

/** The slot `overlay` contains layers over the frame: here the safe area of a title, drawn with the ratio of the frame. */
export const Overlay: Story = {
  render: () => html`<div class="demo-fill-frame"><bk-stage label="Preview with the safe area">
    ${photo(photos.pool)}
    <svg slot="overlay" class="demo-stage-guides" viewBox="0 0 160 90" aria-hidden="true">
      <rect x="8" y="4.5" width="144" height="81"></rect><path d="M80 41v8M76 45h8"></path>
    </svg>
  </bk-stage></div>`,
};

/** In a panel, the stage uses the height that the header and the footer leave, and keeps the padding of the panel. */
export const InAPanel: Story = {
  render: () => html`<div class="demo-fill-frame"><bk-panel heading="Preview">
    <bk-button slot="actions" variant="ghost" size="sm" icon="fullscreen" label="Full screen"></bk-button>
    <bk-stage label="Preview">${photo(photos.coast)}</bk-stage>
  </bk-panel></div>`,
};
