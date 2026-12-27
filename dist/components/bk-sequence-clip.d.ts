import { LitElement, type PropertyValues } from "lit";
import type { Stretch } from "../internal/sequence-edit.js";
/** What the sequence tells a clip: the state of its track, and its times in words. */
interface ClipState {
    locked: boolean;
    muted: boolean;
    times: string;
    selected: boolean;
    tabbable: boolean;
    /** The clips of the track follow each other: only the end can change. */
    ripple: boolean;
    /** How the keyboard changes the clip. Empty for a clip that cannot change. */
    hint: string;
    /** For a selected clip: the free time before and after it, and the length of the neighbours there. Undefined without a neighbour. */
    gapBefore?: number;
    gapAfter?: number;
    keepBefore?: number;
    keepAfter?: number;
}
/** A proposed time, and the place on another track: how far down the clip goes, and how much of its old lane is left below it (px). */
interface ClipPreview extends Stretch {
    down?: number;
    below?: number;
    /** A clip of a `ripple` track: no outline at the old place and no shadow, because the clips stay side by side. */
    inRow?: boolean;
}
/**
 * One clip on a `<bk-sequence-track>`: a stretch of time with a name and any content.
 *
 * ```html
 * <bk-sequence-clip value="shot-1" label="Opening" start="0" end="60" tone="accent"></bk-sequence-clip>
 * ```
 *
 * - **Time**: `start` and `end` are in the unit of the sequence. `end` is not part of the clip: two clips touch when the `end` of
 *   one is the `start` of the next. The clip places itself.
 * - **Content**: the default slot is below the name and fills the rest of the clip, for example a `<bk-audio-waveform>` in a track with
 *   `size="lg"`. It is decoration: the name says what the clip is.
 * - **Move**: the user drags the clip, or picks it up with Enter, and the sequence fires `move` or `trim`. During the change, the clip shows itself at the proposed time and a dashed
 *   outline at the old one. `start` and `end` do not change. A `fixed` clip and the clips of a locked track do not change.
 * - **Trim**: the user drags an edge, or clicks it for a menu of steps. For a cut of a longer recording, `room-before` and `room-after` say how much
 *   material is left: the edge stops there. After a `trim` the app sets them again.
 * - **Limits**: `earliest` and `latest` keep a clip in a part of the time, for example in its shot. It cannot move or trim past them, also on another
 *   track. A line shows where it stops.
 * - **Name**: it stays in view while the clip is longer than the view.
 * - **Colour**: `tone`, or a class of the app with the tokens `--bk-sequence-clip-*` for its kinds of clips.
 *
 * @slot - Content below the name: pictures, a waveform.
 * @slot start - An icon before the name.
 * @slot end - Marks after the name.
 * @csspart base - The box of the clip.
 * @csspart origin - The outline at the old time while the user moves or trims the clip.
 * @csspart edge - The grip at the start and at the end, to trim the clip.
 * @csspart label - The name.
 * @csspart content - The box of the content.
 * @cssprop --bk-sequence-clip-bg - Background (default the soft colour of `tone`).
 * @cssprop --bk-sequence-clip-fg - Text colour (default the text colour of `tone`).
 * @cssprop --bk-sequence-clip-border - Colour of the border (default the solid colour of `tone`, weak).
 * @cssprop --bk-sequence-clip-selected - Colour of the ring of a selected clip (default --bk-text).
 * @cssprop --bk-sequence-clip-radius - Corner radius (default --bk-radius-sm).
 * @a11y A `gridcell` with the name and the times in words, and `aria-selected`. Its description names the key that picks it up. In a locked track, or with `fixed`, it is read-only. The keys are those of `bk-sequence`.
 * @tag bk-sequence-clip
 */
export declare class BkSequenceClip extends LitElement {
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        start: {
            type: NumberConstructor;
        };
        end: {
            type: NumberConstructor;
        };
        kind: {
            reflect: boolean;
            useDefault: boolean;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        fixed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        roomBefore: {
            type: NumberConstructor;
            attribute: string;
        };
        roomAfter: {
            type: NumberConstructor;
            attribute: string;
        };
        earliest: {
            type: NumberConstructor;
        };
        latest: {
            type: NumberConstructor;
        };
        fadeIn: {
            type: NumberConstructor;
            attribute: string;
        };
        fadeOut: {
            type: NumberConstructor;
            attribute: string;
        };
    };
    /** Identity of the clip in the data of the app. */
    value: string;
    /** Name of the clip. */
    label: string;
    /** The first moment of the clip, in the unit of the sequence. */
    start: number;
    /** The first moment after the clip. */
    end: number;
    /** What the clip is, for example `picture`. It can go to the tracks that `accept` this kind. */
    kind: string;
    /** Colour of the clip: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger` or `attention`. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
    /** The user cannot move or trim the clip. */
    fixed: boolean;
    /** The material left before the start, in the unit of the sequence: the user can trim the start back by this length. Default: no limit. */
    roomBefore: number | undefined;
    /** The material left after the end. Default: no limit. */
    roomAfter: number | undefined;
    /** The user cannot put the start before this time, in the unit of the sequence. Default: no limit. */
    earliest: number | undefined;
    /** The user cannot put the end after this time. Default: no limit. */
    latest: number | undefined;
    /** Length of the fade at the start, shown as a ramp. */
    fadeIn: number;
    /** Length of the fade at the end, shown as a ramp. */
    fadeOut: number;
    private slots;
    private state;
    private preview;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The clip is in the `selection` of the sequence. */
    get selected(): boolean;
    /** Focuses the clip. */
    focus(options?: FocusOptions): void;
    /** The sequence gives the clip its state. @internal */
    setSequenceState(state: ClipState): void;
    /** The sequence shows the clip at a proposed time, or at its own again. @internal */
    setSequencePreview(preview: ClipPreview | undefined): void;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-sequence-clip": BkSequenceClip;
    }
}
export {};
//# sourceMappingURL=bk-sequence-clip.d.ts.map