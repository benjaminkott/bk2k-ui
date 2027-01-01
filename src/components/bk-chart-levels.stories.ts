import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { photos } from "../stories/photos.js";
import "./bk-chart-levels.js";
import { imageLevels, type BkChartLevels, type ImageLevels } from "./bk-chart-levels.js";
import "./bk-cluster.js";
import "./bk-input-slider.js";
import "./bk-stack.js";
import "./bk-stage.js";

/** A curve with a peak at `at` (0 to 1). */
const curve = (at: number, wide: number) => Array.from({ length: 64 }, (_, i) => 1000 * Math.exp(-(((i / 63 - at) / wide) ** 2)) * (1 + 0.16 * Math.sin(i * 1.7)));
const LEVELS: ImageLevels = { red: curve(0.56, 0.2), green: curve(0.5, 0.19), blue: curve(0.42, 0.2) };
const BRIGHT: ImageLevels = { red: curve(0.9, 0.3), green: curve(0.82, 0.3), blue: curve(0.7, 0.3), low: [0, 0, 0], high: [0.16, 0.09, 0.03] };
const DARK: ImageLevels = { red: curve(0.14, 0.2), green: curve(0.12, 0.2), blue: curve(0.1, 0.2), low: [0.05, 0.08, 0.14], high: [0, 0, 0] };
const KINDS: Record<string, ImageLevels> = { normal: LEVELS, bright: BRIGHT, dark: DARK };

type Args = { levels: string; label: string; compact: boolean };

const meta = {
  title: "Charts/Levels",
  component: "bk-chart-levels",
  parameters: { width: "sm" },
  args: { levels: "normal", label: "", compact: false },
  argTypes: { levels: { control: "inline-radio", options: Object.keys(KINDS) } },
  render: (a) => html`<bk-chart-levels .levels=${KINDS[a.levels]} label=${ifDefined(a.label || undefined)} ?compact=${a.compact}></bk-chart-levels>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Red, green and blue from dark to bright. */
export const Playground: Story = {};

/** A bar at the end shows each colour that lost its detail, and the text says how much. */
export const LostDetail: Story = {
  render: () => html`<bk-stack><bk-chart-levels .levels=${BRIGHT}></bk-chart-levels><bk-chart-levels .levels=${DARK}></bk-chart-levels></bk-stack>`,
};

/** A small copy next to a control. */
export const Compact: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-chart-levels class="demo-w-2xs" compact .levels=${BRIGHT}></bk-chart-levels>`,
};

/** `imageLevels()` counts the pixels of a picture. Move the slider: the curve moves with the light. */
export const OfAPicture: Story = {
  render: () => {
    const count = (root: Element) => {
      const img = root.querySelector("img")!, light = root.querySelector<HTMLElement & { value: number }>("bk-input-slider")!.value;
      if (!img.complete || !img.naturalWidth) return;
      const canvas = Object.assign(document.createElement("canvas"), { width: 240, height: 160 }), ctx = canvas.getContext("2d")!;
      img.style.filter = ctx.filter = `brightness(${light})`;
      ctx.drawImage(img, 0, 0, 240, 160);
      root.querySelector<BkChartLevels>("bk-chart-levels")!.levels = imageLevels(ctx.getImageData(0, 0, 240, 160));
    };
    const root = (e: Event) => (e.target as Element).closest("bk-stack")!;
    return html`<bk-stack><bk-stage ratio="3/2"><img src=${photos.ceramics.src} alt=${photos.ceramics.alt} @load=${(e: Event) => count(root(e))}></bk-stage>
      <bk-chart-levels></bk-chart-levels>
      <bk-input-slider label="Light" min="0.4" max="1.8" step="0.1" value="1" @input=${(e: Event) => count(root(e))}></bk-input-slider></bk-stack>`;
  },
};

/** The component tokens change the field. */
export const Tokens: Story = {
  render: () => html`<bk-chart-levels .levels=${LEVELS} style="--bk-chart-levels-height: calc(2 * var(--bk-space-16)); --bk-chart-levels-radius: var(--bk-radius-lg)"></bk-chart-levels>`,
};
