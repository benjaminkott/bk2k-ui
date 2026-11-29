import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-icon-tile.js";
import "./bk-text.js";

type Args = { variant: string; padding: string; interactive: boolean; href?: string; tone?: string; edge?: string; selected: boolean; mediaRatio?: string; reveal: boolean; label?: string };

const img = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#6d7cff"/><stop offset="1" stop-color="#c86dff"/></linearGradient></defs><rect width="640" height="320" fill="url(#g)"/></svg>`);

const meta = {
  title: "Containers/Card",
  component: "bk-card",
  args: { variant: "outlined", padding: "md", interactive: false, tone: "", selected: false, mediaRatio: "", reveal: false },
  argTypes: {
    label: { control: false },
    variant: { control: "inline-radio", options: ["outlined", "elevated", "flat"] },
    padding: { control: "inline-radio", options: ["none", "sm", "md", "lg"] },
    tone: { control: "select", options: ["", "neutral", "accent", "info", "success", "warning", "danger", "attention"] },
    mediaRatio: { control: "select", options: ["", "1", "4/3", "16/9"] },
  },
  render: (a) => html`<bk-card class="demo-w-sm" variant=${a.variant} padding=${a.padding} ?interactive=${a.interactive} href=${ifDefined(a.href || undefined)}
    tone=${ifDefined(a.tone || undefined)} ?selected=${a.selected}
    media-ratio=${ifDefined(a.mediaRatio || undefined)} ?reveal=${a.reveal}>
    <img slot="media" src=${img} alt="" />
    <bk-chip slot="media-start" size="sm" variant="solid" tone="accent">New</bk-chip>
    <bk-chip slot="media-end" size="sm" tone="neutral">12 pages</bk-chip>
    <strong slot="header">Design review</strong><bk-chip slot="actions" tone="accent" size="sm">Draft</bk-chip>
    Concept for the shared component library, ready for feedback.
    <bk-button slot="footer" size="sm" variant="ghost">Later</bk-button><bk-button slot="footer" size="sm" variant="solid" tone="accent">Open</bk-button>
  </bk-card>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `tone` tints the card: a soft background over the layer and a calm tone border. */
export const Tones: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="200px">
    ${["neutral", "accent", "info", "success", "warning", "danger", "attention"].map((t) => html`<bk-card tone=${t} heading=${t[0].toUpperCase() + t.slice(1)}>Soft background, tone border.</bk-card>`)}
  </bk-grid>`,
};

export const Variants: Story = {
  render: () => html`<bk-grid min="200px">
    <bk-card><strong slot="header">Outlined</strong>Default.</bk-card>
    <bk-card variant="elevated"><strong slot="header">Elevated</strong>Shadow, no border.</bk-card>
    <bk-card variant="flat"><strong slot="header">Flat</strong>Subtle fill.</bk-card>
    <bk-card href="#"><strong slot="header">Link</strong>The whole card is a link.</bk-card>
  </bk-grid>`,
};

export const WithMedia: Story = {
  name: "With media",
  render: () => html`<bk-card class="demo-w-sm">
    <img slot="media" src=${img} alt="" class="demo-media" />
    <strong slot="header">Gradient study</strong><bk-button variant="ghost" slot="actions" icon="more-vert" label="More" size="sm"></bk-button>
    Two colours, one diagonal.
  </bk-card>`,
};

/**
 * `media-start` and `media-end` sit in the top corners over the media, `media-bottom-start` and
 * `media-bottom-end` in the bottom corners. `reveal` shows all overlay items only while the card
 * is hovered or holds focus (on touch screens they always show); `data-reveal` on one item does
 * that for this item only, `data-reveal="false"` keeps one item of a `reveal` card visible.
 * `media-ratio` fixes the shape of the media region; `--bk-card-media-fit: contain` shows all of
 * the picture.
 */
