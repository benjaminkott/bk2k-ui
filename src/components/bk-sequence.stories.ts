import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { createRef, ref } from "lit/directives/ref.js";
import { demoPeaks } from "../stories/audio.js";
import type { BkSequence, SequenceView } from "./bk-sequence.js";
import type { BkZoom } from "./bk-zoom.js";
import "./bk-audio-waveform.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-sequence.js";
import "./bk-stack.js";
import "./bk-zoom.js";

type Args = { duration: number; rate: number; currentTime: number; zoom: number; step?: number; minZoom?: number; maxZoom?: number; playing?: boolean; follow?: boolean; format?: unknown; label?: string };

/** Ninety seconds of a sound. */
const PEAKS = Array.from({ length: 30 }, (_, i) => demoPeaks(60, i + 1)).flat();

const meta = {
  title: "Display/Sequence",
  component: "bk-sequence",
  args: { duration: 90, rate: 1, currentTime: 4.5, zoom: 1 },
  argTypes: {
    rate: { control: "inline-radio", options: [1, 25, 30] },
    currentTime: { control: { type: "range", min: 0, max: 20, step: 0.5 } },
    zoom: { control: { type: "range", min: 0.05, max: 4, step: 0.05 } },
    // They change what the user can do, or the name for assistive technology. The other stories show them.
    step: { control: false }, minZoom: { control: false }, maxZoom: { control: false }, playing: { control: false }, follow: { control: false }, format: { control: false }, label: { control: false },
  },
  render: (a) => html`<bk-sequence label="Song" duration=${a.duration} rate=${a.rate} .zoom=${a.zoom} .currentTime=${a.currentTime}></bk-sequence>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A ruler in seconds with the position. Drag in the ruler, or use the keys on the handle. Ctrl and the wheel zoom. */
export const Playground: Story = {};

/** With `rate="30"` all times are frames. The user can set the position only on a whole frame. */
export const Frames: Story = {
  render: () => html`<bk-stack>
    <bk-sequence label="Film" duration="900" rate="30" current-time="72"></bk-sequence>
    <bk-sequence label="Film, near" duration="900" rate="30" zoom="8" current-time="12"></bk-sequence>
  </bk-stack>`,
};

/**
 * The content below the ruler has the same axis. A `bk-zoom` with a logarithmic scale controls the zoom, and `viewchange` tells it
 * what the user does in the sequence. The button calls `fit()`.
 */
export const Zoom: Story = {
  render: () => {
    const sequence = createRef<BkSequence>(), control = createRef<BkZoom>();
    const min = 0.1, max = 10, span = Math.log(max / min);
    const show = (zoom: number) => { control.value!.value = Math.log(zoom / min) / span; };
    return html`<bk-stack>
      <bk-sequence label="Song" duration="90" current-time="6" min-zoom=${min} max-zoom=${max} ${ref(sequence)}
        @viewchange=${(e: CustomEvent<SequenceView>) => show(e.detail.zoom)}>
        <bk-audio-waveform label="Song" size="lg" duration="90" .peaks=${PEAKS}></bk-audio-waveform>
      </bk-sequence>
      <bk-bar>
        <bk-zoom slot="end" value="0.5" min="0" max="1" step="0.01" increment="0.1" .toLevel=${(v: number) => min * Math.exp(v * span)} .fromLevel=${(level: number) => Math.log(level / min) / span}
          @input=${(e: Event) => { sequence.value!.zoom = min * Math.exp(Number((e.currentTarget as BkZoom).value) * span); }} ${ref(control)}>
          <bk-button slot="end" size="sm" @click=${() => { sequence.value!.fit(); show(sequence.value!.zoom); }}>Fit</bk-button>
        </bk-zoom>
      </bk-bar>
    </bk-stack>`;
  },
};

/** While the app plays, it sets `currentTime` on each frame. With `follow` the view turns the page when the position leaves it. */
export const Playing: Story = {
  render: () => {
    const sequence = createRef<BkSequence>();
    let last = 0;
    const tick = (now: number) => {
      const el = sequence.value;
      if (!el?.playing || !el.isConnected) return;
      if (!el.seeking) el.currentTime = el.currentTime >= el.duration ? 0 : el.currentTime + (now - last) / 1000;
      last = now;
      requestAnimationFrame(tick);
    };
    const toggle = () => {
      const el = sequence.value!;
      el.playing = !el.playing;
      last = performance.now();
      requestAnimationFrame(tick);
    };
    return html`<bk-stack>
      <bk-sequence label="Song" duration="90" zoom="2" follow ${ref(sequence)}></bk-sequence>
      <bk-bar><bk-button @click=${toggle}>Play or pause</bk-button></bk-bar>
    </bk-stack>`;
  },
};

/** `format` writes the times. Here the ruler counts bars and beats at 120 beats in a minute: one unit is one beat. */
export const OwnFormat: Story = {
  render: () => html`<bk-sequence label="Song" duration="128" rate="2" current-time="6" .format=${(beat: number) => `${Math.floor(beat / 4) + 1}.${(Math.floor(beat) % 4) + 1}`}></bk-sequence>`,
};

/** The handle of the position at rest, under the pointer and with the keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-sequence label="At rest" duration="20" current-time="2"></bk-sequence>
    <bk-sequence label="Under the pointer" duration="20" current-time="2" data-state="hover" data-state-part="[part='handle']"></bk-sequence>
    <bk-sequence label="With the focus" duration="20" current-time="2" data-state="focus" data-state-part="[part='handle']"></bk-sequence>
  </bk-stack>`,
};

/** The times are in the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-stack>
    <bk-sequence lang="de" label="Lied" duration="90" zoom="6" current-time="1.5"></bk-sequence>
    <bk-sequence lang="ar" dir="rtl" label="أغنية" duration="90" current-time="4.5"></bk-sequence>
  </bk-stack>`,
};
