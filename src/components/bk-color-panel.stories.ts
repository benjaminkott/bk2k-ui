import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-color-panel.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { value: string; format: string; alpha: boolean; disabled: boolean };

const swatches = ["#e4572e", "#f3a712", "#a8c686", "#669bbc", "#29335c", "#7c3aed", "#db2777", "#111827", "#ffffff"];

const meta = {
  title: "Forms/Color Panel",
  component: "bk-color-panel",
  parameters: { width: "xs" },
  args: { value: "#4f46e5", format: "hex", alpha: false, disabled: false },
  argTypes: {
    format: { control: "inline-radio", options: ["hex", "rgb", "oklch"] },
  },
  render: (a) => html`<bk-color-panel value=${a.value} format=${a.format} ?alpha=${a.alpha} ?disabled=${a.disabled}></bk-color-panel>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `swatches` adds a radio group of colours; arrow keys move and pick. Objects with `label` name the buttons. */
export const WithSwatches: Story = {
  name: "With swatches",
  render: () => html`<bk-color-panel value="#669bbc" .swatches=${swatches}></bk-color-panel>`,
};

/** `alpha` adds the opacity slider; the value keeps the alpha channel (`#rrggbbaa`, `rgb(… / a)`, `oklch(… / a)`). */
export const Alpha: Story = {
  name: "With opacity",
  render: () => html`<bk-color-panel alpha format="rgb" value="rgb(219 39 119 / 0.6)"></bk-color-panel>`,
};

/** The panel reports `input` while the colour changes and `change` on commit. */
export const Live: Story = {
  name: "Live value",
  render: () => html`<bk-stack>
    <bk-color-panel format="oklch" value="oklch(0.6 0.2 250)" @input=${(e: Event) => {
      const panel = e.target as HTMLElement & { value: string };
      panel.nextElementSibling!.textContent = panel.value;
    }}></bk-color-panel>
    <bk-text mono aria-live="polite">oklch(0.6 0.2 250)</bk-text>
  </bk-stack>`,
};
