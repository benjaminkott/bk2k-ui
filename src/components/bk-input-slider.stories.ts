import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-input-slider-range.js";
import "./bk-input-slider.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { label: string; hint: string; value: number; min: number; max: number; step: number; size: string; showValue: boolean; editable: boolean; inputPosition: string; orientation: string; disabled: boolean };

const meta = {
  title: "Forms/Input Slider",
  component: "bk-input-slider",
  subcomponents: { BkInputSliderRange: "bk-input-slider-range" },
  parameters: { width: "sm" },
  args: { label: "Volume", hint: "", value: 60, min: 0, max: 100, step: 1, size: "md", showValue: true, editable: false, inputPosition: "end", orientation: "horizontal", disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    // Only with editable; the Editable story shows both positions.
    inputPosition: { control: false },
  },
  render: (a) => html`<bk-input-slider label=${a.label} hint=${a.hint} .value=${a.value} min=${a.min} max=${a.max} step=${a.step}
    size=${a.size} ?show-value=${a.showValue} ?editable=${a.editable} input-position=${a.inputPosition} orientation=${a.orientation} ?disabled=${a.disabled}></bk-input-slider>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One thumb; the controls change its properties. */
export const Playground: Story = {};

/** `size` scales the track, the thumb and the field; one row each for the slider, the range slider and the editable ones. */
export const Sizes: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    <bk-input-slider size="sm" aria-label="Small" value="30" show-value></bk-input-slider>
    <bk-input-slider aria-label="Medium" value="50" show-value></bk-input-slider>
    <bk-input-slider size="lg" aria-label="Large" value="70" show-value></bk-input-slider>
    <bk-input-slider size="sm" aria-label="Small, editable" value="30" editable></bk-input-slider>
    <bk-input-slider aria-label="Medium, editable" value="50" editable></bk-input-slider>
    <bk-input-slider size="lg" aria-label="Large, editable" value="70" editable></bk-input-slider>
    <bk-input-slider-range size="sm" aria-label="Small" start-value="20" end-value="60" show-value></bk-input-slider-range>
    <bk-input-slider-range aria-label="Medium" start-value="30" end-value="70" show-value></bk-input-slider-range>
    <bk-input-slider-range size="lg" aria-label="Large" start-value="40" end-value="80" show-value></bk-input-slider-range>
    <bk-input-slider-range size="sm" aria-label="Small, editable" start-value="20" end-value="60" editable></bk-input-slider-range>
    <bk-input-slider-range aria-label="Medium, editable" start-value="30" end-value="70" editable></bk-input-slider-range>
    <bk-input-slider-range size="lg" aria-label="Large, editable" start-value="40" end-value="80" editable></bk-input-slider-range>
  </bk-stack>`,
};

/** `hint` adds a line under the label. */
export const WithHint: Story = { name: "With hint", args: { label: "Layer height", hint: "Smaller layers print finer and slower.", min: 0.08, max: 0.32, step: 0.04, value: 0.2 } };

/** Icons in the `start` and `end` slots name the ends of the range. */
export const WithIcons: Story = {
  name: "With icons",
  render: () => html`<bk-input-slider aria-label="Volume" value="40">
    <bk-icon slot="start" name="remove"></bk-icon>
    <bk-icon slot="end" name="add"></bk-icon>
  </bk-input-slider>`,
};

/**
 * `reference` is the value that the user starts from: a mark on the track. While the value differs, the button at the end of the label goes
 * back to it with one press. A double click on the thumb does the same. Without a `label` the button is at the end of the track.
 */
export const Reference: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-input-slider label="Exposure" min="-3" max="3" step="0.1" origin="0" reference="0" value="0.7" show-value></bk-input-slider>
    <bk-input-slider label="Warmth" min="2500" max="9000" step="50" reference="5200" value="5200" show-value></bk-input-slider>
    <bk-input-slider label="Contrast" min="-100" max="100" origin="0" reference="0" value="-20" editable></bk-input-slider>
    <bk-input-slider label="Blacks" label-position="start" reference="0" value="30" show-value></bk-input-slider>
    <bk-input-slider aria-label="Without a visible label" reference="50" value="70" show-value></bk-input-slider>
  </bk-stack>`,
};

/**
 * `editable` adds a number field for an exact value. Dragging and keys update the field; a number
 * typed in the field moves the thumb. On commit (blur or Enter) the slider clamps and snaps it. The slider
 * stays one form value. `input-position="start"` puts the field before the track.
 */
export const Editable: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-input-slider editable label="Wall thickness" min="0.4" max="4" step="0.2" value="1.2"></bk-input-slider>
    <bk-input-slider editable input-position="start" label="Width" hint="Outer width of the box, in millimetres" min="20" max="200" value="80"></bk-input-slider>
    <bk-input-slider editable label="Opacity" min="0" max="1" step="0.05" value="0.8" .formatOptions=${{ style: "percent" }}></bk-input-slider>
  </bk-stack>`,
};

