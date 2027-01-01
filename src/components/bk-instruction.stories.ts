import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-button.js";
import "./bk-instruction.js";
import "./bk-scale.js";
import "./bk-stack.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
// end of icons

type Args = { text: string; icon: string; value: string; done: boolean; size: string };

const meta = {
  title: "Feedback/Instruction",
  component: "bk-instruction",
  parameters: { width: "sm" },
  args: { text: "Lower", icon: "arrow-down", value: "6 cm", done: false, size: "md" },
  argTypes: {
    icon: { control: "select", options: ["arrow-down", "arrow-up", "arrow-back", "arrow-forward", "rotate-left", "rotate-right", "tilt-up", "tilt-down", "zoom-in", "zoom-out"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (a) => html`<bk-instruction icon=${a.icon} value=${ifDefined(a.value || undefined)} ?done=${a.done} size=${a.size}>${a.text}</bk-instruction>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One short instruction with its value. */
export const Playground: Story = {};

/** The three sizes. In a narrow container, each size gets smaller. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-instruction size="sm" icon="rotate-right" value="1.8°">Roll right</bk-instruction>
    <bk-instruction icon="rotate-right" value="1.8°">Roll right</bk-instruction>
    <bk-instruction size="lg" icon="rotate-right" value="1.8°">Roll right</bk-instruction>
  </bk-stack>`,
};

/** A `<bk-scale>` in the `detail` slot shows the way to the goal. */
export const WithAScale: Story = {
  render: () => html`<bk-instruction icon="tilt-down" value="3°">Tilt down
    <bk-scale slot="detail" aria-label="Tilt" value="19" min="8" max="24" goal="16" tolerance="1" .formatOptions=${{ style: "unit", unit: "degree", unitDisplay: "narrow" }}></bk-scale></bk-instruction>`,
};

/** The step is complete. The next action stands in the `detail` slot. */
export const Done: Story = {
  render: () => html`<bk-stack>
    <bk-instruction done>Height set</bk-instruction>
    <bk-instruction done>All set<bk-button slot="detail" variant="solid" tone="accent" full>Start</bk-button></bk-instruction>
  </bk-stack>`,
};

/** The component tokens change the size and the colours. */
export const Tokens: Story = {
  render: () => html`<bk-instruction icon="arrow-up" value="4 cm" style="--bk-instruction-size: var(--bk-type-h2); --bk-instruction-value-color: var(--bk-warning-text)">Raise</bk-instruction>`,
};
