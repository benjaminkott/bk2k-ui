import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ref } from "lit/directives/ref.js";
import { demoPeaks, demoSound, playPeaks } from "../stories/audio.js";
import type { AudioRecorderState, BkAudioRecorder } from "./bk-audio-recorder.js";
import "./bk-audio-player.js";
import "./bk-audio-recorder.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-grid.js";
import "./bk-stack.js";

type Args = { label?: string; rate?: number; state: AudioRecorderState; reason: string; countdown: number; take: number; takes: number; duration: number; low: number; high: number; shortcut: string; disabled: boolean };

const STATES: AudioRecorderState[] = ["idle", "starting", "refused", "countdown", "recording", "recorded", "checking", "accepted", "rejected"];

const meta = {
  title: "Forms/Audio Recorder",
  component: "bk-audio-recorder",
  args: { state: "idle", reason: "", countdown: 3, take: 7, takes: 20, duration: 2, low: 0.2, high: 0.9, shortcut: "Space", disabled: false },
  argTypes: {
    state: { control: "select", options: STATES },
    // The name is for assistive technology, the rate and the limits need a running sound, the reason and the number their state.
    label: { control: false }, rate: { control: false }, low: { control: false }, high: { control: false }, reason: { control: false }, countdown: { control: false }, duration: { control: false },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-audio-recorder state=${a.state} reason=${a.reason} countdown=${a.countdown} take=${a.take} takes=${a.takes} duration=${a.duration} low=${a.low} high=${a.high} shortcut=${a.shortcut} ?disabled=${a.disabled}>Say “Open the door”.</bk-audio-recorder>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The controls of a recording. The app sets the state. */
export const Playground: Story = {};

/** A series of takes with a calculated sound, not with your microphone. The recorder fires `start`, `stop` and `cancel`, and this demo plays the part of the app. */
export const Series: Story = {
  render: () => {
    let stop = () => {};
    const start = (e: Event) => {
      const r = e.target as BkAudioRecorder;
      let n = 3;
      stop();
      r.countdown = n;
      r.state = "countdown";
      const timer = setInterval(() => {
        if (--n) { r.countdown = n; return; }
        clearInterval(timer);
        r.state = "recording";
        stop = playPeaks(demoPeaks(120, r.take), (v) => r.push(v), () => check(r));
      }, 600);
      stop = () => clearInterval(timer);
    };
    const check = (r: BkAudioRecorder) => {
      stop();
      r.state = "checking";
      const timer = setTimeout(() => {
        const ok = r.take !== 8;
        r.reason = ok ? "The word is clear." : "The end of the word is cut off.";
        r.state = ok ? "accepted" : "rejected";
        r.take = Math.min(20, (r.take ?? 0) + 1);
      }, 700);
      stop = () => clearTimeout(timer);
    };
    return html`<bk-card><bk-audio-recorder take="7" takes="20" duration="2" rate="60" low="0.2" high="0.9" shortcut="Space"
      @start=${start} @stop=${(e: Event) => check(e.target as BkAudioRecorder)} @cancel=${(e: Event) => { stop(); (e.target as BkAudioRecorder).state = "idle"; }}>Say “Open the door”.</bk-audio-recorder></bk-card>`;
  },
};

/** Actions are beside the button. Without enough room there, they are on a line of their own below it. The button stays in the middle. */
export const Actions: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    <bk-card><bk-audio-recorder take="7" takes="20" duration="2" shortcut="Space">Say “Open the door”.<bk-button slot="actions">Skip</bk-button></bk-audio-recorder></bk-card>
    <div class="demo-w-sm"><bk-card><bk-audio-recorder take="7" takes="20" duration="2" shortcut="Space">Say “Open the door”.<bk-button slot="actions">Record a series</bk-button><bk-button slot="actions">Skip</bk-button></bk-audio-recorder></bk-card></div>
  </bk-stack>`,
};

/**
 * `recorded`: the user decides about the take. The button of the recorder records again, the app adds the button that
 * keeps the take and a player with it. This demo plays the part of the app with a calculated sound.
 */
export const Review: Story = {
  render: () => {
    let stop = () => {};
    const record = (e: Event) => {
      const r = e.target as BkAudioRecorder;
      stop();
      r.reason = "";
      r.state = "recording";
      stop = playPeaks(demoPeaks(120, 3), (v) => r.push(v), () => keep(r));
    };
    const keep = (r: BkAudioRecorder) => {
      stop();
      r.reason = "Listen to the take. Then save it or record again.";
      r.state = "recorded";
      const player = r.closest("bk-stack")!.querySelector("bk-audio-player")!;
      player.peaks = [...r.samples];
      player.src = demoSound(r.samples, 2);
      player.hidden = false;
    };
    const save = (e: Event) => {
      const r = (e.target as Element).closest<BkAudioRecorder>("bk-audio-recorder")!;
      if (r.state !== "recorded") return;
      r.reason = "The take is in your list.";
      r.state = "accepted";
    };
    return html`<bk-card><bk-stack>
      <bk-audio-recorder duration="2" rate="60" @start=${record} @stop=${(e: Event) => keep(e.target as BkAudioRecorder)} @cancel=${(e: Event) => { stop(); (e.target as BkAudioRecorder).state = "idle"; }}>Say “Open the door”.<bk-button slot="actions" variant="solid" tone="accent" icon="check" @click=${save}>Save</bk-button></bk-audio-recorder>
      <bk-audio-player hidden label="Your take" duration="2"></bk-audio-player>
    </bk-stack></bk-card>`;
  },
};

/** Half of a take: the picture of a recording that runs. */
const running = (el?: Element) => { if (el) void (el as BkAudioRecorder).updateComplete.then(() => (el as BkAudioRecorder).push(...demoPeaks(120).slice(0, 62))); };

/** Each state of a recording. */
export const States: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-grid>${STATES.map((state) => html`<bk-card><bk-audio-recorder ${ref(state === "recording" ? running : undefined)} rate="60" state=${state} take="7" takes="20" duration="2" low="0.2" high="0.9"
    .peaks=${demoPeaks()} .marks=${[{ from: 0.36, to: 1.6, label: "Word" }]} reason=${state === "accepted" ? "The word is clear." : state === "rejected" ? "The end of the word is cut off." : state === "recorded" ? "Listen to the take." : ""}>Say “Open the door”.</bk-audio-recorder></bk-card>`)}</bk-grid>`,
};

/** The texts are in the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-audio-recorder lang="de" take="7" takes="20" duration="2" state="refused" shortcut="Space">Sagen Sie „Öffne die Tür“.</bk-audio-recorder>`,
};
