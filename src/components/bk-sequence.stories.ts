import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render } from "lit";
import { createRef, ref } from "lit/directives/ref.js";
import { photos } from "../stories/photos.js";
import { MUSIC, MUSIC_SECONDS } from "../stories/music.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import type { BkSequence, SequenceInsertDetail, SequenceMark, SequenceMoveDetail, SequenceNewItem, SequenceReplaceDetail, SequencePreview, SequenceSelectDetail, SequenceTrimDetail, SequenceView } from "./bk-sequence.js";
import "./bk-sequence-gap.js";
import type { BkSwitch } from "./bk-switch.js";
import type { BkZoom } from "./bk-zoom.js";
import "./bk-audio-waveform.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-image-tile.js";
import "./bk-sequence-clip.js";
import "./bk-sequence-track.js";
import "./bk-sequence.js";
import "../icons/set/deployed-code.js";
import "../icons/set/graphic-eq.js";
import "../icons/set/image.js";
import "../icons/set/lock-open.js";
import "../icons/set/lock.js";
import "../icons/set/videocam.js";
import "../icons/set/visibility-off.js";
import "../icons/set/visibility.js";
import "../icons/set/volume-up.js";
import "../icons/set/description.js";
import "./bk-stack.js";
import "./bk-switch.js";
import "./bk-text.js";
import "./bk-zoom.js";

type Args = { duration: number; rate: number; currentTime: number; zoom: number; step?: number; minZoom?: number; maxZoom?: number; playing?: boolean; follow?: boolean; selecting?: boolean; uncontrolled?: boolean; newTracks?: boolean; gather?: boolean; incoming?: unknown; snap?: string; format?: unknown; label?: string };

/** Ninety seconds of music. */
const SONG = [...MUSIC, ...MUSIC, ...MUSIC];
const PEAKS_A_SECOND = MUSIC.length / MUSIC_SECONDS;

interface FilmClip { id: string; label: string; start: number; end: number; tone?: BkSequenceClip["tone"]; fadeIn?: number; fadeOut?: number; peaks?: number[]; before?: number; after?: number }
interface FilmTrack { id: string; label: string; icon: string; size?: "sm" | "md" | "lg"; pinned?: boolean; locked?: boolean; sound?: boolean; clips: FilmClip[] }

/** A film of 27 seconds at 30 frames in a second: eight shots without a gap, and the tracks that they need. */
const SHOTS = [["Opening", 60], ["The part", 60], ["Clamp in hand", 90], ["Assembly", 120], ["Turn the screw", 120], ["On the desk", 90], ["With a phone", 120], ["Closing", 150]] as const;
const LENGTH = SHOTS.reduce((sum, [, length]) => sum + length, 0);
const film = (): FilmTrack[] => {
  let at = 0;
  const shots = SHOTS.map(([label, length], i) => ({ id: `shot-${i + 1}`, label: `${i + 1} ${label}`, start: at, end: (at += length), tone: "accent" as const }));
  return [
    { id: "shots", label: "Shots", icon: "videocam", pinned: true, clips: shots },
    { id: "scene", label: "Scene", icon: "deployed-code", clips: [
      { id: "scene-1", label: "Exploded view", start: 60, end: 210, tone: "info" }, { id: "scene-2", label: "Parts move together", start: 210, end: 450, tone: "info" }, { id: "scene-3", label: "Slow turn", start: 540, end: 810, tone: "info", fadeOut: 60 },
    ] },
    { id: "words", label: "Words", icon: "description", size: "sm", clips: [
      { id: "words-1", label: "Holds any phone", start: 10, end: 60, tone: "success" }, { id: "words-2", label: "Four parts", start: 75, end: 120, tone: "success" }, { id: "words-3", label: "No glue", start: 330, end: 420, tone: "success" }, { id: "words-4", label: "Print it yourself", start: 690, end: 800, tone: "success" },
    ] },
    { id: "pictures", label: "Pictures", icon: "image", size: "sm", clips: [
      { id: "picture-1", label: "Workshop", start: 0, end: 60, tone: "warning", fadeIn: 15 }, { id: "picture-2", label: "Desk by the window", start: 450, end: 540, tone: "warning", fadeIn: 15, fadeOut: 15, before: 30, after: 60 },
    ] },
    { id: "sound", label: "Sound", icon: "graphic-eq", size: "lg", sound: true, clips: [
      { id: "sound-1", label: "Music", start: 0, end: 780, fadeOut: 60, peaks: SONG.slice(0, 26 * PEAKS_A_SECOND) },
    ] },
  ];
};
/** What an app does on `move` and `trim`: it writes the new times into its data. */
const applyMove = (tracks: FilmTrack[], detail: SequenceMoveDetail | SequenceTrimDetail) => {
  for (const { clip, start, end } of detail.clips) {
    const data = tracks.flatMap((t) => t.clips).find((c) => c.id === clip.value)!;
    // A trim takes from the material or gives back to it. A move does not.
    if ("edge" in detail && data.before !== undefined) data.before += start - data.start;
    if ("edge" in detail && data.after !== undefined) data.after += data.end - end;
    Object.assign(data, { start, end });
  }
};
const seconds = (frames: number) => frames / 30;

