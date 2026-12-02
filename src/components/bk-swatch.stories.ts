import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-swatch.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { color: string; color2: string; size: string; shape: string; label: string; variant: string };

const meta = {
  title: "Display/Swatch",
  component: "bk-swatch",
  args: { color: "#e4572e", color2: "", size: "md", shape: "square", label: "Signal red", variant: "solid" },
  argTypes: {
    color: { control: "color" },
    color2: { control: "color" },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["solid", "hatched", "outline", "dashed"] },
    shape: { control: "inline-radio", options: ["square", "circle"] },
  },
  render: (a) => html`<bk-swatch color=${a.color} color2=${a.color2} size=${a.size} shape=${a.shape} variant=${a.variant} label=${a.label}></bk-swatch>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const colors = [["#ffffff", "White"], ["#111111", "Black"], ["#e4572e", "Signal red"], ["#f3a712", "Amber"], ["#29335c", "Navy"], ["#669bbc", "Steel blue"], ["#a8c686", "Sage"]];

export const Playground: Story = {};

/** The hairline ring keeps white swatches visible on a light page and black ones on a dark page. */
export const Colours: Story = {
  render: () => html`<bk-cluster>${colors.map(([c, name]) => html`<bk-swatch color=${c} label=${name}></bk-swatch>`)}</bk-cluster>`,
};

/** `variant`: filled, striped (a reserve), empty (free room) and a dashed ring (outside the whole), as a legend of a `bk-chart-stacked-bar`. */
export const Variants: Story = {
  render: () => html`<bk-cluster>
    <bk-swatch color="var(--bk-chart-1)" label="Used"></bk-swatch>
    <bk-swatch variant="hatched" color="var(--bk-line-hover)" label="Buffer"></bk-swatch>
    <bk-swatch variant="outline" label="Free"></bk-swatch>
    <bk-swatch variant="dashed" label="Loaded on demand"></bk-swatch>
    <bk-swatch size="xs" color="var(--bk-chart-1)" label="Used, as a legend mark"></bk-swatch>
    <bk-swatch size="xs" variant="hatched" color="var(--bk-line-hover)" label="Buffer, as a legend mark"></bk-swatch>
  </bk-cluster>`,
};

/** The four sizes (`xs` is a legend mark), as a square and as a circle. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    ${(["square", "circle"] as const).map((shape) => html`<bk-cluster>
      ${(["xs", "sm", "md", "lg"] as const).map((size) => html`<bk-swatch color="#29335c" size=${size} shape=${shape} label="Navy, ${size}, ${shape}"></bk-swatch>`)}
    </bk-cluster>`)}
  </bk-stack>`,
};

/** `color2` splits the swatch diagonally, for example for a dual-colour filament. */
export const TwoTone: Story = {
  name: "Two-tone",
  render: () => html`<bk-cluster>
    <bk-swatch color="#ffffff" color2="#111111" label="White and black"></bk-swatch>
    <bk-swatch color="#e4572e" color2="#f3a712" label="Red and amber"></bk-swatch>
    <bk-swatch color="#29335c" color2="#669bbc" shape="circle" label="Navy and steel blue"></bk-swatch>
  </bk-cluster>`,
};

/** Next to its name the swatch is decorative: leave out `label`. */
export const WithText: Story = {
  name: "With text",
  render: () => html`<bk-stack class="demo-text demo-small">
    ${colors.slice(2, 6).map(([c, name]) => html`<bk-cluster><bk-swatch color=${c} size="sm"></bk-swatch>${name}</bk-cluster>`)}
  </bk-stack>`,
};
