import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ref } from "lit/directives/ref.js";
import { MUSIC, MUSIC_SECONDS } from "../stories/music.js";
import { demoPeaks, playPeaks } from "../stories/audio.js";
import type { AudioMark, BkAudioWaveform } from "./bk-audio-waveform.js";
import "./bk-audio-waveform.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { live?: boolean; rate?: number; label: string; duration: number; currentTime: number; seekable: boolean; loading: boolean; size: "sm" | "md" | "lg" };

const PEAKS = demoPeaks();
/** Six seconds at 60 values in a second. */
const LONG = [...demoPeaks(120), ...demoPeaks(120, 2), ...demoPeaks(120, 3)];
const MARKS: AudioMark[] = [{ from: 0.36, to: 1.6, label: "Word" }, { from: 1.75, label: "Cut here", tone: "warning" }];

const meta = {
  title: "Display/Audio Waveform",
  component: "bk-audio-waveform",
  args: { label: "Take 3", duration: 2, currentTime: 0.8, seekable: true, loading: false, size: "md" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    currentTime: { control: { type: "range", min: 0, max: 2, step: 0.05 } },
    // The name is for assistive technology only. `live` has its own story.
    label: { control: false }, live: { control: false }, rate: { control: false }, loading: { control: false },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-audio-waveform label=${a.label} duration=${a.duration} .currentTime=${a.currentTime} ?seekable=${a.seekable} size=${a.size} .peaks=${PEAKS}></bk-audio-waveform>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The loudness of a sound over the time. The app gives the peaks, and the element draws as many bars as it has room for. */
export const Playground: Story = {};

/** `bars` is a simple picture for a list or a player. `wave` shows all the detail: the beats, the quiet places and the gaps of a piece of music. */
export const Variants: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-stack>${(["bars", "wave"] as const).map((variant) => html`<bk-audio-waveform label=${variant} variant=${variant} size="lg" duration=${MUSIC_SECONDS} seekable current-time="9" .peaks=${MUSIC}></bk-audio-waveform>`)}</bk-stack>`,
};

/** The three heights. */
export const Sizes: Story = {
  render: () => html`<bk-stack>${(["sm", "md", "lg"] as const).map((size) => html`<bk-audio-waveform label=${size} size=${size} duration="2" .peaks=${PEAKS}></bk-audio-waveform>`)}</bk-stack>`,
};

/** `marks` shows a part (`from`, `to`) or a moment (`from` only) with a label. A label that has no room goes to the next line. */
export const Marks: Story = {
  render: () => html`<bk-stack>
    <bk-audio-waveform label="Take 3" size="lg" duration="2" .peaks=${PEAKS} .marks=${MARKS}></bk-audio-waveform>
    <bk-audio-waveform class="demo-w-2xs" label="Take 3 in a narrow place" duration="2" .peaks=${PEAKS} .marks=${[{ from: 0.36, to: 1.6, label: "The spoken word" }, { from: 1.2, to: 1.9, label: "A noise in the room", tone: "danger" }] satisfies AudioMark[]}></bk-audio-waveform>
  </bk-stack>`,
};

/**
 * With `live` the app calls `push(level)` while it records. Without `duration` the newest bar is at the end, and the older ones
 * move away. With `duration` and `rate` the picture fills from the start.
 */
export const Live: Story = {
  render: () => {
    const all: BkAudioWaveform[] = [];
    let stop = () => {};
    const keep = (el?: Element) => { if (el && !all.includes(el as BkAudioWaveform)) { all.push(el as BkAudioWaveform); (el as BkAudioWaveform).push(...LONG.slice(0, 130)); } };
    const run = () => { stop(); for (const w of all) w.clear(); stop = playPeaks(LONG, (v) => { for (const w of all) w.push(v); }); };
    return html`<bk-stack>
      <bk-audio-waveform label="Moves" live rate="60" ${ref(keep)}></bk-audio-waveform>
      <bk-audio-waveform label="Fills six seconds" live duration="6" rate="60" ${ref(keep)}></bk-audio-waveform>
      <bk-cluster><bk-button @click=${run}>Run it</bk-button></bk-cluster>
    </bk-stack>`;
  },
};

/** Without peaks, while the app loads them, not seekable, with the position, and with the keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-audio-waveform label="Empty"></bk-audio-waveform>
    <bk-audio-waveform label="Loading" loading></bk-audio-waveform>
    <bk-audio-waveform label="A picture" duration="2" .peaks=${PEAKS}></bk-audio-waveform>
    <bk-audio-waveform label="With the position" duration="2" seekable current-time="1.1" .peaks=${PEAKS}></bk-audio-waveform>
    <bk-audio-waveform label="With the focus" duration="2" seekable current-time="0.6" .peaks=${PEAKS} data-state="focus"></bk-audio-waveform>
  </bk-stack>`,
};

/** The times for a screen reader are in the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-audio-waveform lang="de" label="Aufnahme 3" duration="2" seekable current-time="0.8" .peaks=${PEAKS} .marks=${[{ from: 0.36, to: 1.6, label: "Wort" }] satisfies AudioMark[]}></bk-audio-waveform>`,
};
