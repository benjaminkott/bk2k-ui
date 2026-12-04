import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-icon-tile.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { icon: string; tone: string; hue?: string; variant: string; size: string; label?: string };

const hues = ["1", "2", "3", "4", "5", "6", "7", "8"];
const tones = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];

const meta = {
  title: "Display/Icon Tile",
  component: "bk-icon-tile",
  args: { icon: "dashboard", tone: "neutral", variant: "soft", size: "md" },
  argTypes: { label: { control: false }, tone: { control: "inline-radio", options: tones }, hue: { control: "inline-radio", options: [undefined, ...hues] }, variant: { control: "inline-radio", options: ["soft", "solid", "outline"] }, size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-icon-tile icon=${a.icon} tone=${a.tone} hue=${ifDefined(a.hue)} variant=${a.variant} size=${a.size}></bk-icon-tile>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `soft` (default) tints the tile, `solid` fills it, and `outline` draws a hairline round it. The icon takes the colour of the tone. */
export const Variants: Story = {
  render: () => html`<bk-stack>${["soft", "solid", "outline"].map((v) => html`<bk-cluster>${tones.map((t) => html`<bk-icon-tile icon="folder" tone=${t} variant=${v} label="${t}, ${v}"></bk-icon-tile>`)}</bk-cluster>`)}</bk-stack>`,
};

/** Every tone, soft (default) and with `variant="solid"`. */
export const Tones: Story = {
  render: () => html`<bk-cluster>${tones.map((t) => html`<bk-icon-tile icon="folder" tone=${t} label=${t}></bk-icon-tile>`)}
    ${tones.map((t) => html`<bk-icon-tile icon="folder" tone=${t} variant="solid" label="${t}, solid"></bk-icon-tile>`)}</bk-cluster>`,
};

/** Category colours: identity, not meaning. `hue` wins over `tone`. */
export const Hues: Story = {
  render: () => html`<bk-cluster>${hues.map((h) => html`<bk-icon-tile icon="folder" hue=${h} label="Hue ${h}"></bk-icon-tile>`)}
    ${hues.map((h) => html`<bk-icon-tile icon="folder" hue=${h} variant="solid" label="Hue ${h}, solid"></bk-icon-tile>`)}</bk-cluster>`,
};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-cluster>${["sm", "md", "lg"].map((s) => html`<bk-icon-tile icon="image" size=${s} label=${s}></bk-icon-tile>`)}</bk-cluster>`,
};

/** `--bk-icon-tile-border` draws a border inside the tile: a soft tile with a fine tone ring. */
export const Border: Story = {
  render: () => html`<bk-cluster>
    <bk-icon-tile icon="star" style="--bk-icon-tile-border: var(--bk-accent-solid)"></bk-icon-tile>
    <bk-icon-tile icon="folder" tone="neutral" style="--bk-icon-tile-border: var(--bk-line-mid)"></bk-icon-tile>
  </bk-cluster>`,
};
