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

type Args = { variant: string; padding: string; interactive: boolean; href?: string; tone?: string; selected: boolean; mediaRatio?: string; reveal: boolean; label?: string };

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

/** `outlined` has a border, `elevated` a shadow and no border, `flat` a subtle fill and neither. */
export const Variants: Story = {
  render: () => html`<bk-grid min="200px">
    <bk-card heading="Outlined">The default.</bk-card>
    <bk-card variant="elevated" heading="Elevated">A shadow, no border.</bk-card>
    <bk-card variant="flat" heading="Flat">A subtle fill.</bk-card>
  </bk-grid>`,
};

/** `tone` tints the card: a soft background over the layer and a calm border in the tone. */
export const Tones: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="200px">
    ${["neutral", "accent", "info", "success", "warning", "danger", "attention"].map((t) => html`<bk-card tone=${t} heading=${t[0].toUpperCase() + t.slice(1)}>A soft background and a border in the tone.</bk-card>`)}
  </bk-grid>`,
};

/**
 * `heading` and `level` give a plain title. The `header` slot takes rich markup instead. A visual in
 * `start` sits before the heading: an icon on its line, a taller tile on its middle.
 */
export const Heading: Story = {
  render: () => html`<bk-grid min="220px">
    <bk-card heading="Release notes" level="2">Version 2.4 adds a week view to the calendar.</bk-card>
    <bk-card><h3 slot="header">Usage <bk-chip size="sm" tone="info">Beta</bk-chip></h3>Rich markup in the header slot.<bk-button slot="footer" size="sm">Open</bk-button></bk-card>
    <bk-card heading="Display"><bk-icon slot="start" name="palette"></bk-icon>An icon sits on the line of the heading.</bk-card>
    <bk-card heading="Costs"><bk-icon-tile slot="start" icon="payments"></bk-icon-tile>The heading sits on the middle of a taller visual.</bk-card>
  </bk-grid>`,
};

/** The `media` slot bleeds to the edges of the card. `media-ratio` takes any CSS aspect ratio; the media covers the region. */
export const MediaRatio: Story = {
  name: "Media ratio",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="160px">
    ${["16/9", "4/3", "1", "3/4"].map((r) => html`<bk-card padding="sm" media-ratio=${r}><img slot="media" src=${img} alt="" /><bk-text variant="small">${r}</bk-text></bk-card>`)}
  </bk-grid>`,
};

/**
 * `media-start` and `media-end` sit in the top corners over the media, `media-bottom-start` and
 * `media-bottom-end` in the bottom corners. `reveal` shows all overlay items only while the card
 * is hovered or holds focus. On touch screens they always show. `data-reveal` on one item does
 * that for this item only. `data-reveal="false"` keeps one item of a `reveal` card visible.
 */
export const MediaOverlays: Story = {
  name: "Media overlays",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="200px">
    <bk-card padding="sm" media-ratio="1">
      <img slot="media" src=${img} alt="" />
      <bk-chip slot="media-start" size="sm" tone="success" variant="solid">Done</bk-chip>
      <bk-text variant="small">A badge, always visible.</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="1">
      <img slot="media" src=${img} alt="" />
      <bk-chip slot="media-bottom-start" size="sm" tone="warning" variant="solid">2 waiting</bk-chip>
      <bk-chip slot="media-bottom-end" size="sm" tone="neutral">12 pages</bk-chip>
      <bk-text variant="small">Badges in the bottom corners.</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="1">
      <img slot="media" src=${img} alt="" />
      <bk-chip slot="media-end" size="sm" tone="neutral">Front</bk-chip>
      <bk-button slot="media-end" data-reveal size="sm" variant="outline" icon="close" label="Delete"></bk-button>
      <bk-text variant="small">The chip stays. The delete button shows on hover or focus.</bk-text>
    </bk-card>
    <bk-card padding="sm" media-ratio="1" reveal>
      <img slot="media" src=${img} alt="" />
      <bk-button slot="media-start" data-reveal="false" size="sm" variant="solid" tone="warning" icon="star" label="Unfavourite"></bk-button>
      <bk-button slot="media-end" size="sm" variant="outline" icon="more-vert" label="More"></bk-button>
      <bk-text variant="small">All overlays show on hover or focus. The favourite stays.</bk-text>
    </bk-card>
  </bk-grid>`,
};

/**
 * With `href` the whole card is a link. An `eyebrow` row above the heading says what the card belongs to. An
 * arrow in `actions` with `data-reveal` shows on hover or focus and keeps its room. Buttons in `actions` and in
 * the `footer` work on their own: Tab reaches the link first, then the buttons.
 */
export const Linked: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="260px">
    <bk-card href="#session">
      <bk-bar slot="eyebrow"><bk-text variant="small" mono overflow="ellipsis">backoffice</bk-text>
        <bk-chip slot="end" size="sm" tone="info" dot>Working</bk-chip></bk-bar>
      <h3 slot="header">Add a week view to the calendar</h3>
      <bk-icon slot="actions" name="arrow-forward" data-reveal></bk-icon>
      The arrow shows on hover or focus.
    </bk-card>
    <bk-card href="#session" heading="Fix the test that fails at random">
      <bk-chip slot="actions" size="sm" tone="success">Done</bk-chip>
      The test waits for the page tree now. All 412 tests pass.
      <bk-bar slot="footer"><bk-chip size="sm">large</bk-chip>
        <bk-button slot="end" variant="ghost" size="sm" icon="close" label="End this session"></bk-button></bk-bar>
    </bk-card>
  </bk-grid>`,
};

/** `selected` marks the chosen card in a grid: an accent border and a ring. Give the state to assistive technology too. */
export const Selected: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-grid min="160px" role="listbox" aria-label="Renders">
    <bk-card padding="sm" media-ratio="1" role="option" aria-selected="false"><img slot="media" src=${img} alt="" /><bk-text variant="small">First</bk-text></bk-card>
    <bk-card padding="sm" media-ratio="1" role="option" aria-selected="true" selected><img slot="media" src=${img} alt="" /><bk-text variant="small">Chosen</bk-text></bk-card>
    <bk-card padding="sm" media-ratio="1" role="option" aria-selected="false"><img slot="media" src=${img} alt="" /><bk-text variant="small">Third</bk-text></bk-card>
  </bk-grid>`,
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

/** The link card at rest, under the pointer, pressed and with keyboard focus; then the cards that react without `href`, and the parts that show on hover or focus. */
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
    <bk-card href="#e" heading="Arrow, at rest"><bk-icon slot="actions" name="arrow-forward" data-reveal></bk-icon>No arrow, its room kept.</bk-card>
    <bk-card href="#f" heading="Arrow, hover" data-state="hover"><bk-icon slot="actions" name="arrow-forward" data-reveal></bk-icon>The arrow shows.</bk-card>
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