/**
 * `formatOptions` formats the printed value and `aria-valuetext` with Intl, in the locale of the page. `--bk-input-slider-value-min-width`
 * reserves the width of the longest value, so the tracks line up. `valueFormatter` gives a text that is not the value: here a
 * position from 0 to 1 shows a zoom from 40 % to 400 %.
 */
export const Formatted: Story = {
  render: () => html`<bk-stack style="--bk-input-slider-value-min-width: 6ch">
    <bk-input-slider label="Opacity" show-value min="0" max="1" step="0.05" value="0.8" .formatOptions=${{ style: "percent" }}></bk-input-slider>
    <bk-input-slider label="Budget" show-value min="0" max="5000" step="250" value="1500" .formatOptions=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}></bk-input-slider>
    <bk-input-slider lang="de" label="Tempo" show-value min="0.6" max="1.4" step="0.05" value="0.95"></bk-input-slider>
    <bk-input-slider label="Zoom" show-value min="0" max="1" step="0.01" value="0.4"
      .valueFormatter=${(v: number) => new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 0 }).format(0.4 * 10 ** v)}></bk-input-slider>
  </bk-stack>`,
};

/** Where the page shows the value itself, `::part(bubble) { display: none; }` removes the bubble at the knob. Here the pictures show their size. */
export const WithoutBubble: Story = {
  name: "Without the bubble",
  parameters: { width: "xs" },
  render: () => html`<bk-input-slider class="demo-no-bubble" aria-label="Size of the pictures" value="40"></bk-input-slider>`,
};

/** `bk-input-slider-range` has two thumbs and two values, `start-value` and `end-value`; it submits two entries under its name. */
export const Range: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-input-slider-range label="Price" show-value start-value="20" end-value="80"></bk-input-slider-range>`,
};

/**
 * `editable` adds a number field for the start before the track and one for the end after it. A
 * number typed in a field moves its thumb. On commit the slider clamps it at the other thumb.
 */
export const RangeEditable: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-input-slider-range editable label="Price" hint="Price per night" min="0" max="500" step="10" start-value="80" end-value="240"
    .formatOptions=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}></bk-input-slider-range>`,
};

/** `formatOptions` formats the printed range and `aria-valuetext` with Intl, in the locale of the page. `--bk-input-slider-value-min-width` reserves the width of the longest range, so the tracks line up. */
export const RangeFormatted: Story = {
  render: () => html`<bk-stack style="--bk-input-slider-value-min-width: 15ch">
    <bk-input-slider-range label="Budget" show-value min="0" max="5000" step="250" start-value="1000" end-value="3500"
      .formatOptions=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}></bk-input-slider-range>
    <bk-input-slider-range label="Humidity" show-value min="0" max="1" step="0.05" start-value="0.4" end-value="0.6"
      .formatOptions=${{ style: "percent" }}></bk-input-slider-range>
    <bk-input-slider-range lang="de" label="Temperatur" show-value min="0" max="35" step="0.5" start-value="16.5" end-value="24"
      .formatOptions=${{ style: "unit", unit: "celsius" }}></bk-input-slider-range>
  </bk-stack>`,
};

/** `min-gap` keeps the thumbs apart: here a booking spans at least two hours. */
export const MinGap: Story = {
  name: "Min gap",
  render: () => html`<bk-input-slider-range label="Opening hours" hint="At least two hours" show-value min="6" max="22" min-gap="2" start-value="9" end-value="17"
    .formatOptions=${{ style: "unit", unit: "hour", unitDisplay: "narrow" }}>
    <bk-icon slot="start" name="schedule"></bk-icon>
  </bk-input-slider-range>`,
};

