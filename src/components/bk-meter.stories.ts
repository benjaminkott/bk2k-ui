import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-meter.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { value: number; min: number; max: number; low?: number; high?: number; optimum?: number; label: string; showValue: boolean; size: string; extra: string; variant: string };

const meta = {
  title: "Feedback/Meter",
  component: "bk-meter",
  args: { value: 72, min: 0, max: 100, low: 50, high: 80, optimum: 0, label: "Storage", showValue: true, size: "md", extra: "7.2 of 10 GB used", variant: "bar" },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["bar", "ring"] },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-meter value=${a.value} min=${a.min} max=${a.max} low=${ifDefined(a.low)}
    high=${ifDefined(a.high)} optimum=${ifDefined(a.optimum)} label=${a.label} ?show-value=${a.showValue} size=${a.size} variant=${a.variant}>${a.extra}</bk-meter>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A meter shows a value in a known range. */
export const Playground: Story = {};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-meter label="Small" value="0.4" size="sm"></bk-meter>
    <bk-meter label="Medium" value="0.4"></bk-meter>
    <bk-meter label="Large" value="0.4" size="lg"></bk-meter>
  </bk-stack>`,
};

/** Low is good (optimum below `low`): usage, error rates. The tone follows the region. */
export const LowIsGood: Story = {
  name: "Low is good",
  render: () => html`<bk-stack>
    <bk-meter label="Disk" value="30" max="100" low="60" high="85" optimum="0" show-value></bk-meter>
    <bk-meter label="Disk" value="72" max="100" low="60" high="85" optimum="0" show-value></bk-meter>
    <bk-meter label="Disk" value="93" max="100" low="60" high="85" optimum="0" show-value></bk-meter>
  </bk-stack>`,
};

/** High is good (optimum above `high`): battery, password strength. */
export const HighIsGood: Story = {
  name: "High is good",
  render: () => html`<bk-stack>
    <bk-meter label="Password strength" value="1" max="4" low="2" high="3" optimum="4" value-text="Weak" show-value></bk-meter>
    <bk-meter label="Password strength" value="2.5" max="4" low="2" high="3" optimum="4" value-text="Fair" show-value></bk-meter>
    <bk-meter label="Password strength" value="4" max="4" low="2" high="3" optimum="4" value-text="Strong" show-value></bk-meter>
  </bk-stack>`,
};

/** Compact, without a visible label: named by `aria-label`. */
export const Compact: Story = {
  render: () => html`<bk-cluster class="demo-note">
    <span>Context</span><bk-meter class="demo-fw-4xs" size="sm" value="0.64" aria-label="Context used"></bk-meter><span lang="de">64 %</span>
  </bk-cluster>`,
};

/** `variant="ring"`: a small ring in a line of text, for example the context window in a composer's toolbar. The value takes the tone's text colour. */
export const Ring: Story = {
  render: () => html`<bk-cluster>
    ${[24, 57, 82, 97].map((v) => html`<bk-meter variant="ring" label="Context used" value=${v} max="100" low="60" high="90" optimum="0" show-value></bk-meter>`)}
    <bk-meter variant="ring" size="lg" label="Context used" value="40" max="100" tone="accent" show-value></bk-meter>
  </bk-cluster>`,
};
