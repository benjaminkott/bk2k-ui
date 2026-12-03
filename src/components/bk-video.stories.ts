import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { DEMO_CAPTIONS_DE, DEMO_CAPTIONS_EN, DEMO_POSTER, DEMO_VIDEO } from "../stories/media.js";
import "./bk-video.js";
import "./bk-card.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { ratio?: string; ambient: boolean; label?: string; src?: string; poster?: string };

const meta = {
  title: "Display/Video",
  component: "bk-video",
  parameters: { width: "lg" },
  args: { ratio: "16/9", ambient: false },
  argTypes: {
    ratio: { control: "inline-radio", options: [undefined, "16/9", "4/3", "1", "21/9"] },
    // The name is for assistive technology only: it does not show.
    label: { control: false },
    src: { control: false },
    poster: { control: false },
  },
  render: (a) => html`<bk-video src=${DEMO_VIDEO} poster=${DEMO_POSTER} ratio=${ifDefined(a.ratio)} ?ambient=${a.ambient}></bk-video>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** `src` and `poster` for a plain file. The large button plays the video; then the bar of the controls shows. */
export const Playground: Story = {};

/**
 * A `<video>` in the slot carries its sources and tracks. With a `captions` track the captions button
 * shows. The element writes the captions above the controls and prefers the track in the language of the page.
 */
export const Captions: Story = {
  render: () => html`<bk-video ratio="16/9" label="Morning in the hills">
    <video src=${`${DEMO_VIDEO}#t=1`} poster=${DEMO_POSTER} preload="metadata">
      <track kind="captions" src=${DEMO_CAPTIONS_EN} srclang="en" label="English" default>
      <track kind="captions" src=${DEMO_CAPTIONS_DE} srclang="de" label="Deutsch">
    </video>
  </bk-video>`,
};

/**
 * `ambient` for a background video: `<video autoplay muted loop playsinline>`, no controls, only a
 * pause button in the corner. With reduced motion the video does not start on its own.
 */
export const Ambient: Story = {
  render: () => html`<bk-video ambient ratio="21/9" label="Hills in the morning, background video">
    <video src=${DEMO_VIDEO} poster=${DEMO_POSTER} autoplay muted loop playsinline></video>
  </bk-video>`,
};

/**
 * Before the first play, paused with the controls, keyboard focus on the large button and on the
 * position, the captions, and a file that does not play. `#t=3` starts a video at 3 seconds, so the
 * controls show without a play.
 */
export const States: Story = {
  render: () => html`<bk-grid min="320px">
    <bk-stack><bk-text variant="small" muted>Before the first play</bk-text>
      <bk-video src=${DEMO_VIDEO} poster=${DEMO_POSTER} ratio="16/9"></bk-video></bk-stack>
    <bk-stack><bk-text variant="small" muted>Paused at 3 seconds</bk-text>
      <bk-video src=${`${DEMO_VIDEO}#t=3`} poster=${DEMO_POSTER} ratio="16/9"></bk-video></bk-stack>
    <bk-stack><bk-text variant="small" muted>Hover on the play button</bk-text>
      <bk-video data-state="hover" data-state-part="button[part='control']" src=${DEMO_VIDEO} poster=${DEMO_POSTER} ratio="16/9"></bk-video></bk-stack>
    <bk-stack><bk-text variant="small" muted>Focus on the play button</bk-text>
      <bk-video data-state="focus" data-state-part="button[part='control']" src=${DEMO_VIDEO} poster=${DEMO_POSTER} ratio="16/9"></bk-video></bk-stack>
    <bk-stack><bk-text variant="small" muted>Focus on the position</bk-text>
      <bk-video data-state="focus" data-state-part="[part='seek']" src=${`${DEMO_VIDEO}#t=3`} poster=${DEMO_POSTER} ratio="16/9"></bk-video></bk-stack>
    <bk-stack><bk-text variant="small" muted>Captions</bk-text>
      <bk-video ratio="16/9"><video src=${`${DEMO_VIDEO}#t=1`} poster=${DEMO_POSTER} preload="metadata">
        <track kind="captions" src=${DEMO_CAPTIONS_EN} srclang="en" label="English" default>
      </video></bk-video></bk-stack>
    <bk-stack><bk-text variant="small" muted>Cannot play</bk-text>
      <bk-video src="data:video/webm;base64,AAAA" poster=${DEMO_POSTER} ratio="16/9"></bk-video></bk-stack>
  </bk-grid>`,
};

/** A video in a card: the card gives the surface, the video takes the corners of the card. */
export const InACard: Story = {
  name: "In a card",
  parameters: { width: "md" },
  render: () => html`<bk-card heading="A tour of the workshop">
    <bk-video slot="media" src=${DEMO_VIDEO} poster=${DEMO_POSTER} ratio="16/9" label="A tour of the workshop"></bk-video>
    Two minutes through the rooms, from the wood store to the finished table.
  </bk-card>`,
};

/** German texts and the German captions track, which the element picks for a page in German. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-video ratio="16/9">
    <video src=${`${DEMO_VIDEO}#t=1`} poster=${DEMO_POSTER} preload="metadata">
      <track kind="captions" src=${DEMO_CAPTIONS_EN} srclang="en" label="English">
      <track kind="captions" src=${DEMO_CAPTIONS_DE} srclang="de" label="Deutsch" default>
    </video>
  </bk-video></div>`,
};