/** `orientation="vertical"` turns the slider upright: `min` at the bottom, `max` at the top. The `end` slot sits above the track. */
export const Vertical: Story = {
  render: () => html`<bk-cluster align="start">
    <bk-input-slider orientation="vertical" aria-label="Volume" value="60">
      <bk-icon slot="start" name="remove"></bk-icon><bk-icon slot="end" name="add"></bk-icon>
    </bk-input-slider>
    <bk-input-slider orientation="vertical" size="sm" aria-label="Brightness" value="30"></bk-input-slider>
    <bk-input-slider orientation="vertical" aria-label="Quality" min="0" max="5" step="1" value="3" marks></bk-input-slider>
  </bk-cluster>`,
};

/** `marks` puts ticks on the track and labels under it: on every `step`, or at values you choose. */
export const Marks: Story = {
  render: () => html`<bk-stack>
    <bk-input-slider label="Quality" min="0" max="5" step="1" value="3" marks></bk-input-slider>
    <bk-input-slider label="Volume" value="40" .marks=${[{ value: 0, label: "Mute" }, { value: 50, label: "Half" }, { value: 100, label: "Max" }]}></bk-input-slider>
    <bk-input-slider-range label="Price" min="0" max="100" step="10" start-value="20" end-value="70" show-value
      .marks=${[{ value: 0 }, { value: 25, label: "25" }, { value: 50, label: "50" }, { value: 75, label: "75" }, { value: 100 }]}></bk-input-slider-range>
    <bk-input-slider size="sm" label="With a field and icons" editable min="0" max="10" step="2" value="4" marks>
      <bk-icon slot="start" name="remove"></bk-icon><bk-icon slot="end" name="add"></bk-icon>
    </bk-input-slider>
  </bk-stack>`,
};

/** Hover, pressed and keyboard focus land on a thumb, as a real pointer or Tab does; the cells of `editable` focus its field. */
export const States: Story = {
  name: "States",
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="sm">
    <bk-input-slider-range label="Range" start-value="30" end-value="70"></bk-input-slider-range>
    <bk-input-slider-range data-state="hover" data-state-part="#thumb-end" label="Range, Hover" start-value="30" end-value="70"></bk-input-slider-range>
    <bk-input-slider-range data-state="focus" data-state-part="#thumb-start" label="Range, Focus" start-value="30" end-value="70"></bk-input-slider-range>
    <bk-input-slider-range label="Range, Disabled" start-value="30" end-value="70" disabled></bk-input-slider-range>
    <bk-input-slider-range label="Range, thumbs together" start-value="50" end-value="50" show-value></bk-input-slider-range>
    <bk-input-slider label="Default" value="40"></bk-input-slider>
    <bk-input-slider data-state="hover" label="Hover" value="40"></bk-input-slider>
    <bk-input-slider data-state="active" label="Pressed" value="40"></bk-input-slider>
    <bk-input-slider data-state="focus" label="Focus" value="40"></bk-input-slider>
    <bk-input-slider label="Disabled" value="40" disabled></bk-input-slider>
    <bk-input-slider label="At the minimum" value="0" show-value></bk-input-slider>
    <bk-input-slider label="Editable" value="40" editable></bk-input-slider>
    <bk-input-slider data-state="focus" orientation="vertical" aria-label="Vertical, Focus" value="40"></bk-input-slider>
    <bk-input-slider data-state="focus" data-state-part="input" label="Editable, field focused" value="40" editable></bk-input-slider>
    <bk-input-slider label="Editable, disabled" value="40" editable disabled></bk-input-slider>
  </bk-grid>`,
};

/** The range slider submits two entries under its name (`price=80&price=240`); Reset restores the attributes. */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "lg" },
  render: () => html`<form @submit=${(e: SubmitEvent) => {
    e.preventDefault();
    const out = (e.currentTarget as HTMLFormElement).querySelector("output")!;
    out.textContent = new URLSearchParams(new FormData(e.currentTarget as HTMLFormElement) as unknown as Record<string, string>).toString();
  }}>
    <bk-stack>
      <bk-input-slider-range name="price" label="Price" editable min="0" max="500" step="10" start-value="80" end-value="240"></bk-input-slider-range>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Search</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
      <bk-text variant="small" muted><output></output></bk-text>
    </bk-stack>
  </form>`,
};
