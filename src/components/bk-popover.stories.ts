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
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-popover.js";
import "./bk-toolbar.js";
import "./bk-chip.js";
import "./bk-surface.js";
import "./bk-select.js";
import "./bk-stack.js";

type Args = { placement: string; label: string; delay?: number; closeDelay?: number };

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
  argTypes: { placement: { control: "select", options: placements }, delay: { control: false }, closeDelay: { control: false } },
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

const tourStep = (n: number, heading: string, text: string, target: string, next?: string) => html`<bk-popover for=${target} id=${`tour-${n}`} label=${heading} placement="bottom">
  <bk-stack class="demo-fw-xs">
    <strong>${heading}</strong>
    <span class="demo-note">${text}</span>
    <bk-bar>
      <span class="demo-note">${n} of 3</span>
      <bk-button slot="end" size="sm" variant="ghost" @click=${(e: Event) => ((e.target as HTMLElement).closest("bk-popover") as BkPopover).hide()}>Skip</bk-button>
      <bk-button slot="end" size="sm" variant="solid" tone="accent" @click=${(e: Event) => {
        const pop = (e.target as HTMLElement).closest("bk-popover") as BkPopover;
        pop.hide();
        if (next) (pop.getRootNode() as Document | ShadowRoot).querySelector<BkPopover>(`#${next}`)?.show();
      }}>${next ? "Next" : "Done"}</bk-button>
    </bk-bar>
  </bk-stack>
</bk-popover>`;

/**
 * A coachmark: `for` anchors each popover to an element by id, without a trigger slot. A button
 * starts the tour; Next closes one step and opens the next.
 */
export const Coachmark: Story = {
  render: () => html`<div class="demo-stage">
    <bk-stack>
      <bk-button variant="solid" tone="accent" @click=${(e: Event) => ((e.target as HTMLElement).closest(".demo-stage")!.querySelector("#tour-1") as BkPopover).show()}>Start the tour</bk-button>
      <bk-cluster>
        <bk-button id="tour-a" icon="search">Search</bk-button>
        <bk-button id="tour-b" icon="filter">Filter</bk-button>
        <bk-button id="tour-c" icon="link">Share</bk-button>
      </bk-cluster>
      ${tourStep(1, "Search", "Find any artifact by name or owner.", "tour-a", "tour-2")}
      ${tourStep(2, "Filter", "Narrow the list by status.", "tour-b", "tour-3")}
      ${tourStep(3, "Share", "Send a link to your team.", "tour-c")}
    </bk-stack>
  </div>`,
};

/** A floating action button opens a `bk-menu`: the trigger is a `bk-button floating`. */
export const FloatingActionButton: Story = {
  name: "Floating action button",
  render: () => html`<div class="demo-float-stage demo-w-sm">
    <bk-menu class="demo-float-top-end" placement="bottom-end" label="Create">
      <bk-button slot="trigger" floating variant="solid" tone="accent" icon="add" label="Create"></bk-button>
      <bk-menu-item value="doc" icon="description">New document</bk-menu-item>
      <bk-menu-item value="folder" icon="folder">New folder</bk-menu-item>
      <bk-menu-item value="upload" icon="upload">Upload file</bk-menu-item>
    </bk-menu>
  </div>`,
};

/**
 * `hover` makes a preview card for a link: it opens after a short delay or on keyboard focus, the pointer can
 * enter it, and Esc closes it. The link keeps working; touch never opens the card.
 */
export const HoverCard: Story = {
  name: "Hover card",
  render: () => html`<div class="demo-stage">
    <p>Assigned to
      <bk-popover hover label="Alex Rivera">
        <a slot="trigger" href="#alex-rivera">Alex Rivera</a>
        <bk-stack class="demo-fw-xs">
          <strong>Alex Rivera</strong>
          <span class="demo-small">alex@example.com</span>
          <bk-cluster><bk-chip>Admin</bk-chip><bk-chip>backoffice</bk-chip></bk-cluster>
        </bk-stack>
      </bk-popover>
      on Monday.</p>
  </div>`,
};

/**
 * `selection-for` anchors the popover to the text the user selects in an element. Select a few words:
 * the toolbar appears above them. Alt+F10 moves focus into it, Esc closes it. It does not open on touch screens.
 */
export const AtASelection: Story = {
  name: "At a selection",
  parameters: { width: "md" },
  render: () => html`<div class="demo-stage">
    <p id="selection-article">Select any words in this paragraph to see the actions for the selection. The toolbar follows the text when the page scrolls and closes when the selection is empty again.</p>
    <bk-popover selection-for="selection-article" placement="top" label="Selection actions">
      <bk-toolbar label="Selection">
        <bk-button size="sm" variant="ghost" icon="chat">Ask</bk-button>
        <bk-button size="sm" variant="ghost" icon="edit">Comment</bk-button>
        <bk-button size="sm" variant="ghost" icon="copy">Copy</bk-button>
      </bk-toolbar>
    </bk-popover>
  </div>`,
};

/**
 * Below the width `--bk-sheet-below` (default 40rem) a popover opens as a bottom sheet. `sheet="always"` shows it
 * on every width. The content, the trigger and the keyboard stay the same; the scrim, Esc and a swipe down close it.
 */
export const AsASheet: Story = {
  name: "As a sheet",
  render: () => html`<bk-popover sheet="always" label="Filters">
    <bk-button slot="trigger" icon="filter">Filters</bk-button>
    ${filters}
  </bk-popover>`,
};

/** A button with `commandfor` and `command="--toggle"` opens the popover without script. */
export const WithoutScript: Story = {
  name: "Without script",
  render: () => html`<div class="demo-stage">
    <button commandfor="popover-no-script" command="--toggle">Details</button>
    <bk-popover id="popover-no-script" label="Details"><p>The popover anchors to the button that invoked it.</p></bk-popover>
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
