import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-meter.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { value: number; min: number; max: number; low?: number; high?: number; optimum?: number; label: string; showValue: boolean; size: string; extra: string; variant: string; mark?: number; markText?: string };

const meta = {
  title: "Feedback/Meter",
  component: "bk-meter",
  args: { value: 72, min: 0, max: 100, low: 50, high: 80, optimum: 0, label: "Storage", showValue: true, size: "md", extra: "7.2 of 10 GB used", variant: "bar", mark: 60, markText: "Average of all teams" },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["bar", "ring"] },
    mark: { control: { type: "range", min: 0, max: 100 } },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-meter value=${a.value} min=${a.min} max=${a.max} low=${ifDefined(a.low)}
    high=${ifDefined(a.high)} optimum=${ifDefined(a.optimum)} label=${a.label} ?show-value=${a.showValue} size=${a.size} variant=${a.variant}
    mark=${ifDefined(a.mark)} mark-text=${ifDefined(a.markText || undefined)}>${a.extra}</bk-meter>`,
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

/** A mark at a second value: the even pace of a weekly limit today. The text says what the line means. */
export const Mark: Story = {
  render: () => html`<bk-stack>
    <bk-meter label="Weekly limit" value="58" max="100" low="70" high="90" optimum="0" show-value mark="71" mark-text="Day 5 of 7">Resets on Monday</bk-meter>
    <bk-meter label="Weekly limit" value="84" max="100" low="70" high="90" optimum="0" show-value mark="43" mark-text="Day 3 of 7" size="sm"></bk-meter>
    <bk-meter label="Weekly limit" value="6" max="100" tone="accent" show-value mark="0" mark-text="Day 1 of 7" size="sm"></bk-meter>
    <bk-meter label="Weekly limit" value="100" max="100" tone="danger" show-value mark="100" mark-text="Day 7 of 7" size="lg"></bk-meter>
    <div class="demo-fw-4xs"><bk-meter label="Limit" value="58" max="100" tone="neutral" show-value size="sm" mark="71" mark-text="Day 5 of 7">Resets on Monday</bk-meter></div>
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
