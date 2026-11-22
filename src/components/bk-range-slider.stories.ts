import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-range-slider.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = {
  label: string; hint: string; startValue: number; endValue: number; min: number; max: number; step: number; minGap: number;
  size: string; showValue: boolean; editable: boolean; disabled: boolean;
};

const meta = {
  title: "Forms/Range Slider",
  component: "bk-range-slider",
  parameters: { width: "sm" },
  args: { label: "Price", hint: "", startValue: 20, endValue: 80, min: 0, max: 100, step: 1, minGap: 0, size: "md", showValue: true, editable: false, disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (a) => html`<bk-range-slider label=${a.label} hint=${a.hint} .startValue=${a.startValue} .endValue=${a.endValue}
    min=${a.min} max=${a.max} step=${a.step} min-gap=${a.minGap} size=${a.size} ?show-value=${a.showValue} ?editable=${a.editable}
    ?disabled=${a.disabled}></bk-range-slider>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const Sizes: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    <bk-range-slider size="sm" aria-label="Small" start-value="20" end-value="60" show-value></bk-range-slider>
    <bk-range-slider aria-label="Medium" start-value="30" end-value="70" show-value></bk-range-slider>
    <bk-range-slider size="lg" aria-label="Large" start-value="40" end-value="80" show-value></bk-range-slider>
    <bk-range-slider size="sm" aria-label="Small, editable" start-value="20" end-value="60" editable></bk-range-slider>
    <bk-range-slider aria-label="Medium, editable" start-value="30" end-value="70" editable></bk-range-slider>
    <bk-range-slider size="lg" aria-label="Large, editable" start-value="40" end-value="80" editable></bk-range-slider>
  </bk-stack>`,
};

/**
 * `editable` adds a number field for the start before the track and one for the end after it. A
 * number typed in a field moves its thumb and is clamped at the other thumb on commit.
 */
export const Editable: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-range-slider editable label="Price" hint="Price per night" min="0" max="500" step="10" start-value="80" end-value="240"
    .formatOptions=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}></bk-range-slider>`,
};

/** `formatOptions` formats the printed range and `aria-valuetext` with Intl, in the locale of the page. */
export const Formatted: Story = {
  render: () => html`<bk-stack>
    <bk-range-slider label="Budget" show-value min="0" max="5000" step="250" start-value="1000" end-value="3500"
      .formatOptions=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}></bk-range-slider>
    <bk-range-slider label="Humidity" show-value min="0" max="1" step="0.05" start-value="0.4" end-value="0.6"
      .formatOptions=${{ style: "percent" }}></bk-range-slider>
    <bk-range-slider lang="de" label="Temperatur" show-value min="0" max="35" step="0.5" start-value="16.5" end-value="24"
      .formatOptions=${{ style: "unit", unit: "celsius" }}></bk-range-slider>
  </bk-stack>`,
};

/** `min-gap` keeps the thumbs apart: here a booking spans at least two hours. */
export const MinGap: Story = {
  name: "Min gap",
  render: () => html`<bk-range-slider label="Opening hours" hint="At least two hours" show-value min="6" max="22" min-gap="2" start-value="9" end-value="17"
    .formatOptions=${{ style: "unit", unit: "hour", unitDisplay: "narrow" }}>
    <bk-icon slot="start" name="schedule"></bk-icon>
  </bk-range-slider>`,
};

/** Hover, pressed and keyboard focus land on one thumb, as a real pointer or Tab does. */
export const States: Story = {
  name: "States",
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="200px">
    <bk-range-slider label="Default" start-value="30" end-value="70"></bk-range-slider>
    <bk-range-slider data-state="hover" data-state-part="#thumb-end" label="Hover" start-value="30" end-value="70"></bk-range-slider>
    <bk-range-slider data-state="active" data-state-part="#thumb-end" label="Pressed" start-value="30" end-value="70"></bk-range-slider>
    <bk-range-slider data-state="focus" data-state-part="#thumb-start" label="Focus" start-value="30" end-value="70"></bk-range-slider>
    <bk-range-slider label="Disabled" start-value="30" end-value="70" disabled></bk-range-slider>
    <bk-range-slider label="Thumbs together" start-value="50" end-value="50" show-value></bk-range-slider>
  </bk-grid>`,
};

/** Submits two entries under its name (`price=80&price=240`); Reset restores the attributes. */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "lg" },
  render: () => html`<form @submit=${(e: SubmitEvent) => {
    e.preventDefault();
    const out = (e.currentTarget as HTMLFormElement).querySelector("output")!;
    out.textContent = new URLSearchParams(new FormData(e.currentTarget as HTMLFormElement) as unknown as Record<string, string>).toString();
  }}>
    <bk-stack>
      <bk-range-slider name="price" label="Price" editable min="0" max="500" step="10" start-value="80" end-value="240"></bk-range-slider>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Search</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
      <bk-text variant="small" muted><output></output></bk-text>
    </bk-stack>
  </form>`,
};
