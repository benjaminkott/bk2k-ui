import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkDialog } from "./bk-dialog.js";
import type { BkPopover } from "./bk-popover.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-checkbox.js";
import "./bk-bar.js";
import "./bk-cluster.js";
import "./bk-dialog.js";
import "./bk-input-text.js";
import "./bk-popover.js";
import "./bk-surface.js";
import "./bk-select.js";
import "./bk-stack.js";

type Args = { placement: string; label: string };

const placements = ["bottom-start", "bottom", "bottom-end", "top-start", "top", "top-end", "left-start", "left", "left-end", "right-start", "right", "right-end"];

const filters = html`<bk-stack class="demo-fw-xs">
  <strong class="demo-small">Filter artifacts</strong>
  <bk-select label="Status" size="sm" value="any"><option value="any">Any status</option><option value="draft">Draft</option><option value="published">Published</option></bk-select>
  <bk-checkbox checked>Only mine</bk-checkbox>
  <bk-checkbox>Include archived</bk-checkbox>
  <bk-bar>
    <bk-button slot="end" size="sm" variant="ghost" @click=${(e: Event) => ((e.target as HTMLElement).closest("bk-popover") as BkPopover).hide()}>Reset</bk-button>
    <bk-button slot="end" size="sm" variant="solid" tone="accent" @click=${(e: Event) => ((e.target as HTMLElement).closest("bk-popover") as BkPopover).hide()}>Apply</bk-button>
  </bk-bar>
</bk-stack>`;

const meta = {
  title: "Overlays/Popover",
  component: "bk-popover",
  args: { placement: "bottom-start", label: "Filters" },
  argTypes: { placement: { control: "select", options: placements } },
  render: (a) => html`<div class="demo-stage" style="--demo-stage-height: 340px">
    <bk-popover placement=${a.placement} label=${a.label}>
      <bk-button slot="trigger" icon="filter">Filters</bk-button>
      ${filters}
    </bk-popover>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A button opens a popover beside it. */
export const Playground: Story = {};

/** A popover takes any content. */
export const RichContent: Story = {
  name: "Rich content",
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 240px">
    <bk-popover label="Share">
      <bk-button slot="trigger" variant="solid" tone="accent" icon="link">Share</bk-button>
      <bk-stack class="demo-fw-sm">
        <bk-input-text label="Link" size="sm" value="https://example.com/design/review" readonly></bk-input-text>
        <span class="demo-note">Anyone with the link can view. Sign-in is required to comment.</span>
        <bk-bar><bk-button slot="end" size="sm" icon="copy">Copy link</bk-button></bk-bar>
      </bk-stack>
    </bk-popover>
  </div>`,
};

/** The popover opens on each side of its trigger. */
export const Placements: Story = {
  render: () => html`<div class="demo-placements">
    ${placements.map((p) => html`<bk-popover placement=${p} label=${p}>
      <bk-button slot="trigger" size="sm">${p}</bk-button>
      <span class="demo-small">Placed <code>${p}</code></span>
    </bk-popover>`)}
  </div>`,
};

/**
 * The popover's content rendered inline (what the panel shows), and the trigger in its
 * interaction states. Open the real popover with the button in the other stories.
 */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-cluster>
      <bk-button data-state="hover" icon="filter">Hover</bk-button>
      <bk-button data-state="focus" icon="filter">Focus visible</bk-button>
      <bk-button data-state="active" icon="filter">Pressed</bk-button>
      <bk-button icon="filter" disabled>Disabled</bk-button>
    </bk-cluster>
    <bk-surface class="demo-w-sm" layer="overlay" padding="3" radius="md">
      ${filters}
    </bk-surface>
  </bk-stack>`,
};

/** A popover on a button in a card. */
export const InACard: Story = {
  name: "Inside a clipping card",
  render: () => html`<div class="demo-stage" style="--demo-stage-height: 360px">
    <bk-card class="demo-w-sm demo-clip demo-h-short">
      <strong slot="header">Artifacts</strong>
        <bk-popover slot="actions" label="Filters" placement="bottom-end">
          <bk-button variant="ghost" slot="trigger" icon="filter" label="Filters"></bk-button>
          ${filters}
        </bk-popover>
      The card clips its content (overflow: hidden); the popover is in the top layer and isn't cut off.
    </bk-card>
  </div>`,
};

/** A popover inside a dialog opens above it. */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as BkDialog).show()}>Open dialog</bk-button>
    <bk-dialog heading="Export" description="Choose what to include.">
      <bk-cluster>
        <span>Columns</span>
        <bk-popover label="Columns" id="dialog-popover">
          <bk-button slot="trigger" size="sm" icon-end="chevron-down">6 of 8</bk-button>
          <bk-stack><bk-checkbox checked>Name</bk-checkbox><bk-checkbox checked>Owner</bk-checkbox><bk-checkbox>Created</bk-checkbox></bk-stack>
        </bk-popover>
      </bk-cluster>
      <bk-button slot="footer" data-close>Cancel</bk-button>
      <bk-button slot="footer" data-close variant="solid" tone="accent">Export</bk-button>
    </bk-dialog>`,
};
