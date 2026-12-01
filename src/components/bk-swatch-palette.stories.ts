import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { palettes } from "../palettes.js";
import "./bk-swatch-palette.js";
import "./bk-cluster.js";
import "./bk-radio.js";
import "./bk-radio-group.js";

type Args = { palette: string };

const meta = {
  title: "Display/Swatch Palette",
  component: "bk-swatch-palette",
  args: { palette: "ocean" },
  argTypes: { palette: { control: "select", options: Object.keys(palettes) } },
  render: (a) => html`<bk-swatch-palette palette=${a.palette}></bk-swatch-palette>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A small picture of a palette in the scheme around it. */
export const Playground: Story = {};

/** Every palette; the host is a scope root, so each derives its own colours. */
export const AllPalettes: Story = {
  name: "All palettes",
  render: () => html`<bk-cluster>${Object.keys(palettes).map((p) => html`<bk-swatch-palette palette=${p}></bk-swatch-palette>`)}</bk-cluster>`,
};

/** A choice of palettes is a `bk-radio-group variant="card"` with a preview in the `start` slot of each `bk-radio`. The app applies the choice in `change` (`setPalette(value)`). */
export const Choice: Story = {
  name: "A choice of palettes",
  parameters: { width: "md" },
  argTypes: { palette: { control: false } },
  render: () => html`<bk-radio-group name="palette" variant="card" label="Palette" value="ocean">
    ${Object.entries(palettes).slice(0, 4).map(([name, p]) => html`<bk-radio value=${name} description=${p.description}>
      <bk-swatch-palette slot="start" .colors=${p.colors}></bk-swatch-palette>${p.label}</bk-radio>`)}
  </bk-radio-group>`,
};
