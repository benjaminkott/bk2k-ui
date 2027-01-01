import { LitElement, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type SequenceNewItem, type SequenceNewTrack, type SequencePlace } from "../internal/sequence-insert.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import type { BkSequenceTrack } from "./bk-sequence-track.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/horizontal-align-center.js";
import "../icons/set/keyboard-double-arrow-left.js";
import "../icons/set/keyboard-double-arrow-right.js";
import "#bk/i18n/parts/en/components/bk-sequence.js";
import "#bk/i18n/parts/de/components/bk-sequence.js";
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
export declare class BkSequence extends BkElement {
    static properties: {
        duration: {
            type: NumberConstructor;
        };
        rate: {
            type: NumberConstructor;
        };
        step: {
            type: NumberConstructor;
        };
        currentTime: {
            type: NumberConstructor;
            attribute: string;
            noAccessor: boolean;
        };
        zoom: {
            type: NumberConstructor;
        };
        minZoom: {
            type: NumberConstructor;
            attribute: string;
        };
        maxZoom: {
            type: NumberConstructor;
            attribute: string;
        };
        playing: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        follow: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        format: {
            attribute: boolean;
        };
        selection: {
            attribute: boolean;
        };
        selecting: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        marks: {
            attribute: boolean;
        };
        snap: {};
        gather: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        incoming: {
            attribute: boolean;
        };
        newTracks: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        uncontrolled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
    };
    /** Length of the time axis, in the unit of the app. */
    duration: number;
    /** Units in one second: `1` for seconds (default), `30` for frames at 30 in a second. */
    rate: number;
    /** The smallest change of a time by the user, in units. Default: `1` with a `rate` above 1, else `0.01`. */
    step: number | undefined;
    /** The zoom as a factor. `1` shows one second as wide as `--bk-sequence-second`. */
    zoom: number;
    /** The smallest zoom (default 0.01). */
    minZoom: number;
    /** The largest zoom (default 20). */
    maxZoom: number;
    /** The app plays: the position moves by itself. */
    playing: boolean;
    /** While the app plays, the view follows the position. */
    follow: boolean;
    /** Writes a time for the ruler and for the slider, for example as bars and beats. Default: `formatTimecode()`. */
    format: ((time: number) => string) | undefined;
    /** The `value`s of the selected clips. */
    selection: readonly string[];
    /** A click or a tap adds a clip to the selection or removes it, for a touch screen. */
    selecting: boolean;
    /** Moments and parts with an optional label: beats, chapters. */
    marks: readonly SequenceMark[];
    /** `off`: a dragged clip does not snap. Default: `on`. */
    snap: "on" | "off";
    /** Narrow clips side by side show as one group with their number. */
    gather: boolean;
    /** Tells what a drag from outside brings. An empty array refuses it. Without this function, the sequence takes no drag from outside. */
    incoming: ((transfer: DataTransfer) => readonly SequenceNewItem[]) | undefined;
    /** The user can ask for a new track: with a drop between two tracks, above the first or below the last one. */
    newTracks: boolean;
    /** The element sets the times of the clips itself, for static markup. Without it, the app sets them on `move`. */
    uncontrolled: boolean;
    /** Name for assistive technology. */
    label: string;
    private i18n;
    private time;
    private spoken;
    private frame;
    private viewFrame;
    private dragging;
    /** Lengths in px, from the probe: one second at zoom 1, one digit of the ruler, the space before the time 0. */
    private second;
    private digit;
    private inset;
    /** Width of the heads of the tracks, px. 0 without tracks. */
    private head;
    /** The width of the heads from the tokens, at full width and in a narrow view. */
    private heads;
    /** The distance where a clip snaps, px. */
    private reach;
    /** The width below which a clip goes into a group, px. */
    private least;
    /** Width of the view, px. */
    private view;
    /** Distance of the view from the start of the content, px. */
    private left;
    /** Px for one unit. */
    private unit;
    /** Room for a text of the ruler, px. */
    private room;
    /** The rendered part of the ruler, px. */
    private drawn;
    /** The time that keeps its place in the view at the next change of the zoom. `x` counts from the heads. */
    private anchor;
    /** A call of `fit()` or `zoomTo()` before the element had a size. */
    private zoomLater;
    private ro;
    /** The heights of the pinned tracks, px. The observer keeps them, so an update does not read the layout. */
    private heights;
    private heightRo;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The position, in units. The app can set it on each frame: the element moves the position without a render. */
    get currentTime(): number;
    set currentTime(value: number);
    /** True while the user drags the position. */
    get seeking(): boolean;
    /** Shows the whole duration. */
    fit(): void;
    /** Shows the part between two times as large as possible. */
    zoomTo(from: number, to: number): void;
    /** Scrolls so that a time is in the middle of the view. */
    scrollToTime(time: number): void;
    /** Scrolls a clip into the view. */
    reveal(value: string): void;
    private show;
    /** Stops what the user does now. The clips go back to their times, a frame goes away, and no `move`, `trim` or `select` fires. */
    cancel(): void;
    /**
     * Moves the selected clips by a distance, or so that the first one starts `to` a time, and to another `track`. The limits and the `move` event are
     * those of a drag. True when a clip moved and the app accepted it.
     */
    moveSelection(step: SequenceMoveStep): boolean;
    /**
     * Moves one edge of the selected clips by a distance, or so that the edge of the first one is `to` a time. The limits and the `trim`
     * event are those of the keyboard. True when an edge moved and the app accepted it.
     */
    trimSelection(edge: "start" | "end", step: SequenceStep): boolean;
    /**
     * Puts new items at the nearest free place, as a drop does, and fires `insert`. Without a place in the options, they go to the position, on the first track
     * that accepts them. True when they have a place and the app accepted the event.
     */
    insertItems(items: readonly SequenceNewItem[], { to, track, before }?: SequenceInsertPlace): boolean;
    /**
     * Picks up new items for a button of the app, for example "Add to the film" at a tile. The place shows at the position. The arrow keys move it and Enter inserts, or
     * the user taps a place on a track. The focus is in the sequence until then, and goes back. False when no track accepts the items.
     */
    pickUpItems(items: readonly SequenceNewItem[]): boolean;
    private change;
    /** The time at a horizontal place of the window (`clientX` of a pointer event), inside the duration. */
    timeAt(clientX: number): number;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** In a narrow view the heads show only the icon. */
    private narrow;
    private tracks;
    private pinnedHeight;
    /** The clip with the tab stop. */
    private active;
    /** The clip where a range starts. */
    private origin;
    /** The time that ↑ and ↓ keep on their way through the tracks. */
    private aim;
    /** The group of each clip that is in one. */
    private groups;
    private groupOf;
    /** The clip that shows a clip: itself, or the first one of its group. */
    private shownFor;
    /** The clips that a clip shows: itself, or its group. */
    private membersOf;
    private spanOf;
    /** The clips of a track without those that are hidden in a group. */
    private shownClips;
    /** Finds the groups at this zoom. A group that did not change stays the same object. */
    private findGroups;
    /** Zooms in so that the clips of a group are single again, and shows the first ones. */
    private open;
    /** All clips, from the first track to the last, each in the order of the time. */
    private allClips;
    private findTracks;
    /** The next update gives each track and each clip its state. */
    private staleAll;
    /** The tracks whose clips get their state in the next update. */
    private staleRows;
    /** The words of the times of each clip. */
    private words;
    /** An update without a property can have each reason, for example another language. */
    requestUpdate(...args: Parameters<LitElement["requestUpdate"]>): void;
    /** Renders the view again. The tracks and the clips keep their state. */
    private renderView;
    /** A track calls it when it changes, or when one of its clips or gaps does. The next update gives this track and its clips their state. @internal */
    itemChanged(track: Element | null, own?: boolean): void;
    /** The tracks as they are now, also before the next update. */
    private syncTracks;
    private $;
    private get rtl();
    private get perSecond();
    private get smallest();
    private get length();
    /** The end of the axis while clips that shift need more than the duration. 0 without such a change. */
    private stretched;
    /** The width of the lanes in units. The places of the clips are parts of it. */
    private get basis();
    /** Width of the content: the space before the time 0, the axis, and room for the last text of the ruler. */
    private get width();
    /** The place of the time 0 in the content: after the heads and a small space, px. */
    private get start();
    private inside;
    /** The place of a time in the content, in whole px. */
    private x;
    /** The time at a place of the view, not limited to the duration. */
    private timeOf;
    /** A `clientX` as a distance from the start of the view. */
    private viewX;
    private observe;
    private measure;
    protected willUpdate(changed: PropertyValues): void;
    /** What keeps its place at a change of the zoom: the position, or the middle of the view when the position is out of view. */
    private still;
    protected firstUpdated(): void;
    protected updated(changed: PropertyValues): void;
    /** Gives the tracks and the clips what depends on the whole: the place of a pinned track, the times in words. Clips get it only in the rows that need it. */
    private syncItems;
    /** The update comes from a scroll. */
    private scrolls;
    /** Tells the clips and the gaps which of them are in the view, or at most one view beside it. A scroll takes more of them in one go. `redraw` starts an update before the view leaves this part. */
    private syncNear;
    /** The scroll place at the last `syncSlides()`. */
    private slidAt;
    /** Tells the clips at the start of the view that their name slides along, a quarter of a view before they need it. */
    private syncSlides;
    /** Reads the height of a new pinned track, before the sequence writes. */
    private readHeights;
    private syncRow;
    /** The times of a clip in words. They stay until the clip has other times. */
    private timesOf;
    private timesText;
    /** The moments of a clip that have a label, in words. */
    private momentsText;
    /** The time beside a selected clip. Two selected neighbours share it, and so do the two sides of a button in the gap. */
    private besides;
    /** The scroll place of the view as the element knows it, px. */
    private scrolled;
    /** Writes the scroll place. The scroll event that follows finds nothing new, so it does not count as a scroll of the user. */
    private applyScroll;
    /** Scrolls to a place of the content (px). */
    private scrollView;
    /** Renders the ruler again when the view leaves the rendered part. */
    private redraw;
    /** Scrolls the position into the view, when it is outside or at the edge. */
    private keepInView;
    /** Without a size, the element calls `later` when it has one. With an open update, the widths of the heads and of the ruler can be old. */
    private readyToZoom;
    private zoomSpan;
    /** A zoom by the user. `x` is the place of the view that stays (px). */
    private zoomBy;
    /** Fires `viewchange`, at most once in a frame. */
    private viewChanged;
    private shownX;
    private placedX;
    /** Writes the place of the position, when it is another one. */
    private placePosition;
    /** Moves the position. Nothing renders. */
    private move;
    /** Hides the position while it is below the heads of the tracks. */
    private cover;
    private say;
    private positionText;
    /** A time for a screen reader: "1 minute, 5 seconds, 12 frames". */
    /** A length of time in words, for a clip. @internal */
    timeInWords(time: number): string;
    /** The smallest change of a time. @internal */
    get smallestStep(): number;
    private inWords;
    /** The text of a tick. The ticks are `major` units apart: whole seconds need no frames and no decimals. */
    private write;
    /** The user moves the position. */
    private seek;
    private onKeydown;
    private zoomKey;
    /** The clip of an event, or undefined for an event in a head or an empty lane. */
    private clipOf;
    /** Asks the app for a new selection, and sets it unless the app cancels the event. */
    private choose;
    private toggle;
    /** Selects from the origin to a clip: every clip that touches the time of both, on their tracks and the tracks between. */
    private extend;
    /** An empty place of a lane, also in a gap beside its button. */
    private isEmpty;
    /** The buttons in the gaps hide while clips move. */
    private hideGaps;
    /** The edge of a clip under the pointer. */
    private edgeOf;
    private onClick;
    private onDblclick;
    private canMove;
    /** On a `ripple` track only the end of a clip changes. */
    private canChange;
    /** A part of a clip moves in it, also on a `ripple` track. */
    private ripples;
    /** A new length of the clip shifts the clips after it. */
    private pushes;
    /** A press on a clip. It becomes a drag after a short movement of the mouse, or after a long press of a finger. */
    private onTracksPointerdown;
    /** The place of a `clientX` in the view. The box of the view does not move during a drag. */
    private dragAt;
    /** Selects a clip that is not selected, before a change of it. */
    private take;
    private startDrag;
    private moveDrag;
    private rowOf;
    /** Near the top or the bottom of the view the content scrolls, to the side where the user drags. */
    private scrollRows;
    /**
     * The track at a vertical place of the window, and near the top or the bottom the content scrolls. Above and below the tracks, it is the first or the last one.
     * With `gaps`, a half is the gap before a track (`0.5`: between the first and the second one).
     */
    private rowAt;
    /** Alt is down: the clip does not snap. */
    private free;
    private onFree;
    private stopDrag;
    private endDrag;
    /** After a cancel the pointer is still down: its release must not click. */
    private dropClick;
    /** Where the frame starts: a time, and a place in the content (px). So it stays there when the content scrolls. */
    private frameFrom;
    /** The clips that the frame selects now. */
    private framed;
    private readonly framing;
    private startFrame;
    private moveFrame;
    private endFrame;
    /** Two fingers: the zoom and the time between them at the start. */
    private pinch;
    private fingers;
    private onTouchstart;
    private onTouchmove;
    private onTouchend;
    private readonly drag;
    private pressed;
    private gesture;
    /** The gesture that the clips still show, until the app has rendered its result. */
    private shown;
    private shownFrame;
    private previewFrame;
    /**
     * The clips of a change that starts at a clip: the selection with this clip in it, else the clip alone. Clips that cannot move stay. On a `ripple` track
     * a change has one clip. A clip that moves takes its parts with it. A trim changes a clip or its parts, not both.
     * On a `shifting` track a trim changes one clip: this one, else the first of the selection.
     */
    private withClip;
    /** The clips of a change without the parts that go with their outer clip. */
    private leaders;
    /** The clips that can stop a clip on a track: the parts of one clip stop each other, and the other clips do not see them. */
    private stoppers;
    /** The clips that shift with an edge: those after a clip on a `ripple` or `shifting` track. With the start, the parts of the clip go with its content. */
    private followers;
    /** How much longer the clips get whose length shifts others. A start that goes back makes a clip longer. */
    private growth;
    private hold;
    /** The targets for clips. The clips that shift with them are none, and the end of the sequence shifts too. */
    private targetsFor;
    /** The times where edges snap, without those of the clips that change. A mark comes first: its label says more than a clip. */
    private targets;
    /** The targets of a gesture now. */
    private targetsOf;
    /** The edges that can snap, at their old times. A clip with an `anchor` moves with that time to the target. */
    private edgesOf;
    /** Shows the line at the target where a clip is, or hides it. */
    private showSnap;
    private roomOf;
    private begin;
    /** Whether a clip can go to a track. */
    private takes;
    /** Whether the clips can go to a new track: all of them are on one track, and the app renders the result. */
    private canOpen;
    /** The distance nearest to `by` that the clips can have `rows` tracks away. Undefined when they cannot go there. */
    private placed;
    /** Moves the preview of the clips, or of their edge, by a distance and a number of tracks, as far as there is room. False when the clips cannot go to these tracks. */
    private propose;
    private changes;
    /** The clips that shift with the edge, for the detail of an event. Nothing for another change. */
    private shifted;
    /** The axis has room for the clips that shift, and one view more: the content can scroll on during the drag. */
    private stretch;
    private leadOf;
    /** Shows the clips and the times at the proposed place. The sequence does not render. */
    private paint;
    /** Writes a text into the ruler at the clip that changes. */
    private writeTimes;
    private writeTimesAt;
    /** The app changed something during a gesture: other clips give new limits. A change of the clips themselves ends the gesture. */
    private checkGesture;
    private nameOf;
    /** Announces a gesture: the clip that leads it, the number of clips, and times (default: those of the data). */
    private tell;
    /** The limit of a clip (`earliest`, `latest`) where the clips are, on the side where they go. */
    private limitAt;
    /** What stops the clips when they go further to one side. */
    private stopText;
    private pickUp;
    /** A key while clips are picked up. Keys without a meaning here stay with the app, for example Space to play. */
    private onGestureKey;
    /** Moves the clips to the next track up or down that takes them. */
    private changeRow;
    /** The gap for a new track, as the `newTrack` of an event. */
    private newTrackAt;
    /** The gap in words: "New track above Words." */
    private gapText;
    /** Shows the line of a gap, or hides it. */
    private showGap;
    /** New items from outside: a drag of the browser, or a pick-up. */
    private readonly inserting;
    /** The clip that shows that a new item replaces it. */
    private replaced;
    /** What had the focus before a pick-up. */
    private opener;
    /** The drag over the sequence: where it came in, and where it is. */
    private over;
    private paintInsert;
    private itemsText;
    /** The place of the first item in words. */
    private placeText;
    /** Asks the app to add the items. */
    private insert;
    /** Asks the app to replace a clip. */
    private replace;
    private commitInsert;
    /** Ends a drag from outside or a pick-up. */
    private stopInsert;
    private onHolderKeydown;
    /** Scrolls to the place of the picked-up items. */
    private showPlace;
    /** What a drag brings. The app does not know every drag. */
    private bring;
    private onDragover;
    private overAt;
    /** One frame of a drag from outside. The content scrolls near an edge, to the side where the user drags. */
    private moveOver;
    private onDragleave;
    private leave;
    private onDrop;
    private onFocusout;
    /** Ends a gesture. A drop at another time fires `move` or `trim`. True when the app accepted it. */
    private finish;
    private endPreview;
    private menuFor;
    /** The steps of an edge: what a drag does, with single clicks. */
    private edgeMenu;
    private onFocusin;
    /** The controls in the head of a track, in their order. */
    private controls;
    private onTracksKeydown;
    private onPointerdown;
    private onScroll;
    private onWheel;
    /** The visible part of the ruler and one view on each side. */
    private ruler;
    /** The marks near the view. A label has the room up to the next label. */
    private drawnMarks;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-sequence": BkSequence;
    }
}
//# sourceMappingURL=bk-sequence.d.ts.map