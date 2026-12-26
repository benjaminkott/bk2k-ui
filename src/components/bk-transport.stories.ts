import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { photos } from "../stories/photos.js";
import "./bk-button.js";
import "./bk-input-slider.js";
import "./bk-lines.js";
import "./bk-panel.js";
import "./bk-stack.js";
import "./bk-stage.js";
import "./bk-transport.js";
import type { BkInputSlider } from "./bk-input-slider.js";
import type { BkTransport } from "./bk-transport.js";

type Args = { playing: boolean; currentTime: number; duration: number; rate: number; step?: number; disabled: boolean };

/** The seek bar beside the transport, in the story with a stage. */
const follow = (el: BkTransport) => {
  const slider = el.closest("bk-lines")?.querySelector<BkInputSlider>("bk-input-slider");
  if (slider) slider.value = el.currentTime;
};

/** The clock of the demo app: it plays, stops at the end, and starts again from there. */
const play = (e: Event) => {
  const el = e.target as BkTransport;
  if (el.currentTime >= el.duration) el.currentTime = 0;
  el.playing = true;
  const from = el.currentTime, start = performance.now();
  let written = from;
  const tick = (now: number) => {
    // A pause, a step of the user or another story ends this run.
    if (!el.playing || !el.isConnected) return;
    if (el.currentTime !== written) return play(e);
    const time = from + (Math.max(0, now - start) / 1000) * el.rate;
    el.currentTime = written = Math.min(el.duration, el.rate > 1 ? Math.floor(time) : time);
    follow(el);
    if (el.currentTime >= el.duration) el.playing = false;
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const pause = (e: Event) => { (e.target as BkTransport).playing = false; };

const seek = (e: Event) => {
  const slider = e.target as BkInputSlider;
  slider.closest("bk-lines")!.querySelector("bk-transport")!.currentTime = slider.value;
};

const meta = {
  title: "Actions/Transport",
  component: "bk-transport",
  args: { playing: false, currentTime: 65.2, duration: 204.5, rate: 1, disabled: false },
  argTypes: { step: { control: false } },
  render: (a) => html`<bk-transport ?playing=${a.playing} .currentTime=${a.currentTime} duration=${a.duration} rate=${a.rate} ?disabled=${a.disabled} @play=${play} @pause=${pause}></bk-transport>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The app plays: here a small clock. The buttons beside play move the position by one step (0.01 seconds) and to the ends. */
export const Playground: Story = {};

/** With `rate="30"` the times are frames, and one step is one frame. */
export const Frames: Story = {
  render: () => html`<bk-transport rate="30" duration="900" current-time="312" @play=${play} @pause=${pause}></bk-transport>`,
};

/** `.format` writes the times in another way: here the beats of a song at 120 beats in a minute. */
export const OwnFormat: Story = {
  render: () => html`<bk-transport duration="96" current-time="24.5" step="0.5" .format=${(time: number) => `${Math.floor(time * 2 / 4) + 1}.${Math.floor(time * 2) % 4 + 1}`} @play=${play} @pause=${pause}></bk-transport>`,
};

/** Controls of the app in the slots `start` and `end`. */
export const Slots: Story = {
  render: () => html`<bk-transport rate="30" duration="900" current-time="312" @play=${play} @pause=${pause}>
    <bk-button slot="start" variant="ghost" icon="undo" label="Undo"></bk-button>
    <bk-button slot="end" variant="ghost" icon="refresh" label="Repeat" pressed="false"></bk-button>
    <bk-button slot="end" variant="ghost" icon="fullscreen" label="Full screen"></bk-button>
  </bk-transport>`,
};

/** While the app plays, disabled, and without a duration. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-transport playing duration="204.5" current-time="65.2"></bk-transport>
    <bk-transport disabled duration="204.5"></bk-transport>
    <bk-transport></bk-transport>
  </bk-stack>`,
};

/** Under a preview: the stage shows the picture. A slider beside the transport is the seek bar. */
export const InAPanel: Story = {
  render: () => html`<div class="demo-fill-frame"><bk-panel heading="Preview">
    <bk-stage label="Preview"><img src=${photos.coast.src} alt=${photos.coast.alt}></bk-stage>
    <bk-lines slot="footer">
      <bk-input-slider aria-label="Position" min="0" max="900" value="312" @input=${seek}></bk-input-slider>
      <bk-transport rate="30" duration="900" current-time="312" @play=${play} @pause=${pause} @seeking=${(e: Event) => follow(e.target as BkTransport)}></bk-transport>
    </bk-lines>
  </bk-panel></div>`,
};

/** The names and the time are in the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-transport lang="de" duration="204.5" current-time="65.2" @play=${play} @pause=${pause}></bk-transport>`,
};
