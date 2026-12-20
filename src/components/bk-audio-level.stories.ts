import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { createRef, ref } from "lit/directives/ref.js";
import { demoPeaks, playPeaks } from "../stories/audio.js";
import type { BkAudioLevel } from "./bk-audio-level.js";
import "./bk-audio-level.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { hold?: number; level: number; min: number; max: number; low: number; high: number; label: string; compact: boolean; size: "sm" | "md" | "lg" };

const meta = {
  title: "Feedback/Audio Level",
  component: "bk-audio-level",
  args: { level: 0.55, min: 0, max: 1, low: 0.2, high: 0.9, label: "Microphone", compact: false, size: "md" },
  argTypes: {
    level: { control: { type: "range", min: 0, max: 1, step: 0.01 } },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // A time does not show in a still picture: see the story Live.
    hold: { control: false },
  },
  parameters: { width: "sm" },
  render: (a) => html`<bk-audio-level .level=${a.level} min=${a.min} max=${a.max} low=${a.low} high=${a.high} label=${a.label} ?compact=${a.compact} size=${a.size}></bk-audio-level>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The loudness of a microphone. The two lines on the track are the limits `low` and `high`. */
export const Playground: Story = {};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-stack>${(["sm", "md", "lg"] as const).map((size) => html`<bk-audio-level size=${size} label=${size} level="0.55" low="0.2" high="0.9"></bk-audio-level>`)}</bk-stack>`,
};

/** The app sets `level` in each frame. The bar follows it, and the line of the peak stays for `hold`. */
export const Live: Story = {
  render: () => {
    const meter = createRef<BkAudioLevel>();
    let stop = () => {};
    const run = () => { stop(); stop = playPeaks(demoPeaks(360, 2), (v) => { meter.value!.level = v; }, () => { meter.value!.level = undefined; }); };
    return html`<bk-stack>
      <bk-audio-level ${ref(meter)} label="Microphone" low="0.2" high="0.9"></bk-audio-level>
      <bk-cluster><bk-button @click=${run}>Run it</bk-button></bk-cluster>
    </bk-stack>`;
  },
};

/** Decibels: the scale and the limits are in the unit of the app. */
export const Decibels: Story = {
  render: () => html`<bk-audio-level label="Microphone" min="-60" max="0" low="-40" high="-3" level="-18"></bk-audio-level>`,
};

/** `compact` shows only the bar. The limits on the track still show the zone. */
export const Compact: Story = {
  render: () => html`<bk-audio-level class="demo-w-2xs" compact label="Microphone" level="0.55" low="0.2" high="0.9"></bk-audio-level>`,
};

/** Nothing listens, too quiet, good and too loud. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-audio-level label="Off" low="0.2" high="0.9"></bk-audio-level>
    <bk-audio-level label="Microphone" level="0.1" low="0.2" high="0.9"></bk-audio-level>
    <bk-audio-level label="Microphone" level="0.6" low="0.2" high="0.9"></bk-audio-level>
    <bk-audio-level label="Microphone" level="0.97" low="0.2" high="0.9"></bk-audio-level>
  </bk-stack>`,
};

/** The text of the zone is in the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-audio-level lang="de" label="Mikrofon" level="0.1" low="0.2" high="0.9"></bk-audio-level>`,
};
