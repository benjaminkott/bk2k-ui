import { LitElement, type PropertyValues } from "lit";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import type { BkSequenceGap } from "./bk-sequence-gap.js";
import "#bk/i18n/parts/en/components/bk-sequence-track.js";
import "#bk/i18n/parts/de/components/bk-sequence-track.js";
import "#bk/i18n/parts/load/components/bk-sequence-track.js";
/** What the sequence tells a track: a narrow view, and the place of a pinned track below the ruler (px). */
interface TrackState {
    narrow: boolean;
    top: number | undefined;
}
/** What happens to a track while the user moves clips: one comes from another track, or one of its own is above another track (`over` a pinned one). */
interface TrackDrag {
    target?: boolean;
    away?: "over" | "beside";
    /** Where new items from outside go, as parts of the lane. `held`: the keyboard moves them. */
    places?: {
        start: number;
        end: number;
        label: string;
        held: boolean;
    }[];
}
/**
 * One track of a `<bk-sequence>`: a head with the name and the controls, and a lane with `<bk-sequence-clip>`s.
 *
 * ```html
 * <bk-sequence-track value="words" label="Words">
 *   <bk-button slot="actions" size="sm" variant="ghost" icon="visibility" label="Hide Words"></bk-button>
 *   <bk-sequence-clip value="w1" label="Title" start="0" end="60"></bk-sequence-clip>
 * </bk-sequence-track>
 * ```
 *
 * - **Name**: always set `label`. It is the name for assistive technology, also when `heading` shows other content. For a head that shows only the
 *   icon in `start`, put an empty element into `heading`.
 * - **Hide, mute, lock**: the app puts the buttons in `actions`, changes its data and sets `muted` (it makes the clips silent), `invisible` (it hides
 *   them in the picture) or `locked` (the user cannot change them). `muted` and `invisible` show the clips weak. Assistive technology reads "muted",
 *   "hidden" and "locked" with the name.
 * - **Clips of other tracks**: `accept` names the `kind`s of clips that can come from another track, separated by spaces. Without it, the track keeps
 *   its own clips and takes no other one. With `overlapping` clips can lie over each other. Without it, they stop at their neighbours.
 * - **Ripple**: with `ripple` the clips follow each other, as the shots of a film. The user changes only the end of a clip, one clip at a time, and all clips
 *   after it shift by the same length. The end does not stop at the next clip or at the `duration`. No clip moves, and no clip of another track comes here.
 * - **Shifting**: with `shifting` a trim leaves no gap and does not stop at the next clip: all clips after the clip shift by the change of its length. A trim of the
 *   start keeps the clip in its place and cuts its content there. Unlike with `ripple`, the clips still move, also to other tracks. A trim changes one clip of the track.
 * - **Gaps**: a `<bk-sequence-gap>` between two clips has a button of the app, for example to close the gap.
 * - **Pinned**: a `pinned` track stays below the ruler while the other tracks scroll.
 * - **Narrow**: in a sequence narrower than `--bk-breakpoint-sm`, the head shows only the `start` slot (without it, the name).
 *   The app then gives the controls of a track another place, for example a menu.
 *
 * i18n keys: `sequenceLocked`, `sequenceMuted`, `sequenceHidden`.
 *
 * @slot - The `<bk-sequence-clip>`s and the `<bk-sequence-gap>`s, in any order.
 * @slot start - An icon before the name.
 * @slot heading - Rich content that shows instead of `label`, for example a `<bk-input-inline>` to rename the track. The name for assistive technology stays the `label`.
 * @slot actions - Buttons at the end of the head.
 * @csspart head - The head.
 * @csspart lane - The lane of the clips.
 * @csspart place - The place where a new clip from outside lands.
 * @cssprop --bk-sequence-track-place-border - Border of this place (default --bk-accent-solid).
 * @cssprop --bk-sequence-track-place-bg - Background of this place (default --bk-accent-soft).
 * @cssprop --bk-sequence-track-place-fg - Text colour of this place (default --bk-accent-text).
 * @cssprop --bk-sequence-track-height - Height of the track (default --bk-space-12; sm --bk-control-md, lg --bk-space-16; it grows with the root font size).
 * @cssprop --bk-sequence-track-bg - Background of the head and of a pinned track: clips scroll below them (default --bk-layer-sticky-bg).
 * @cssprop --bk-sequence-track-line - Colour of the line between two tracks (default --bk-line).
 * @cssprop --bk-sequence-track-target - Background of the lane while a clip of another track is above it (default --bk-accent-soft).
 * @a11y A `row`. The `label` is the name of its `rowheader`, with "locked", "muted" and "hidden". Without a `label`, the content of `heading` is the name. The controls are one cell, and each clip is a cell.
 * @tag bk-sequence-track
 */
export declare class BkSequenceTrack extends LitElement {
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        muted: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        invisible: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        locked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        pinned: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        accept: {};
        overlapping: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        ripple: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        shifting: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Identity of the track in the data of the app. */
    value: string;
    /** Name of the track. Assistive technology reads it also when `heading` shows other content. */
    label: string;
    /** Height: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** The app makes the clips silent. */
    muted: boolean;
    /** The app hides the clips in the picture. */
    invisible: boolean;
    /** The user cannot change the clips. */
    locked: boolean;
    /** The track stays below the ruler while the others scroll. */
    pinned: boolean;
    /** The `kind`s of clips that the user can move here from another track, separated by spaces. */
    accept: string;
    /** The clips can lie over each other. */
    overlapping: boolean;
    /** The clips follow each other: a new end of one shifts all clips after it. */
    ripple: boolean;
    /** A new length of a clip shifts all clips after it. The clips still move. */
    shifting: boolean;
    private i18n;
    private slots;
    private drag;
    private state;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The clips of the track, in the order of the time. */
    get clips(): BkSequenceClip[];
    /** The gaps with a button of the app. @internal */
    get gaps(): BkSequenceGap[];
    private laneWidth;
    /** The width of the lane at this zoom. It changes on each frame of a zoom, so the track does not render. @internal */
    setSequenceLane(px: number): void;
    private sizeLane;
    /** The sequence gives the track its state. @internal */
    setSequenceState(state: TrackState): void;
    /** The sequence shows what a move of clips does to the track. @internal */
    setSequenceDrag(drag: TrackDrag): void;
    private get sequence();
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-sequence-track": BkSequenceTrack;
    }
}
export {};
//# sourceMappingURL=bk-sequence-track.d.ts.map