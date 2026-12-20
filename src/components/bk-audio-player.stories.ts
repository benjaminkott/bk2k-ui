import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { demoPeaks, demoSound } from "../stories/audio.js";
import "./bk-audio-player.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-stack.js";

type Args = { src?: string; duration?: number; label: string; size: "sm" | "md" | "lg"; loading: boolean };

const PEAKS = demoPeaks();
const SOUND = demoSound(PEAKS, 2);
const TAKES = [1, 2, 3].map((n) => { const peaks = demoPeaks(240, n); return { n, peaks, src: demoSound(peaks, 1 + n / 5), duration: 1 + n / 5 }; });

const meta = {
  title: "Display/Audio Player",
  component: "bk-audio-player",
  args: { label: "Take 3", size: "md", loading: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    label: { control: false }, src: { control: false }, duration: { control: false }, loading: { control: false },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-audio-player src=${SOUND} label=${a.label} size=${a.size} duration="2" .peaks=${PEAKS}></bk-audio-player>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A button, the waveform with the position, and the time. */
export const Playground: Story = {};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-stack>${(["sm", "md", "lg"] as const).map((size) => html`<bk-audio-player src=${SOUND} label=${size} size=${size} duration="2" .peaks=${PEAKS}></bk-audio-player>`)}</bk-stack>`,
};

/** `marks` shows parts of the sound under the waveform. */
export const Marks: Story = {
  render: () => html`<bk-audio-player src=${SOUND} label="Take 3" duration="2" .peaks=${PEAKS} .marks=${[{ from: 0.36, to: 1.6, label: "Word" }]}></bk-audio-player>`,
};

/** Without peaks and without a file, while the app loads the peaks, and with a file that does not play (press play). */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-audio-player src=${SOUND} label="Without peaks" duration="2"></bk-audio-player>
    <bk-audio-player label="Without a file"></bk-audio-player>
    <bk-audio-player src=${SOUND} label="Loading" duration="2" loading></bk-audio-player>
    <bk-audio-player src="data:audio/wav;base64,AAAA" label="Broken" duration="2" .peaks=${PEAKS}></bk-audio-player>
  </bk-stack>`,
};

/** The takes of a series in a list. One player plays: the next one pauses it. */
export const InAList: Story = {
  render: () => html`<bk-item-group label="Takes" surface divided>
    ${TAKES.map((t) => html`<bk-item>
      <bk-audio-player size="sm" src=${t.src} label=${`Take ${t.n}`} duration=${t.duration} .peaks=${t.peaks}></bk-audio-player>
      <bk-button slot="end" variant="ghost" size="sm" icon="delete" label=${`Delete take ${t.n}`}></bk-button>
    </bk-item>`)}
  </bk-item-group>`,
};

/** The names and the time are in the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-audio-player lang="de" src=${SOUND} label="Aufnahme 3" duration="2" .peaks=${PEAKS}></bk-audio-player>`,
};
