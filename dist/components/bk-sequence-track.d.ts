import { LitElement, type PropertyValues } from "lit";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import "#bk/i18n/parts/en/components/bk-sequence-track.js";
import "#bk/i18n/parts/de/components/bk-sequence-track.js";
import "#bk/i18n/parts/load/components/bk-sequence-track.js";
/** What the sequence tells a track: a narrow view, and the place of a pinned track below the ruler (px). */
interface TrackState {
    narrow: boolean;
    top: number | undefined;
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
 * - **Hide, mute, lock**: the app puts the buttons in `actions`, changes its data and sets `muted` or `locked`. `muted` shows the
 *   clips weak: the app hides them in the picture or makes them silent. `locked` shows that the user cannot change them.
 * - **Pinned**: a `pinned` track stays below the ruler while the other tracks scroll.
 * - **Narrow**: in a sequence narrower than `--bk-breakpoint-sm`, the head shows only the `start` slot (without it, the name).
 *   The app then gives the controls of a track another place, for example a menu.
 *
 * i18n keys: `sequenceLocked`, `sequenceMuted`.
 *
 * @slot - The `<bk-sequence-clip>`s, in any order.
 * @slot start - An icon before the name.
 * @slot heading - Rich content instead of `label`, for example a `<bk-input-inline>` to rename the track.
 * @slot actions - Buttons at the end of the head.
 * @csspart head - The head.
 * @csspart lane - The lane of the clips.
 * @cssprop --bk-sequence-track-height - Height of the track (default --bk-space-12; sm --bk-control-md, lg --bk-space-16).
 * @cssprop --bk-sequence-track-bg - Background of the head and of a pinned track: clips scroll below them (default --bk-layer-sticky-bg).
 * @cssprop --bk-sequence-track-line - Colour of the line between two tracks (default --bk-line).
 * @a11y A `row`. The name is its `rowheader`, with "locked" and "muted". The controls are one cell, and each clip is a cell.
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
        locked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        pinned: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Identity of the track in the data of the app. */
    value: string;
    /** Name of the track. */
    label: string;
    /** Height: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** The app hides the clips in the picture, or makes them silent. */
    muted: boolean;
    /** The user cannot change the clips. */
    locked: boolean;
    /** The track stays below the ruler while the others scroll. */
    pinned: boolean;
    private i18n;
    private slots;
    private state;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The clips of the track, in the order of the time. */
    get clips(): BkSequenceClip[];
    /** The sequence gives the track its state. @internal */
    setSequenceState(state: TrackState): void;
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