const meta = {
  title: "Display/Sequence",
  component: "bk-sequence",
  subcomponents: { BkSequenceTrack: "bk-sequence-track", BkSequenceClip: "bk-sequence-clip", BkSequenceGap: "bk-sequence-gap" },
  args: { duration: 90, rate: 1, currentTime: 4.5, zoom: 1 },
  argTypes: {
    rate: { control: "inline-radio", options: [1, 25, 30] },
    currentTime: { control: { type: "range", min: 0, max: 20, step: 0.5 } },
    zoom: { control: { type: "range", min: 0.05, max: 4, step: 0.05 } },
    // They change what the user can do, or the name for assistive technology. The other stories show them.
    step: { control: false }, minZoom: { control: false }, maxZoom: { control: false }, playing: { control: false }, follow: { control: false }, selecting: { control: false }, uncontrolled: { control: false }, snap: { control: false }, incoming: { control: false }, newTracks: { control: false }, gather: { control: false }, format: { control: false }, label: { control: false },
  },
  render: (a) => html`<bk-sequence label="Song" duration=${a.duration} rate=${a.rate} .zoom=${a.zoom} .currentTime=${a.currentTime}></bk-sequence>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A ruler in seconds with the position. Drag in the ruler, or use the keys on the handle. Ctrl and the wheel zoom. */
export const Playground: Story = {};

/**
 * A film of 27 seconds. The shots follow each other without a gap on a `pinned` track. The buttons in the heads belong to the
 * app: they change its data, and it sets `muted` for a sound, `invisible` for a picture, and `locked`.
 */
export const Tracks: Story = {
  render: () => {
    const tracks = film(), off = new Set<string>(), locked = new Set<string>(["sound"]);
    const host = document.createElement("div");
    const toggle = (set: Set<string>, id: string) => { if (!set.delete(id)) set.add(id); draw(); };
    const change = (e: CustomEvent<SequenceMoveDetail>) => { applyMove(tracks, e.detail); draw(); };
    const draw = () => render(html`<bk-sequence label="Film" duration=${LENGTH} rate="30" current-time="150" @move=${change} @trim=${change}>
      ${tracks.map((t) => html`<bk-sequence-track value=${t.id} label=${t.label} size=${t.size ?? "md"} ?pinned=${t.pinned} ?muted=${!!t.sound && off.has(t.id)} ?invisible=${!t.sound && off.has(t.id)} ?locked=${locked.has(t.id)}>
        <bk-icon slot="start" name=${t.icon}></bk-icon>
        <bk-button slot="actions" size="sm" variant="ghost" icon=${off.has(t.id) ? "visibility-off" : t.sound ? "volume-up" : "visibility"} label=${`${t.sound ? "Mute" : "Hide"} ${t.label}`} .pressed=${off.has(t.id)} @click=${() => toggle(off, t.id)}></bk-button>
        <bk-button slot="actions" size="sm" variant="ghost" icon=${locked.has(t.id) ? "lock" : "lock-open"} label=${`Lock ${t.label}`} .pressed=${locked.has(t.id)} @click=${() => toggle(locked, t.id)}></bk-button>
        ${t.clips.map((c) => html`<bk-sequence-clip value=${c.id} label=${c.label} start=${c.start} end=${c.end} tone=${c.tone ?? "neutral"} fade-in=${c.fadeIn ?? 0} fade-out=${c.fadeOut ?? 0}>
          ${c.peaks ? html`<bk-audio-waveform slot="media" variant="wave" duration=${seconds(c.end - c.start)} .peaks=${c.peaks}></bk-audio-waveform>` : null}
        </bk-sequence-clip>`)}
      </bk-sequence-track>`)}
    </bk-sequence>`, host);
    draw();
    return host;
  },
};

/**
 * `selection` has the values of the selected clips. Click, Ctrl or Shift and click, or use the arrow keys. Drag from an empty place
 * to draw a frame around clips. For a touch screen, the
 * switch sets `selecting`: each tap then adds or removes a clip.
 */
export const Selection: Story = {
  render: () => {
    const sequence = createRef<BkSequence>(), text = createRef<HTMLElement>();
    const names = new Map(film().flatMap((t) => t.clips.map((c) => [c.id, c.label])));
    const show = (values: readonly string[]) => { text.value!.textContent = values.map((v) => names.get(v)).join(", ") || "No clip"; };
    return html`<bk-stack>
      <bk-sequence label="Film" duration=${LENGTH} rate="30" current-time="150" uncontrolled .selection=${["shot-3", "scene-1"]} ${ref(sequence)}
        @select=${(e: CustomEvent<SequenceSelectDetail>) => show(e.detail.values)}>
        ${film().map((t) => html`<bk-sequence-track value=${t.id} label=${t.label} size=${t.size ?? "md"} ?pinned=${t.pinned}>
          <bk-icon slot="start" name=${t.icon}></bk-icon>
          ${t.clips.map((c) => html`<bk-sequence-clip value=${c.id} label=${c.label} start=${c.start} end=${c.end} tone=${c.tone ?? "neutral"}></bk-sequence-clip>`)}
        </bk-sequence-track>`)}
      </bk-sequence>
      <bk-bar><bk-text variant="small" ${ref(text)}>3 Clamp in hand, Exploded view</bk-text>
        <bk-switch slot="end" @change=${(e: Event) => { sequence.value!.selecting = (e.currentTarget as BkSwitch).checked; }}>Select many</bk-switch></bk-bar>
    </bk-stack>`;
  },
};

/**
 * Drag a clip, or press Enter on it and use the arrow keys (with Shift for the end, with Alt for the start). Enter again finishes the change.
 * Drag an edge to trim, or click it for a menu. The last picture has 1 second of material before it and 2 seconds after it.
 * A clip stops at its neighbours, and a selected clip takes the selection with it. The times belong to the app: on `move` and `trim` it
 * changes its data and renders. So one change is one step for "Undo". The buttons call `moveSelection()` and `trimSelection()`. The music
 * is `fixed`.
 */
export const MoveAndTrim: Story = {
  render: () => {
    const tracks = film(), done: (SequenceMoveDetail | SequenceTrimDetail)[] = [], sequence = createRef<BkSequence>();
    // Each render sets the selection again, so the story keeps what the user selects.
    let selection: readonly string[] = ["scene-2"];
    const host = document.createElement("div");
    const change = (e: CustomEvent<SequenceMoveDetail | SequenceTrimDetail>) => { applyMove(tracks, e.detail); done.push(e.detail); draw(); };
    const undo = () => {
      const last = done.pop();
      if (last) applyMove(tracks, { ...last, clips: last.clips.map((c) => ({ ...c, start: c.oldStart, end: c.oldEnd })) });
      draw();
    };
    const el = () => sequence.value!;
    const draw = () => render(html`<bk-stack>
      <bk-sequence label="Film" duration=${LENGTH} rate="30" current-time="435" .selection=${selection} @select=${(e: CustomEvent<SequenceSelectDetail>) => { selection = e.detail.values; }} @move=${change} @trim=${change} ${ref(sequence)}>
        ${tracks.map((t) => html`<bk-sequence-track value=${t.id} label=${t.label} size=${t.size ?? "md"} ?pinned=${t.pinned}>
          <bk-icon slot="start" name=${t.icon}></bk-icon>
          ${t.clips.map((c) => html`<bk-sequence-clip value=${c.id} label=${c.label} start=${c.start} end=${c.end} tone=${c.tone ?? "neutral"} .roomBefore=${c.before} .roomAfter=${c.after} ?fixed=${t.sound}></bk-sequence-clip>`)}
        </bk-sequence-track>`)}
      </bk-sequence>
      <bk-bar>
        <bk-button @click=${() => el().moveSelection({ by: 30 })}>One second later</bk-button>
        <bk-button @click=${() => el().trimSelection("end", { to: el().currentTime })}>Trim end to the position</bk-button>
        <bk-button slot="end" ?disabled=${!done.length} @click=${undo}>Undo</bk-button>
      </bk-bar>
    </bk-stack>`, host);
    draw();
    return host;
  },
};

/** The beats of the music, 120 in a minute, and its parts. */
const BEATS: SequenceMark[] = [
  { from: 0, to: 240, label: "Intro" }, { from: 240, to: 540, label: "Verse", tone: "info" }, { from: 540, to: 780, label: "Chorus", tone: "accent" }, { from: 780, label: "End" },
  ...Array.from({ length: 51 }, (_, i) => ({ from: (i + 1) * 15 })),
];

/**
 * `marks` shows the beats and the parts of the music. Drag a clip or an edge near a beat, a shot, the position or another clip: it snaps, and a line
 * shows the target. Hold Alt for a free move, or switch it off with `snap="off"`. With the keyboard, pick a clip up with Enter and go to the next
 * target with Ctrl and an arrow key.
 */
export const Snapping: Story = {
  render: () => {
    const sequence = createRef<BkSequence>();
    return html`<bk-stack>
      <bk-sequence label="Film" duration=${LENGTH} rate="30" current-time="435" uncontrolled .marks=${BEATS} ${ref(sequence)}>
        ${film().map((t) => html`<bk-sequence-track value=${t.id} label=${t.label} size=${t.size ?? "md"} ?pinned=${t.pinned}>
          <bk-icon slot="start" name=${t.icon}></bk-icon>
          ${t.clips.map((c) => html`<bk-sequence-clip value=${c.id} label=${c.label} start=${c.start} end=${c.end} tone=${c.tone ?? "neutral"} ?fixed=${t.sound}></bk-sequence-clip>`)}
        </bk-sequence-track>`)}
      </bk-sequence>
      <bk-switch checked @change=${(e: Event) => { sequence.value!.snap = (e.currentTarget as BkSwitch).checked ? "on" : "off"; }}>Snap</bk-switch>
    </bk-stack>`;
  },
};

/** The hits in a film of ten seconds, from the start of their shot. */
const SHOT_MOMENTS = [[{ at: 24, label: "Lid opens" }, { at: 70, label: "Hand leaves", weak: true }], [{ at: 45, label: "Lid closes" }, { at: 96, label: "Lamp on" }, { at: 110, label: "Lamp swings", weak: true }]];

/** A short noise: quiet, then its loudest value at `at`, then it fades. */
const hit = (count: number, at: number) => Array.from({ length: count }, (_, i) => (i < at ? 0.06 : Math.exp((at - i) / (count / 9))));

/**
 * The shots have `moments`: small lines with a name as the tooltip. Drag a sound near one. The sounds have an `anchor`, their loudest moment, so
 * they snap with it and not with their ends. The moment then shows larger. Alt switches the snapping off.
 */
export const Moments: Story = {
  render: () => html`<bk-sequence label="Film" duration="300" rate="30" zoom="2" uncontrolled>
    <bk-sequence-track value="shots" label="Shots" size="lg" ripple>
      <bk-icon slot="start" name="videocam"></bk-icon>
      <bk-sequence-clip value="box" label="Box" tone="accent" start="0" end="120" .moments=${SHOT_MOMENTS[0]}></bk-sequence-clip>
      <bk-sequence-clip value="desk" label="Desk" start="120" end="300" .pictures=${[photos.roomLoft.src]} .moments=${SHOT_MOMENTS[1]}></bk-sequence-clip>
    </bk-sequence-track>
    <bk-sequence-track value="sounds" label="Sounds">
      <bk-icon slot="start" name="graphic-eq"></bk-icon>
      <bk-sequence-clip value="creak" label="Creak" tone="info" start="30" end="75" anchor="20" .moments=${[{ at: 20, label: "Loudest" }]}><bk-audio-waveform slot="media" variant="wave" duration="1.5" .peaks=${hit(150, 67)}></bk-audio-waveform></bk-sequence-clip>
      <bk-sequence-clip value="clack" label="Clack" tone="info" start="180" end="210" anchor="6" .moments=${[{ at: 6, label: "Loudest" }]}><bk-audio-waveform slot="media" variant="wave" duration="1" .peaks=${hit(100, 20)}></bk-audio-waveform></bk-sequence-clip>
      <bk-sequence-clip value="tick" label="Tick" tone="info" start="240" end="248" anchor="2"><bk-audio-waveform slot="media" variant="wave" duration="0.27" .peaks=${hit(27, 7)}></bk-audio-waveform></bk-sequence-clip>
    </bk-sequence-track>
  </bk-sequence>`,
};

/**
 * A clip with `within` is a pause in another clip: the music fades down to silence and up again. Choose a pause: the two upper
 * ends say where the fade starts and where the sound is back, the two lower ends where the silence starts and ends, and the ring in the middle of a line bends it to
 * a curve, in both directions. The sound goes and comes back slowly, or at once: the last pause has no fades, and its lower ends are at its corners. Drag the pause to move it: it stays in the music, and the pauses stop each other. Choose the music: its own fades have the same grips.
 */
export const Pauses: Story = {
  render: () => html`<bk-sequence label="Film" duration="960" rate="30" uncontrolled .selection=${["pause-1"]}>
    <bk-sequence-track value="music" label="Music" size="lg">
      <bk-icon slot="start" name="graphic-eq"></bk-icon>
      <bk-sequence-clip value="song" label="Song" tone="info" start="30" end="930" fade-in="15" fade-out="30" fadeable><bk-audio-waveform slot="media" variant="wave" duration=${MUSIC_SECONDS} .peaks=${MUSIC}></bk-audio-waveform></bk-sequence-clip>
      <bk-sequence-clip value="pause-1" within="song" label="Pause with curves" start="120" end="255" fade-in="45" fade-in-bend="-0.6" fade-out="45" fade-out-bend="-0.6"></bk-sequence-clip>
      <bk-sequence-clip value="pause-2" within="song" label="Pause with round curves" start="300" end="435" fade-in="45" fade-in-bend="0.7" fade-out="45" fade-out-bend="0.7"></bk-sequence-clip>
      <bk-sequence-clip value="pause-3" within="song" label="Abrupt pause" start="480" end="540"></bk-sequence-clip>
    </bk-sequence-track>
  </bk-sequence>`,
};

/**
 * A clip goes to each track that accepts its `kind`: words to both tracks for words, pictures only to "Pictures" and "Overlay". Drag it, or pick it up with
 * Enter and use the up and down arrows. On "Overlay" clips can lie over each other. The track "Logo" is locked and takes nothing.
 */
export const BetweenTracks: Story = {
  render: () => html`<bk-sequence label="Film" duration="600" rate="30" current-time="240" uncontrolled .selection=${["title"]}>
    <bk-sequence-track value="words-1" label="Words 1" accept="words">
      <bk-icon slot="start" name="description"></bk-icon>
      <bk-sequence-clip value="title" kind="words" label="Title" tone="success" start="30" end="120"></bk-sequence-clip>
      <bk-sequence-clip value="subtitle" kind="words" label="Subtitle" tone="success" start="180" end="300"></bk-sequence-clip>
    </bk-sequence-track>
    <bk-sequence-track value="words-2" label="Words 2" size="sm" accept="words">
      <bk-icon slot="start" name="description"></bk-icon>
      <bk-sequence-clip value="note" kind="words" label="Note" tone="success" start="240" end="330"></bk-sequence-clip>
    </bk-sequence-track>
    <bk-sequence-track value="pictures" label="Pictures" size="lg" accept="picture">
      <bk-icon slot="start" name="image"></bk-icon>
      <bk-sequence-clip value="workshop" kind="picture" label="Workshop" tone="warning" start="0" end="150"></bk-sequence-clip>
      <bk-sequence-clip value="desk" kind="picture" label="Desk" tone="warning" start="330" end="480"></bk-sequence-clip>
    </bk-sequence-track>
    <bk-sequence-track value="overlay" label="Overlay" accept="picture words" overlapping>
      <bk-icon slot="start" name="image"></bk-icon>
      <bk-sequence-clip value="frame" kind="picture" label="Frame" tone="info" start="60" end="400"></bk-sequence-clip>
    </bk-sequence-track>
    <bk-sequence-track value="logo" label="Logo" accept="picture" locked>
      <bk-icon slot="start" name="lock"></bk-icon>
      <bk-sequence-clip value="logo" kind="picture" label="Logo" start="450" end="600"></bk-sequence-clip>
    </bk-sequence-track>
  </bk-sequence>`,
};

interface Shot { id: string; label: string; length: number; words: { label: string; from: number; to: number } }

/**
 * The shots of a film follow each other: the track has `ripple`. Drag the end of a shot, or pick it up with Enter and use Shift and an arrow key. All
 * shots after it shift. `trim` has them in `shifted`, and the app sets the new duration. The words belong to a shot: `earliest` and
 * `latest` keep them in it.
 */
export const RippleAndLimits: Story = {
  render: () => {
    const host = document.createElement("div");
    const shots: Shot[] = [
      { id: "bridge", label: "Bridge", length: 120, words: { label: "Hello", from: 20, to: 80 } }, { id: "workshop", label: "Workshop", length: 180, words: { label: "Made by hand", from: 30, to: 150 } },
      { id: "desk", label: "Desk", length: 150, words: { label: "On your desk", from: 0, to: 90 } }, { id: "end", label: "End", length: 90, words: { label: "Goodbye", from: 15, to: 75 } },
    ];
    // The app draws the shots during the drag too: so the words go with their shots.
    let draft: { id: string; length: number } | undefined;
    const lengthOf = (shot: Shot) => (draft?.id === shot.id ? draft.length : shot.length);
    const onPreview = (e: CustomEvent<SequencePreview | null>) => {
      const change = e.detail?.shifted ? e.detail.clips[0] : undefined;
      draft = change && { id: change.clip.value, length: change.end - change.start };
      draw();
    };
    const onTrim = (e: CustomEvent<SequenceTrimDetail>) => {
      for (const { clip, start, end } of e.detail.clips) setTimes(clip.value, start, end);
      draw();
    };
    const onMove = (e: CustomEvent<SequenceMoveDetail>) => {
      for (const { clip, start, end } of e.detail.clips) setTimes(clip.value, start, end);
      draw();
    };
    const setTimes = (value: string, start: number, end: number) => {
      let from = 0;
      for (const shot of shots) {
        if (shot.id === value) shot.length = end - start;
        if (`${shot.id}-words` === value) Object.assign(shot.words, { from: start - from, to: end - from });
        from += shot.length;
      }
      draft = undefined;
      // A shorter shot cuts its words.
      for (const { words, length } of shots) { words.to = Math.min(words.to, length); words.from = Math.min(words.from, words.to - 1); }
    };
    const draw = () => {
      let from = 0, shown = 0;
      const rows = shots.map((shot) => {
        const row = { shot, start: from, end: from + shot.length, first: shown, last: shown + lengthOf(shot) };
        from = row.end;
        shown = row.last;
        return row;
      });
      render(html`<bk-sequence label="Film" duration=${from} rate="30" @preview=${onPreview} @trim=${onTrim} @move=${onMove}>
        <bk-sequence-track value="shots" label="Shots" ripple>
          <bk-icon slot="start" name="image"></bk-icon>
          ${rows.map(({ shot, start, end }) => html`<bk-sequence-clip value=${shot.id} label=${shot.label} tone="accent" start=${start} end=${end}></bk-sequence-clip>`)}
        </bk-sequence-track>
        <bk-sequence-track value="words" label="Words">
          <bk-icon slot="start" name="description"></bk-icon>
          ${rows.map(({ shot, first, last }) => html`<bk-sequence-clip value=${`${shot.id}-words`} label=${shot.words.label} tone="success" earliest=${first} latest=${last}
            start=${Math.min(first + shot.words.from, last - 1)} end=${Math.min(first + shot.words.to, last)}></bk-sequence-clip>`)}
        </bk-sequence-track>
      </bk-sequence>`, host);
    };
    draw();
    return host;
  },
};

/** The three heights of a track, the tones of a clip, a muted and a locked track, and a track without clips. */
export const TracksAndTones: Story = {
  render: () => html`<bk-sequence label="Song" duration="24" current-time="3.5" uncontrolled>
    ${(["sm", "md", "lg"] as const).map((size) => html`<bk-sequence-track label=${`Size ${size}`} size=${size}>
      ${(["neutral", "accent", "info", "success", "warning", "danger", "attention"] as const).map((tone, i) => html`<bk-sequence-clip label=${tone} tone=${tone} start=${i * 3} end=${i * 3 + 3}></bk-sequence-clip>`)}
    </bk-sequence-track>`)}
    <bk-sequence-track label="Muted" muted><bk-sequence-clip label="Voice" tone="accent" start="1" end="7"></bk-sequence-clip></bk-sequence-track>
    <bk-sequence-track label="Locked" locked><bk-sequence-clip label="Voice" tone="accent" start="1" end="7"></bk-sequence-clip></bk-sequence-track>
    <bk-sequence-track label="Empty"></bk-sequence-track>
  </bk-sequence>`,
};

/**
 * `pictures` fills a clip. The recording has six stills that spread over its length: zoom in, and more of them have a place. Each photo repeats its one picture. A narrow
 * clip shows no name. The sound below has its waveform as content.
 */
export const Pictures: Story = {
  render: () => {
    const stills = [photos.coast, photos.walk, photos.pool, photos.boats, photos.dining, photos.sauna].map((p) => p.src);
    return html`<bk-sequence label="Holiday" duration="24" current-time="7.5" uncontrolled .selection=${["cups"]}>
      <bk-sequence-track value="film" label="Film" size="lg">
        <bk-sequence-clip value="tour" label="A day by the sea" start="0" end="12" .pictures=${stills}></bk-sequence-clip>
        <bk-sequence-clip value="cups" label="Cups" start="12" end="15" .pictures=${[photos.ceramics.src]}></bk-sequence-clip>
        <bk-sequence-clip value="sand" label="Sand" start="15" end="15.6" .pictures=${[photos.texture.src]}></bk-sequence-clip>
        <bk-sequence-clip value="tray" label="Breakfast in the room with a view" start="16" end="18" .pictures=${[photos.breakfast.src]} fade-in="0.5" fade-out="0.5"></bk-sequence-clip>
      </bk-sequence-track>
      <bk-sequence-track value="over" label="Over it" size="sm">
        <bk-sequence-clip value="room" label="Room" start="2" end="6" .pictures=${[photos.roomSea.src]}></bk-sequence-clip>
      </bk-sequence-track>
      <bk-sequence-track value="muted" label="Hidden" invisible><bk-sequence-clip value="loft" label="Loft" start="1" end="8" .pictures=${[photos.roomLoft.src]}></bk-sequence-clip></bk-sequence-track>
      <bk-sequence-track value="locked" label="Locked" locked><bk-sequence-clip value="garden" label="Garden" start="1" end="8" .pictures=${[photos.roomGarden.src]}></bk-sequence-clip></bk-sequence-track>
      <bk-sequence-track value="sound" label="Sound" size="lg">
        <bk-sequence-clip value="music" label="Music" tone="info" start="0" end="18"><bk-audio-waveform slot="media" variant="wave" duration="18" .peaks=${MUSIC.slice(0, 18 * PEAKS_A_SECOND)}></bk-audio-waveform></bk-sequence-clip>
      </bk-sequence-track>
    </bk-sequence>`;
  },
};

/**
 * Drag a tile or files from your computer onto the tracks. The dashed place shows where they land. Between two tracks, above the first or below the last one, a line shows
 * the place of a new track (`new-tracks`). A click on a tile picks it up with `pickUpItems()`: choose the place with the arrow keys and Enter, or tap a track.
 * `incoming` tells the sequence what a drag brings, and the app adds the clips on `insert`. The clips are `replaceable`: drop a tile onto the middle of a clip of its kind to
 * replace it. With the keyboard, Shift and the arrow keys go to these clips.
 */
export const NewClips: Story = {
  render: () => {
    interface New extends SequenceNewItem { src?: string }
    interface Data { id: string; kind: string; label: string; clips: { id: string; label: string; start: number; end: number; src?: string }[] }
    const tiles: New[] = [{ kind: "picture", length: 3, label: "Pool", src: photos.pool.src }, { kind: "picture", length: 6, label: "Harbour", src: photos.boats.src }, { kind: "words", length: 2, label: "Title" }, { kind: "sound", length: 9, label: "Waves" }];
    const icons: Record<string, string> = { picture: "image", words: "description", sound: "graphic-eq" };
    const tracks: Data[] = [
      { id: "words", kind: "words", label: "Words", clips: [{ id: "w1", label: "By the sea", start: 1, end: 4 }] },
      { id: "pictures", kind: "picture", label: "Pictures", clips: [{ id: "p1", label: "Coast", start: 0, end: 5, src: photos.coast.src }, { id: "p2", label: "Walk", start: 8, end: 12, src: photos.walk.src }] },
      { id: "sound", kind: "sound", label: "Sound", clips: [] },
    ];
    const host = document.createElement("div"), sequence = createRef<BkSequence>();
    let dragged: New | undefined, made = 0, length = 20;
    const incoming = (transfer: DataTransfer): SequenceNewItem[] => {
      if (dragged) return [dragged];
      return [...transfer.items].filter((i) => i.kind === "file").map((i) => ({ kind: i.type.startsWith("audio/") ? "sound" : "picture", label: i.getAsFile()?.name }));
    };
    const place = (newTrack: { before: { value: string } | null } | undefined, kind: string) => {
      const at = newTrack?.before ? tracks.findIndex((t) => t.id === newTrack.before!.value) : tracks.length;
      const track: Data = { id: `new-${++made}`, kind, label: `New ${made}`, clips: [] };
      tracks.splice(at, 0, track);
      return track;
    };
    const insert = ({ detail }: CustomEvent<SequenceInsertDetail>) => {
      const fresh = new Map<string, Data>();
      for (const { item, start, end = start + 5, track } of detail.items) {
        let to = tracks.find((t) => t.id === track?.value) ?? fresh.get(item.kind);
        if (!to) fresh.set(item.kind, to = place(detail.newTrack, item.kind));
        to.clips.push({ id: `c-${++made}`, label: item.label ?? "File", start, end, src: (item as New).src });
        length = Math.max(length, end);
      }
      draw();
    };
    const replace = ({ detail: { item, clip } }: CustomEvent<SequenceReplaceDetail>) => {
      Object.assign(tracks.flatMap((t) => t.clips).find((d) => d.id === clip.value)!, { label: item.label ?? "File", src: (item as New).src });
      draw();
    };
    const move = ({ detail }: CustomEvent<SequenceMoveDetail>) => {
      const all = detail.clips.map((c) => ({ ...c, data: tracks.flatMap((t) => t.clips).find((d) => d.id === c.clip.value)! }));
      const to = detail.newTrack && place(detail.newTrack, all[0].clip.kind);
      for (const { data, start, end, track } of all) {
        for (const t of tracks) t.clips = t.clips.filter((c) => c !== data);
        (to ?? tracks.find((t) => t.id === track.value)!).clips.push(Object.assign(data, { start, end }));
      }
      draw();
    };
    const draw = () => render(html`<bk-stack>
      <bk-grid min="2xs">${tiles.map((t) => html`<bk-image-tile clickable draggable="true" label=${t.label!} src=${t.src ?? nothing} alt="" ratio="16/9"
        @dragstart=${(e: DragEvent) => { dragged = t; e.dataTransfer!.setData("text/plain", t.label!); e.dataTransfer!.effectAllowed = "copy"; }} @dragend=${() => { dragged = undefined; }}
        @click=${() => sequence.value!.pickUpItems([t])}>${t.src ? nothing : html`<bk-icon slot="empty" name=${icons[t.kind]}></bk-icon>`}<span slot="caption">${t.label}</span></bk-image-tile>`)}</bk-grid>
      <bk-sequence label="Film" duration=${length} current-time="6" new-tracks .incoming=${incoming} @insert=${insert} @replace=${replace} @move=${move} ${ref(sequence)}>
        ${tracks.map((t) => html`<bk-sequence-track value=${t.id} label=${t.label} accept=${t.kind}><bk-icon slot="start" name=${icons[t.kind]}></bk-icon>
          ${t.clips.map((c) => html`<bk-sequence-clip value=${c.id} label=${c.label} kind=${t.kind} start=${c.start} end=${c.end} replaceable tone=${t.kind === "sound" ? "info" : "accent"} .pictures=${c.src ? [c.src] : []}></bk-sequence-clip>`)}
        </bk-sequence-track>`)}
      </bk-sequence>
    </bk-stack>`, host);
    draw();
    return host;
  },
};

/**
 * Each gap has a `bk-sequence-gap` with a button that closes it. The button shows under the pointer and with the focus. The gap in the film is `marked`, because the picture is
 * black there: its button always shows. The tracks have `shifting`: drag an edge of a clip, and the clips after it shift. The switch turns it off.
 */
export const Gaps: Story = {
  render: () => {
    interface Item { id: string; label: string; start: number; end: number; src?: string }
    const tracks: { id: string; label: string; tone: BkSequenceClip["tone"]; clips: Item[] }[] = [
      { id: "words", label: "Words", tone: "accent", clips: [{ id: "w1", label: "By the sea", start: 0, end: 3 }, { id: "w2", label: "Early light", start: 5, end: 8 }, { id: "w3", label: "Low tide", start: 8.4, end: 12 }] },
      { id: "film", label: "Film", tone: "neutral", clips: [{ id: "p1", label: "Coast", start: 0, end: 4, src: photos.coast.src }, { id: "p2", label: "Walk", start: 6, end: 10, src: photos.walk.src }, { id: "p3", label: "Pool", start: 10, end: 14, src: photos.pool.src }] },
    ];
    const host = document.createElement("div"), sequence = createRef<BkSequence>();
    let shifting = true;
    const take = ({ detail }: CustomEvent<SequenceMoveDetail | SequenceTrimDetail>) => {
      for (const { clip, start, end } of [...detail.clips, ...(("shifted" in detail && detail.shifted) || [])]) Object.assign(tracks.flatMap((t) => t.clips).find((c) => c.id === clip.value)!, { start, end });
      draw();
    };
    const close = (clips: Item[], { start, end }: { start: number; end: number }) => {
      const next = clips.find((c) => c.start === end)!;
      for (const c of clips) if (c.start >= end) Object.assign(c, { start: c.start - (end - start), end: c.end - (end - start) });
      draw();
      // The button is gone: the focus goes to the clip after the gap.
      sequence.value!.querySelector<BkSequenceClip>(`bk-sequence-clip[value="${next.id}"]`)!.focus();
    };
    const gaps = (clips: Item[]) => {
      const row = [...clips].sort((a, b) => a.start - b.start);
      return row.map((c, i) => ({ start: row[i - 1]?.end ?? 0, end: c.start })).filter(({ start, end }) => end > start);
    };
    const draw = () => render(html`<bk-stack>
      <bk-sequence label="Film" duration="18" current-time="1" step="0.1" @move=${take} @trim=${take} ${ref(sequence)}>
        ${tracks.map(({ id, label, tone, clips }) => html`<bk-sequence-track value=${id} label=${label} ?shifting=${shifting}>
          ${clips.map((c) => html`<bk-sequence-clip value=${c.id} label=${c.label} tone=${tone} start=${c.start} end=${c.end} .pictures=${c.src ? [c.src] : []}></bk-sequence-clip>`)}
          ${gaps(clips).map((gap) => html`<bk-sequence-gap start=${gap.start} end=${gap.end} ?marked=${id === "film"}><bk-button size="sm" icon="compress" label="Close gap" @click=${() => close(clips, gap)}></bk-button></bk-sequence-gap>`)}
        </bk-sequence-track>`)}
      </bk-sequence>
      <bk-switch ?checked=${shifting} @change=${(e: Event) => { shifting = (e.currentTarget as BkSwitch).checked; draw(); }}>Shift the clips after a trim</bk-switch>
    </bk-stack>`, host);
    draw();
    return host;
  },
};

/**
 * A film of 30 seconds with 40 pictures of a few frames. With `gather`, narrow clips side by side show as one group with their number. A click selects the group, and a
 * double click or Enter zooms in until the clips are single again.
 */
export const Groups: Story = {
  render: () => {
    const all = Object.values(photos).map((p) => p.src), sequence = createRef<BkSequence>();
    const burst = (id: string, from: number, count: number, length: number) => Array.from({ length: count }, (_, i) => ({ id: `${id}-${i}`, label: `Picture ${i + 1}`, start: from + i * length, end: from + (i + 1) * length, src: all[i % all.length] }));
    const pictures = [
      [...burst("a", 0, 14, 6), { id: "walk", label: "Walk", start: 84, end: 300, src: photos.walk.src }, ...burst("b", 300, 12, 8), { id: "pool", label: "Pool", start: 420, end: 640, src: photos.pool.src }],
      [...burst("c", 120, 8, 5), ...burst("d", 700, 6, 6), { id: "sauna", label: "Sauna", start: 760, end: 860, src: photos.sauna.src }],
    ];
    const words = [0, 1, 2].map((row) => Array.from({ length: row === 1 ? 4 : 3 }, (_, i) => ({ id: `w-${row}-${i}`, label: ["By the sea", "Early light", "Low tide", "Warm inside"][i], start: 40 + row * 60 + i * 210, end: 170 + row * 60 + i * 210 })));
    return html`<bk-stack>
      <bk-sequence label="Film" duration="900" rate="30" current-time="250" gather uncontrolled ${ref(sequence)}>
        ${words.map((row, i) => html`<bk-sequence-track value=${`words-${i}`} label=${`Words ${i + 1}`} size="sm" accept="words">${row.map((c) => html`<bk-sequence-clip value=${c.id} label=${c.label} kind="words" tone="accent" start=${c.start} end=${c.end}></bk-sequence-clip>`)}</bk-sequence-track>`)}
        ${pictures.map((row, i) => html`<bk-sequence-track value=${`pictures-${i}`} label=${`Pictures ${i + 1}`} accept="picture">${row.map((c) => html`<bk-sequence-clip value=${c.id} label=${c.label} kind="picture" start=${c.start} end=${c.end} .pictures=${[c.src]}></bk-sequence-clip>`)}</bk-sequence-track>`)}
      </bk-sequence>
      <bk-bar><bk-button slot="end" size="sm" @click=${() => sequence.value!.fit()}>Fit</bk-button></bk-bar>
    </bk-stack>`;
  },
};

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
        <bk-audio-waveform label="Song" variant="wave" size="lg" duration="90" .peaks=${SONG}></bk-audio-waveform>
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

/** The handle of the position and the clips: at rest, under the pointer and with the keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-sequence label="At rest" duration="20" current-time="2"></bk-sequence>
    <bk-sequence label="Under the pointer" duration="20" current-time="2" data-state="hover" data-state-part="[part='handle']"></bk-sequence>
    <bk-sequence label="With the focus" duration="20" current-time="2" data-state="focus" data-state-part="[part='handle']"></bk-sequence>
    <bk-sequence label="Clips" duration="20" uncontrolled .selection=${["selected", "both"]}>
      <bk-sequence-track label="States">
        <bk-sequence-clip value="rest" label="At rest" tone="accent" start="0" end="3"></bk-sequence-clip>
        <bk-sequence-clip value="hover" label="Pointer" tone="accent" start="3.5" end="6.5" data-state="hover"></bk-sequence-clip>
        <bk-sequence-clip value="focus" label="Focus" tone="accent" start="7" end="10" data-state="focus" data-state-part="[part='base']"></bk-sequence-clip>
        <bk-sequence-clip value="selected" label="Selected" tone="accent" start="10.5" end="13.5"></bk-sequence-clip>
        <bk-sequence-clip value="both" label="Selected, focus" tone="accent" start="14" end="17" data-state="focus" data-state-part="[part='base']"></bk-sequence-clip>
      </bk-sequence-track>
    </bk-sequence>
  </bk-stack>`,
};

/** The times are in the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-stack>
    <bk-sequence lang="de" label="Lied" duration="90" zoom="6" current-time="1.5"></bk-sequence>
    <bk-sequence lang="ar" dir="rtl" label="أغنية" duration="90" current-time="4.5"></bk-sequence>
  </bk-stack>`,
};
