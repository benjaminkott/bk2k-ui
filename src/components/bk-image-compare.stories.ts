import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-image-compare.js";
import type { ImageCompareLoadDetail } from "./bk-image-compare.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-card.js";
import "./bk-stat.js";
import "./bk-grid.js";
import "./bk-button.js";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";

type Args = { label?: string; variant: "slider" | "side" | "stacked" | "toggle"; position: number; zoomable: boolean; immersive: boolean; beforeLabel: string; afterLabel: string };

/** A landscape as an SVG picture, 1200 × 800. `muted` gives the before picture: grey and flat. */
const scene = (muted: boolean) => {
  const c = muted
    ? { sky: "#b9bec4", sun: "#d9d9d6", far: "#8e959c", near: "#6d747b", lake: "#a3a9ae", tree: "#4f555b" }
    : { sky: "#8fc1e8", sun: "#ffd36b", far: "#6f9bc4", near: "#3f7f5a", lake: "#5aa7d6", tree: "#1f5a3a" };
  const trees = Array.from({ length: 14 }, (_, i) => {
    const x = 60 + i * 80;
    return `<path d="M${x} 640 l24 -90 l24 90 Z" fill="${c.tree}"/><rect x="${x + 20}" y="640" width="8" height="18" fill="#5b4636"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
    <rect width="1200" height="800" fill="${c.sky}"/><circle cx="920" cy="180" r="70" fill="${c.sun}"/>
    <path d="M0 520 L220 300 L380 440 L560 260 L760 470 L940 330 L1200 520 L1200 800 L0 800 Z" fill="${c.far}"/>
    <path d="M0 600 L300 470 L620 590 L900 500 L1200 610 L1200 800 L0 800 Z" fill="${c.near}"/>
    <ellipse cx="600" cy="720" rx="420" ry="50" fill="${c.lake}"/>${trees}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
const before = scene(true);
const after = scene(false);

const meta = {
  title: "Display/Image Compare",
  component: "bk-image-compare",
  args: { variant: "slider", position: 50, zoomable: false, immersive: false, beforeLabel: "Original", afterLabel: "Edited" },
  argTypes: { label: { control: false }, variant: { control: "inline-radio", options: ["slider", "side", "stacked", "toggle"] }, position: { control: { type: "range", min: 0, max: 100 } } },
  parameters: { width: "lg" },
  render: (a) => html`<bk-image-compare before-src=${before} after-src=${after} before-label=${a.beforeLabel} after-label=${a.afterLabel}
    variant=${a.variant} position=${a.position} ?zoomable=${a.zoomable} ?immersive=${a.immersive}></bk-image-compare>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Two pictures of the same subject, with a control for each property. */
export const Playground: Story = {};

/** `slider` lays the pictures on top of each other with a divider, `side` puts them next to each other, `stacked` one above the other, `toggle` shows one at a time. */
export const Variants: Story = {
  render: () => html`<bk-stack>
    <bk-image-compare before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
    <bk-image-compare variant="side" before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
    <bk-image-compare variant="stacked" before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
    <bk-image-compare variant="toggle" before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
  </bk-stack>`,
};

/**
 * `zoomable`: Ctrl + wheel, a pinch or a double click zooms, a drag pans. Both pictures show the same part, also side
 * by side. The keys and the zoom control do the same. `viewchange` reports a zoom or a pan of the user, for example to
 * show the same part in a `bk-image-viewer`.
 */
export const Zoomable: Story = {
  render: () => html`<bk-stack>
    <bk-image-compare zoomable before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
    <bk-image-compare zoomable variant="side" before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
  </bk-stack>`,
};

/**
 * `immersive` with `zoomable`: the pictures are the main content of a dialog. The plain wheel zooms, and a click steps
 * the zoom: 2×, 4×, then back to the whole picture. The zoom keys (+ − 0 and the arrows in a zoomed picture) also work
 * while a button of the dialog has the focus.
 */
export const Immersive: Story = {
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as BkDialog).show()}>Compare the pictures</bk-button>
    <bk-dialog heading="Original and edit" size="lg">
      <bk-image-compare zoomable immersive before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
      <bk-button slot="footer" data-close>Close</bk-button>
      <bk-button slot="footer" variant="solid" tone="accent" data-close>Use the edit</bk-button>
    </bk-dialog>`,
};

/** Without `before-src` the component shows the after picture alone, for example while the edit is not there yet. */
export const Single: Story = {
  render: () => html`<bk-image-compare after-src=${after} after-label="Edited"></bk-image-compare>`,
};

/** Slots `before` and `after` take any content instead of pictures, for example two panels with the same layout. The larger side gives the size. */
export const Content: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-image-compare before-label="Then" after-label="Today">
    <bk-card slot="before" heading="Plan A">
      <bk-grid cols="3" min="2xs">
        <bk-stat label="Income" value="3 200"></bk-stat>
        <bk-stat label="Costs" value="2 450"></bk-stat>
        <bk-stat label="Savings" value="750"></bk-stat>
      </bk-grid>
    </bk-card>
    <bk-card slot="after" heading="Plan B">
      <bk-grid cols="3" min="2xs">
        <bk-stat label="Income" value="4 100"></bk-stat>
        <bk-stat label="Costs" value="2 900"></bk-stat>
        <bk-stat label="Savings" value="1 200"></bk-stat>
      </bk-grid>
    </bk-card>
  </bk-image-compare>`,
};

/**
 * `--bk-image-compare-max-height` caps the height. Without `shaped` the box keeps the full width. With `shaped` it takes
 * the shape of the pictures: the width follows the ratio, also side by side.
 */
export const Shaped: Story = {
  render: () => html`<bk-stack>
    <bk-image-compare style="--bk-image-compare-max-height: 15rem" before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
    <bk-image-compare shaped style="--bk-image-compare-max-height: 15rem" before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
    <bk-image-compare shaped variant="side" style="--bk-image-compare-max-height: 15rem" before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>
  </bk-stack>`,
};

/** `--bk-image-compare-label-transform` and `--bk-image-compare-label-tracking` set the case of the names of the sides. Other styles go through the part `label`. */
export const StyledLabels: Story = {
  render: () => html`<bk-image-compare style="--bk-image-compare-label-transform: uppercase; --bk-image-compare-label-tracking: var(--bk-tracking-label)" before-src=${before} after-src=${after} before-label="Original" after-label="Edited"></bk-image-compare>`,
};

/** Shows the natural size of a picture in the chip of its side. */
function showSize(e: CustomEvent<ImageCompareLoadDetail>) {
  const chip = (e.currentTarget as HTMLElement).parentElement!.querySelector(`bk-chip[data-side="${e.detail.side}"]`);
  if (chip) chip.textContent = `${e.detail.side}: ${e.detail.naturalWidth} × ${e.detail.naturalHeight}`;
}

/** `load` fires for each picture, with its side and its natural size. The app shows the sizes in two chips. */
export const NaturalSize: Story = {
  render: () => html`<bk-stack>
    <bk-image-compare before-src=${before} after-src=${after} before-label="Original" after-label="Edited" @load=${showSize}></bk-image-compare>
    <bk-cluster><bk-chip size="sm" data-side="before"></bk-chip><bk-chip size="sm" data-side="after"></bk-chip></bk-cluster>
  </bk-stack>`,
};

/** The divider at rest, under the pointer and with keyboard focus; then at both ends, where the grip reaches past the edge. */
export const States: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-grid cols="3" min="2xs">
    <bk-image-compare before-src=${before} after-src=${after} position="30"></bk-image-compare>
    <bk-image-compare before-src=${before} after-src=${after} position="50" data-state="hover" data-state-part=".divider"></bk-image-compare>
    <bk-image-compare before-src=${before} after-src=${after} position="70" data-state="focus" data-state-part=".divider"></bk-image-compare>
    <bk-image-compare before-src=${before} after-src=${after} position="0"></bk-image-compare>
    <bk-image-compare before-src=${before} after-src=${after} position="100"></bk-image-compare>
  </bk-stack>`,
};

/** The built-in texts in German. */
export const Localized: Story = {
  render: () => html`<bk-image-compare lang="de" variant="toggle" before-src=${before} after-src=${after}></bk-image-compare>`,
};
