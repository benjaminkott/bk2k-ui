import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { palettes } from "../palettes.js";
import "./bk-palette-preview.js";
import "./bk-cluster.js";
import "./bk-radio.js";
import "./bk-radio-group.js";

type Args = { palette: string };

const meta = {
  title: "Display/Palette Preview",
  component: "bk-palette-preview",
  args: { palette: "ocean" },
  argTypes: { palette: { control: "select", options: Object.keys(palettes) } },
  render: (a) => html`<bk-palette-preview palette=${a.palette}></bk-palette-preview>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A small picture of a palette in the scheme around it. */
export const Playground: Story = {};

/** Every preset; the host is a scope root, so each derives its own colours. */
export const AllPresets: Story = {
  name: "All presets",
  render: () => html`<bk-cluster>${Object.keys(palettes).map((p) => html`<bk-palette-preview palette=${p}></bk-palette-preview>`)}</bk-cluster>`,
};

/** A choice of palettes is a `bk-radio-group variant="card"` with a preview in the `start` slot of each `bk-radio`. The app applies the choice in `change` (`setPalette(value)`). */
export const Choice: Story = {
  name: "A choice of palettes",
  parameters: { width: "md" },
  argTypes: { palette: { control: false } },
  render: () => html`<bk-radio-group name="palette" variant="card" label="Palette" value="ocean">
    ${Object.entries(palettes).slice(0, 4).map(([name, p]) => html`<bk-radio value=${name} description=${p.description}>
      <bk-palette-preview slot="start" .colors=${p.colors}></bk-palette-preview>${p.label}</bk-radio>`)}
  </bk-radio-group>`,
};
