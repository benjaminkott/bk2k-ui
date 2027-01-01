import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import type { ClipGroup } from "../internal/sequence-groups.js";
import type { Stretch } from "../internal/sequence-edit.js";
import { type SequenceFades } from "../internal/sequence-fades.js";
import "./bk-icon.js";
import "../icons/set/swap-horiz.js";
import "#bk/i18n/parts/en/components/bk-sequence-clip.js";
import "#bk/i18n/parts/de/components/bk-sequence-clip.js";
export { fadeGain, type SequenceFades } from "../internal/sequence-fades.js";
/** The detail of `fade`: the clip with its new fades. */
export interface SequenceFadeDetail extends SequenceFades {
    clip: BkSequenceClip;
}
/** A moment in a clip, for example a hit or a cut. Clips snap to it. */
export interface SequenceMoment {
    /** The time from the start of the clip, in the unit of the sequence. */
    at: number;
    /** What happens there. It is the tooltip, and assistive technology reads it with the clip. */
    label?: string;
    /** A less important moment: it shows smaller. */
    weak?: boolean;
}
/** What the sequence tells a clip: the state of its track, and its times in words. */
interface ClipState {
    locked: boolean;
    muted: boolean;
    times: string;
    selected: boolean;
    tabbable: boolean;
    /** The clips of the track follow each other: only the end can change. */
    ripple: boolean;
    /** The width of the lane, in units: the place of the clip is a part of it. */
    basis: number;
    /** How the keyboard changes the clip. Empty for a clip that cannot change. */
    hint: string;
    /** For a selected clip: the time before and after it that its edges can use, and the length of the neighbours there. Undefined without a neighbour. */
    gapBefore?: number;
    gapAfter?: number;
    keepBefore?: number;
    keepAfter?: number;
    /** A button of the app is in the gap there: the edge has the time up to the middle of the button. */
    buttonBefore?: boolean;
    buttonAfter?: boolean;
    /** The clip shows a group of narrow clips: its name, and how much of it is selected. */
    group?: ClipGroup;
    groupLabel?: string;
    partly?: boolean;
    /** The clip is in another clip (`within`): the tone of that clip. */
    nested?: string;
    /** The clip is in the group of another clip and does not show. */
    gathered?: boolean;
}
/** A proposed time, and the place on another track: how far down the clip goes, and how much of its old lane is left below it (px). */
interface ClipPreview extends Stretch {
    down?: number;
    below?: number;
    /** Px for one unit. */
    unit?: number;
    /** How far the content goes with a trim of the start that keeps the start in its place (a `shifting` track). */
    slip?: number;
    /** A clip that stays beside its neighbours, on a `ripple` or `shifting` track: no outline at the old place and no shadow. */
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
 * - **Sound**: `<bk-audio-waveform slot="media" variant="wave">` fills the clip behind the name, over the full height and in the colour of the clip. The
 *   user sees the beats and the quiet places. It stays visible, but weak, under a pause and under the name. While the user trims the clip, the wave keeps its
 *   scale and its time. A clip narrower than `--bk-space-12` shows no name.
 * - **Pictures**: `pictures` fills the clip behind the name. One address repeats over the length. Several addresses, for example stills of a recording,
 *   spread over the length, and a narrow clip leaves some out. They have the height of the clip and the ratio of the first picture. The name has a
 *   plate on them. A clip narrower than `--bk-space-12` shows no name.
 * - **Move**: the user drags the clip, or picks it up with Enter, and the sequence fires `move` or `trim`. During the change, the clip shows itself at the proposed time and a dashed
 *   outline at the old one. `start` and `end` do not change. A `fixed` clip and the clips of a locked track do not change.
 * - **Trim**: the user drags an edge, or clicks it for a menu of steps. For a cut of a longer recording, `room-before` and `room-after` say how much
 *   material is left: the edge stops there. After a `trim` the app sets them again.
 * - **Pause**: `within` names the clip of the same track that is silent during this one. It shows as a fade in that clip: a line goes down to the bottom, and up again at the end.
 *   Here `fade-in` is the length of the way down, at the start, and `fade-out` the length of the way up. The name is the tooltip. The pause moves with the outer clip and
 *   never leaves it. It does not stop the other clips of the track, but two pauses in one clip stop each other. The edges of the outer clip stop at its pauses.
 *   A selected pause has six grips: the two upper ends (where the fade starts and where the sound is back), the two lower ends (where the silence starts and
 *   ends), and the middle of each line, which bends it. Each end moves alone: a `trim` of a pause has its new `fadeIn` and `fadeOut`.
 * - **Fades**: `fade-in` and `fade-out` are lengths, `fade-in-bend` and `fade-out-bend` bend the lines to curves (-1 to 1). With `fadeable` the user changes them with
 *   grips, and the clip fires `fade`. A pause always has the grips. `fadeGain(t, bend)` is the loudness on the line, for the sound of the app.
 * - **Moments**: `moments` shows small lines at times in the clip, for example the hits of a sound. The other clips snap to them.
 * - **Anchor**: with `anchor`, a clip that moves snaps with this time in it, not with its ends: the loudest moment of a sound goes to the moment in the picture.
 * - **Limits**: `earliest` and `latest` keep a clip in a part of the time, for example in its shot. It cannot move or trim past them, also on another
 *   track. A line shows where it stops.
 * - **Replace**: with `replaceable`, the user can drop one new item of the same `kind` onto the clip. The clip shows that the item replaces it, and the sequence fires `replace`.
 * - **Name**: it stays in view while the clip is longer than the view.
 * - **Groups**: in a sequence with `gather`, the first of several narrow clips side by side shows all of them, with their number and their pictures. The others are hidden.
 * - **Colour**: `tone`, or a class of the app with the tokens `--bk-sequence-clip-*` for its kinds of clips.
 *
 * @slot - Content below the name: pictures, a waveform.
 * @slot media - A `<bk-audio-waveform variant="wave">` that fills the clip behind the name.
 * @slot start - An icon before the name.
 * @slot end - Marks after the name.
 * @csspart base - The box of the clip.
 * @csspart origin - The outline at the old time while the user moves or trims the clip.
 * @csspart edge - The grip at the start and at the end, to trim the clip.
 * @csspart label - The name.
 * @csspart count - The number of clips in a narrow group.
 * @csspart content - The box of the content.
 * @csspart moment - The line of one of the `moments`.
 * @csspart curve - The line of a pause, or of the fades of a `fadeable` clip.
 * @csspart fade - A grip of a fade.
 * @csspart replace - The mark above the clip while a new item is there that replaces it.
 * @csspart pictures - The row of the `pictures`.
 * @cssprop --bk-sequence-clip-bg - Background (default the soft colour of `tone`).
 * @cssprop --bk-sequence-clip-fg - Text colour (default the text colour of `tone`).
 * @cssprop --bk-sequence-clip-border - Colour of the border (default the solid colour of `tone`, weak).
 * @cssprop --bk-sequence-clip-selected - Colour of the ring of a selected clip (default --bk-text).
 * @cssprop --bk-sequence-clip-moment - Colour of the `moments` (default the text colour of the clip).
 * @cssprop --bk-sequence-clip-plate-bg - Background of the name on `pictures` (default --bk-media-control-bg).
 * @cssprop --bk-sequence-clip-plate-fg - Text colour of the name on `pictures` (default --bk-on-media).
 * @cssprop --bk-sequence-clip-radius - Corner radius (default --bk-radius-sm).
 * @cssprop --bk-sequence-clip-replace-border - Border of the mark of a clip that a new item replaces (default --bk-accent-solid).
 * @cssprop --bk-sequence-clip-replace-bg - Background of the name of the new item there (default --bk-accent-solid).
 * @cssprop --bk-sequence-clip-replace-fg - Text colour of this name (default --bk-on-accent).
 * @fires {CustomEvent<SequenceFadeDetail>} fade - The user changed a fade with its grip. `detail` is `{ clip, fadeIn, fadeOut, fadeInBend, fadeOutBend }`. Set them in your data (a sequence with `uncontrolled` sets them itself). Cancelable, bubbles, composed.
 * @keyboard Tab - In a selected clip with fades: to its grips.
 * @keyboard ←, →, PageUp, PageDown, Home, End - On a grip of a length: one step, ten steps, no fade, or the longest one.
 * @keyboard ↑, ↓, Home, End - On a grip of a bend: louder or quieter on the way, or the largest bend.
 * @a11y A `gridcell` with the name and the times in words, and `aria-selected`. For a clip in another one, the name also has the name of that clip. Its description names the key that picks it up, and the `moments` with a label. In a locked track, or with `fixed`, it is read-only. The keys are those of `bk-sequence`.
 * @tag bk-sequence-clip
 */
export declare class BkSequenceClip extends BkElement {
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
        within: {
            reflect: boolean;
            useDefault: boolean;
        };
        anchor: {
            type: NumberConstructor;
        };
        moments: {
            attribute: boolean;
        };
        pictures: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        fadeIn: {
            type: NumberConstructor;
            attribute: string;
        };
        fadeOut: {
            type: NumberConstructor;
            attribute: string;
        };
        fadeInBend: {
            type: NumberConstructor;
            attribute: string;
        };
        fadeOutBend: {
            type: NumberConstructor;
            attribute: string;
        };
        fadeable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        replaceable: {
            type: BooleanConstructor;
            reflect: boolean;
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
    /** The `value` of the clip on the same track where this one is a pause. */
    within: string;
    /** The time from the start of the clip that snaps while the clip moves. Default: its two ends snap. */
    anchor: number | undefined;
    /** Moments in the clip. After a new start, the app sets their times again: they count from the start. */
    moments: readonly SequenceMoment[];
    /** The addresses of pictures that fill the clip: one repeats, several spread over the length. */
    pictures: readonly string[];
    /** Length of the fade at the start, shown as a ramp. */
    fadeIn: number;
    /** Length of the fade at the end, shown as a ramp. */
    fadeOut: number;
    /** Bends the fade at the start: `0` (default) is a straight line, up to `1` is louder on the way, down to `-1` is quieter. */
    fadeInBend: number;
    /** Bends the fade at the end, as `fade-in-bend`. */
    fadeOutBend: number;
    /** The user can change the fades of the selected clip. A pause does not need it. */
    fadeable: boolean;
    /** The user can drop a new item of the same `kind` onto the clip to replace it. */
    replaceable: boolean;
    private internals;
    private i18n;
    private slots;
    private state;
    private preview;
    /** The box of the pictures, px. */
    private box;
    /** Width by height of the first picture. 0 until it is known. */
    private ratio;
    private slim;
    private ro;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The clip is in the `selection` of the sequence. */
    get selected(): boolean;
    /** The clip that this one is a part of. @internal */
    get outer(): BkSequenceClip | undefined;
    /** The clips that are parts of this one. @internal */
    get parts(): BkSequenceClip[];
    /** The times that the parts need. @internal */
    get filled(): {
        start: number;
        end: number;
    } | undefined;
    private siblings;
    /** Focuses the clip. */
    focus(options?: FocusOptions): void;
    /** The sequence gives the clip its state. @internal */
    setSequenceState(state: ClipState): void;
    /** The sequence shows the clip at a proposed time, or at its own again. @internal */
    setSequencePreview(preview: ClipPreview | undefined): void;
    /** The time where the clip shows during a change. A clip that the user moves shows at two places, or on another track: it is never far from the view. @internal */
    get previewSpan(): Stretch | undefined;
    private near;
    /** The sequence tells whether the clip is in the view or near it. Nothing renders. @internal */
    setSequenceNear(near: boolean): void;
    private slides;
    /** The sequence tells whether the clip crosses the start of the view, or comes near it. Only then the name slides along. Nothing renders. @internal */
    setSequenceSlides(slides: boolean): void;
    /** The time where something snaps now. A moment there shows larger. */
    private hit;
    /** The sequence tells where something snaps. @internal */
    setSequenceSnap(time: number | undefined): void;
    /** A new item that replaces the clip: its name, and `held` when the keyboard moves it. */
    private incoming;
    /** The sequence tells that a new item is above the clip. @internal */
    setSequenceTarget(incoming: {
        label: string;
        held: boolean;
    } | undefined): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    private watched;
    /** Follows the size of the pictures, or of a group or a clip with a sound. Another clip measures nothing. */
    private watch;
    /** The pictures and the times that show: those of the clip, or of its group. */
    private get shownPictures();
    /** The time where the content starts while the user trims the clip. */
    private get origin();
    private get span();
    private measure;
    /** Width of one picture in the row, px. */
    private get tile();
    private runs;
    /** What the row shows, as a text to compare. */
    private shape;
    /** The picture that gave the ratio. */
    private first;
    private loadsRatio;
    /** The ratio of the first picture. */
    private readRatio;
    protected updated(changed: PropertyValues): void;
    /** The place of the sound in the clip while the user trims it, as parts of the length that shows. */
    private mediaBox;
    private row;
    /** The fades while the user changes them. */
    private draft;
    /** The fades that show, for the length that shows. */
    private get fades();
    /** The fades of a pause after a trim to these times. @internal */
    trimmedFades(now: Stretch): Pick<SequenceFades, "fadeIn" | "fadeOut">;
    /** The lines of the fades, and the quiet area above them. */
    private slopes;
    private get sequence();
    /** The largest value of a grip. The two fades share the length of the clip. */
    private limit;
    /** Shows a new value of a grip. */
    private setFade;
    /** Asks the app for the fades that show. */
    private commitFade;
    private onGripPointerdown;
    private onGripKeydown;
    private grip;
    /** The grips of the fades, in a selected clip that the user can change. */
    private grips;
    /** The moments between the two ends. While the user trims the start, they keep their times. */
    private lines;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-sequence-clip": BkSequenceClip;
    }
}
//# sourceMappingURL=bk-sequence-clip.d.ts.map