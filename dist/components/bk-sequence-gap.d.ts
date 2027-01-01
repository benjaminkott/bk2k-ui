import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/** What the sequence tells a gap: the length of the lane, and whether clips move now. */
interface GapState {
    basis: number;
    busy: boolean;
}
/**
 * The empty time between two clips of a `<bk-sequence-track>`, with a button of the app in its middle, for example "Close gap".
 *
 * ```html
 * <bk-sequence-track value="film" label="Film">
 *   <bk-sequence-clip value="a" label="Bridge" start="0" end="60"></bk-sequence-clip>
 *   <bk-sequence-gap start="60" end="90"><bk-button size="sm" icon="compress" label="Close gap"></bk-button></bk-sequence-gap>
 *   <bk-sequence-clip value="b" label="Desk" start="90" end="150"></bk-sequence-clip>
 * </bk-sequence-track>
 * ```
 *
 * - **When the button shows**: under the pointer and with the keyboard focus. With `marked` it always shows: use it for a gap that is a mistake, for example a
 *   black picture. On a device without hover it always shows too. In a gap that is narrower than the button, it does not show: the user zooms in.
 * - **The gap is an empty place**: a press beside the button does what it does on the lane. A clip that the user drags here lies above the gap. While clips
 *   move, the button hides.
 * - **The app has the times**: it sets `start` and `end`, and removes the element when the gap closes.
 *
 * @slot - One small button (`size="sm"`), with an icon and a `label`.
 * @cssprop --bk-sequence-gap-bg - Background of the gap (default none).
 * @a11y A `gridcell` of its track. The button is a tab stop of its own, and the track scrolls to it.
 * @tag bk-sequence-gap
 */
export declare class BkSequenceGap extends BkElement {
    static properties: {
        start: {
            type: NumberConstructor;
        };
        end: {
            type: NumberConstructor;
        };
        marked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The end of the clip before the gap, in the unit of the sequence. */
    start: number;
    /** The start of the clip after the gap. */
    end: number;
    /** The button always shows. */
    marked: boolean;
    private internals;
    private state;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The sequence gives the gap its state. @internal */
    setSequenceState(state: Partial<GapState>): void;
    private near;
    /** The sequence tells whether the gap is in the view or near it. Nothing renders. @internal */
    setSequenceNear(near: boolean): void;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-sequence-gap": BkSequenceGap;
    }
}
export {};
//# sourceMappingURL=bk-sequence-gap.d.ts.map