export const MediaOverlays: Story = {
  name: "Media overlays",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="200px">
    <bk-card padding="sm" media-ratio="1">
      <img slot="media" src=${img} alt="" />
      <bk-chip slot="media-start" size="sm" tone="success" variant="solid">Done</bk-chip>
      <bk-text variant="small">Badge, always visible.</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="1">
      <img slot="media" src=${img} alt="" />
      <bk-chip slot="media-end" size="sm" tone="neutral">Front</bk-chip>
      <bk-button slot="media-end" data-reveal size="sm" variant="outline" icon="close" label="Delete"></bk-button>
      <bk-text variant="small">The chip stays; delete beside it on hover or focus.</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="3/4" reveal>
      <img slot="media" src=${img} alt="" />
      <bk-button slot="media-start" data-reveal="false" size="sm" variant="solid" tone="warning" icon="star" label="Unfavourite"></bk-button>
      <bk-button slot="media-end" size="sm" variant="outline" icon="more-vert" label="More"></bk-button>
      <bk-text variant="small">All overlays on hover or focus, the favourite stays.</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="4/3">
      <img slot="media" src=${img} alt="" />
      <bk-chip slot="media-bottom-start" size="sm" tone="warning" variant="solid">2 waiting</bk-chip>
      <bk-chip slot="media-bottom-end" size="sm" tone="neutral">12 pages</bk-chip>
      <bk-text variant="small">Badges in the bottom corners.</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="3/4" reveal>
      <img slot="media" src=${img} alt="" />
      <bk-button slot="media-start" size="sm" variant="outline" icon="star" label="Favourite"></bk-button>
      <bk-button slot="media-end" size="sm" variant="outline" icon="more-vert" label="More"></bk-button>
      <bk-text variant="small">All overlays on hover or focus.</bk-text>
    </bk-card>
    <bk-card href="#" media-ratio="4/3" heading="Link card">
      <img slot="media" src=${img} alt="" />
      <bk-chip slot="media-start" size="sm" variant="solid" tone="accent" icon="star">Featured</bk-chip>
      Only badges over the media of a link.
    </bk-card>
  </bk-grid>`,
};

/** `media-ratio` takes any CSS aspect ratio; the media covers the region. */
export const MediaRatio: Story = {
  name: "Media ratio",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="160px">
    ${["16/9", "4/3", "1", "3/4"].map((r) => html`<bk-card padding="sm" media-ratio=${r}><img slot="media" src=${img} alt="" /><bk-text variant="small">${r}</bk-text></bk-card>`)}
  </bk-grid>`,
};

/** `selected` marks the chosen card in a grid: accent border and ring. */
export const Selected: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-grid min="160px" role="listbox" aria-label="Renders">
    <bk-card padding="sm" media-ratio="1" role="option" aria-selected="false"><img slot="media" src=${img} alt="" /><bk-text variant="small">First</bk-text></bk-card>
    <bk-card padding="sm" media-ratio="1" role="option" aria-selected="true" selected><img slot="media" src=${img} alt="" /><bk-text variant="small">Chosen</bk-text></bk-card>
    <bk-card padding="sm" media-ratio="1" role="option" aria-selected="false"><img slot="media" src=${img} alt="" /><bk-text variant="small">Third</bk-text></bk-card>
  </bk-grid>`,
};

/** `heading` + `level` for a plain title; the header slot still takes rich markup. */
export const Heading: Story = {
  render: () => html`<bk-grid min="220px">
    <bk-card heading="Release notes" level="2">Version 2.4 adds density to panels and navs.</bk-card>
    <bk-card heading="Usage">Shared by every app.<bk-button slot="footer" size="sm">Open</bk-button></bk-card>
    <bk-card heading="Display"><bk-icon slot="start" name="palette"></bk-icon>A start visual sits before the heading, on its line.</bk-card>
    <bk-card heading="Costs"><bk-icon-tile slot="start" icon="payments"></bk-icon-tile>A taller visual: the heading sits on its middle.</bk-card>
  </bk-grid>`,
};

/**
 * A linked card with an `eyebrow` row above the heading (what it belongs to, a status at the end of a
 * `bk-bar`) and an arrow in `actions` with `data-reveal`: it shows on hover or focus and keeps its room.
 */
export const LinkedWithEyebrow: Story = {
  name: "Linked, with eyebrow and arrow",
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="260px">
    ${(["", "hover", "focus"] as const).map((state) => html`<bk-card href="#session" data-state=${ifDefined(state || undefined)}>
      <bk-bar slot="eyebrow"><bk-text variant="small" mono overflow="ellipsis">backoffice</bk-text>
        <bk-chip slot="end" size="sm" tone="info" dot>Working</bk-chip></bk-bar>
      <h3 slot="header">Add Storybook for the Lit components</h3>
      <bk-icon slot="actions" name="arrow-forward" data-reveal></bk-icon>
      ${state ? `On ${state}: the arrow shows.` : "At rest: no arrow, its room kept."}
    </bk-card>`)}
  </bk-grid>`,
};

