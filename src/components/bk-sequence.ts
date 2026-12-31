import { LitElement, css, html, isServer, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { formatTimecode } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { isEditableEvent } from "../shortcuts.js";
import { emitDetail } from "../internal/events.js";
import { announce } from "../internal/announcer.js";
import { INTERACTIVE, edgeSpeed, suppressClick } from "../internal/drag.js";
import { EventDrag, arrowStep } from "../internal/event-move.js";
import { handleMenu, handleMenuStyles, openHandleMenu, type HandleAction } from "../internal/handle-menu.js";
import { setHostVars } from "../internal/host-vars.js";
import { moveRoom, nextTarget, placeOn, snapTo, tidy, trimRoom, type Room, type Stretch, type Target } from "../internal/sequence-edit.js";
import { gatherClips, sameGroup, type ClipGroup } from "../internal/sequence-groups.js";
import { SequenceInsert, type Arranged, type SequenceNewItem, type SequenceNewTrack, type SequencePlace } from "../internal/sequence-insert.js";
import { countedRate, decimals, roundToStep, rulerTicks, spokenTime } from "../internal/sequence-time.js";
import { keptLength } from "../internal/resolve-length.js";
import { lightDom, resizeObserver } from "../internal/server.js";
import { followPointer } from "../internal/slider.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import type { BkSequenceGap } from "./bk-sequence-gap.js";
import type { BkSequenceTrack } from "./bk-sequence-track.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/horizontal-align-center.js";
import "../icons/set/keyboard-double-arrow-left.js";
import "../icons/set/keyboard-double-arrow-right.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-sequence.js";
import "#bk/i18n/parts/de/components/bk-sequence.js";
import "#bk/i18n/parts/load/components/bk-sequence.js";
// end of texts

export type { SequenceNewItem, SequenceNewTrack, SequencePlace };

/** A moment or a part of the time, for example a beat or a chapter. The clips snap to it. */
export interface SequenceMark {
  /** The start, in the unit of the sequence. */
  from: number;
  /** The end of a part. Without it, the mark is a moment. */
  to?: number;
  /** The text in the ruler. */
  label?: string;
  /** Colour by meaning (default `neutral`). */
  tone?: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
}

/** The detail of `viewchange`: the zoom, and the first and the last time in view. */
export interface SequenceView {
  zoom: number;
  from: number;
  to: number;
}

/** The detail of `select`: the values of all selected clips, and the clip that the user chose (none for "select all" and "clear"). */
export interface SequenceSelectDetail {
  values: string[];
  clip?: BkSequenceClip;
}

/** A clip that the user moves or trims: the proposed times and track, and the times and track in the data of the app. */
export interface SequenceClipChange {
  clip: BkSequenceClip;
  start: number;
  end: number;
  track: BkSequenceTrack;
  oldStart: number;
  oldEnd: number;
  oldTrack: BkSequenceTrack;
  /** After a `trim` of a pause: the new length of its way down and of its way up. The silence between them keeps its times. */
  fadeIn?: number;
  fadeOut?: number;
}

/** The detail of `move`: all clips of one drop. */
export interface SequenceMoveDetail {
  clips: SequenceClipChange[];
  /** With `new-tracks`: the clips go to a new track there. `track` of each clip is then the old one. */
  newTrack?: SequenceNewTrack;
}

/** The detail of `insert`: the place of each new item. */
export interface SequenceInsertDetail {
  items: SequencePlace[];
  /** The time under the pointer. The place can be another one: the nearest free one. */
  time: number;
  /** With `new-tracks`: the items without a `track` go to a new track there. */
  newTrack?: SequenceNewTrack;
  /** What the user dropped, with the files. Read it before the event ends. Undefined for the keyboard and `insertItems()`. */
  transfer?: DataTransfer;
}

/** The detail of `replace`: the new item, and the clip that it replaces. */
export interface SequenceReplaceDetail {
  item: SequenceNewItem;
  clip: BkSequenceClip;
  /** What the user dropped, with the files. Read it before the event ends. Undefined for the keyboard and a tap. */
  transfer?: DataTransfer;
}

/** Where `insertItems()` puts new items. */
export interface SequenceInsertPlace {
  /** The time (default: the position). */
  to?: number;
  /** The `value` of the track. Without it, the first track that accepts the items. */
  track?: string;
  /** With `new-tracks`: a new track before the track with this `value`, or after the last one (`null`). */
  before?: string | null;
}

/** The detail of `trim`: the edge, and all clips of one change. On a `ripple` or `shifting` track, `shifted` has the clips after it with their new times.
 * On a `shifting` track, a trim of the start keeps `start`: the change of the length is what the user cut from the start of the content, or added there. */
export interface SequenceTrimDetail {
  edge: "start" | "end";
  clips: SequenceClipChange[];
  shifted?: SequenceClipChange[];
}

/** How far `moveSelection()` and `trimSelection()` go: by a distance, or to a time. */
export interface SequenceStep {
  by?: number;
  to?: number;
}

/** How far `moveSelection()` goes, and the `value` of the track for the first clip. */
export interface SequenceMoveStep extends SequenceStep {
  track?: string;
}

/** The detail of `preview`: what the user does now. */
export interface SequencePreview {
  type: "move" | "trim";
  /** The edge that the user trims. Undefined for a move. */
  edge?: "start" | "end";
  clips: SequenceClipChange[];
  shifted?: SequenceClipChange[];
}

/** A clip of a change, with its place in the data. */
interface Held {
  clip: BkSequenceClip;
  track: BkSequenceTrack;
  start: number;
  end: number;
}

/** A change that the user makes now. The times are those of the data when it started. */
interface Gesture {
  /** The pointer, the keyboard, or a method. */
  by: "pointer" | "keys" | "app";
  /** What changes: the place, or one edge. */
  part: "clip" | "start" | "end";
  lead: BkSequenceClip;
  clips: Held[];
  /** On a `ripple` or `shifting` track: the clips that shift with the edge. Undefined for another change. */
  pushed: Held[] | undefined;
  room: Room<BkSequenceClip>;
  /** The distance of all clips, in units. */
  delta: number;
  /** The distance of all clips, in tracks. */
  rows: number;
  /** Where the edges snap. The position is not in it: it can move. */
  targets: Target[];
  /** The app got a `preview`. */
  told: boolean;
  /** The app changed these clips meanwhile. */
  broken?: boolean;
}

/** The properties that change only the view: the clips keep their state. */
const VIEW_ONLY = /^(zoom|marks|playing|follow)$/;
/** The views on each side that a scroll takes in one go. The browser itself lays out what is less than about 1.5 views away, clip by clip, and an update comes after at most one view. */
const NEAR_SCROLL = 2.75;
/** The properties that change the words of a time. */
const WORDS = ["format", "rate", "step"] as const;
/** Time without a `dragover` after which a drag from outside is gone (a browser fires one at least every 550 ms). */
const STALE_MS = 1000;
/** The element with the focus, also inside a shadow root. */
const deepActive = () => {
  let el = document.activeElement as HTMLElement | null;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement as HTMLElement;
  return el ?? undefined;
};
/** The state of a clip that is hidden in a group. */
const HIDDEN_CLIP = { gathered: true, locked: false, muted: false, times: "", tabbable: false, ripple: false, hint: "" };
/** The factor of one press of + or −. */
const ZOOM_STEP = 1.25;
/** The share of the view before the position when the view follows it to a new page. */
const LEAD = 0.1;
/** While the app plays, the slider tells its new value at most this often (seconds). */
const SPEAK_EVERY = 1;
/** The events that tell during a drag whether Alt is down. */
const FREE_EVENTS = ["keydown", "keyup", "pointermove"];
/** No limit of the room. */
const EVERYWHERE = { min: -Infinity, max: Infinity };
/** The least px between two ticks. */
const TICK_ROOM = 6;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * An editor of video or sound over the time: a ruler, the position, zoom and scrolling, and tracks with clips.
 *
 * ```html
 * <bk-sequence label="Song" duration="90"></bk-sequence>
 * <bk-sequence label="Film" duration="900" rate="30">
 *   <bk-sequence-track value="pictures" label="Pictures">
 *     <bk-sequence-clip value="a" label="Bridge" start="0" end="60"></bk-sequence-clip>
 *   </bk-sequence-track>
 * </bk-sequence>
 * ```
 *
 * - **Time**: all times are numbers in the unit of the app. `rate` is the number of units in one second: `1` (default) for
 *   seconds, `30` for frames at 30 in a second. `step` is the smallest change that the user makes. So with frames, each time
 *   that the user sets is a whole number. A time that the app sets stays as it is.
 * - **Position**: `currentTime`. The user drags it in the ruler, or uses the keys on its handle. The app can set it on each
 *   frame: the element moves a line and does not render.
 * - **Zoom**: `zoom` is a factor. With `1`, one second is as wide as `--bk-sequence-second`. The user zooms with
 *   Ctrl (⌘ on a Mac) and the wheel, at the pointer, or with + and −, at the position. `fit()` shows the whole duration.
 *   For a visible control, put a `<bk-zoom>` beside it and connect both (story "Zoom").
 * - **Scrolling**: the element scrolls inside, and the ruler stays at the top. While the app plays (`playing`), `follow` turns
 *   the page when the position leaves the view. It stops when the user scrolls away, until the position is in view again.
 * - **View and data**: the position, the zoom and the scroll place belong to the element, as the value of a slider does. The
 *   element changes them and fires an event.
 *
 * - **Selection**: `selection` has the `value`s of the selected clips. A click selects one clip. Ctrl or ⌘ and a click adds or removes
 *   one, Shift and a click selects a range. A click on an empty place of a lane clears the selection. With the keyboard, the
 *   selection follows the focus. A drag from an empty place of a lane draws a frame: it selects each clip
 *   that it touches, and with Ctrl, ⌘ or Shift it adds them. On a touch screen, set `selecting` while the user selects many. `select` is cancelable. An app that sets `selection` in each render keeps the values of `select`.
 * - **Move**: the user drags a clip. A selected clip takes the whole selection with it. The clips stop at the start, at the `duration` and at
 *   their neighbours; the clip with the least room stops all. Escape puts them back. The times belong to the app: on `move` it changes its
 *   data and sets `start` and `end`. With `uncontrolled` (static markup) the element sets them. `preview` tells the proposed
 *   times during the drag. When the app removes or changes one of these clips during the drag, the drag ends without a `move`.
 * - **Pauses**: a clip with `within` is a pause in another clip of its track, for example in a piece of music. It shows as a fade down to silence and up again. The user selects,
 *   moves and trims it as any clip, but it stays in the outer clip. When the outer clip moves, `move` has its pauses too, with their new times.
 * - **Touch**: a finger scrolls. It moves a clip after a long press, and trims a selected clip at its edges at once. Two fingers zoom at the place between
 *   them.
 * - **Tracks**: the user drags a clip up or down to a track that accepts its `kind`. It takes the free place that is nearest. Several clips move by the same number
 *   of tracks, and only when each finds a track with a place. Above another track, the clip stays on the last track that takes it. In `move`, `track` is the new
 *   track. The app renders the clip there.
 * - **Trim**: the user drags an edge of a clip. At a cut, each side takes the edge of its own clip, also beside a selected clip. A selected clip takes the same edge of the whole selection with it. An edge stops at a neighbour, at the end
 *   of the material (`room-before` and `room-after` of the clip) and at a length of one `step`. A click on an edge opens a menu with steps.
 * - **Limits and ripple**: `earliest` and `latest` of a clip limit a move and a trim. On a track with `ripple`, a new end of a clip shifts all clips after it:
 *   `trim` and `preview` then have them in `shifted`. While the user drags, the axis gets longer than the `duration`. The app sets the new `duration`, and shifts
 *   the clips of other tracks that belong to these clips.
 * - **Trim that shifts**: on a track with `shifting`, both edges of a clip shift the clips after it, and the clips still move as on any track. `trim` and `preview` have them in `shifted`.
 *   A trim of the start keeps the `start` of the clip, and its new length tells what the user cut.
 * - **Snapping**: near a target, the nearer end of a dragged clip or the dragged edge goes to it, and a line shows it. Targets are the position (not while the
 *   app plays), the start and the end of the sequence, the `marks`, and the `moments` and the edges of all clips that do not change. A clip with an `anchor` snaps with that time instead of its ends. Between two steps, the clip goes to the
 *   nearest step. Alt switches it off while the user holds the key, and `snap="off"` always. The keyboard goes to a target only with Ctrl.
 * - **New clips from outside**: the user drags something into the sequence, for example a tile of a list, or files from the computer. The browser hides the data during the
 *   drag, so `incoming` tells what comes: the app gets the `DataTransfer` and returns a `kind` for each item, and its `length`, `label` and `anchor` when it knows them. An empty array
 *   refuses the drag. At the drop, `incoming` runs once more: only then it can read names. A dashed place shows where the items land: on the track under the pointer,
 *   or on the nearest one that accepts the `kind`, at the nearest free time. It snaps as a clip. Several items follow each other. They can end after the
 *   `duration`. The `insert` event has the places, and the app adds the clips.
 * - **New clips without a drag**: `pickUpItems()` does the same for a button of the app. The arrow keys choose the place and Enter inserts, or the user taps a
 *   place on a track. `insertItems()` inserts at once.
 * - **Replace a clip**: one new item above the middle of a `replaceable` clip of its `kind` marks this clip instead of a place beside it, and the drop fires `replace`.
 *   The app gives the clip its new content. Near the ends of the clip, the item goes beside it, as before. After `pickUpItems()`, Shift and the arrow keys go to these clips.
 * - **New tracks**: with `new-tracks`, a drop between two tracks, above the first or below the last one asks for a new track. A line shows it. `insert` and
 *   `move` then have `newTrack`, and the app makes the track. An item that no track accepts gets a new one too. Moves need clips of one track, and an app that
 *   sets the times itself (not `uncontrolled`).
 * - **Groups**: with `gather`, clips side by side that are narrower than `--bk-sequence-gather` show as one group with their number. A click selects all of them, and a drag
 *   moves them. A double click or Enter zooms in until they are single clips again.
 * - **Gaps**: a `<bk-sequence-gap>` between two clips has a button of the app. It shows under the pointer and with the focus, and with `marked` always.
 * - **Marks**: `marks` shows beats and chapters as lines behind the clips. Marks with a label have a row in the ruler. Marks without a label that are too near
 *   to each other for the zoom do not show, but the clips snap to them.
 * - **Keyboard**: Enter picks up the selected clips. The arrow keys move or trim them, and Enter again fires one `move` or one `trim`. One
 *   pick-up does one of the two. `moveSelection()` and `trimSelection()` do the same for a button of the app, with the same limits and events.
 * - **Space** stays free for the app: `isEditableEvent()` and `onShortcut()` let a plain Space through on a clip and on the
 *   position, so a shortcut can play and pause.
 *
 * The time starts at the start of the line, so the axis is mirrored in right-to-left text. For an axis that always runs to
 * the right, set `dir="ltr"` on the element.
 *
 * It is content without a surface. Put it in a panel or a card. `<bk-timeline>` is another element: a list of events.
 *
 * i18n keys: `sequence` (the name without `label`), `sequencePosition`, `sequenceFrames`, `sequenceTracks`, `sequenceClipTimes`, `sequenceClip` (a clip
 * without a label), `sequenceClipHint`, `sequencePickedUp`, `sequenceTarget`, `sequenceStopsAt`, `sequenceStopsStart`, `sequenceStopsEnd`, `sequenceStopsShortest`,
 * `sequenceStopsMaterial`, `sequenceStopsLimit`, `sequenceClipHintEnd`, `sequencePickedUpEnd`, `sequenceOnlyEnd`, `sequenceNoTarget`, `sequenceEdgeStart`, `sequenceEdgeEnd`, `sequenceStepEarlier`, `sequenceStepLater`, `sequenceSecondEarlier`, `sequenceSecondLater`,
 * `sequenceToPosition`, `sequenceAt`, `sequenceOnTrack`, `sequenceNoTrack`, `sequenceMovedTrack`, `sequenceFinishFirst`, `sequenceMoved`, `sequenceTrimmed`, `sequenceStays`, `sequenceCancelled`, `sequenceInterrupted`,
 * `sequenceInsertHere`, `sequenceInsert`, `sequenceInsertPickedUp`, `sequenceInserted`, `sequenceInsertedNew`, `sequenceInsertCancelled`, `sequenceMovedNew`, `sequenceNewTrack`, `sequenceNewTrackAbove`, `sequenceNewTrackBelow`, `sequenceNoPlace`, `sequenceReplaceHint`, `sequenceReplaceHere`, `sequenceReplaceNone`, `sequenceReplaced`, `sequenceGroup`, `sequenceGroupHint`, `sequenceWithin`, `sequenceMoments`.
 *
 * @slot - The `<bk-sequence-track>`s. Other content also has the time axis, for example a `<bk-audio-waveform>` of the same duration.
 * @csspart scroller - The area that scrolls.
 * @csspart ruler - The ruler. A press or a drag in it sets the position.
 * @csspart tick-label - The time at a tick of the ruler.
 * @csspart handle - The handle of the position in the ruler (the slider).
 * @csspart position - The line at the position.
 * @csspart mark - A mark with a label in the ruler.
 * @csspart mark-line - The line of a mark behind the clips.
 * @csspart frame - The frame that the user draws to select clips.
 * @csspart snap-line - The line at the target where a clip snaps.
 * @csspart new-track - The line where a new track belongs.
 * @csspart times - The proposed times in the ruler, while the user moves or trims a clip.
 * @cssprop --bk-sequence-second - Width of one second with `zoom="1"` (default --bk-space-12).
 * @cssprop --bk-sequence-ruler-height - Height of the ruler (default --bk-control-md).
 * @cssprop --bk-sequence-ruler-bg - Background of the ruler: content scrolls below it (default --bk-layer-sticky-bg).
 * @cssprop --bk-sequence-ruler-fg - Text colour of the ruler (default --bk-text-muted).
 * @cssprop --bk-sequence-ruler-line - Colour of the ticks (default --bk-line-strong).
 * @cssprop --bk-sequence-position - Colour of the position (default --bk-accent-solid).
 * @cssprop --bk-sequence-times-bg - Background of the times in the ruler while the user moves or trims a clip (default --bk-text).
 * @cssprop --bk-sequence-times-fg - Text colour of these times (default --bk-surface).
 * @cssprop --bk-sequence-gather - With `gather`: a clip narrower than this goes into a group (default --bk-target-min).
 * @cssprop --bk-sequence-snap - Distance to a target where a clip snaps (default --bk-space-2).
 * @cssprop --bk-sequence-snap-line - Colour of the line at this target (default --bk-text).
 * @cssprop --bk-sequence-frame - Colour of the frame that selects clips (default --bk-accent-solid).
 * @cssprop --bk-sequence-new-track - Colour of the line where a new track belongs (default --bk-accent-solid).
 * @cssprop --bk-sequence-marks-height - Height of the row of the marks with a label (default --bk-space-5; it grows with the root font size).
 * @cssprop --bk-sequence-head-width - Width of the heads of the tracks (default --bk-width-sm).
 * @cssprop --bk-sequence-head-narrow - Width of the heads in a sequence narrower than --bk-breakpoint-sm (default --bk-space-12).
 * @fires {Event} seeking - The user moves the position. Read `currentTime`. As on a native media element, it does not bubble.
 * @fires {Event} seeked - The user releases the position, or moved it with a key. It does not bubble.
 * @fires {CustomEvent<SequenceSelectDetail>} select - The user changes the selection. `detail` is `{ values, clip }`. Bubbles and is cancelable: cancel it to keep the selection.
 * @fires {CustomEvent<SequenceMoveDetail>} move - The user drops clips at another time. `detail` is `{ clips: [{ clip, start, end, track, oldStart, oldEnd, oldTrack }] }`: one event for all clips of the drop. Bubbles and is cancelable: with `uncontrolled`, cancel it to keep the times.
 * @fires {CustomEvent<SequenceTrimDetail>} trim - The user moved one edge of clips. `detail` is `{ edge, clips }`, with the `clips` of `move`, and `shifted` on a `ripple` or `shifting` track. Bubbles and is cancelable, as `move`.
 * @fires {CustomEvent<SequenceInsertDetail>} insert - The user puts new items into the sequence. `detail` is `{ items: [{ item, start, end, track }], time, newTrack, transfer }`: one event for all items. The app adds the clips. Bubbles and is cancelable: cancel it to refuse the items.
 * @fires {CustomEvent<SequenceReplaceDetail>} replace - The user puts one new item onto a `replaceable` clip. `detail` is `{ item, clip, transfer }`. The app changes the clip. Bubbles and is cancelable: cancel it to refuse the item.
 * @fires {CustomEvent<SequencePreview | null>} preview - The proposed times during a change, at most once per frame. `detail` is `{ type, edge, clips, shifted }`, with the `edge` of a trim, and `null` at its end. Bubbles.
 * @fires {CustomEvent<SequenceView>} viewchange - The user changed the zoom or the visible part (at most once per frame). `detail` is `{ zoom, from, to }`. A change by the app fires nothing. Bubbles.
 *
 * @keyboard ←, → - On the position: one `step` back or forward. The arrows follow the writing direction.
 * @keyboard ↓, ↑ - On the position: one `step` back or forward.
 * @keyboard PageDown, PageUp - On the position: one second back or forward.
 * @keyboard Home, End - On the position: the start or the end.
 * @keyboard Ctrl + ←, Ctrl + → - On the position: the next edge of a clip or mark.
 * @keyboard Plus, Minus - On the position or a clip: zoom in or out. The position stays in its place.
 * @keyboard 0 - On the position or a clip: show the whole duration.
 * @keyboard ←, → - On a clip: select the clip before or after it. From the first clip, the arrow goes into the head of the track.
 * @keyboard ↑, ↓ - On a clip: select the clip nearest in time in the next track with clips.
 * @keyboard Home, End - On a clip: select the first or the last clip of the track. With Ctrl: of all tracks.
 * @keyboard Shift + ←, Shift + →, Shift + ↑, Shift + ↓ - On a clip: extend the selection.
 * @keyboard Ctrl + ←, Ctrl + →, Ctrl + ↑, Ctrl + ↓ - On a clip: move the focus without a change of the selection.
 * @keyboard Shift + Space - On a clip: add it to the selection or remove it.
 * @keyboard Ctrl + A, Meta + A - On a clip: select all clips.
 * @keyboard Enter - On a clip: pick up the selected clips. Again: finish the change.
 * @keyboard Enter - On a group: zoom in until its clips are single again.
 * @keyboard ←, → - Picked up: move the clips by one `step`.
 * @keyboard ↑, ↓ - Picked up: move the clips to the next track that takes them.
 * @keyboard PageDown, PageUp - Picked up: move the clips one second back or forward. With Shift or Alt: trim them.
 * @keyboard Shift + ←, Shift + → - Picked up: trim the end by one `step`.
 * @keyboard Alt + ←, Alt + → - Picked up: trim the start by one `step`.
 * @keyboard Ctrl + ←, Ctrl + → - Picked up: the next target of snapping. With Shift: for the end. With Alt: for the start.
 * @keyboard Escape, Tab - Picked up: put the clips back.
 * @keyboard ←, →, PageDown, PageUp - After `pickUpItems()`: another time, one step or one second away. A place that is taken is left out.
 * @keyboard Ctrl + ←, Ctrl + → - After `pickUpItems()`: the next target of snapping.
 * @keyboard ↑, ↓ - After `pickUpItems()`: the next track that takes the items, or a new one between two tracks.
 * @keyboard Shift + ←, Shift + → - After `pickUpItems()`: the next `replaceable` clip of the track.
 * @keyboard Enter - After `pickUpItems()`: insert the items, or replace the clip.
 * @keyboard Escape, Tab - After `pickUpItems()`: insert nothing.
 * @keyboard Escape - While the user drags the position or clips: put them back.
 * @a11y A `group` with the name `label`. The handle of the position is a `slider`; its value text is the time in words, or the text of `format`, and the label of a mark at this time. The ruler is hidden from assistive technology. While the app plays, a focused slider does not tell each new time. The tracks are a `grid` with several selectable cells and one tab stop for the clips; the controls in the heads are tab stops too. A live region announces the pick-up, each new time, what stops the clips, and the result.
 * @tag bk-sequence
 */
export class BkSequence extends BkElement {
  static properties = {
    duration: { type: Number },
    rate: { type: Number },
    step: { type: Number },
    currentTime: { type: Number, attribute: "current-time", noAccessor: true },
    zoom: { type: Number },
    minZoom: { type: Number, attribute: "min-zoom" },
    maxZoom: { type: Number, attribute: "max-zoom" },
    playing: { type: Boolean, reflect: true },
    follow: { type: Boolean, reflect: true },
    format: { attribute: false },
    selection: { attribute: false },
    selecting: { type: Boolean, reflect: true },
    marks: { attribute: false },
    snap: {},
    gather: { type: Boolean, reflect: true },
    incoming: { attribute: false },
    newTracks: { type: Boolean, reflect: true, attribute: "new-tracks" },
    uncontrolled: { type: Boolean, reflect: true },
    label: {},
  };

  /** Length of the time axis, in the unit of the app. */
  declare duration: number;
  /** Units in one second: `1` for seconds (default), `30` for frames at 30 in a second. */
  declare rate: number;
  /** The smallest change of a time by the user, in units. Default: `1` with a `rate` above 1, else `0.01`. */
  declare step: number | undefined;
  /** The zoom as a factor. `1` shows one second as wide as `--bk-sequence-second`. */
  declare zoom: number;
  /** The smallest zoom (default 0.01). */
  declare minZoom: number;
  /** The largest zoom (default 20). */
  declare maxZoom: number;
  /** The app plays: the position moves by itself. */
  declare playing: boolean;
  /** While the app plays, the view follows the position. */
  declare follow: boolean;
  /** Writes a time for the ruler and for the slider, for example as bars and beats. Default: `formatTimecode()`. */
  declare format: ((time: number) => string) | undefined;
  /** The `value`s of the selected clips. */
  declare selection: readonly string[];
  /** A click or a tap adds a clip to the selection or removes it, for a touch screen. */
  declare selecting: boolean;
  /** Moments and parts with an optional label: beats, chapters. */
  declare marks: readonly SequenceMark[];
  /** `off`: a dragged clip does not snap. Default: `on`. */
  declare snap: "on" | "off";
  /** Narrow clips side by side show as one group with their number. */
  declare gather: boolean;
  /** Tells what a drag from outside brings. An empty array refuses it. Without this function, the sequence takes no drag from outside. */
  declare incoming: ((transfer: DataTransfer) => readonly SequenceNewItem[]) | undefined;
  /** The user can ask for a new track: with a drop between two tracks, above the first or below the last one. */
  declare newTracks: boolean;
  /** The element sets the times of the clips itself, for static markup. Without it, the app sets them on `move`. */
  declare uncontrolled: boolean;
  /** Name for assistive technology. */
  declare label: string;

  private i18n = new LocalizeController(this);
  private time = 0;
  private spoken = 0;
  private frame = 0;
  private viewFrame = 0;
  private dragging = false;
  /** Lengths in px, from the probe: one second at zoom 1, one digit of the ruler, the space before the time 0. */
  private second = 48;
  private digit = 7;
  private inset = 0;
  /** Width of the heads of the tracks, px. 0 without tracks. */
  private head = 0;
  /** The width of the heads from the tokens, at full width and in a narrow view. */
  private heads = { wide: 0, narrow: 0 };
  /** The distance where a clip snaps, px. */
  private reach = 8;
  /** The width below which a clip goes into a group, px. */
  private least = 24;
  /** Width of the view, px. */
  private view = 0;
  /** Distance of the view from the start of the content, px. */
  private left = 0;
  /** Px for one unit. */
  private unit = 0;
  /** Room for a text of the ruler, px. */
  private room = 0;
  /** The rendered part of the ruler, px. */
  private drawn = { from: 0, to: 0 };
  /** The time that keeps its place in the view at the next change of the zoom. `x` counts from the heads. */
  private anchor: { time: number; x: number } | undefined;
  /** A call of `fit()` or `zoomTo()` before the element had a size. */
  private zoomLater: (() => void) | undefined;
  private ro = resizeObserver(() => this.measure());
  /** The heights of the pinned tracks, px. The observer keeps them, so an update does not read the layout. */
  private heights = new Map<BkSequenceTrack, number>();
  private heightRo = resizeObserver((entries) => {
    let changed = false;
    for (const track of entries.map((e) => e.target as BkSequenceTrack)) {
      if (!this.heights.has(track)) { this.heightRo.unobserve(track); continue; }
      const height = track.offsetHeight;
      changed ||= height !== this.heights.get(track);
      this.heights.set(track, height);
    }
    if (changed) this.renderView();
  });

  constructor() {
    super();
    this.duration = 0;
    this.rate = 1;
    this.zoom = 1;
    this.minZoom = 0.01;
    this.maxZoom = 20;
    this.playing = false;
    this.follow = false;
    this.selection = [];
    this.selecting = false;
    this.marks = [];
    this.snap = "on";
    this.gather = false;
    this.newTracks = false;
    this.uncontrolled = false;
    this.label = "";
  }

  static styles = [base, handleMenuStyles, css`
    :host { display: flex; flex-direction: column; contain: inline-size; --_bk-sequence-ruler: calc(max(var(--bk-sequence-ruler-height, var(--bk-control-md)), var(--bk-target-min)) + var(--_bk-sequence-marks, 0px)); }
    /* The grid stretches the content to the height of a host with a fixed height. */
    .scroller { position: relative; display: grid; flex: 1 1 auto; min-block-size: 0; overflow: auto; overscroll-behavior-inline: contain; touch-action: pan-x pan-y;
      /* The focus scrolls a clip out from below the ruler, the pinned tracks and the heads. */
      scroll-padding-inline: var(--_bk-sequence-start, 0px) var(--bk-space-3); scroll-padding-block-start: calc(var(--_bk-sequence-ruler) + var(--_bk-sequence-pinned, 0px)); }
    .content { position: relative; isolation: isolate; min-inline-size: 100%; }
    .ruler {
      position: sticky; inset-block-start: 0; z-index: 4; block-size: var(--_bk-sequence-ruler); cursor: pointer; touch-action: none; user-select: none;
      background: var(--bk-sequence-ruler-bg, var(--bk-layer-sticky-bg)); color: var(--bk-sequence-ruler-fg, var(--bk-text-muted));
      border-block-end: var(--bk-border-width) solid var(--bk-line);
      font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-variant-numeric: tabular-nums;
    }
    .ticks { position: absolute; inset: var(--_bk-sequence-marks, 0px) 0 0; }
    .marks { position: absolute; inset: 0 0 auto; block-size: var(--_bk-sequence-marks, 0px); }
    .mark {
      position: absolute; inset-block: var(--bk-space-0) 0; inset-inline-start: var(--_bk-sequence-at); max-inline-size: var(--_bk-sequence-span); display: flex; align-items: center; padding-inline: var(--bk-space-1);
      border-inline-start: var(--bk-border-width) solid var(--_bk-sequence-mark-solid); color: var(--_bk-sequence-mark-text); font-weight: var(--bk-weight-medium);
    }
    .mark span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mark.part { inline-size: var(--_bk-sequence-span); background: var(--_bk-sequence-mark-soft); }
    /* Behind the clips: the lanes have no background. */
    .lines { position: absolute; inset: var(--_bk-sequence-ruler) 0 0; pointer-events: none; }
    .line { position: absolute; inset-block: 0; inset-inline-start: var(--_bk-sequence-at); inline-size: var(--bk-border-width); background: color-mix(in oklch, var(--_bk-sequence-mark-solid) 50%, transparent); }
    .line.unnamed { background: color-mix(in oklch, var(--_bk-sequence-mark-solid) 20%, transparent); }
    .neutral { --_bk-sequence-mark-soft: var(--bk-neutral-soft); --_bk-sequence-mark-text: var(--bk-neutral-text); --_bk-sequence-mark-solid: var(--bk-neutral-solid); }
    .accent { --_bk-sequence-mark-soft: var(--bk-accent-soft); --_bk-sequence-mark-text: var(--bk-accent-text); --_bk-sequence-mark-solid: var(--bk-accent-solid); }
    .info { --_bk-sequence-mark-soft: var(--bk-info-soft); --_bk-sequence-mark-text: var(--bk-info-text); --_bk-sequence-mark-solid: var(--bk-info-solid); }
    .success { --_bk-sequence-mark-soft: var(--bk-success-soft); --_bk-sequence-mark-text: var(--bk-success-text); --_bk-sequence-mark-solid: var(--bk-success-solid); }
    .warning { --_bk-sequence-mark-soft: var(--bk-warning-soft); --_bk-sequence-mark-text: var(--bk-warning-text); --_bk-sequence-mark-solid: var(--bk-warning-solid); }
    .danger { --_bk-sequence-mark-soft: var(--bk-danger-soft); --_bk-sequence-mark-text: var(--bk-danger-text); --_bk-sequence-mark-solid: var(--bk-danger-solid); }
    .attention { --_bk-sequence-mark-soft: var(--bk-attention-soft); --_bk-sequence-mark-text: var(--bk-attention-text); --_bk-sequence-mark-solid: var(--bk-attention-solid); }
    .label { position: absolute; inset-block-start: var(--bk-space-0); inset-inline-start: var(--_bk-sequence-at); white-space: nowrap; unicode-bidi: plaintext; }
    svg { position: absolute; inset-block-end: 0; inset-inline-start: var(--_bk-sequence-at); inline-size: var(--_bk-sequence-span); block-size: var(--bk-space-2-5); overflow: visible; pointer-events: none; }
    :host(:dir(rtl)) svg { scale: -1 1; }
    path { fill: none; stroke: var(--bk-sequence-ruler-line, var(--bk-line-strong)); stroke-width: var(--bk-border-width); }
    /* Above the heads of the tracks: the ruler scrolls below it. */
    .corner { position: sticky; inset-inline-start: 0; z-index: 1; inline-size: var(--_bk-sequence-head, 0px); block-size: 100%; background: inherit; cursor: default; }
    ::slotted(:not(bk-sequence-track)) { margin-inline-start: var(--_bk-sequence-start, 0px); inline-size: var(--_bk-sequence-length, 0px); }
    /* The proposed times of a clip that moves. */
    .times {
      position: absolute; inset-block: calc(var(--_bk-sequence-marks, 0px) + var(--bk-space-0)) auto; inset-inline-start: var(--_bk-sequence-at, 0px); padding-inline: var(--bk-space-1-5); border-radius: var(--bk-radius-xs); white-space: nowrap; pointer-events: none;
      background: var(--bk-sequence-times-bg, var(--bk-text)); color: var(--bk-sequence-times-fg, var(--bk-surface)); font-weight: var(--bk-weight-medium); unicode-bidi: plaintext;
    }
    .times:empty { display: none; }
    /* The cursor of a drag. It is on an own layer above all clips: a cursor that the clips inherit makes the browser compute all their styles again. */
    .cursor { position: absolute; inset: 0; z-index: 5; display: none; }
    :is(.moving, .trimming) .cursor { display: block; }
    .moving .cursor { cursor: grabbing; }
    .trimming .cursor { cursor: ew-resize; }
    .refused .cursor { cursor: not-allowed; }
    .handle, .position { position: absolute; inset-inline-start: 0; translate: var(--_bk-sequence-x, 0px); }
    :host(:dir(rtl)) :is(.handle, .position) { translate: calc(-1 * var(--_bk-sequence-x, 0px)); }
    .position {
      inset-block: var(--_bk-sequence-ruler) 0; z-index: 3; inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2);
      background: var(--bk-sequence-position, var(--bk-accent-solid)); pointer-events: none;
    }
    /* The target where a clip snaps: above the position, so it shows there too. */
    .snap { position: absolute; z-index: 3; inset-block: var(--_bk-sequence-ruler) 0; inset-inline-start: var(--_bk-sequence-at, 0px); inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2); background: var(--bk-sequence-snap-line, var(--bk-text)); pointer-events: none; }
    /* The gap for a new track: a line over the whole width, thick where the clips go. */
    .new-track { position: absolute; z-index: 3; inset-inline: var(--_bk-sequence-head, 0px) 0; inset-block-start: calc(var(--_bk-sequence-top, 0px) - var(--bk-space-0) / 2); block-size: var(--bk-space-0); background: var(--bk-sequence-new-track, var(--bk-accent-solid)); pointer-events: none; }
    .new-track::after { content: ""; position: absolute; inset-block: calc(-1 * var(--bk-space-0)); inset-inline-start: calc(var(--_bk-sequence-at, 0px) - var(--_bk-sequence-head, 0px)); inline-size: var(--_bk-sequence-span, 0px); border-radius: var(--bk-radius-xs); background: inherit; }
    .new-track:not(.shown) { display: none; }
    /* It takes the keys while new items are picked up. Its focus shows at their place. */
    .holder { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; outline: none; }
    .frame {
      position: absolute; z-index: 3; inset-inline-start: var(--_bk-sequence-at, 0px); inset-block-start: var(--_bk-sequence-top, 0px); inline-size: var(--_bk-sequence-span, 0px); block-size: var(--_bk-sequence-high, 0px); pointer-events: none;
      border: var(--bk-border-width) solid var(--bk-sequence-frame, var(--bk-accent-solid)); background: color-mix(in oklch, var(--bk-sequence-frame, var(--bk-accent-solid)) 12%, transparent);
    }
    .frame:not(.shown) { display: none; }
    .covered { visibility: hidden; }
    /* The hit area is at least the minimum target; the knob and the line below it are the visible part. */
    .handle {
      --_bk-sequence-hit: max(var(--bk-space-3), var(--bk-target-min));
      inset-block: 0; inline-size: var(--_bk-sequence-hit); margin-inline-start: calc(var(--_bk-sequence-hit) / -2); display: flex; align-items: end; justify-content: center; outline: none; cursor: grab;
    }
    .dragging, .dragging .handle { cursor: grabbing; }
    .knob {
      inline-size: var(--bk-space-3); block-size: var(--bk-space-3); margin-block-end: var(--bk-space-1); border-radius: var(--bk-radius-xs);
      background: var(--bk-sequence-position, var(--bk-accent-solid)); transition: box-shadow var(--bk-duration-fast);
    }
    /* The line goes on through the ruler, below the knob. */
    .handle::after { content: ""; position: absolute; inset-block-end: 0; inline-size: var(--bk-space-0); block-size: var(--bk-space-1); background: var(--bk-sequence-position, var(--bk-accent-solid)); }
    @media (hover: hover) { .handle:hover .knob { box-shadow: 0 0 0 var(--bk-space-1) var(--bk-accent-soft); } }
    .dragging .knob { box-shadow: 0 0 0 var(--bk-space-1) var(--bk-accent-soft); }
    .handle:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Lengths of tokens in px: a second, a digit of the ruler, the space before the time 0, the heads of the tracks. */
    .probe { position: absolute; visibility: hidden; pointer-events: none; font-size: var(--bk-text-xs); inline-size: var(--bk-sequence-second, var(--bk-space-12)); block-size: 1ch; margin-inline-start: var(--bk-space-3); }
    .probe.wide { inline-size: var(--bk-sequence-head-width, var(--bk-width-sm)); }
    .probe.narrow { inline-size: var(--bk-sequence-head-narrow, var(--bk-space-12)); }
    .probe.reach { inline-size: var(--bk-sequence-snap, var(--bk-space-2)); }
    .probe.gather { inline-size: var(--bk-sequence-gather, var(--bk-target-min)); }
    .probes { position: absolute; inline-size: 0; block-size: 0; overflow: hidden; }
    @media (forced-colors: active) { .position, .knob, .handle::after { background: Highlight; } .snap, .line, .new-track { background: CanvasText; } path { stroke: CanvasText; } }
  `];

  /** The position, in units. The app can set it on each frame: the element moves the position without a render. */
  get currentTime() { return this.time; }
  set currentTime(value: number) {
    const next = this.inside(value);
    if (next === this.time) return;
    this.time = next;
    if (this.frame || isServer || !this.isConnected) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.move();
    });
  }

  /** True while the user drags the position. */
  get seeking() { return this.dragging; }

  /** Shows the whole duration. */
  fit() {
    if (!this.readyToZoom(() => this.fit())) return;
    // One px less: the rounded length then never needs a scroll bar.
    this.zoomSpan(0, this.duration, this.view - this.start - this.room - 1);
  }

  /** Shows the part between two times as large as possible. */
  zoomTo(from: number, to: number) {
    if (!this.readyToZoom(() => this.zoomTo(from, to))) return;
    this.zoomSpan(from, to, this.view - this.start - this.inset);
  }

  /** Scrolls so that a time is in the middle of the view. */
  scrollToTime(time: number) {
    this.scrollView(this.x(time) - (this.head + this.view) / 2);
  }

  /** Scrolls a clip into the view. */
  reveal(value: string) {
    const clip = this.allClips().find((c) => c.value === value);
    if (clip) this.show(clip);
  }

  private show(clip: BkSequenceClip, { start, end }: Stretch = this.groupOf(clip) ?? clip, track = clip.parentElement as BkSequenceTrack) {
    const scroller = this.$(".scroller")!;
    const from = this.x(start) - this.inset - this.head, to = this.x(end) + this.inset - this.view;
    // A clip longer than the view shows its start.
    if (from < this.left || to - from > 0) this.scrollView(from);
    else if (to > this.left) this.scrollView(to);
    const box = (track === clip.parentElement && !this.groupOf(clip) ? clip : track).getBoundingClientRect(), area = scroller.getBoundingClientRect();
    const top = this.$(".ruler")!.getBoundingClientRect().bottom + this.pinnedHeight;
    if (track?.pinned) return;
    if (box.top < top) scroller.scrollTop -= top - box.top;
    else if (box.bottom > area.top + scroller.clientHeight) scroller.scrollTop += box.bottom - area.top - scroller.clientHeight;
  }

  /** Stops what the user does now. The clips go back to their times, a frame goes away, and no `move`, `trim` or `select` fires. */
  cancel() {
    if (this.inserting.by) this.stopInsert(true);
    if (this.framing.busy) this.framing.cancel();
    if (this.drag.busy) this.drag.cancel();
    else this.finish(false);
  }

  /**
   * Moves the selected clips by a distance, or so that the first one starts `to` a time, and to another `track`. The limits and the `move` event are
   * those of a drag. True when a clip moved and the app accepted it.
   */
  moveSelection(step: SequenceMoveStep): boolean { return this.change("clip", step); }

  /**
   * Moves one edge of the selected clips by a distance, or so that the edge of the first one is `to` a time. The limits and the `trim`
   * event are those of the keyboard. True when an edge moved and the app accepted it.
   */
  trimSelection(edge: "start" | "end", step: SequenceStep): boolean { return this.change(edge, step); }

  /**
   * Puts new items at the nearest free place, as a drop does, and fires `insert`. Without a place in the options, they go to the position, on the first track
   * that accepts them. True when they have a place and the app accepted the event.
   */
  insertItems(items: readonly SequenceNewItem[], { to = this.time, track, before }: SequenceInsertPlace = {}): boolean {
    this.cancel();
    this.syncTracks();
    this.inserting.start(items, "keys");
    const row = track ?? before, index = row === undefined ? this.inserting.firstStop() : row === null ? this.tracks.length : this.tracks.findIndex((t) => t.value === row);
    const place = index === -1 ? undefined : this.inserting.arrange(items, track === undefined && before !== undefined ? index - 0.5 : index, to);
    this.inserting.end();
    return !!place && this.insert(place, to);
  }

  /**
   * Picks up new items for a button of the app, for example "Add to the film" at a tile. The place shows at the position. The arrow keys move it and Enter inserts, or
   * the user taps a place on a track. The focus is in the sequence until then, and goes back. False when no track accepts the items.
   */
  pickUpItems(items: readonly SequenceNewItem[]): boolean {
    this.cancel();
    this.syncTracks();
    const { inserting } = this;
    inserting.start(items, "keys");
    inserting.point(inserting.firstStop(), this.time, true);
    if (!inserting.place) {
      inserting.end();
      announce(this.i18n.t("sequenceNoPlace"), { source: this });
      return false;
    }
    this.opener = deepActive();
    this.requestUpdate();
    this.performUpdate();
    this.$(".holder")?.focus({ preventScroll: true });
    this.showPlace();
    announce([this.i18n.t("sequenceInsertPickedUp", this.itemsText(items)), inserting.replaces ? this.i18n.t("sequenceReplaceHint") : "", this.placeText(inserting.place)].filter(Boolean).join(" "), { source: this });
    return true;
  }

  private change(part: Gesture["part"], { by = 0, to, track }: SequenceMoveStep, clip?: BkSequenceClip) {
    this.cancel();
    const clips = clip ? [clip] : this.allClips().filter((c) => this.selection.includes(c.value) && this.canChange(c, part));
    if (!clips.length) return false;
    const lead = clips.reduce((first, c) => (c.start < first.start ? c : first));
    const distance = to === undefined ? roundToStep(by, this.smallest) : roundToStep(to, this.smallest) - (part === "end" ? lead.end : lead.start);
    const row = track === undefined ? undefined : this.tracks.findIndex((t) => t.value === track);
    if (!Number.isFinite(distance) || row === -1) return false;
    this.begin(lead, "app", part);
    // A track that does not take the clips: nothing moves.
    if (!this.propose(distance, row === undefined ? 0 : row - this.rowOf(lead))) Object.assign(this.gesture!, { delta: 0, rows: 0 });
    return this.finish(true);
  }

  /** The time at a horizontal place of the window (`clientX` of a pointer event), inside the duration. */
  timeAt(clientX: number): number {
    return this.inside(this.timeOf(this.viewX(clientX)));
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.observe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancel();
    this.endPreview();
    this.ro.disconnect();
    this.heightRo.disconnect();
    this.heights.clear();
    this.scrolled = NaN;
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.viewFrame);
    this.frame = this.viewFrame = 0;
  }

  /** In a narrow view the heads show only the icon. */
  private narrow = false;
  private tracks: BkSequenceTrack[] = [];
  private pinnedHeight = 0;
  /** The clip with the tab stop. */
  private active: BkSequenceClip | undefined;
  /** The clip where a range starts. */
  private origin: BkSequenceClip | undefined;
  /** The time that ↑ and ↓ keep on their way through the tracks. */
  private aim: number | undefined;
  /** The group of each clip that is in one. */
  private groups = new Map<BkSequenceClip, ClipGroup<BkSequenceClip>>();
  private groupOf(clip: BkSequenceClip) { return this.groups.get(clip); }
  /** The clip that shows a clip: itself, or the first one of its group. */
  private shownFor(clip: BkSequenceClip) { return this.groupOf(clip)?.clips[0] ?? clip; }
  /** The clips that a clip shows: itself, or its group. */
  private membersOf(clip: BkSequenceClip) { return this.groupOf(clip)?.clips ?? [clip]; }
  private spanOf(clip: BkSequenceClip): Stretch { return this.groupOf(clip) ?? clip; }
  /** The clips of a track without those that are hidden in a group. */
  private shownClips(track: BkSequenceTrack) { return track.clips.filter((c) => this.shownFor(c) === c); }

  /** Finds the groups at this zoom. A group that did not change stays the same object. */
  private findGroups() {
    const before = this.groups;
    this.groups = new Map();
    if (this.gather && this.unit > 0) for (const track of this.tracks) {
      const row = track.clips ?? [], nested = row.some((c) => c.within);
      for (const group of gatherClips(nested ? row.filter((c) => !c.outer) : row, this.least / this.unit, this.least / 4 / this.unit)) {
        const old = before.get(group.clips[0]), kept = old && sameGroup(old, group) ? old : group;
        // The parts of a clip in a group are hidden with it.
        for (const clip of kept.clips) for (const one of [clip, ...(nested ? clip.parts ?? [] : [])]) this.groups.set(one, kept);
      }
    }
    for (const clip of new Set([...before.keys(), ...this.groups.keys()])) if (before.get(clip) !== this.groups.get(clip)) this.staleRows.add(clip.parentElement);
  }

  /** Zooms in so that the clips of a group are single again, and shows the first ones. */
  private open(group: ClipGroup<BkSequenceClip>) {
    const shortest = Math.min(...group.clips.map((c) => c.end - c.start).filter((length) => length > 0)), room = this.view - this.start - this.inset;
    // One px more than the limit: the lengths have the noise of a double.
    const zoom = Math.max((room * this.perSecond) / ((group.end - group.start) * this.second), ((this.least + 1) * this.perSecond) / (shortest * this.second));
    if (!Number.isFinite(zoom) || !(room > 0)) return;
    this.zoomTo(group.start, group.start + (room * this.perSecond) / (zoom * this.second));
    this.viewChanged();
  }

  /** All clips, from the first track to the last, each in the order of the time. */
  private allClips() { return this.tracks.flatMap((track) => track.clips ?? []); }
  private findTracks() { return ([...(lightDom(this)?.children ?? [])] as HTMLElement[]).filter((el): el is BkSequenceTrack => el.localName === "bk-sequence-track"); }

  /** The next update gives each track and each clip its state. */
  private staleAll = true;
  /** The tracks whose clips get their state in the next update. */
  private staleRows = new Set<Element | null>();
  /** The words of the times of each clip. */
  private words = new WeakMap<BkSequenceClip, Stretch & { text: string }>();

  /** An update without a property can have each reason, for example another language. */
  requestUpdate(...args: Parameters<LitElement["requestUpdate"]>) {
    if (args[0] === undefined) this.staleAll = true;
    super.requestUpdate(...args);
  }

  /** Renders the view again. The tracks and the clips keep their state. */
  private renderView() { super.requestUpdate(); }

  /** A track calls it when it changes, or when one of its clips or gaps does. The next update gives this track and its clips their state. @internal */
  itemChanged(track: Element | null, own = false) {
    this.staleRows.add(track);
    if (own) this.heights.delete(track as BkSequenceTrack);
    super.requestUpdate();
  }

  /** The tracks as they are now, also before the next update. */
  private syncTracks() {
    if (this.isUpdatePending) this.performUpdate();
    this.tracks = this.findTracks();
  }

  private $<T extends HTMLElement>(selector: string) { return this.renderRoot?.querySelector<T>(selector) ?? null; }
  private get rtl() { return this.matches(":dir(rtl)"); }
  private get perSecond() { return this.rate > 0 ? this.rate : 1; }
  private get smallest() { return this.step && this.step > 0 ? this.step : this.perSecond > 1 ? 1 : 0.01; }
  private get length() { return Math.max(0, Math.round(Math.max(this.duration, this.stretched) * this.unit)) || 0; }
  /** The end of the axis while clips that shift need more than the duration. 0 without such a change. */
  private stretched = 0;
  /** The width of the lanes in units. The places of the clips are parts of it. */
  private get basis() { return this.duration > 0 ? this.duration : 1000; }
  /** Width of the content: the space before the time 0, the axis, and room for the last text of the ruler. */
  private get width() { return this.start + this.length + this.room; }
  /** The place of the time 0 in the content: after the heads and a small space, px. */
  private get start() { return this.head + this.inset; }

  private inside(time: number) {
    if (!Number.isFinite(time)) return 0;
    return Math.max(0, this.duration > 0 ? Math.min(time, this.duration) : time);
  }

  /** The place of a time in the content, in whole px. */
  private x(time: number) { return Math.round(this.start + time * this.unit); }
  /** The time at a place of the view, not limited to the duration. */
  private timeOf(viewX: number) { return this.unit > 0 ? (this.left + viewX - this.start) / this.unit : 0; }
  /** A `clientX` as a distance from the start of the view. */
  private viewX(clientX: number) {
    const box = this.$(".scroller")?.getBoundingClientRect();
    return !box ? 0 : this.rtl ? box.right - clientX : clientX - box.left;
  }

  private observe() {
    for (const el of this.renderRoot.querySelectorAll(".scroller, .probe")) this.ro.observe(el);
  }

  private measure() {
    const probe = this.$(".probe"), scroller = this.$(".scroller");
    if (!probe || !scroller || !this.isConnected) return;
    const style = getComputedStyle(probe);
    const read = (value: string, fallback: number) => parseFloat(value) || fallback;
    const second = read(style.width, this.second), digit = read(style.height, this.digit), inset = read(style.marginInlineStart, this.inset), view = scroller.clientWidth;
    const width = (name: string) => read(getComputedStyle(this.$(`.probe.${name}`)!).width, 0), wide = width("wide"), narrow = width("narrow");
    this.reach = width("reach");
    const least = width("gather");
    if (least !== this.least) { this.least = least; this.requestUpdate(); }
    if (wide !== this.heads.wide || narrow !== this.heads.narrow) { this.heads = { wide, narrow }; this.requestUpdate(); }
    if (second === this.second && digit === this.digit && inset === this.inset && view === this.view) return;
    Object.assign(this, { second, digit, inset, view });
    this.requestUpdate();
    if (this.zoomLater && view > 0) void this.updateComplete.then(() => this.zoomLater?.());
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("duration")) this.time = this.inside(this.time);
    this.zoom = clamp(this.zoom > 0 ? this.zoom : 1, this.minZoom, Math.max(this.minZoom, this.maxZoom));
    const before = this.unit;
    if (before > 0 && !this.anchor) this.anchor = this.still();
    this.tracks = this.findTracks();
    this.narrow = this.view > 0 && this.view < keptLength(this, "--bk-breakpoint-sm", 480);
    this.head = !this.tracks.length ? 0 : this.narrow ? this.heads.narrow : this.heads.wide;
    this.unit = (this.zoom * this.second) / this.perSecond;
    this.room = (this.write(this.duration, this.smallest).length + 2) * this.digit;
    if (before > 0 && before !== this.unit) this.left = this.x(this.anchor!.time) - this.head - this.anchor!.x;
    this.anchor = undefined;
    this.left = this.view > 0 ? clamp(this.left, 0, Math.max(0, this.width - this.view)) : 0;
  }

  /** What keeps its place at a change of the zoom: the position, or the middle of the view when the position is out of view. */
  private still() {
    const at = this.x(this.time) - this.left;
    const x = at >= this.head && at <= this.view ? at : (this.head + this.view) / 2;
    return { time: this.timeOf(x), x: x - this.head };
  }

  protected firstUpdated() {
    // The observer measures before the first paint.
    this.observe();
  }

  protected updated(changed: PropertyValues) {
    // The only read of the layout comes before all writes.
    // structure-ok: a new pinned track, before the sequence writes.
    this.readHeights();
    // Nothing with the zoom is an inherited variable, except for other content than tracks: see the place of a clip.
    this.$(".content")!.style.inlineSize = `${this.width}px`;
    const others = [...(lightDom(this)?.children ?? [])].some((el) => el.localName !== "bk-sequence-track" && !el.slot);
    setHostVars(this, { "--_bk-sequence-length": others ? `${this.length}px` : "", "--_bk-sequence-start": `${this.start}px`, "--_bk-sequence-head": `${this.head}px`,
      "--_bk-sequence-marks": this.marks.some((m) => m.label) ? "var(--bk-sequence-marks-height, calc(var(--bk-space-5) + 15 * (var(--bk-text-px) - 1px)))" : "" });
    const unknown = this.staleAll;
    if (unknown || WORDS.some((name) => changed.has(name))) this.words = new WeakMap();
    this.staleAll ||= [...changed.keys()].some((name) => !VIEW_ONLY.test(String(name)));
    this.syncItems();
    // structure-ok: only while the user drags.
    this.checkGesture();
    this.inserting.refresh();
    this.syncNear();
    // The scroll place comes after the other styles: it needs the layout, and the frame then has no second one.
    this.placePosition();
    // At the start of the content there is nothing to correct.
    const moved = !(Math.abs(this.scrolled - this.left) < 1);
    // structure-ok: the browser limits a scroll place to the new width, and the view must show the same time.
    if (moved || (this.left > 0 && (unknown || changed.has("duration")))) this.applyScroll();
    if (changed.has("playing") && this.playing && this.follow) this.keepInView(); // structure-ok: the user starts the playback
    this.move(true); // structure-ok: reads only when the view follows the playback
  }

  /** Gives the tracks and the clips what depends on the whole: the place of a pinned track, the times in words. Clips get it only in the rows that need it. */
  private syncItems() {
    this.findGroups();
    const selected = new Set(this.framed ?? this.selection), before = this.active;
    // One tab stop: the clip that had the focus last, else the first selected one, else the first.
    if (!this.active || !this.tracks.includes(this.active.parentElement as BkSequenceTrack)) {
      const clips = this.allClips();
      this.active = clips.find((c) => selected.has(c.value)) ?? clips[0];
    }
    // The clip with the focus goes into a group: the group takes the focus.
    if (this.active && this.groupOf(this.active)) {
      const shown = this.shownFor(this.active);
      if (shown !== this.active && this.active.matches(":focus-within")) shown.focus({ preventScroll: true });
      this.active = shown;
    }
    if (this.active !== before) for (const clip of [before, this.active]) if (clip) this.staleRows.add(clip.parentElement);
    const all = this.staleAll, rows = this.staleRows;
    this.staleAll = false;
    this.staleRows = new Set();
    // A track that is not defined yet calls `itemChanged` when it is.
    const tracks = this.tracks.filter((track) => track.setSequenceState);
    const hints = { move: this.i18n.t("sequenceClipHint"), end: this.i18n.t("sequenceClipHintEnd") };
    let top = 0;
    for (const track of tracks) {
      track.setSequenceLane(this.basis * this.unit);
      track.setSequenceState({ narrow: this.narrow, top: track.pinned ? top : undefined });
      if (track.pinned) top += this.heights.get(track)!;
      if (all || rows.has(track)) this.syncRow(track, selected, hints);
    }
    this.pinnedHeight = top;
    setHostVars(this, { "--_bk-sequence-pinned": `${top}px` });
  }

  /** The update comes from a scroll. */
  private scrolls = false;
  /** Tells the clips and the gaps which of them are in the view, or at most one view beside it. A scroll takes more of them in one go. `redraw` starts an update before the view leaves this part. */
  private syncNear() {
    const { unit, view, left, start } = this, all = !(this.duration > 0) || !(unit > 0);
    if (!(view > 0)) return;
    const beside = view * (this.scrolls ? NEAR_SCROLL : 1), from = (left - beside - start) / unit, to = (left + view + beside - start) / unit;
    this.scrolls = false;
    for (const track of this.tracks) for (const item of track.children as Iterable<BkSequenceClip | BkSequenceGap>) {
      if (!item.setSequenceNear) continue;
      const clip = item.localName === "bk-sequence-clip" ? item as BkSequenceClip : undefined, span = clip ? clip.previewSpan ?? this.spanOf(clip) : item;
      item.setSequenceNear(all || (span.end >= from && span.start <= to));
    }
    this.syncSlides();
  }

  /** The scroll place at the last `syncSlides()`. */
  private slidAt = 0;
  /** Tells the clips at the start of the view that their name slides along, a quarter of a view before they need it. */
  private syncSlides() {
    const { unit, view, left, inset } = this, beside = view / 4, from = (left - inset - beside) / unit, to = (left - inset + beside) / unit;
    if (!(unit > 0) || !(view > 0)) return;
    this.slidAt = left;
    for (const track of this.tracks) for (const clip of track.children as Iterable<BkSequenceClip>) {
      if (clip.localName !== "bk-sequence-clip" || !clip.setSequenceSlides) continue;
      const span = clip.previewSpan ?? this.spanOf(clip);
      clip.setSequenceSlides(span.start <= to && span.end >= from);
    }
  }

  /** Reads the height of a new pinned track, before the sequence writes. */
  private readHeights() {
    const pinned = this.tracks.filter((track) => typeof track.setSequenceState === "function" && track.pinned);
    for (const track of this.heights.keys()) if (!pinned.includes(track)) { this.heights.delete(track); this.heightRo.unobserve(track); }
    for (const track of pinned) if (!this.heights.has(track)) { this.heights.set(track, track.offsetHeight); this.heightRo.observe(track); }
  }

  private syncRow(track: BkSequenceTrack, selected: ReadonlySet<string>, hints: { move: string; end: string }) {
    const { clips: row, gaps, locked, ripple } = track, { basis } = this, muted = track.muted || track.invisible;
    for (const gap of gaps) gap.setSequenceState?.({ basis });
    // The clips that contain others: the first one of a value, in the order of the page.
    const containers = new Map<string, BkSequenceClip>();
    if (row.some((c) => c.within)) for (const clip of track.children as Iterable<BkSequenceClip>) if (clip.localName === "bk-sequence-clip" && !clip.within && !containers.has(clip.value)) containers.set(clip.value, clip);
    const outerOf = (clip: BkSequenceClip) => (clip.within ? containers.get(clip.within) : undefined);
    // The neighbours of a clip have the same container.
    const before = new Map<BkSequenceClip, BkSequenceClip>(), after = new Map<BkSequenceClip, BkSequenceClip>(), last = new Map<BkSequenceClip | undefined, BkSequenceClip>();
    for (const clip of row) {
      const outer = outerOf(clip), peer = last.get(outer);
      if (peer) { before.set(clip, peer); after.set(peer, clip); }
      last.set(outer, clip);
    }
    for (const clip of row) {
      if (!clip.setSequenceState) continue; // not defined yet
      const group = this.groupOf(clip);
      if (group && group.clips[0] !== clip) { clip.setSequenceState({ ...HIDDEN_CLIP, basis, selected: selected.has(clip.value) }); continue; }
      if (group) {
        const count = group.clips.length, chosen = group.clips.filter((c) => selected.has(c.value)).length;
        clip.setSequenceState({
          group, groupLabel: this.i18n.t("sequenceGroup", { count }), locked, muted, selected: chosen === count, partly: chosen > 0 && chosen < count, tabbable: clip === this.active, ripple, basis,
          hint: this.i18n.t("sequenceGroupHint"), times: this.timesText(group),
        });
        continue;
      }
      const outer = outerOf(clip), follows = ripple && !outer;
      clip.setSequenceState({
        ...(selected.has(clip.value) && this.besides(clip, before.get(clip), after.get(clip), selected, outer ? [] : gaps)),
        locked, muted, selected: selected.has(clip.value), tabbable: clip === this.active, ripple: follows, nested: outer?.tone, basis,
        hint: [this.canMove(clip) ? (follows ? hints.end : hints.move) : "", this.momentsText(clip)].filter(Boolean).join(" "),
        times: [outer ? this.i18n.t("sequenceWithin", { item: this.nameOf(outer) }) : "", this.timesOf(clip)].filter(Boolean).join(", "),
      });
    }
  }

  /** The times of a clip in words. They stay until the clip has other times. */
  private timesOf(clip: BkSequenceClip) {
    const { start, end } = clip, known = this.words.get(clip);
    if (known && known.start === start && known.end === end) return known.text;
    const text = this.timesText(clip);
    this.words.set(clip, { start, end, text });
    return text;
  }

  private timesText({ start, end }: Stretch) { return this.i18n.t("sequenceClipTimes", { from: this.inWords(start), to: this.inWords(end), length: this.inWords(end - start) }); }

  /** The moments of a clip that have a label, in words. */
  private momentsText(clip: BkSequenceClip) {
    const items = (clip.moments ?? []).filter((m) => m.label && m.at >= 0 && clip.start + m.at <= clip.end).map((m) => `${m.label} (${this.inWords(clip.start + m.at)})`);
    return items.length ? this.i18n.t("sequenceMoments", { items: new Intl.ListFormat(this.i18n.locale, { type: "unit" }).format(items) }) : "";
  }

  /** The time beside a selected clip. Two selected neighbours share it, and so do the two sides of a button in the gap. */
  private besides(clip: BkSequenceClip, before: BkSequenceClip | undefined, after: BkSequenceClip | undefined, selected: ReadonlySet<string>, gaps: BkSequenceGap[]) {
    const share = (from: number, to: number, other: BkSequenceClip) => {
      const free = Math.max(0, to - from), button = gaps.some((gap) => gap.end > from && gap.start < to);
      return { gap: button || selected.has(other.value) ? free / 2 : free, keep: button || selected.has(other.value) ? 0 : other.end - other.start, button };
    };
    const a = before && share(before.end, clip.start, before), b = after && share(clip.end, after.start, after);
    return { gapBefore: a?.gap, keepBefore: a?.keep, buttonBefore: a?.button, gapAfter: b?.gap, keepAfter: b?.keep, buttonAfter: b?.button };
  }

  /** The scroll place of the view as the element knows it, px. */
  private scrolled = 0;
  /** Writes the scroll place. The scroll event that follows finds nothing new, so it does not count as a scroll of the user. */
  private applyScroll() {
    const scroller = this.$(".scroller");
    if (!scroller) return;
    this.scrolled = Math.abs(scroller.scrollLeft);
    if (Math.abs(this.scrolled - this.left) < 1) return;
    scroller.scrollLeft = this.rtl ? -this.left : this.left;
    this.left = this.scrolled = Math.abs(scroller.scrollLeft);
  }

  /** Scrolls to a place of the content (px). */
  private scrollView(left: number) {
    this.left = clamp(left, 0, Math.max(0, this.width - this.view));
    // During an update, `updated` writes it.
    if (this.isUpdatePending) return;
    this.applyScroll();
    this.cover();
    this.redraw();
  }

  /** Renders the ruler again when the view leaves the rendered part. */
  private redraw() {
    if ((this.left < this.drawn.from && this.drawn.from > 0) || (this.left + this.view > this.drawn.to && this.drawn.to < this.width)) { this.scrolls = true; this.renderView(); }
  }

  /** Scrolls the position into the view, when it is outside or at the edge. */
  private keepInView() {
    const x = this.x(this.time), edge = this.inset;
    if (x - edge < this.left + this.head) this.scrollView(x - edge - this.head);
    else if (x + edge > this.left + this.view) this.scrollView(x + edge - this.view);
  }

  /** Without a size, the element calls `later` when it has one. With an open update, the widths of the heads and of the ruler can be old. */
  private readyToZoom(later: () => void) {
    this.zoomLater = this.view > 0 ? undefined : later;
    if (this.zoomLater) return false;
    if (this.isUpdatePending) this.performUpdate();
    return true;
  }

  private zoomSpan(from: number, to: number, width: number) {
    if (!(to > from) || !(width > 0)) return;
    this.anchor = { time: from, x: this.inset };
    this.zoom = clamp((width * this.perSecond) / ((to - from) * this.second), this.minZoom, this.maxZoom);
    // The zoom can stay the same: then only the place changes.
    this.scrollView(from * this.unit);
    if (!this.isUpdatePending) this.anchor = undefined;
  }

  /** A zoom by the user. `x` is the place of the view that stays (px). */
  private zoomBy(factor: number, x?: number) {
    const zoom = clamp(this.zoom * factor, this.minZoom, this.maxZoom);
    if (zoom === this.zoom || !(this.view > 0)) return;
    if (this.isUpdatePending) this.performUpdate();
    this.anchor = x === undefined ? this.still() : { time: this.timeOf(x), x: x - this.head };
    this.zoom = zoom;
    this.viewChanged();
  }

  /** Fires `viewchange`, at most once in a frame. */
  private viewChanged() {
    this.viewFrame ||= requestAnimationFrame(() => {
      this.viewFrame = 0;
      emitDetail<SequenceView>(this, "viewchange", { zoom: this.zoom, from: this.inside(this.timeOf(this.head)), to: this.inside(this.timeOf(this.view)) });
    });
  }

  private shownX = 0;
  private placedX: number | undefined;
  /** Writes the place of the position, when it is another one. */
  private placePosition() {
    const x = this.x(this.time);
    if (x === this.placedX) return;
    this.placedX = x;
    for (const el of [this.$(".handle")!, this.$(".position")!]) el.style.setProperty("--_bk-sequence-x", `${x}px`);
  }
  /** Moves the position. Nothing renders. */
  private move(now = false) {
    const before = this.shownX, handle = this.$(".handle");
    this.shownX = this.x(this.time);
    if (!handle) return;
    const x = this.shownX;
    this.placePosition();
    this.cover();
    if (this.playing && this.follow && !this.dragging && this.view > 0) {
      const inView = (at: number) => at >= this.left + this.head && at <= this.left + this.view;
      if (!inView(x) && inView(before)) this.scrollView(x - this.head - (this.view - this.head) * LEAD);
    }
    // A focused slider would tell each new time while the app plays.
    if (this.playing && !this.dragging && (this.shadowRoot?.activeElement === handle || (!now && Math.abs(this.time - this.spoken) < SPEAK_EVERY * this.perSecond))) return;
    this.say(handle);
  }

  /** Hides the position while it is below the heads of the tracks. */
  private cover() {
    if (Math.abs(this.left - this.slidAt) > this.view / 8) this.syncSlides();
    this.$(".position")?.classList.toggle("covered", this.shownX < this.left + this.head);
  }

  private say(handle: HTMLElement) {
    this.spoken = this.time;
    handle.setAttribute("aria-valuenow", String(this.time));
    handle.setAttribute("aria-valuetext", this.positionText());
  }

  private positionText() {
    return [this.inWords(), this.marks.find((m) => m.label && Math.abs(m.from - this.time) < 1e-9)?.label].filter(Boolean).join(", ");
  }

  /** A time for a screen reader: "1 minute, 5 seconds, 12 frames". */
  /** A length of time in words, for a clip. @internal */
  timeInWords(time: number) { return this.inWords(time); }
  /** The smallest change of a time. @internal */
  get smallestStep() { return this.smallest; }

  private inWords(time = this.time) {
    if (this.format) return this.format(time);
    const locale = this.i18n.locale, rate = this.perSecond;
    if (rate <= 1) return spokenTime(locale, time / rate, decimals(this.smallest / rate));
    const second = countedRate(rate), all = Math.floor(time + 1e-6), frames = all % second;
    const seconds = Math.floor(all / second);
    return [seconds || !frames ? spokenTime(locale, seconds, 0) : "", frames ? this.i18n.t("sequenceFrames", { count: frames }) : ""].filter(Boolean).join(", ");
  }

  /** The text of a tick. The ticks are `major` units apart: whole seconds need no frames and no decimals. */
  private write(time: number, major: number) {
    if (this.format) return this.format(time);
    const rate = countedRate(this.perSecond), locale = this.i18n.locale;
    if (major >= rate) return formatTimecode(time, { rate, locale, style: "clock", digits: 0 });
    return formatTimecode(time, { rate, locale, ...(rate <= 1 && { digits: decimals(major / rate) }) });
  }

  /** The user moves the position. */
  private seek(time: number) {
    const before = this.time;
    this.currentTime = this.inside(roundToStep(time, this.smallest));
    if (this.time === before) return false;
    this.move(true);
    this.dispatchEvent(new Event("seeking"));
    return true;
  }

  private onKeydown(e: KeyboardEvent) {
    const mod = e.ctrlKey || e.metaKey, way = mod ? arrowStep(e, this.rtl)?.x : 0;
    if (e.altKey || (mod && !way) || !(this.duration > 0)) return;
    const forward = this.rtl ? -1 : 1, step = this.smallest;
    const by: Record<string, number> = { ArrowUp: step, ArrowDown: -step, ArrowRight: step * forward, ArrowLeft: -step * forward, PageUp: this.perSecond, PageDown: -this.perSecond, Home: -Infinity, End: Infinity };
    if (e.key in by) {
      e.preventDefault();
      const target = way ? nextTarget(this.targets(), [this.time], 0, way as -1 | 1, step)?.time ?? this.time : this.time + by[e.key];
      const next = clamp(target, 0, this.duration);
      if (!this.seek(next)) return;
      const left = this.left;
      this.keepInView();
      if (this.left !== left) this.viewChanged();
      if (this.playing) this.say(e.currentTarget as HTMLElement);
      this.dispatchEvent(new Event("seeked"));
    } else this.zoomKey(e);
  }

  private zoomKey(e: KeyboardEvent) {
    if (e.key === "+" || e.key === "=" || e.key === "-") {
      e.preventDefault();
      this.zoomBy(e.key === "-" ? 1 / ZOOM_STEP : ZOOM_STEP);
    } else if (e.key === "0") {
      e.preventDefault();
      this.fit();
      this.viewChanged();
    }
  }

  /** The clip of an event, or undefined for an event in a head or an empty lane. */
  private clipOf(e: Event) {
    return (e.target as Element).closest<BkSequenceClip>("bk-sequence-clip") ?? undefined;
  }

  /** Asks the app for a new selection, and sets it unless the app cancels the event. */
  private choose(clips: BkSequenceClip[], clip?: BkSequenceClip) {
    // A group is selected as a whole.
    const values = [...new Set(clips.flatMap((c) => this.membersOf(c)))].map((c) => c.value);
    if (values.length === this.selection.length && values.every((v) => this.selection.includes(v))) return;
    if (emitDetail<SequenceSelectDetail>(this, "select", { values, clip }, true)) this.selection = values;
  }

  private toggle(clip: BkSequenceClip) {
    this.origin = clip;
    const members = new Set(this.membersOf(clip)), on = [...members].every((c) => this.selection.includes(c.value));
    const values = this.allClips().filter((c) => (members.has(c) ? !on : this.selection.includes(c.value))).map((c) => c.value);
    if (emitDetail<SequenceSelectDetail>(this, "select", { values, clip }, true)) this.selection = values;
  }

  /** Selects from the origin to a clip: every clip that touches the time of both, on their tracks and the tracks between. */
  private extend(clip: BkSequenceClip) {
    const origin = this.origin && this.allClips().includes(this.origin) ? this.origin : clip;
    this.origin = origin;
    const row = (c: BkSequenceClip) => this.tracks.indexOf(c.parentElement as BkSequenceTrack);
    const first = Math.min(row(origin), row(clip)), last = Math.max(row(origin), row(clip));
    const a = this.spanOf(origin), b = this.spanOf(clip), from = Math.min(a.start, b.start), to = Math.max(a.end, b.end);
    this.choose(this.tracks.slice(first, last + 1).flatMap((track) => track.clips.filter((c) => c === clip || c === origin || (c.start < to && c.end > from))), clip);
  }

  /** An empty place of a lane, also in a gap beside its button. */
  private isEmpty(e: Event) {
    const el = e.composedPath()[0] as Element;
    return el.localName === "bk-sequence-gap" || !!el.classList?.contains("lane");
  }

  /** The buttons in the gaps hide while clips move. */
  private hideGaps(busy: boolean) {
    for (const track of this.tracks) for (const gap of track.gaps ?? []) gap.setSequenceState?.({ busy });
  }

  /** The edge of a clip under the pointer. */
  private edgeOf(e: Event) {
    return e.composedPath().find((el): el is HTMLElement => el instanceof HTMLElement && !!el.dataset.edge && el.matches(".edge"));
  }

  private onClick(e: MouseEvent) {
    const clip = this.clipOf(e), edge = this.edgeOf(e);
    this.aim = undefined;
    if (this.inserting.by === "keys") {
      // A tap on a track is the place of the items that are picked up.
      this.inserting.point(this.rowAt(e.clientY, { box: this.$(".scroller")!.getBoundingClientRect(), y: e.clientY }, this.newTracks), this.timeOf(this.viewX(e.clientX)), false, true);
      this.commitInsert();
      return;
    }
    if (clip && edge && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      this.take(clip);
      this.menuFor = { clip, edge: edge.dataset.edge as "start" | "end" };
      this.renderView();
      void openHandleMenu(this, edge);
      return;
    }
    if (!clip) {
      // An empty place of a lane clears the selection.
      if (this.isEmpty(e) && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey) this.choose([]);
      return;
    }
    if (e.shiftKey) this.extend(clip);
    else if (e.ctrlKey || e.metaKey || this.selecting) this.toggle(clip);
    else { this.origin = clip; this.choose([clip], clip); }
  }

  private onDblclick(e: MouseEvent) {
    const clip = this.clipOf(e), group = clip && this.groupOf(clip);
    if (group && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey) this.open(group);
  }

  private canMove(clip: BkSequenceClip) {
    return this.duration > 0 && !clip.fixed && !(clip.parentElement as BkSequenceTrack).locked;
  }

  /** On a `ripple` track only the end of a clip changes. */
  private canChange(clip: BkSequenceClip, part: Gesture["part"]) {
    return this.canMove(clip) && (part === "end" || !this.ripples(clip));
  }

  /** A part of a clip moves in it, also on a `ripple` track. */
  private ripples(clip: BkSequenceClip) { return !!(clip.parentElement as BkSequenceTrack | null)?.ripple && !clip.outer; }

  /** A new length of the clip shifts the clips after it. */
  private pushes(clip: BkSequenceClip, part: Gesture["part"]) {
    return part !== "clip" && !clip.outer && (this.ripples(clip) || !!(clip.parentElement as BkSequenceTrack | null)?.shifting);
  }

  /** A press on a clip. It becomes a drag after a short movement of the mouse, or after a long press of a finger. */
  private onTracksPointerdown(e: PointerEvent) {
    const clip = this.clipOf(e);
    if (this.inserting.by === "keys") { e.preventDefault(); return; } // the click is the place
    this.cancel(); // clips that the keyboard picked up
    if (!clip && e.pointerType !== "touch" && this.isEmpty(e)) {
      const add = e.shiftKey || e.ctrlKey || e.metaKey || this.selecting;
      this.frameFrom = { time: 0, at: 0, y: e.clientY, top: 0, box: this.$(".scroller")!.getBoundingClientRect(), keep: add ? this.selection : [] };
      this.framing.press(e);
      return;
    }
    if (!clip || e.ctrlKey || e.metaKey || e.shiftKey || !this.canMove(clip)) return;
    // A control of the app in the clip keeps its press.
    if ((e.target as Element).closest(INTERACTIVE)) return;
    const edge = this.edgeOf(e);
    if (!edge && this.ripples(clip)) return;
    if (edge) {
      // The edge is beside the cell that takes the focus. Without this, the press takes the focus away.
      e.preventDefault();
      clip.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    }
    this.pressed = { clip, part: (edge?.dataset.edge as "start" | "end" | undefined) ?? "clip", grab: 0, at: 0, pulled: 0, y: e.clientY, box: this.$(".scroller")!.getBoundingClientRect() };
    this.free = e.altKey;
    this.drag.press(e, clip.selected && !!edge);
  }

  /** The place of a `clientX` in the view. The box of the view does not move during a drag. */
  private dragAt(clientX: number) {
    const { box } = this.pressed!;
    return this.rtl ? box.right - clientX : clientX - box.left;
  }

  /** Selects a clip that is not selected, before a change of it. */
  private take(clip: BkSequenceClip) {
    if (this.membersOf(clip).every((c) => this.selection.includes(c.value))) return;
    this.origin = clip;
    if (this.selecting) this.toggle(clip);
    else this.choose([clip], clip);
  }

  private startDrag(clientX: number) {
    const { clip, part } = this.pressed!;
    if (!this.allClips().includes(clip) || !this.canChange(clip, part)) return;
    this.take(clip);
    this.pressed!.at = this.dragAt(clientX);
    this.pressed!.grab = this.timeOf(this.pressed!.at) - (part === "end" ? clip.end : clip.start);
    this.begin(clip, "pointer", part);
    this.$(".scroller")!.classList.add(part === "clip" ? "moving" : "trimming");
    window.addEventListener("pointerdown", this.stopDrag, true); // a second finger
    window.addEventListener("blur", this.stopDrag);
    for (const type of FREE_EVENTS) window.addEventListener(type, this.onFree, true);
  }

  private moveDrag(clientX: number, clientY: number) {
    const g = this.gesture;
    if (!g) return;
    const { at: from, grab } = this.pressed!, raw = this.dragAt(clientX), at = clamp(raw, this.head, this.view);
    // A start that shifts others stays in its place, while the pointer pulls the content out. So the lane does not limit the pointer and does not scroll back.
    const pulls = g.part === "start" && raw < from && this.pushes(g.lead, g.part);
    // At the side of the window the pointer cannot go on, but the content does.
    if (pulls && g.delta > g.room.min) this.pressed!.pulled += edgeSpeed(2 * (this.rtl ? window.innerWidth - clientX : clientX));
    // Near an edge the content scrolls, but only to the side where the user drags, and only while the clips can go on.
    const speed = at > from && g.delta < g.room.max ? edgeSpeed(this.view - at) : at < from && !pulls && g.delta > g.room.min ? -edgeSpeed(at - this.head) : 0;
    const left = this.left;
    if (speed) this.scrollView(left + speed);
    if (this.left !== left) { this.paint(g); this.viewChanged(); }
    const pressed = this.pressed!, gaps = this.canOpen(g) && Math.abs(clientY - pressed.y) > this.reach;
    const rows = g.part === "clip" ? this.rowAt(clientY, pressed, gaps) - this.rowOf(g.lead) : 0;
    const old = g.part === "end" ? g.lead.end : g.lead.start, by = this.timeOf(pulls ? raw : at) - this.pressed!.pulled / this.unit - grab - old;
    // A clip between two steps goes to a step when it moves, not at the first px.
    const wanted = roundToStep(by, this.smallest) ? roundToStep(old + by, this.smallest) - old : 0;
    const taken = this.placed(g, wanted, rows) !== undefined, row = taken ? rows : g.rows;
    this.$(".scroller")!.classList.toggle("refused", !taken);
    const hit = this.snap === "off" || this.free ? undefined : snapTo(this.targetsOf(g), this.edgesOf(g), by, this.reach / this.unit, row ? EVERYWHERE : g.room, this.smallest);
    const snaps = hit && this.placed(g, hit.by, row) === hit.by;
    this.propose(snaps ? hit.by : wanted, row);
    this.showSnap(snaps && g.delta === hit.by ? hit.time : this.limitAt(g, by));
  }

  private rowOf(clip: BkSequenceClip) { return this.tracks.indexOf(clip.parentElement as BkSequenceTrack); }

  /** Near the top or the bottom of the view the content scrolls, to the side where the user drags. */
  private scrollRows(clientY: number, { box, y }: { box: DOMRect; y: number }) {
    const scroller = this.$(".scroller")!, top = box.top + this.$(".ruler")!.offsetHeight + this.pinnedHeight, bottom = box.top + scroller.clientHeight;
    const speed = clientY > y ? edgeSpeed(bottom - clientY) : clientY < y ? -edgeSpeed(clientY - top) : 0;
    if (speed) scroller.scrollTop += speed;
  }

  /**
   * The track at a vertical place of the window, and near the top or the bottom the content scrolls. Above and below the tracks, it is the first or the last one.
   * With `gaps`, a half is the gap before a track (`0.5`: between the first and the second one).
   */
  private rowAt(clientY: number, from: { box: DOMRect; y: number }, gaps = false) {
    this.scrollRows(clientY, from);
    const boxes = this.tracks.map((track) => track.getBoundingClientRect());
    const inside = (i: number) => clientY >= boxes[i].top && clientY < boxes[i].bottom, rows = [...boxes.keys()];
    // A pinned track is above the others.
    const row = rows.find((i) => this.tracks[i].pinned && inside(i)) ?? rows.find(inside);
    if (row === undefined) return !boxes.length || clientY < boxes[0].top ? (gaps ? -0.5 : 0) : rows.length - (gaps ? 0.5 : 1);
    if (!gaps) return row;
    const { top, bottom } = boxes[row], near = Math.min(this.reach, (bottom - top) / 4);
    return clientY - top < near ? row - 0.5 : bottom - clientY <= near ? row + 0.5 : row;
  }

  /** Alt is down: the clip does not snap. */
  private free = false;
  private onFree = (e: Event) => {
    this.free = (e as PointerEvent | KeyboardEvent).altKey;
    // Alone, Alt opens the menu of the browser on some systems.
    if ((e as KeyboardEvent).key === "Alt") e.preventDefault();
  };

  private stopDrag = () => this.drag.cancel();

  private endDrag(commit: boolean) {
    window.removeEventListener("pointerdown", this.stopDrag, true);
    window.removeEventListener("blur", this.stopDrag);
    for (const type of FREE_EVENTS) window.removeEventListener(type, this.onFree, true);
    this.$(".scroller")?.classList.remove("moving", "trimming", "refused");
    if (!commit) this.dropClick();
    this.finish(commit);
  }

  /** After a cancel the pointer is still down: its release must not click. */
  private dropClick() {
    const done = new AbortController(), { signal } = done;
    window.addEventListener("pointerup", () => { done.abort(); suppressClick(); }, { capture: true, signal });
    window.addEventListener("pointerdown", () => done.abort(), { capture: true, signal });
  }

  /** Where the frame starts: a time, and a place in the content (px). So it stays there when the content scrolls. */
  private frameFrom: { time: number; at: number; y: number; top: number; box: DOMRect; keep: readonly string[] } | undefined;
  /** The clips that the frame selects now. */
  private framed: string[] | undefined;
  private readonly framing = new EventDrag({ dragStart: (x, y) => this.startFrame(x, y), dragMove: (x, y) => this.moveFrame(x, y), dragEnd: (commit) => this.endFrame(commit) }, () => []);

  private startFrame(clientX: number, clientY: number) {
    const from = this.frameFrom!;
    from.at = this.rtl ? from.box.right - clientX : clientX - from.box.left;
    from.time = this.timeOf(from.at);
    from.top = clientY - this.$(".content")!.getBoundingClientRect().top;
  }

  private moveFrame(clientX: number, clientY: number) {
    const from = this.frameFrom!, { box } = from, at = clamp(this.rtl ? box.right - clientX : clientX - box.left, this.head, this.view), left = this.left;
    const speed = at > from.at ? edgeSpeed(this.view - at) : at < from.at ? -edgeSpeed(at - this.head) : 0;
    if (speed) this.scrollView(left + speed);
    if (this.left !== left) this.viewChanged();
    this.scrollRows(clientY, from);
    const content = this.$(".content")!.getBoundingClientRect(), y = clamp(clientY, box.top + this.$(".ruler")!.offsetHeight, box.bottom) - content.top, time = this.timeOf(at);
    const [start, end] = [Math.min(time, from.time), Math.max(time, from.time)], [top, bottom] = [Math.min(y, from.top), Math.max(y, from.top)];
    const frame = this.$(".frame")!, x = this.x(start);
    frame.classList.add("shown");
    for (const [name, value] of Object.entries({ at: x, span: this.x(end) - x, top, high: bottom - top })) frame.style.setProperty(`--_bk-sequence-${name}`, `${value}px`);
    const touched = this.tracks.flatMap((track) => {
      const row = track.getBoundingClientRect();
      return row.top - content.top < bottom && row.bottom - content.top > top ? track.clips.filter((c) => c.start < end && c.end > start) : [];
    });
    const values = new Set([...from.keep, ...touched.flatMap((c) => this.membersOf(c)).map((c) => c.value)]);
    if (this.framed?.length === values.size && this.framed.every((v) => values.has(v))) return;
    this.framed = [...values];
    this.requestUpdate();
  }

  private endFrame(commit: boolean) {
    const values = new Set(this.framed);
    this.framed = undefined;
    this.$(".frame")?.classList.remove("shown");
    this.requestUpdate();
    if (commit) this.choose(this.allClips().filter((c) => values.has(c.value)));
    else this.dropClick();
  }

  /** Two fingers: the zoom and the time between them at the start. */
  private pinch: { apart: number; zoom: number; time: number } | undefined;

  private fingers(e: TouchEvent) {
    const [a, b] = e.touches;
    return { apart: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x: this.viewX((a.clientX + b.clientX) / 2) };
  }

  private onTouchstart(e: TouchEvent) {
    this.pinch = undefined;
    if (e.touches.length !== 2 || this.dragging) return;
    this.cancel();
    const { apart, x } = this.fingers(e);
    this.pinch = { apart, zoom: this.zoom, time: this.timeOf(x) };
  }

  private onTouchmove(e: TouchEvent) {
    if (!this.pinch || e.touches.length !== 2) return;
    // The browser does not scroll meanwhile.
    if (e.cancelable) e.preventDefault();
    if (this.isUpdatePending) this.performUpdate();
    const { apart, x } = this.fingers(e), zoom = clamp((this.pinch.zoom * apart) / this.pinch.apart, this.minZoom, this.maxZoom);
    if (zoom === this.zoom) this.scrollView(this.x(this.pinch.time) - x);
    else {
      this.anchor = { time: this.pinch.time, x: x - this.head };
      this.zoom = zoom;
    }
    this.viewChanged();
  }

  private onTouchend(e: TouchEvent) {
    if (e.touches.length < 2) this.pinch = undefined;
  }

  private readonly drag = new EventDrag({ dragStart: (x) => this.startDrag(x), dragMove: (x, y) => this.moveDrag(x, y), dragEnd: (commit) => this.endDrag(commit) }, () => []);
  private pressed: { clip: BkSequenceClip; part: Gesture["part"]; grab: number; at: number; /** How far the start went on at the side of the window (px). */ pulled: number; y: number; box: DOMRect } | undefined;
  private gesture: Gesture | undefined;
  /** The gesture that the clips still show, until the app has rendered its result. */
  private shown: Gesture | undefined;
  private shownFrame = 0;
  private previewFrame = 0;

  /**
   * The clips of a change that starts at a clip: the selection with this clip in it, else the clip alone. Clips that cannot move stay. On a `ripple` track
   * a change has one clip. A clip that moves takes its parts with it. A trim changes a clip or its parts, not both.
   * On a `shifting` track a trim changes one clip: this one, else the first of the selection.
   */
  private withClip(clip: BkSequenceClip, part: Gesture["part"]) {
    const alone = this.ripples(clip) || !this.selection.includes(clip.value);
    const clips = new Set(alone ? [clip] : this.allClips().filter((c) => c === clip || (this.selection.includes(c.value) && this.canMove(c) && !this.ripples(c))));
    if (part === "clip") for (const c of [...clips]) for (const one of c.parts) clips.add(one);
    if (part !== "clip" && clip.outer) clips.delete(clip.outer);
    if (part === "clip") return [...clips];
    const trimmed = [...clips].filter((c) => c === clip || !c.outer || !clips.has(c.outer));
    const first = (track: Element | null) => (clip.parentElement === track ? clip : trimmed.find((c) => c.parentElement === track)!);
    return trimmed.filter((c) => { const one = first(c.parentElement); return c === one || (!this.pushes(one, part) && !this.pushes(c, part)); });
  }

  /** The clips of a change without the parts that go with their outer clip. */
  private leaders(clips: readonly BkSequenceClip[]) { return clips.filter((c) => !c.outer || !clips.includes(c.outer)); }

  /** The clips that can stop a clip on a track: the parts of one clip stop each other, and the other clips do not see them. */
  private stoppers(track: BkSequenceTrack, outer?: BkSequenceClip) { return track.overlapping && !outer ? [] : track.clips.filter((c) => c.outer === outer); }

  /** The clips that shift with an edge: those after a clip on a `ripple` or `shifting` track. With the start, the parts of the clip go with its content. */
  private followers(clips: readonly BkSequenceClip[], part: Gesture["part"]): Held[] | undefined {
    const pushing = clips.filter((c) => this.pushes(c, part));
    if (!pushing.length) return undefined;
    return pushing.flatMap((clip) => {
      const row = (clip.parentElement as BkSequenceTrack).clips;
      return row.filter((c) => c !== clip && (c.outer === clip ? part === "start" : this.ripples(clip) ? row.indexOf(c) > row.indexOf(clip) : (c.outer ?? c).start >= clip.end - 1e-9)).map((c) => this.hold(c));
    });
  }

  /** How much longer the clips get whose length shifts others. A start that goes back makes a clip longer. */
  private growth(g: Gesture) { return g.part === "start" ? -g.delta : g.delta; }

  private hold(clip: BkSequenceClip): Held { return { clip, track: clip.parentElement as BkSequenceTrack, start: clip.start, end: clip.end }; }

  /** The targets for clips. The clips that shift with them are none, and the end of the sequence shifts too. */
  private targetsFor(clips: readonly BkSequenceClip[], pushed: readonly Held[] | undefined) {
    return this.targets([...clips, ...(pushed ?? []).map((c) => c.clip)], !pushed);
  }

  /** The times where edges snap, without those of the clips that change. A mark comes first: its label says more than a clip. */
  private targets(without: readonly BkSequenceClip[] = [], end = true): Target[] {
    const out: Target[] = this.marks.flatMap(({ from, to, label }) => (to === undefined ? [{ time: from, label }] : [{ time: from, label }, { time: to }]));
    const changed = new Set(without);
    for (const clip of this.allClips()) if (!changed.has(clip)) out.push(...(clip.moments ?? []).map(({ at, label }) => ({ time: clip.start + at, label: label || this.nameOf(clip) })).filter(({ time }) => time >= clip.start && time <= clip.end), { time: clip.start, label: this.nameOf(clip) }, { time: clip.end, label: this.nameOf(clip) });
    out.push({ time: 0 });
    if (end) out.push({ time: this.duration });
    return out.filter((t) => t.time >= 0 && t.time <= this.duration);
  }

  /** The targets of a gesture now. */
  private targetsOf(g: Gesture) {
    return this.playing ? g.targets : [{ time: this.time, label: this.i18n.t("sequencePosition") }, ...g.targets];
  }

  /** The edges that can snap, at their old times. A clip with an `anchor` moves with that time to the target. */
  private edgesOf({ part, lead }: Gesture) {
    if (part === "clip" && lead.anchor !== undefined && Number.isFinite(lead.anchor)) return [lead.start + roundToStep(lead.anchor, this.smallest)];
    return part === "clip" ? [lead.start, lead.end] : [lead[part]];
  }

  /** Shows the line at the target where a clip is, or hides it. */
  private showSnap(time?: number) {
    const line = this.$(".snap");
    if (!line) return;
    for (const clip of this.allClips()) clip.setSequenceSnap?.(time);
    const x = time === undefined ? -1 : this.x(time);
    line.classList.toggle("covered", x < this.left + this.head);
    if (x >= 0) line.style.setProperty("--_bk-sequence-at", `${x}px`);
  }

  private roomOf(all: BkSequenceClip[], part: Gesture["part"]) {
    const clips = this.leaders(all);
    if (this.ripples(clips[0])) return trimRoom("end", clips, () => [], Infinity, this.smallest);
    const pushes = (clip: BkSequenceClip) => this.pushes(clip, part);
    const rows = new Map(clips.map((clip) => [clip, this.stoppers(clip.parentElement as BkSequenceTrack, clip.outer)]));
    const rowOf = (clip: BkSequenceClip) => rows.get(clip) ?? [];
    return part === "clip" ? moveRoom(clips, rowOf, this.duration) : trimRoom(part, clips, rowOf, this.duration, this.smallest, pushes);
  }

  private begin(lead: BkSequenceClip, by: Gesture["by"], part: Gesture["part"] = "clip") {
    this.endPreview();
    const clips = this.withClip(lead, part), pushed = this.followers(clips, part);
    this.gesture = { by, part, lead, room: this.roomOf(clips, part), targets: by === "app" ? [] : this.targetsFor(clips, pushed), delta: 0, rows: 0, told: false, clips: clips.map((clip) => this.hold(clip)), pushed };
  }

  /** Whether a clip can go to a track. */
  private takes(track: BkSequenceTrack | undefined, clip: BkSequenceClip) {
    return !!track && (clip.parentElement === track || (!track.locked && !track.ripple && !!clip.kind && track.accept.split(/\s+/).includes(clip.kind)));
  }

  /** Whether the clips can go to a new track: all of them are on one track, and the app renders the result. */
  private canOpen(g: Gesture) {
    return this.newTracks && !this.uncontrolled && g.part === "clip" && !this.leaders(g.clips.map((c) => c.clip)).some((c) => c.outer) && g.clips.every((c) => c.track === g.clips[0].track);
  }

  /** The distance nearest to `by` that the clips can have `rows` tracks away. Undefined when they cannot go there. */
  private placed(g: Gesture, by: number, rows: number): number | undefined {
    if (!rows) return tidy(clamp(by, g.room.min, g.room.max));
    const clips = this.leaders(g.clips.map((c) => c.clip));
    // A part of a clip leaves its track only with that clip.
    if (clips.some((clip) => clip.outer)) return undefined;
    if (rows % 1) return this.canOpen(g) ? placeOn(clips, () => [], by, this.duration, Infinity) : undefined;
    const goal = new Map(clips.map((clip) => [clip, this.tracks[this.rowOf(clip) + rows]]));
    if ([...goal].some(([clip, track]) => !this.takes(track, clip))) return undefined;
    const taken = new Map([...new Set(goal.values())].map((track) => [track, this.stoppers(track)]));
    // The pointer stays over the clip: a place further away is no place.
    return placeOn(clips, (clip) => taken.get(goal.get(clip)!)!, by, this.duration, g.by === "pointer" ? g.lead.end - g.lead.start : Infinity);
  }

  /** Moves the preview of the clips, or of their edge, by a distance and a number of tracks, as far as there is room. False when the clips cannot go to these tracks. */
  private propose(by: number, rows = this.gesture!.rows): boolean {
    const g = this.gesture!, delta = this.placed(g, by, rows);
    if (delta === undefined) return false;
    if (delta === g.delta && rows === g.rows) return true;
    g.delta = delta;
    g.rows = rows;
    this.paint(g);
    this.previewFrame ||= requestAnimationFrame(() => {
      this.previewFrame = 0;
      g.told = true;
      emitDetail<SequencePreview | null>(this, "preview", { ...(g.part === "clip" ? { type: "move" } : { type: "trim", edge: g.part }), clips: this.changes(g), ...this.shifted(g) });
    });
    return true;
  }

  private changes(g: Gesture): SequenceClipChange[] {
    return g.clips.map(({ clip, track, start, end }) => {
      const now = this.pushes(clip, g.part) ? { start, end: tidy(end + this.growth(g)) } : { start: g.part === "end" ? start : tidy(start + g.delta), end: g.part === "start" ? end : tidy(end + g.delta) };
      return { clip, ...now, track: this.tracks[this.tracks.indexOf(track) + g.rows] ?? track, oldStart: start, oldEnd: end, oldTrack: track, ...(g.part !== "clip" && clip.outer && clip.trimmedFades(now)) };
    });
  }

  /** The clips that shift with the edge, for the detail of an event. Nothing for another change. */
  private shifted(g: Gesture): { shifted?: SequenceClipChange[] } {
    return g.pushed ? { shifted: g.pushed.map(({ clip, track, start, end }) => ({ clip, start: tidy(start + this.growth(g)), end: tidy(end + this.growth(g)), track, oldStart: start, oldEnd: end, oldTrack: track })) } : {};
  }

  /** The axis has room for the clips that shift, and one view more: the content can scroll on during the drag. */
  private stretch(g: Gesture) {
    if (!g.pushed || !(this.unit > 0)) return;
    const end = this.duration + Math.max(0, this.growth(g)), view = this.view / this.unit;
    if (this.stretched >= end + view / 2) return;
    this.stretched = end + view;
    this.renderView();
  }

  private leadOf(g: Gesture, changes: SequenceClipChange[]) { return changes.find((c) => c.clip === g.lead)!; }

  /** Shows the clips and the times at the proposed place. The sequence does not render. */
  private paint(g: Gesture) {
    this.shown = g;
    this.hideGaps(true);
    this.stretch(g);
    const changes = this.changes(g);
    const across = g.rows && g.rows % 1 === 0;
    const boxes = new Map(across ? this.tracks.map((t) => [t, t.getBoundingClientRect()]) : []);
    const targets = new Set(across ? changes.map((c) => c.track) : []), away = new Map(across ? changes.map((c) => [c.oldTrack, c.track]) : []);
    for (const { clip, start, end, track, oldTrack } of changes) {
      const from = boxes.get(oldTrack), to = boxes.get(track);
      clip.setSequencePreview({ start, end, unit: this.unit, inRow: this.pushes(clip, g.part), ...(g.part === "start" && this.pushes(clip, g.part) && { slip: this.growth(g) }), ...(from && to && { down: to.top - from.top, below: from.bottom - to.bottom }) });
    }
    for (const { clip, start, end } of this.shifted(g).shifted ?? []) clip.setSequencePreview({ start, end, inRow: true });
    this.syncNear();
    if (across) setHostVars(this, { "--_bk-sequence-cut": `${this.left - this.inset}px` });
    for (const track of this.tracks) track.setSequenceDrag({ target: targets.has(track), away: away.get(track)?.pinned ? "over" : away.has(track) ? "beside" : undefined });
    const { start, end } = this.leadOf(g, changes);
    this.showGap(g.rows % 1 ? this.rowOf(g.lead) + g.rows : undefined, Math.min(...changes.map((c) => c.start)), Math.max(...changes.map((c) => c.end)));
    this.writeTimes(g, `${this.write(start, this.smallest)} – ${this.write(end, this.smallest)}`);
  }

  /** Writes a text into the ruler at the clip that changes. */
  private writeTimes(g: Gesture, text: string) {
    const { start, end } = this.leadOf(g, this.changes(g));
    this.writeTimesAt(text, g.part === "end" ? end : start);
  }

  private writeTimesAt(text: string, time: number) {
    const times = this.$(".times")!;
    times.textContent = text;
    // The text stays in view with a clip that is longer than the view.
    const last = this.left + this.view - (text.length + 2) * this.digit;
    times.style.setProperty("--_bk-sequence-at", `${Math.max(this.left + this.head, Math.min(this.x(time), last))}px`);
  }

  /** The app changed something during a gesture: other clips give new limits. A change of the clips themselves ends the gesture. */
  private checkGesture() {
    const g = this.gesture;
    if (!g) return;
    const all = new Set(this.allClips());
    const leaders = new Set(this.leaders(g.clips.map((c) => c.clip)));
    if (g.clips.some(({ clip, track, start, end }) => !all.has(clip) || clip.parentElement !== track || clip.start !== start || clip.end !== end || (leaders.has(clip) && !this.canChange(clip, g.part)))) {
      g.broken = true;
      this.cancel();
      return;
    }
    const clips = g.clips.map((c) => c.clip);
    g.room = this.roomOf(clips, g.part);
    const pushed = this.followers(clips, g.part), still = new Set(pushed?.map((c) => c.clip));
    for (const { clip } of g.pushed ?? []) if (!still.has(clip)) clip.setSequencePreview?.(undefined);
    g.pushed = pushed;
    if (g.by !== "app") g.targets = this.targetsFor(clips, pushed);
    if (!this.propose(g.delta)) this.propose(g.delta, 0);
    if (this.shown === g) this.paint(g);
  }

  private nameOf(clip: BkSequenceClip) { return clip.label || this.i18n.t("sequenceClip"); }

  /** Announces a gesture: the clip that leads it, the number of clips, and times (default: those of the data). */
  private tell(g: Gesture, key: "sequencePickedUp" | "sequencePickedUpEnd" | "sequenceMoved" | "sequenceMovedTrack" | "sequenceMovedNew" | "sequenceTrimmed" | "sequenceStays" | "sequenceCancelled" | "sequenceInterrupted", changes?: SequenceClipChange[]) {
    const { start, end, track } = changes ? this.leadOf(g, changes) : g.clips.find((c) => c.clip === g.lead)!;
    announce(this.i18n.t(key, { count: this.leaders(g.clips.map((c) => c.clip)).length, item: this.nameOf(g.lead), from: this.inWords(start), to: this.inWords(end), track: track.label }), { source: this });
  }

  /** The limit of a clip (`earliest`, `latest`) where the clips are, on the side where they go. */
  private limitAt(g: Gesture, by: number) {
    if (!by || g.part === (by < 0 ? "end" : "start")) return undefined;
    const pushes = (clip: BkSequenceClip) => this.pushes(clip, g.part);
    const leaders = this.leaders(g.clips.map((c) => c.clip));
    const limits = this.changes(g).filter((c) => leaders.includes(c.clip)).flatMap(({ clip, start, end }) => (pushes(clip) ? [[clip.latest, end]] : by < 0 ? [[clip.earliest, start], [clip.outer?.start, start]] : [[clip.latest, end], [clip.outer?.end, end]]));
    return limits.find(([limit, at]) => limit !== undefined && limit > 0 && (g.pushed || limit < this.duration) && Math.abs(limit - at!) < 1e-9)?.[0];
  }

  /** What stops the clips when they go further to one side. */
  private stopText(g: Gesture, by: number) {
    if (g.part === (by < 0 ? "end" : "start")) return this.i18n.t("sequenceStopsShortest");
    if (by < 0 ? g.room.spentBefore : g.room.spentAfter) return this.i18n.t("sequenceStopsMaterial");
    let clip = by < 0 ? g.room.before : g.room.after;
    if (g.rows % 1) clip = undefined;
    else if (g.rows) {
      const moving = new Set(g.clips.map((c) => c.clip));
      clip = this.changes(g).flatMap(({ track, start, end }) => track.clips.filter((c) => !moving.has(c) && Math.abs(by < 0 ? c.end - start : c.start - end) < 1e-9))[0];
    }
    if (!clip && this.limitAt(g, by) !== undefined) {
      const outer = this.changes(g).find(({ clip: c, start, end }) => c.outer && Math.abs(by < 0 ? c.outer.start - start : c.outer.end - end) < 1e-9)?.clip.outer;
      return outer && !g.clips.some((c) => c.clip === outer) ? this.i18n.t("sequenceStopsAt", { item: this.nameOf(outer) }) : this.i18n.t("sequenceStopsLimit");
    }
    return clip ? this.i18n.t("sequenceStopsAt", { item: this.nameOf(clip) }) : this.i18n.t(by < 0 ? "sequenceStopsStart" : "sequenceStopsEnd");
  }

  private pickUp(clip: BkSequenceClip) {
    const ripple = this.ripples(clip);
    this.begin(clip, "keys", ripple ? "end" : "clip");
    this.paint(this.gesture!);
    this.tell(this.gesture!, ripple ? "sequencePickedUpEnd" : "sequencePickedUp");
  }

  /** A key while clips are picked up. Keys without a meaning here stay with the app, for example Space to play. */
  private onGestureKey(e: KeyboardEvent, g: Gesture) {
    if (e.key === "Tab") return this.cancel(); // the focus goes on
    const arrow = arrowStep(e, this.rtl), by = arrow ? arrow.x * this.smallest : e.key === "PageUp" ? this.perSecond : e.key === "PageDown" ? -this.perSecond : 0;
    if (!arrow && !by && !["Enter", "Escape", "Home", "End"].includes(e.key)) {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) this.zoomKey(e);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape" || (e.key === "Enter" && !e.repeat)) { this.finish(e.key === "Enter"); return; }
    const mod = e.ctrlKey || e.metaKey;
    if ((!by && !arrow?.y) || (mod && !by)) return;
    const part = arrow?.y ? "clip" : e.shiftKey ? "end" : e.altKey ? "start" : "clip";
    // A text instead of the change. It is in the ruler until the next step.
    const refuse = (text: string) => { announce(text, { source: this }); this.writeTimes(g, text); };
    if (!this.canChange(g.lead, part)) { refuse(this.i18n.t("sequenceOnlyEnd")); return; }
    if (part !== g.part) {
      // One pick-up is one `move` or one `trim`.
      if (g.delta) { refuse(this.i18n.t("sequenceFinishFirst")); return; }
      g.part = part;
      // A trim leaves the parts of the clip where they are.
      for (const { clip } of [...g.clips, ...(g.pushed ?? [])]) clip.setSequencePreview(undefined);
      g.clips = this.withClip(g.lead, part).map((clip) => this.hold(clip));
      g.pushed = this.followers(g.clips.map((c) => c.clip), part);
      g.targets = this.targetsFor(g.clips.map((c) => c.clip), g.pushed);
      g.room = this.roomOf(g.clips.map((c) => c.clip), part);
    }
    if (arrow?.y) { this.changeRow(g, arrow.y); return; }
    const before = g.delta, hit = mod ? nextTarget(this.targetsOf(g), this.edgesOf(g), before, by < 0 ? -1 : 1, this.smallest) : undefined;
    if (mod && !hit && !Number.isFinite(by < 0 ? g.room.min : g.room.max)) { announce(this.i18n.t("sequenceNoTarget"), { source: this }); return; }
    const wanted = mod ? hit?.by ?? by * Infinity : tidy(before + by), reached = this.propose(wanted) && g.delta === hit?.by;
    const { start, end } = this.leadOf(g, this.changes(g)), left = this.left;
    this.show(g.lead, part === "clip" ? { start, end } : part === "end" ? { start: end, end } : { start, end: start });
    if (this.left !== left) { this.paint(g); this.viewChanged(); }
    this.showSnap(reached ? hit!.time : this.limitAt(g, by));
    const target = g.delta === before ? "" : this.i18n.t("sequenceTarget", { from: this.inWords(start), to: this.inWords(end) });
    announce([target, reached && hit!.label ? this.i18n.t("sequenceAt", { item: hit!.label! }) : "", g.delta === wanted ? "" : this.stopText(g, by)].filter(Boolean).join(" "), { source: this });
  }

  /** Moves the clips to the next track up or down that takes them. */
  private changeRow(g: Gesture, way: number) {
    const from = this.rowOf(g.lead), gaps = this.canOpen(g), stride = gaps ? way / 2 : way, edge = gaps ? 0.5 : 0;
    const inside = (row: number) => row >= -edge && row <= this.tracks.length - 1 + edge;
    let rows = g.rows + stride;
    while (inside(from + rows) && this.placed(g, g.delta, rows) === undefined) rows += stride;
    if (!inside(from + rows)) { announce(this.i18n.t("sequenceNoTrack"), { source: this }); return; }
    this.propose(g.delta, rows);
    this.showSnap();
    const { start, end, track } = this.leadOf(g, this.changes(g));
    this.show(g.lead, { start, end }, track);
    this.paint(g);
    announce(rows % 1 ? `${this.gapText(from + rows)} ${this.i18n.t("sequenceTarget", { from: this.inWords(start), to: this.inWords(end) })}`
      : this.i18n.t("sequenceOnTrack", { track: track.label, from: this.inWords(start), to: this.inWords(end) }), { source: this });
  }

  /** The gap for a new track, as the `newTrack` of an event. */
  private newTrackAt(gap: number): SequenceNewTrack { return { before: this.tracks[gap + 0.5] ?? null }; }

  /** The gap in words: "New track above Words." */
  private gapText(gap: number) {
    const { before } = this.newTrackAt(gap), last = this.tracks.at(-1);
    return before ? this.i18n.t("sequenceNewTrackAbove", { track: before.label }) : last ? this.i18n.t("sequenceNewTrackBelow", { track: last.label }) : this.i18n.t("sequenceNewTrack");
  }

  /** Shows the line of a gap, or hides it. */
  private showGap(gap?: number, start = 0, end = 0) {
    const line = this.$(".new-track")!;
    line.classList.toggle("shown", gap !== undefined);
    if (gap === undefined) return;
    const above = this.tracks[gap - 0.5], below = this.tracks[gap + 0.5];
    const y = above ? above.getBoundingClientRect().bottom : below ? below.getBoundingClientRect().top : this.$(".ruler")!.getBoundingClientRect().bottom;
    const x = this.x(start);
    for (const [name, value] of Object.entries({ top: y - this.$(".content")!.getBoundingClientRect().top, at: x, span: this.x(end) - x })) line.style.setProperty(`--_bk-sequence-${name}`, `${value}px`);
  }

  /** New items from outside: a drag of the browser, or a pick-up. */
  private readonly inserting = new SequenceInsert({
    tracks: () => this.tracks, newTracks: () => this.newTracks, step: () => this.smallest, second: () => this.perSecond, rtl: () => this.rtl,
    reach: () => (this.snap === "off" || !(this.unit > 0) ? 0 : this.reach / this.unit),
    targets: () => [...(this.playing ? [] : [{ time: this.time }]), ...this.targets()],
    border: () => (this.unit > 0 ? (3 * this.reach) / this.unit : 0),
    single: (clip) => !this.groupOf(clip),
    show: (place, items, held) => this.paintInsert(place, items, held),
  });
  /** The clip that shows that a new item replaces it. */
  private replaced: BkSequenceClip | undefined;
  /** What had the focus before a pick-up. */
  private opener: HTMLElement | undefined;
  /** The drag over the sequence: where it came in, and where it is. */
  private over: { box: DOMRect; at: number; y: number; x: number; clientY: number; free: boolean; raf: number; seen: number } | undefined;

  private paintInsert(place: Arranged | undefined, items: readonly SequenceNewItem[], held: boolean) {
    if (!this.hasUpdated) return;
    this.hideGaps(!!items.length);
    const label = (item: SequenceNewItem) => item.label || this.i18n.t("sequenceInsertHere");
    if (this.replaced !== place?.clip) this.replaced?.setSequenceTarget?.(undefined);
    this.replaced = place?.clip;
    this.replaced?.setSequenceTarget?.({ label: items[0].label ?? "", held });
    for (const track of this.tracks) {
      const places = (place && !place.clip ? place.places : []).filter((p) => p.track === track).map(({ item, start, end }) => ({ label: label(item), start: start / this.basis, end: (end ?? start + 5 * this.perSecond) / this.basis, held }));
      track.setSequenceDrag?.({ places, target: !!places.length });
    }
    this.$(".scroller")!.classList.toggle("refused", !place && !!items.length);
    this.showGap(place?.gap, place?.start, place?.end);
    this.showSnap(place?.target);
    if (!place) {
      this.$(".times")!.textContent = "";
      if (this.stretched) { this.stretched = 0; this.renderView(); }
      return;
    }
    const known = place.places.every((p) => p.end !== undefined);
    this.writeTimesAt(known ? `${this.write(place.start, this.smallest)} – ${this.write(place.end, this.smallest)}` : this.write(place.start, this.smallest), place.start);
    // The place can be after the duration: the axis has room for it.
    if (place.end > Math.max(this.duration, this.stretched) && this.unit > 0) {
      this.stretched = place.end + this.view / this.unit / 2;
      this.renderView();
    }
  }

  private itemsText(items: readonly SequenceNewItem[]) { return { count: items.length, item: items[0]?.label || this.i18n.t("sequenceClip") }; }

  /** The place of the first item in words. */
  private placeText({ places: [{ track, start, end }], gap }: Arranged) {
    const times = { from: this.inWords(start), to: this.inWords(end ?? start) };
    return track ? this.i18n.t("sequenceOnTrack", { track: track.label, ...times }) : `${this.gapText(gap!)} ${this.i18n.t("sequenceTarget", times)}`;
  }

  /** Asks the app to add the items. */
  private insert(place: Arranged, time: number, transfer?: DataTransfer) {
    const items = place.places, { track, start } = items[0];
    if (!emitDetail<SequenceInsertDetail>(this, "insert", { items, time, ...(place.gap !== undefined && { newTrack: this.newTrackAt(place.gap) }), ...(transfer && { transfer }) }, true)) return false;
    announce(this.i18n.t(track ? "sequenceInserted" : "sequenceInsertedNew", { ...this.itemsText(items.map((p) => p.item)), from: this.inWords(start), track: track?.label ?? "" }), { source: this });
    return true;
  }

  /** Asks the app to replace a clip. */
  private replace(item: SequenceNewItem, clip: BkSequenceClip, transfer?: DataTransfer) {
    const names = { item: clip.label || this.i18n.t("sequenceClip"), by: this.itemsText([item]).item };
    if (emitDetail<SequenceReplaceDetail>(this, "replace", { item, clip, ...(transfer && { transfer }) }, true)) announce(this.i18n.t("sequenceReplaced", names), { source: this });
  }

  private commitInsert(transfer?: DataTransfer) {
    const { place, time, by } = this.inserting;
    if (place?.clip) this.replace(place.places[0].item, place.clip, transfer);
    else if (place) this.insert(place, by === "keys" ? place.start : time, transfer);
    this.stopInsert(!place);
  }

  /** Ends a drag from outside or a pick-up. */
  private stopInsert(cancelled: boolean) {
    const { by, items } = this.inserting, { opener } = this;
    if (!by) return;
    if (this.over) cancelAnimationFrame(this.over.raf);
    this.over = this.opener = undefined;
    const focused = !!this.$(".holder:focus");
    this.inserting.end();
    this.requestUpdate();
    if (by !== "keys") return;
    if (cancelled) announce(this.i18n.t("sequenceInsertCancelled", this.itemsText(items)), { source: this });
    if (focused && opener?.isConnected) opener.focus({ preventScroll: true });
  }

  private onHolderKeydown(e: KeyboardEvent) {
    const { inserting } = this, result = inserting.key(e);
    if (!result) {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) this.zoomKey(e);
      return;
    }
    if (e.key !== "Tab") e.preventDefault();
    e.stopPropagation();
    if (result === "insert") this.commitInsert();
    else if (result === "cancel") this.stopInsert(true);
    else if (result === "none") announce(this.i18n.t("sequenceReplaceNone"), { source: this });
    else if (result === "stuck") announce(this.i18n.t(e.key.startsWith("Page") || !["ArrowUp", "ArrowDown"].includes(e.key) ? "sequenceNoPlace" : "sequenceNoTrack"), { source: this });
    else {
      this.showPlace();
      const { start, end, clip } = inserting.place!;
      announce(clip ? this.i18n.t("sequenceReplaceHere", { item: clip.label || this.i18n.t("sequenceClip"), from: this.inWords(start), to: this.inWords(end) }) : result === "row" ? this.placeText(inserting.place!) : this.i18n.t("sequenceTarget", { from: this.inWords(start), to: this.inWords(end) }), { source: this });
    }
  }

  /** Scrolls to the place of the picked-up items. */
  private showPlace() {
    const { place } = this.inserting;
    if (!place) return;
    if (this.isUpdatePending) this.performUpdate(); // the longer axis
    const from = this.x(place.start) - this.inset - this.head, to = this.x(place.end) + this.inset - this.view, left = this.left;
    if (from < this.left || to - from > 0) this.scrollView(from);
    else if (to > this.left) this.scrollView(to);
    place.places[0].track?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (this.left !== left) this.viewChanged();
  }

  /** What a drag brings. The app does not know every drag. */
  private bring(e: DragEvent) { return (this.incoming && e.dataTransfer && this.duration >= 0 && this.unit > 0 && this.incoming(e.dataTransfer)) || []; }

  private onDragover(e: DragEvent) {
    if (!this.over) {
      const items = this.bring(e);
      if (!items.length) return;
      this.cancel();
      const box = this.$(".scroller")!.getBoundingClientRect();
      this.inserting.start(items, "drag");
      this.over = { box, at: 0, x: e.clientX, y: e.clientY, clientY: e.clientY, free: false, raf: 0, seen: 0 };
      this.over.at = this.overAt();
      window.addEventListener("dragend", this.leave, { once: true, capture: true });
      const loop = () => {
        if (!this.over) return;
        // A drag that left through a frame or ended by Escape sends nothing more.
        if (performance.now() - this.over.seen > STALE_MS) { this.stopInsert(true); return; }
        this.moveOver();
        this.over.raf = requestAnimationFrame(loop);
      };
      this.over.raf = requestAnimationFrame(loop);
    }
    Object.assign(this.over, { x: e.clientX, clientY: e.clientY, free: e.altKey, seen: performance.now() });
    if (e.type === "dragenter") this.moveOver();
    e.preventDefault();
    const allowed = e.dataTransfer!.effectAllowed;
    e.dataTransfer!.dropEffect = !this.inserting.place ? "none" : /copy|all|uninitialized/i.test(allowed) ? "copy" : /move/i.test(allowed) ? "move" : "link";
  }

  private overAt() { const { box, x } = this.over!; return this.rtl ? box.right - x : x - box.left; }

  /** One frame of a drag from outside. The content scrolls near an edge, to the side where the user drags. */
  private moveOver() {
    const over = this.over!, at = this.overAt(), left = this.left;
    const speed = at > over.at ? edgeSpeed(this.view - at) : at < over.at ? -edgeSpeed(at - this.head) : 0;
    if (speed) this.scrollView(left + speed);
    if (this.left !== left) this.viewChanged();
    this.inserting.point(this.rowAt(over.clientY, over, this.newTracks), this.timeOf(Math.max(at, this.head)), over.free, true);
  }

  private onDragleave(e: DragEvent) {
    if (!this.over) return;
    const { left, right, top, bottom } = this.over.box;
    // The event also fires between two elements inside.
    if (e.clientX <= left || e.clientX >= right || e.clientY <= top || e.clientY >= bottom) this.stopInsert(true);
  }

  private leave = () => { if (this.over) this.stopInsert(true); };

  private onDrop(e: DragEvent) {
    if (!this.over) return;
    e.preventDefault();
    Object.assign(this.over, { x: e.clientX, clientY: e.clientY });
    // Only now the names and the number of files are known for sure.
    const items = this.bring(e);
    if (items.length) this.inserting.items = items;
    this.moveOver();
    this.commitInsert(e.dataTransfer!);
  }

  private onFocusout() {
    if (this.gesture?.by === "keys") this.cancel();
  }

  /** Ends a gesture. A drop at another time fires `move` or `trim`. True when the app accepted it. */
  private finish(commit: boolean): boolean {
    const g = this.gesture;
    this.gesture = undefined;
    this.showSnap();
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = 0;
    if (!g) return false;
    const clips = this.changes(g), changed = g.delta !== 0 || g.rows !== 0, focused = this.contains(document.activeElement);
    const opened = g.rows % 1 ? this.newTrackAt(this.rowOf(g.lead) + g.rows) : undefined;
    const accepted = commit && changed && (g.part === "clip"
      ? emitDetail<SequenceMoveDetail>(this, "move", { clips, ...(opened && { newTrack: opened }) }, true)
      : emitDetail<SequenceTrimDetail>(this, "trim", { edge: g.part, clips, ...this.shifted(g) }, true));
    // A pointer that changes nothing says nothing.
    if (g.broken) this.tell(g, "sequenceInterrupted");
    else if (accepted) this.tell(g, opened ? "sequenceMovedNew" : g.rows ? "sequenceMovedTrack" : g.part === "clip" ? "sequenceMoved" : "sequenceTrimmed", clips);
    else if (commit ? g.by !== "pointer" || changed : g.by === "keys") this.tell(g, commit ? "sequenceStays" : "sequenceCancelled");
    if (!accepted) {
      this.endPreview();
      return false;
    }
    if (this.uncontrolled) for (const { clip, start, end, track, oldTrack, fadeIn = clip.fadeIn, fadeOut = clip.fadeOut } of clips) {
      Object.assign(clip, { start, end, fadeIn, fadeOut });
      if (track !== oldTrack) track.append(clip);
    }
    if (this.uncontrolled) for (const { clip, start, end } of this.shifted(g).shifted ?? []) Object.assign(clip, { start, end });
    if (this.uncontrolled && g.pushed) this.duration = Math.max(this.duration, ...[...g.clips, ...g.pushed].map((c) => c.clip.end));
    // The app renders its new data before the next frame. So the clips do not jump back in between.
    this.shownFrame = requestAnimationFrame(() => {
      this.endPreview();
      // On another track the clip can be a new element, or the browser took the focus away.
      if (g.rows && focused && !this.contains(document.activeElement)) this.allClips().find((c) => c === g.lead || (c.value && c.value === g.lead.value))?.focus({ preventScroll: true, focusVisible: g.by === "keys" } as FocusOptions);
    });
    return true;
  }

  private endPreview() {
    const g = this.shown;
    cancelAnimationFrame(this.shownFrame);
    this.shown = undefined;
    if (!g) return;
    for (const { clip } of [...g.clips, ...(g.pushed ?? [])]) clip.setSequencePreview?.(undefined);
    this.syncNear();
    if (this.stretched) { this.stretched = 0; this.renderView(); }
    this.hideGaps(false);
    for (const track of this.tracks) track.setSequenceDrag({});
    this.showGap();
    this.$(".times")!.textContent = "";
    if (g.told) emitDetail<SequencePreview | null>(this, "preview", null);
  }

  private menuFor: { clip: BkSequenceClip; edge: "start" | "end" } | undefined;

  /** The steps of an edge: what a drag does, with single clicks. */
  private edgeMenu() {
    if (!this.menuFor) return nothing;
    const { clip, edge } = this.menuFor, t = (key: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(key);
    if (!clip.isConnected || !this.canChange(clip, edge)) return nothing;
    const { min, max } = this.roomOf(this.withClip(clip, edge), edge), step = this.smallest, second = this.perSecond;
    const to = roundToStep(this.time, step), away = to - clip[edge];
    const [earlier, later, muchEarlier, muchLater] = this.rtl
      ? ["chevron-right", "chevron-left", "keyboard-double-arrow-right", "keyboard-double-arrow-left"]
      : ["chevron-left", "chevron-right", "keyboard-double-arrow-left", "keyboard-double-arrow-right"];
    const by = (key: string, icon: string, label: string, distance: number): HandleAction => ({ key, icon, label, disabled: distance < 0 ? min >= 0 : max <= 0, run: () => this.change(edge, { by: distance }, clip) });
    return handleMenu(this.i18n.t(edge === "start" ? "sequenceEdgeStart" : "sequenceEdgeEnd", { item: this.nameOf(clip) }), [
      by("step-earlier", earlier, t("sequenceStepEarlier"), -step), by("step-later", later, t("sequenceStepLater"), step),
      by("second-earlier", muchEarlier, t("sequenceSecondEarlier"), -second), by("second-later", muchLater, t("sequenceSecondLater"), second),
      { key: "position", icon: "horizontal-align-center", label: t("sequenceToPosition"), divider: true, disabled: !away || away < min || away > max, run: () => this.change(edge, { to }, clip) },
    ]);
  }

  private onFocusin(e: Event) {
    const clip = this.clipOf(e);
    this.aim = undefined;
    if (!clip || clip === this.active) return;
    for (const one of [this.active, clip]) if (one) this.staleRows.add(one.parentElement);
    this.active = clip;
    this.renderView();
  }

  /** The controls in the head of a track, in their order. */
  private controls(track: BkSequenceTrack) {
    return ([...track.querySelectorAll<HTMLElement>(":scope > :is([slot=heading], [slot=actions])")]).filter((el) => !el.matches(":disabled, [disabled], [hidden]") && el.checkVisibility());
  }

  private onTracksKeydown(e: KeyboardEvent) {
    if (e.defaultPrevented) return;
    if (this.gesture) {
      // While the pointer drags clips, the keys do not move the focus.
      if (this.gesture.by === "keys") this.onGestureKey(e, this.gesture);
      return;
    }
    const clip = this.clipOf(e), forward = e.key === (this.rtl ? "ArrowLeft" : "ArrowRight"), back = e.key === (this.rtl ? "ArrowRight" : "ArrowLeft");
    if (!clip) {
      // In a head, the arrows go from control to control and to the first clip. A text field keeps its keys.
      if ((!forward && !back) || isEditableEvent(e)) return;
      const track = (e.target as Element).closest<BkSequenceTrack>("bk-sequence-track"), controls = track ? this.controls(track) : [];
      const at = controls.findIndex((el) => el.contains(e.target as Node));
      const next = at < 0 ? undefined : forward ? controls[at + 1] ?? track!.clips[0] : controls[at - 1];
      if (at >= 0) e.preventDefault();
      next?.focus();
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    // A control of the app in the clip keeps its keys.
    if (e.altKey || e.target !== clip) return;
    const group = this.groupOf(clip);
    if (e.key === "Enter" && !mod && !e.shiftKey && group) {
      e.preventDefault();
      if (!e.repeat) this.open(group);
      return;
    }
    if (e.key === "Enter" && !mod && !e.shiftKey && this.canMove(clip)) {
      e.preventDefault();
      if (!e.repeat) this.pickUp(clip);
      return;
    }
    if (mod && e.key.toLowerCase() === "a") {
      e.preventDefault();
      this.choose(this.allClips());
      return;
    }
    // Space alone stays free: in an editor it plays.
    if (e.key === " " && e.shiftKey && !mod) {
      e.preventDefault();
      this.toggle(clip);
      return;
    }
    const track = clip.parentElement as BkSequenceTrack, row = this.shownClips(track), all = this.tracks.flatMap((t) => this.shownClips(t)), at = row.indexOf(clip);
    let next: BkSequenceClip | undefined, aim: number | undefined;
    if (forward) next = row[at + 1];
    else if (back) {
      if (!at && !e.shiftKey && !mod) {
        e.preventDefault();
        this.controls(track).at(-1)?.focus();
        return;
      }
      next = row[at - 1];
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const down = e.key === "ArrowDown", index = this.tracks.indexOf(track);
      const others = down ? this.tracks.slice(index + 1) : this.tracks.slice(0, index).reverse();
      const time = aim = this.aim ?? (this.spanOf(clip).start + this.spanOf(clip).end) / 2;
      const distance = (c: BkSequenceClip) => { const { start, end } = this.spanOf(c); return time < start ? start - time : time >= end ? time - end + 1e-9 : 0; };
      const other = others.find((t) => t.clips.length);
      next = other && this.shownClips(other).reduce((best, c) => (distance(c) < distance(best) ? c : best));
    } else if (e.key === "Home") next = mod ? all[0] : row[0];
    else if (e.key === "End") next = (mod ? all : row).at(-1);
    else {
      if (!mod && !e.shiftKey || e.key === "+") this.zoomKey(e);
      return;
    }
    e.preventDefault();
    if (!next) return;
    next.focus({ preventScroll: true });
    this.aim = aim;
    const left = this.left;
    this.show(next);
    if (this.left !== left) this.viewChanged();
    if (e.shiftKey) {
      this.origin ??= clip;
      this.extend(next);
    } else if (!mod || e.key === "Home" || e.key === "End") {
      this.origin = next;
      this.choose([next], next);
    }
  }

  private onPointerdown(e: PointerEvent) {
    if (e.button !== 0 || !(this.duration > 0) || this.dragging || (e.target as Element).classList.contains("corner")) return;
    e.preventDefault(); // no text selection
    const handle = this.$(".handle")!, ruler = e.currentTarget as HTMLElement;
    handle.focus({ preventScroll: true });
    const before = this.time;
    // The box of the view does not move during a drag.
    const box = this.$(".scroller")!.getBoundingClientRect(), rtl = this.rtl;
    const at = (clientX: number) => (rtl ? box.right - clientX : clientX - box.left);
    // A press on the handle does not move it. The drag keeps the distance of the pointer from the line.
    const grab = e.composedPath().includes(handle) ? at(e.clientX) - (this.x(before) - this.left) : 0;
    let x = at(e.clientX) - grab, raf = 0, moved = false;
    this.dragging = true;
    ruler.classList.add("dragging");
    const seek = () => { if (this.seek(this.timeOf(clamp(x, this.head, this.view)))) moved = true; };
    // Outside the view the content scrolls, faster with the distance.
    const scroll = () => {
      raf = 0;
      const out = x < this.head ? x - this.head : x > this.view ? x - this.view : 0;
      if (!out) return;
      const left = this.left;
      this.scrollView(left + clamp(out / 4, -this.view / 8, this.view / 8));
      if (this.left === left) return;
      this.viewChanged();
      seek();
      raf = requestAnimationFrame(scroll);
    };
    if (!e.composedPath().includes(handle)) seek();
    followPointer(e, ruler, (clientX) => {
      x = at(clientX) - grab;
      seek();
      raf ||= requestAnimationFrame(scroll);
    }, (cancelled) => {
      cancelAnimationFrame(raf);
      this.dragging = false;
      ruler.classList.remove("dragging");
      if (cancelled && this.time !== before) {
        this.currentTime = before;
        this.move(true);
        this.dispatchEvent(new Event("seeking"));
      }
      if (moved) this.dispatchEvent(new Event("seeked"));
    });
  }

  private onScroll() {
    const left = this.scrolled = Math.abs(this.$(".scroller")!.scrollLeft);
    // The element scrolled itself, or the scroll is vertical.
    if (Math.abs(left - this.left) < 1) return;
    this.left = left;
    this.cover();
    this.redraw();
    if (this.gesture) this.paint(this.gesture);
    this.viewChanged();
  }

  private onWheel(e: WheelEvent) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    this.zoomBy(Math.exp(-clamp(px, -200, 200) * 0.002), this.viewX(e.clientX));
  }

  /** The visible part of the ruler and one view on each side. */
  private ruler() {
    const { unit, view } = this;
    if (!(unit > 0) || !(view > 0) || !(this.duration > 0)) return nothing;
    const from = Math.max(0, this.left - view), to = Math.min(this.width, this.left + 2 * view);
    this.drawn = { from, to };
    const fitting = (text: string) => ((text.length + 2) * this.digit) / unit;
    const pick = (width: number) => rulerTicks(this.perSecond, this.smallest, width, TICK_ROOM / unit);
    let ticks = pick(fitting(this.write(this.duration, Infinity)));
    // Parts of a second have a longer text.
    if (ticks.major < countedRate(this.perSecond)) ticks = pick(fitting(this.write(this.duration, ticks.major)));
    const { major, minor } = ticks;
    const each = Math.round(major / minor);
    const start = Math.round(from);
    const labels = [];
    let d = "";
    for (let i = Math.max(0, Math.floor((from - this.start) / unit / minor)); ; i++) {
      const time = roundToStep(i * minor, minor);
      const x = this.x(time);
      if (time > Math.max(this.duration, this.stretched) + 1e-9 || x > to) break;
      const labelled = i % each === 0;
      // Half a px: a line of one px then fills one px.
      d += `M${x - start + 0.5} ${labelled ? 0 : 5}V10`;
      if (labelled) labels.push(html`<span class="label" part="tick-label" style=${styleMap({ "--_bk-sequence-at": `${x}px` })}>${this.write(time, major)}</span>`);
    }
    return html`${labels}<svg viewBox="0 0 ${Math.max(1, Math.round(to - from))} 10" preserveAspectRatio="none" style=${styleMap({ "--_bk-sequence-at": `${start}px`, "--_bk-sequence-span": `${Math.max(1, Math.round(to - from))}px` })}><path d=${d}></path></svg>`;
  }

  /** The marks near the view. A label has the room up to the next label. */
  private drawnMarks() {
    const { unit, view, drawn } = this;
    if (!this.marks.length || !(unit > 0) || !(view > 0)) return { labels: nothing, lines: nothing };
    const marks = this.marks.filter((m) => m.from >= 0 && m.from <= this.duration).sort((a, b) => a.from - b.from), named = marks.filter((m) => m.label);
    const near = (from: number, to: number) => to >= drawn.from && from <= drawn.to;
    const labels = named.map((m, i) => {
      const from = this.x(m.from), to = this.x(Math.min(m.to ?? named[i + 1]?.from ?? this.duration, this.duration));
      return near(from, to) ? html`<span class="mark ${m.tone ?? "neutral"} ${m.to === undefined ? "" : "part"}" part="mark" style=${styleMap({ "--_bk-sequence-at": `${from}px`, "--_bk-sequence-span": `${Math.max(1, to - from)}px` })}><span>${m.label}</span></span>` : nothing;
    });
    let last = -Infinity;
    const lines = marks.map((m) => {
      const x = this.x(m.from);
      if (!near(x, x) || (!m.label && x - last < TICK_ROOM)) return nothing;
      last = x;
      return html`<span class="line ${m.tone ?? "neutral"} ${m.label ? "" : "unnamed"}" part="mark-line" style=${styleMap({ "--_bk-sequence-at": `${x}px` })}></span>`;
    });
    return { labels, lines };
  }

  render() {
    const ruler = this.ruler(), marks = this.drawnMarks();
    const held = this.inserting.by === "keys" ? this.itemsText(this.inserting.items) : undefined;
    return html`<div class="scroller" part="scroller" role="group" aria-label=${this.label || this.i18n.t("sequence")} @dragenter=${this.onDragover} @dragover=${this.onDragover} @dragleave=${this.onDragleave} @drop=${this.onDrop} @scroll=${this.onScroll} @wheel=${this.onWheel}
      @touchstart=${this.onTouchstart} @touchmove=${this.onTouchmove} @touchend=${this.onTouchend} @touchcancel=${this.onTouchend}>
      <span class="probes" aria-hidden="true"><span class="probe"></span><span class="probe wide"></span><span class="probe narrow"></span><span class="probe reach"></span><span class="probe gather"></span></span>
      <div class="content">
        <div class="ruler" part="ruler" @pointerdown=${this.onPointerdown}>
          <div class="ticks" aria-hidden="true">${ruler}</div>
          <div class="marks" aria-hidden="true">${marks.labels}</div>
          <div class="times" part="times" aria-hidden="true"></div>
          <div class="corner"></div>
          <div class="handle" part="handle" role="slider" tabindex="0" data-bk-leaves-space aria-label=${this.i18n.t("sequencePosition")}
            aria-valuemin="0" aria-valuemax=${this.duration} aria-valuenow=${this.time} aria-valuetext=${this.positionText()} @keydown=${this.onKeydown}><span class="knob"></span></div>
        </div>
        <div class="lines" aria-hidden="true">${marks.lines}</div>
        <div class="tracks" role=${this.tracks.length ? "grid" : nothing} aria-label=${this.tracks.length ? this.i18n.t("sequenceTracks") : nothing} aria-multiselectable=${this.tracks.length ? "true" : nothing}
        @pointerdown=${this.onTracksPointerdown} @click=${this.onClick} @dblclick=${this.onDblclick} @focusin=${this.onFocusin} @focusout=${this.onFocusout} @keydown=${this.onTracksKeydown}><slot @slotchange=${() => this.requestUpdate()}></slot></div>
        <span class="position" part="position"></span>
        <span class="snap covered" part="snap-line"></span>
        <span class="new-track" part="new-track"></span>
        <span class="frame" part="frame"></span>
        <span class="cursor"></span>
      </div>
      ${held ? html`<div class="holder" role="application" tabindex="-1" aria-label=${this.i18n.t("sequenceInsert", held)} @keydown=${this.onHolderKeydown} @focusout=${() => this.stopInsert(true)}></div>` : nothing}
    </div>${this.edgeMenu()}`;
  }
}

define("bk-sequence", BkSequence);

declare global {
  interface HTMLElementTagNameMap { "bk-sequence": BkSequence; }
}
