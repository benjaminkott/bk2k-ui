import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-cluster.js";
import "./bk-icon.js";
import "./bk-rating.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { value: number; max: number; size: string; icon: string; label: string };

const meta = {
  title: "Display/Rating",
  component: "bk-rating",
  args: { value: 4.8, max: 5, size: "md", icon: "star", label: "" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    value: { control: { type: "number", min: 0, max: 10, step: 0.1 } },
    label: { control: false },
  },
  render: (a) => html`<bk-rating value=${a.value} max=${a.max} size=${a.size} icon=${a.icon} label=${ifDefined(a.label || undefined)}></bk-rating>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A rating to read. The stars show the exact value: 4.8 fills the fifth star to 80 percent. */
export const Playground: Story = {};

/** `sm` for a line of small text, `md` (default) for body text, `lg` for a large figure. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-rating size="sm" value="4.8"></bk-rating>
    <bk-rating size="md" value="4.8"></bk-rating>
    <bk-rating size="lg" value="4.8"></bk-rating>
  </bk-stack>`,
};

/** Values with fractions fill a part of a star. */
export const Values: Story = {
  render: () => html`<bk-stack>
    ${[0, 1.5, 3.2, 4.8, 5].map((v) => html`<bk-cluster align="center"><bk-rating value=${v}></bk-rating><bk-text variant="small" muted tabular>${v}</bk-text></bk-cluster>`)}
  </bk-stack>`,
};

/** In a line of text, for example a proof point under the actions of a hero. The text gives the number for the eye. */
export const InAProofRow: Story = {
  name: "In a proof row",
  render: () => html`<bk-cluster align="center">
    <bk-text variant="small" muted><bk-rating slot="start" value="4.8" size="sm"></bk-rating>4.8 from 9,400 reviews</bk-text>
    <bk-text variant="small" muted><bk-icon slot="start" name="check" size="sm"></bk-icon>Free to start</bk-text>
  </bk-cluster>`,
};

/** The German catalog names the image "Bewertet mit 4,8 von 5". */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-rating value="4.8"></bk-rating></div>`,
};

/** The colours and the size come from tokens. */
export const Tokens: Story = {
  render: () => html`<bk-rating value="3.5" style="--bk-rating-fill: var(--bk-accent-solid); --bk-rating-size: var(--bk-icon-lg)"></bk-rating>`,
};
