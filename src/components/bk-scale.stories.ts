import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-input-slider.js";
import "./bk-scale.js";
import type { BkScale } from "./bk-scale.js";
import "./bk-stack.js";

type Args = { label: string; value: number; min: number; max: number; goal?: number; tolerance: number; major: number; minor: number; showValue: boolean; valueText: string };

const SIGNED: Intl.NumberFormatOptions = { signDisplay: "exceptZero", maximumFractionDigits: 1 };
const DEGREES: Intl.NumberFormatOptions = { style: "unit", unit: "degree", unitDisplay: "narrow", maximumFractionDigits: 1 };

const meta = {
  title: "Feedback/Scale",
  component: "bk-scale",
  parameters: { width: "sm" },
  args: { label: "Level", value: 1.8, min: -4, max: 4, goal: 0, tolerance: 0.4, major: 2, minor: 0.5, showValue: true, valueText: "" },
  argTypes: {
    value: { control: { type: "range", min: -5, max: 5, step: 0.1 } },
    goal: { control: { type: "range", min: -4, max: 4, step: 0.5 } },
    tolerance: { control: { type: "range", min: 0.1, max: 2, step: 0.1 } },
  },
  render: (a) => html`<bk-scale label=${a.label} value=${a.value} min=${a.min} max=${a.max} goal=${ifDefined(a.goal)} tolerance=${a.tolerance}
    major=${a.major} minor=${a.minor} ?show-value=${a.showValue} value-text=${ifDefined(a.valueText || undefined)} .formatOptions=${DEGREES}></bk-scale>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Move the value into the zone: the pointer gets the colour of success. */
export const Playground: Story = {};

/** With a goal, the zone shows where the value belongs: far off, close, right, and outside the scale. */
export const Goal: Story = {
  render: () => html`<bk-stack>
    <bk-scale label="Height" value="30" min="0" max="40" goal="20" tolerance="2" show-value></bk-scale>
    <bk-scale label="Height" value="23" min="0" max="40" goal="20" tolerance="2" show-value></bk-scale>
    <bk-scale label="Height" value="20.5" min="0" max="40" goal="20" tolerance="2" show-value></bk-scale>
    <bk-scale label="Height" value="70" min="0" max="40" goal="20" tolerance="2" show-value></bk-scale>
  </bk-stack>`,
};

/** Without a goal, each main step has its number. */
export const Numbers: Story = {
  render: () => html`<bk-stack>
    <bk-scale label="Exposure" value="-0.3" min="-3" max="3" major="1" minor="0.3333333" show-value .formatOptions=${SIGNED}></bk-scale>
    <bk-scale label="Pressure" value="2.4" min="0" max="4" major="1" show-value .formatOptions=${{ maximumFractionDigits: 1 }}></bk-scale>
  </bk-stack>`,
};

/** The pointer follows a value that changes all the time. */
export const FollowsAValue: Story = {
  render: () => html`<bk-stack>
    <bk-scale label="Level" value="2" min="-4" max="4" goal="0" tolerance="0.4" show-value .formatOptions=${DEGREES}></bk-scale>
    <bk-input-slider label="Turn" min="-5" max="5" step="0.1" value="2" origin="0" @input=${(e: Event) => {
      const slider = e.target as HTMLElement & { value: number };
      slider.parentElement!.querySelector<BkScale>("bk-scale")!.value = slider.value;
    }}></bk-input-slider>
  </bk-stack>`,
};

/** The component tokens change the pointer, the zone and the height of the ticks. */
export const Tokens: Story = {
  render: () => html`<bk-scale label="Level" value="1" min="-4" max="4" goal="0"
    style="--bk-scale-pointer: var(--bk-accent-text); --bk-scale-zone-bg: var(--bk-accent-soft); --bk-scale-zone-border: var(--bk-accent-solid); --bk-scale-tick-height: var(--bk-space-5)"></bk-scale>`,
};
