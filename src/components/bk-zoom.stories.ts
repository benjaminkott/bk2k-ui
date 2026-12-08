import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import "./bk-toolbar.js";
import "./bk-button.js";
import "./bk-zoom.js";
import type { BkZoom } from "./bk-zoom.js";

type Args = { value: number; min: number; max: number; step: number; increment: number; orientation: string; variant: string; size: string; disabled: boolean; editable: boolean; label?: string; zoomInLabel?: string; zoomOutLabel?: string; toLevel?: unknown; fromLevel?: unknown };

const meta = {
  title: "Actions/Zoom",
  component: "bk-zoom",
  args: { value: 1, min: 0.25, max: 4, step: 0.05, increment: 0.25, orientation: "horizontal", variant: "default", size: "md", disabled: false, editable: false },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // Accessible names only: nothing shows on screen.
    label: { control: false },
    zoomInLabel: { control: false },
    zoomOutLabel: { control: false },
    // Functions: the Level mapping story shows them.
    toLevel: { control: false },
    fromLevel: { control: false },
  },
  render: (a) => html`<bk-zoom variant=${a.variant} .value=${a.value} min=${a.min} max=${a.max} step=${a.step} increment=${a.increment}
    orientation=${a.orientation} size=${a.size} ?disabled=${a.disabled} ?editable=${a.editable}></bk-zoom>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Zoom out, the slider, zoom in and the level; the controls change its properties. */
export const Playground: Story = {};

/** `size` scales the buttons, the slider and the length of the slider. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-zoom size="sm" value="0.75"></bk-zoom>
    <bk-zoom value="1"></bk-zoom>
    <bk-zoom size="lg" value="1.5"></bk-zoom>
  </bk-stack>`,
};

/** `orientation="vertical"`: a column as on a map. Zoom in is at the top, the low end of the slider at the bottom. */
export const Vertical: Story = {
  render: () => html`<bk-cluster align="start">
    <bk-zoom orientation="vertical" size="sm" value="0.75"></bk-zoom>
    <bk-zoom orientation="vertical" value="1.25"></bk-zoom>
    <bk-zoom orientation="vertical" size="lg" value="2"></bk-zoom>
  </bk-cluster>`,
};

/** `variant="compact"`: zoom out, the level and zoom in, without a slider, for a small bar over a picture. The `end` slot takes a button that fits the picture. */
export const Compact: Story = {
  render: () => html`<bk-cluster>
    <bk-zoom variant="compact" size="sm" value="1"></bk-zoom>
    <bk-zoom variant="compact" value="3.06">
      <bk-button slot="end" variant="ghost" icon="fit-screen" label="Fit to view"></bk-button>
    </bk-zoom>
  </bk-cluster>`,
};

/**
 * `step` sets the granularity of the slider, `increment` the stops of the buttons. Here the slider moves in 1 %,
 * the buttons go from stop to stop in 50 %, between 10 % and 800 %.
 */
export const Steps: Story = {
  args: { min: 0.1, max: 8, step: 0.01, increment: 0.5, value: 1 },
};

/** `editable`: the level is a field. Type "150" or "150 %" and press Enter; Escape restores the level. */
export const Editable: Story = {
  render: () => html`<bk-stack>
    <bk-zoom editable value="1.5"></bk-zoom>
    <bk-zoom editable variant="compact" value="0.75"></bk-zoom>
  </bk-stack>`,
};

/**
 * `toLevel` and `fromLevel` map a value that is not a factor. Here the value is a camera position from 0 (far) to 1
 * (near), and the level runs from 40 % to 400 %. The slider moves in equal ratios of the zoom.
 */
export const LevelMapping: Story = {
  name: "Level mapping",
  render: () => html`<bk-stack>
    <bk-zoom editable min="0" max="1" step="0.01" increment="0.1" value="0.4"
      .toLevel=${(t: number) => 0.4 * 10 ** t} .fromLevel=${(level: number) => Math.log10(level / 0.4)}
      @input=${(e: Event) => { (e.currentTarget as HTMLElement).nextElementSibling!.textContent = `value: ${(e.currentTarget as BkZoom).value.toFixed(2)}`; }}></bk-zoom>
    <bk-text variant="small" muted>value: 0.40</bk-text>
  </bk-stack>`,
};

/** The app applies the zoom: `input` while the user drags, `change` on a commit. */
export const Events: Story = {
  render: () => html`<bk-stack>
    <bk-zoom @input=${(e: Event) => { (e.currentTarget as HTMLElement).nextElementSibling!.textContent = `input: ${(e.currentTarget as BkZoom).value}`; }}></bk-zoom>
    <bk-text variant="small" muted>input: 1</bk-text>
  </bk-stack>`,
};

/** At a limit the button for that direction is off; it stays focusable and says why. Hover, pressed and focus land on a real part. */
export const States: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="280px">
    <bk-zoom aria-label="Default"></bk-zoom>
    <bk-zoom data-state="hover" data-state-part="button[part='control']" aria-label="Hover on zoom out"></bk-zoom>
    <bk-zoom data-state="active" data-state-part=".thumb" aria-label="Slider pressed"></bk-zoom>
    <bk-zoom data-state="focus" data-state-part=".thumb" aria-label="Slider focused"></bk-zoom>
    <bk-zoom value="4" aria-label="At the largest level"></bk-zoom>
    <bk-zoom value="0.25" aria-label="At the smallest level"></bk-zoom>
    <bk-zoom disabled aria-label="Disabled"></bk-zoom>
  </bk-grid>`,
};

/** Over a map or a canvas, a floating toolbar gives the zoom its surface. The stage places the toolbar. */
export const InAToolbar: Story = {
  name: "In a toolbar",
  parameters: { width: "lg" },
  render: () => html`<bk-surface layer="sunken" bordered padding="none" class="demo-float-stage demo-float-stage-tall">
    <div class="demo-media-claim" aria-hidden="true">Canvas</div>
    <bk-toolbar label="Map" variant="floating" orientation="vertical" class="demo-float-end">
      <bk-zoom orientation="vertical" size="sm" value="1.25"></bk-zoom>
    </bk-toolbar>
    <bk-toolbar label="View" variant="floating" class="demo-float-bottom">
      <bk-zoom size="sm"></bk-zoom>
    </bk-toolbar>
  </bk-surface>`,
};

/** The names and the level follow the locale: German names, "125 %" with a space. */
export const Localized: Story = {
  render: () => html`<bk-cluster lang="de"><bk-zoom value="1.25"></bk-zoom></bk-cluster>`,
};

/** The tokens change the length of the slider, the gap and the look of the level. */
export const Tokens: Story = {
  render: () => html`<bk-zoom value="1.5" style="--bk-zoom-length: 6rem; --bk-zoom-gap: var(--bk-space-2); --bk-zoom-value-color: var(--bk-text);"></bk-zoom>`,
};