/**
 * A link card with buttons: a click anywhere on the card opens it, the header actions and the
 * footer buttons work on their own. Tab reaches the link first, then the buttons.
 */
export const LinkWithControls: Story = {
  name: "Link with controls",
  parameters: { width: "sm" },
  render: () => html`<bk-card href="#session" heading="Fix the flaky Playwright test">
    <bk-chip slot="actions" size="sm" tone="success">Done</bk-chip>
    The test waits for the page tree now. All 412 tests pass.
    <bk-bar slot="footer"><bk-chip size="sm">large</bk-chip>
      <bk-button slot="end" variant="ghost" size="sm" icon="close" label="End this session"></bk-button></bk-bar>
  </bk-card>`,
};

/** `busy` covers the card with a veil and a spinner and blocks it while its data reloads. The veil shows after a short delay, so a fast reload does not flash. */
export const Busy: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-card heading="Orders">
    <bk-text>128 orders match the filter. Totals and rows load again after a change.</bk-text>
    <bk-button slot="footer" @click=${(e: Event) => {
      const card = (e.currentTarget as HTMLElement).closest("bk-card")!;
      card.busy = true;
      setTimeout(() => { card.busy = false; }, 2000);
    }}>Reload</bk-button>
  </bk-card>`,
};

export const States: Story = {
  render: () => html`<bk-grid min="200px">
    <bk-card href="#a" heading="Link card">Default</bk-card>
    <bk-card href="#b" heading="Hover" data-state="hover">Lifts to the overlay shadow.</bk-card>
    <bk-card href="#c" heading="Pressed" data-state="active">Back to rest.</bk-card>
    <bk-card href="#d" heading="Focus" data-state="focus">Keyboard ring.</bk-card>
    <bk-card heading="Holds focus">Only the focused control shows it, not the card.<bk-button slot="footer" size="sm" data-state="focus">Action</bk-button></bk-card>
    <bk-card interactive heading="Interactive" data-state="hover">Clickable without href.</bk-card>
    <bk-card interactive selected heading="Selected, hover" data-state="hover" data-state-still>The choice stays visible.</bk-card>
    <bk-card interactive tone="info" heading="Tone, pressed" data-state="active">Tint under the press.</bk-card>
    <bk-card padding="sm" media-ratio="16/9" reveal>
      <img slot="media" src=${img} alt="" />
      <bk-button slot="media-end" size="sm" variant="outline" icon="close" label="Delete"></bk-button>
      <bk-text variant="small">Revealed overlay, at rest</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="16/9" reveal data-state="hover">
      <img slot="media" src=${img} alt="" />
      <bk-button slot="media-end" size="sm" variant="outline" icon="close" label="Delete"></bk-button>
      <bk-text variant="small">Hover shows it</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="16/9" reveal data-state="focus">
      <img slot="media" src=${img} alt="" />
      <bk-button slot="media-end" size="sm" variant="outline" icon="close" label="Delete"></bk-button>
      <bk-text variant="small">Focus shows it</bk-text>
    </bk-card>
  </bk-grid>`,
};
