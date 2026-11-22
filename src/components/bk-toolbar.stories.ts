import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-toolbar.js";
import "./bk-divider.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-icon-button.js";
import "./bk-input.js";
import "./bk-segmented.js";
import "./bk-segment.js";
import "./bk-select.js";
import "./bk-surface.js";
import "./bk-tooltip.js";

type Args = { orientation: string; variant: string; label?: string };

const meta = {
  title: "Actions/Toolbar",
  component: "bk-toolbar",
  args: { orientation: "horizontal", variant: "plain" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    variant: { control: "inline-radio", options: ["plain", "floating"] },
    label: { control: false },
  },
  render: (a) => html`<bk-toolbar label="Image" orientation=${a.orientation} variant=${a.variant}>
    <bk-icon-button icon="zoom-out" label="Zoom out"></bk-icon-button>
    <bk-icon-button icon="zoom-in" label="Zoom in"></bk-icon-button>
    <bk-divider></bk-divider>
    <bk-icon-button icon="refresh" label="Rotate"></bk-icon-button>
    <bk-icon-button icon="download" label="Download"></bk-icon-button>
    <bk-icon-button icon="delete" label="Delete" tone="danger"></bk-icon-button>
  </bk-toolbar>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One tab stop: Tab enters at the control used last, the arrow keys move, Home and End jump. */
export const Playground: Story = {};

/** Buttons with labels, toggles (`pressed`) and dividers between the groups. */
export const Groups: Story = {
  render: () => html`<bk-toolbar label="Document">
    <bk-button variant="ghost" size="sm" icon="visibility" pressed>Preview</bk-button>
    <bk-button variant="ghost" size="sm" icon="edit">Edit</bk-button>
    <bk-divider></bk-divider>
    <bk-tooltip content="Copy link"><bk-icon-button size="sm" icon="link" label="Copy link"></bk-icon-button></bk-tooltip>
    <bk-tooltip content="Download"><bk-icon-button size="sm" icon="download" label="Download"></bk-icon-button></bk-tooltip>
    <bk-divider></bk-divider>
    <bk-button variant="ghost" size="sm" icon="star" disabled>Favourite</bk-button>
  </bk-toolbar>`,
};

/**
 * Fields and composite controls: a text field keeps the arrow keys for its caret, a segmented
 * control keeps its own arrow keys; Tab moves on from them.
 */
export const WithFields: Story = {
  name: "With fields",
  parameters: { width: "xl" },
  render: () => html`<bk-toolbar label="Filter">
    <bk-input size="sm" aria-label="Search" placeholder="Search"><bk-icon slot="start" name="search"></bk-icon></bk-input>
    <bk-select size="sm" aria-label="Sort" value="new"><option value="new">Newest</option><option value="old">Oldest</option></bk-select>
    <bk-segmented size="sm" value="list" aria-label="View"><bk-segment value="list">List</bk-segment><bk-segment value="grid">Grid</bk-segment></bk-segmented>
    <bk-divider></bk-divider>
    <bk-icon-button size="sm" icon="filter" label="More filters"></bk-icon-button>
  </bk-toolbar>`,
};

/** `orientation="vertical"`: Up and Down move; dividers run across. */
export const Vertical: Story = {
  render: () => html`<bk-toolbar label="Zoom" orientation="vertical" variant="floating">
    <bk-tooltip content="Zoom in" placement="right"><bk-icon-button icon="zoom-in" label="Zoom in"></bk-icon-button></bk-tooltip>
    <bk-tooltip content="Zoom out" placement="right"><bk-icon-button icon="zoom-out" label="Zoom out"></bk-icon-button></bk-tooltip>
    <bk-divider></bk-divider>
    <bk-tooltip content="Reset" placement="right"><bk-icon-button icon="refresh" label="Reset"></bk-icon-button></bk-tooltip>
  </bk-toolbar>`,
};

/**
 * `variant="floating"`: a small surface on the overlay layer for controls laid over media (a 3D
 * view, an image, a document). The stage places it; the toolbar does not position itself.
 */
export const Floating: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-surface layer="sunken" bordered padding="0" class="demo-float-stage">
    <div class="demo-media-claim" aria-hidden="true"></div>
    <bk-toolbar label="Viewer" variant="floating" class="demo-float-top-end">
      <bk-select size="sm" aria-label="Printer" value="p2s"><option value="p2s">Bambu Lab P2S</option><option value="a1">Bambu Lab A1</option></bk-select>
      <bk-tooltip content="Show build plate"><bk-icon-button size="sm" icon="image" label="Show build plate" pressed></bk-icon-button></bk-tooltip>
    </bk-toolbar>
    <bk-toolbar label="Zoom" variant="floating" class="demo-float-bottom">
      <bk-icon-button size="sm" icon="zoom-out" label="Zoom out"></bk-icon-button>
      <bk-icon-button size="sm" icon="zoom-in" label="Zoom in"></bk-icon-button>
      <bk-divider></bk-divider>
      <bk-icon-button size="sm" icon="refresh" label="Reset view"></bk-icon-button>
    </bk-toolbar>
  </bk-surface>`,
};

/** Glass: a translucent background with a backdrop blur, set through the tokens. */
export const Glass: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-surface layer="sunken" bordered padding="0" class="demo-float-stage">
    <div class="demo-media-claim" aria-hidden="true"></div>
    <bk-toolbar label="Zoom" variant="floating" class="demo-float-bottom" style="--bk-toolbar-bg: var(--bk-surface-glass); --bk-toolbar-backdrop: var(--bk-glass); --bk-toolbar-radius: var(--bk-radius-full)">
      <bk-icon-button size="sm" icon="zoom-out" label="Zoom out"></bk-icon-button>
      <bk-icon-button size="sm" icon="zoom-in" label="Zoom in"></bk-icon-button>
    </bk-toolbar>
  </bk-surface>`,
};
