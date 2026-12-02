import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-avatar.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-icon.js";
import "./bk-icon-tile.js";
import "./bk-page-header.js";
import "./bk-stack.js";

type Args = { heading: string; description: string; eyebrow: string; divider: boolean };

const meta = {
  title: "Page/Page Header",
  component: "bk-page-header",
  args: { heading: "Design review", description: "Concept for the shared component library, ready for feedback.", eyebrow: "Project", divider: true },
  render: (a) => html`<bk-page-header heading=${a.heading} description=${a.description} eyebrow=${a.eyebrow} ?divider=${a.divider}>
    <bk-chip slot="badges" tone="success" dot>Published</bk-chip>
    <bk-chip slot="badges" icon="visibility-off">Private</bk-chip>
    <span slot="meta"><bk-avatar name="Alex Rivera" size="xs" decorative></bk-avatar> Alex Rivera</span>
    <span slot="meta">Updated 2 hours ago</span>
    <span slot="meta">12 artifacts</span>
    <bk-button slot="actions" icon="link">Share</bk-button>
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New artifact</bk-button>
    <bk-button slot="actions" variant="outline" icon="more-vert" label="More actions"></bk-button>
  </bk-page-header>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** A `<bk-breadcrumbs>` in the `breadcrumbs` slot stands above the heading; the action sits at the end. */
export const WithBreadcrumbs: Story = {
  name: "With breadcrumbs",
  render: () => html`<bk-page-header heading="Q3 report">
    <bk-breadcrumbs slot="breadcrumbs"><a href="#">Projects</a><a href="#">Finance</a><span>Q3 report</span></bk-breadcrumbs>
    <bk-button slot="actions">Export</bk-button>
  </bk-page-header>`,
};

/** A start visual: a heading alone sits on its middle; with a description the visual starts at the top, beside the heading. */
export const WithStartVisual: Story = {
  name: "With start visual",
  render: () => html`<bk-stack>
    <bk-page-header heading="History" level="2">
      <bk-icon-tile slot="start" icon="history"></bk-icon-tile>
      <bk-button slot="actions" icon="refresh">Refresh</bk-button>
    </bk-page-header>
    <bk-page-header heading="Usage" level="2" description="What your sessions would cost at the API list prices, read from every transcript. A plan isn't billed this; it shows how much work went in.">
      <bk-icon-tile slot="start" icon="monitoring"></bk-icon-tile>
      <bk-button slot="actions" icon="refresh">Refresh</bk-button>
    </bk-page-header>
  </bk-stack>`,
};

/** Only a heading: no eyebrow, no description, no divider. */
export const Minimal: Story = {
  args: { description: "", eyebrow: "", divider: false, heading: "Settings" },
  render: (a) => html`<bk-page-header heading=${a.heading} description=${a.description} eyebrow=${a.eyebrow} ?divider=${a.divider}></bk-page-header>`,
};

/** In a narrow container the heading wraps and the actions move below it. */
export const Narrow: Story = {
  parameters: { width: "md" },
  render: () => html`<div>
    <bk-page-header heading="A rather long project title that wraps" description="Actions wrap below the heading on narrow containers.">
      <bk-button slot="actions">Share</bk-button><bk-button slot="actions" variant="solid" tone="accent">Open</bk-button>
    </bk-page-header></div>`,
};

/** `snap` watches the header: it sets `collapsed` and fires `toggle` when it scrolls out of view. A shell shows the heading in its own header then (see Patterns / Mobile Header). */
export const Snap: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-page-header heading="Orders" description="42 open" snap></bk-page-header>`,
};
