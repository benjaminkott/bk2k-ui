import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-icon-tile.js";
import "./bk-cluster.js";

type Args = { icon: string; tone: string; variant: string; size: string; label?: string };

const tones = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];

const meta = {
  title: "Display/Icon Tile",
  component: "bk-icon-tile",
  args: { icon: "dashboard", tone: "accent", variant: "soft", size: "md" },
  argTypes: { label: { control: false }, tone: { control: "inline-radio", options: tones }, variant: { control: "inline-radio", options: ["soft", "solid"] }, size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-icon-tile icon=${a.icon} tone=${a.tone} variant=${a.variant} size=${a.size}></bk-icon-tile>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => html`<bk-cluster>${tones.map((t) => html`<bk-icon-tile icon="folder" tone=${t} label=${t}></bk-icon-tile>`)}
    ${tones.map((t) => html`<bk-icon-tile icon="folder" tone=${t} variant="solid" label="${t}, solid"></bk-icon-tile>`)}</bk-cluster>`,
};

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
