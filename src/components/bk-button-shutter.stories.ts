import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import type { BkButtonShutter } from "./bk-button-shutter.js";
import "./bk-button-shutter.js";
import "./bk-cluster.js";
import { toast } from "./bk-toast-group.js";

type Args = { label: string; size: string; variant: string; recording: boolean; delay: number; busy: boolean; disabled: boolean };

const meta = {
  title: "Actions/Button Shutter",
  component: "bk-button-shutter",
  args: { label: "", size: "md", variant: "photo", recording: false, delay: 0, busy: false, disabled: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] }, variant: { control: "inline-radio", options: ["photo", "video"] }, delay: { control: false } },
  render: (a) => html`<bk-button-shutter label=${ifDefined(a.label || undefined)} size=${a.size} variant=${a.variant} ?recording=${a.recording} .delay=${a.delay} ?busy=${a.busy} ?disabled=${a.disabled}></bk-button-shutter>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The main action of a camera view. */
export const Playground: Story = {};

/** A picture, and a video before and during the recording. */
export const Variants: Story = {
  render: () => html`<bk-cluster><bk-button-shutter></bk-button-shutter><bk-button-shutter variant="video"></bk-button-shutter><bk-button-shutter variant="video" recording></bk-button-shutter></bk-cluster>`,
};

/** The three diameters. */
export const Sizes: Story = {
  render: () => html`<bk-cluster><bk-button-shutter size="sm"></bk-button-shutter><bk-button-shutter></bk-button-shutter><bk-button-shutter size="lg"></bk-button-shutter></bk-cluster>`,
};

/** The self-timer: the click starts the countdown, and a second click or Escape stops it. The picture comes at the end. */
export const SelfTimer: Story = {
  render: () => html`<bk-cluster>
    <bk-button-shutter delay="5" @click=${() => toast("Picture taken")} @cancel=${() => toast("Cancelled")}></bk-button-shutter>
    <bk-button-shutter delay="3" variant="video" @click=${(e: Event) => { const b = e.currentTarget as BkButtonShutter; b.recording = !b.recording; }}></bk-button-shutter></bk-cluster>`,
};

/** The states with the pointer and the keyboard, while the camera is busy, and without a camera. */
export const States: Story = {
  render: () => html`<bk-cluster>
    <bk-button-shutter></bk-button-shutter><bk-button-shutter data-state="hover"></bk-button-shutter><bk-button-shutter data-state="active"></bk-button-shutter>
    <bk-button-shutter data-state="focus"></bk-button-shutter><bk-button-shutter busy></bk-button-shutter><bk-button-shutter disabled></bk-button-shutter>
  </bk-cluster>`,
};

/** The component tokens change the colour, the diameter and the ring. */
export const Tokens: Story = {
  render: () => html`<bk-button-shutter style="--bk-button-shutter-color: var(--bk-danger-solid); --bk-button-shutter-size: var(--bk-space-16); --bk-button-shutter-ring: var(--bk-space-1)"></bk-button-shutter>`,
};
