import { LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import "#bk/i18n/parts/en/components/bk-delta.js";
import "#bk/i18n/parts/de/components/bk-delta.js";
import "#bk/i18n/parts/load/components/bk-delta.js";
/**
 * A change, shown inline in running text and in table cells: "▲ 12", "▼ 3", "#12 → #5".
 *
 * The element has no box. It uses the font size of the text around it, and its figures are
 * tabular, so the changes in a column align.
 *
 * ```html
 * <p>Downloads <bk-delta value="12"></bk-delta> since yesterday.</p>
 * <bk-delta value="12345" notation="compact"></bk-delta>
 * <bk-delta variant="rank" value="5" previous="12" tiers="3 10 50"></bk-delta>
 * ```
 *
 * `variant="change"` (default) shows `value` as the change, with a mark for the direction. Its
 * colour shows whether the change is good: up is good, and `inverted` makes down good (costs, a
 * position in a queue). A change of 0 shows a quiet "–". `new` shows "New" when there is no
 * previous value to compare with.
 *
 * `variant="count"` is for a figure that only grows (downloads since midnight): "+12" in the
 * colour of the text, without a mark. Set the period in `label` ("since midnight").
 *
 * `variant="rank"` shows the move from the rank `previous` to the rank `value` ("#12 → #5" and
 * "▲ 7"). Rank 1 is the best, so a lower rank is a move up. Without `previous` the rank is new.
 * `tiers` sets the colour of the new rank to the colour of its tier. `tiers="3 10 50"` makes the top 3, the top 10
 * and the top 50 three tiers.
 *
 * `value-text` shows ready text instead of the formatted change, for a change that the app has already formatted
 * ("1.234"). The text is shown as it is, and screen readers read it ("Up 1.234"). `value` still gives the direction, the
 * tone and the mark. It applies to `change` and `count`. It does not apply to `variant="rank"`, where the element
 * builds the text from the two ranks, nor to `new`.
 *
 * `notation="compact"` shortens a change from 10,000 (12.3K). The exact value is the name for
 * screen readers and the text of the tooltip.
 *
 * @tag bk-delta
 * @csspart mark - The mark of the direction.
 * @csspart change - The figure of the change, with its mark.
 * @csspart from - The previous rank (`variant="rank"`).
 * @csspart to - The new rank (`variant="rank"`).
 * @csspart label - The label after the change.
 * @cssprop --bk-delta-gap - Space between the parts (default --bk-space-1).
 * @cssprop --bk-delta-weight - Weight of the change (default --bk-weight-medium).
 * @cssprop --bk-delta-mark-size - Width of the mark (default 0.625em). Its height is 0.8 of the width.
 * @cssprop --bk-delta-good - Colour of a good change (default --bk-success-text).
 * @cssprop --bk-delta-bad - Colour of a bad change (default --bk-danger-text).
 * @cssprop --bk-delta-flat - Colour of no change (default --bk-text-muted).
 * @cssprop --bk-delta-new - Colour of "New" (default --bk-attention-text).
 * @cssprop --bk-delta-count - Colour of a count in `variant="count"` (default --bk-text).
 * @cssprop --bk-delta-label-color - Colour of the label (default --bk-text-muted).
 * @cssprop --bk-delta-from-color - Colour of the previous rank (default --bk-text-muted).
 * @cssprop --bk-delta-tier-1 - Colour of a rank in the first tier (default --bk-accent-text).
 * @cssprop --bk-delta-tier-2 - Colour of a rank in the second tier (default --bk-info-text).
 * @cssprop --bk-delta-tier-3 - Colour of a rank in the third tier (default --bk-text).
 * @cssprop --bk-delta-tier-rest - Colour of a rank below the last tier (default --bk-text-muted).
 * @a11y The element is inline text. Screen readers announce the direction and the exact value ("Up 12",
 *   "Rank 5, up 7 places from rank 12"), and never the mark. The colour is never the only signal: the
 *   mark and the text show the direction.
 */
export declare class BkDelta extends LitElement {
    static properties: {
        value: {
            type: NumberConstructor;
        };
        valueText: {
            attribute: string;
        };
        previous: {
            type: NumberConstructor;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        notation: {
            reflect: boolean;
            useDefault: boolean;
        };
        format: {
            type: ObjectConstructor;
        };
        inverted: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        new: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        tiers: {};
    };
    /** The change (`change`, `count`) or the new rank (`rank`). */
    value: number | undefined;
    /** Ready text for the change, shown as it is instead of the formatted `value` (like `aria-valuetext`). `value` still sets the direction and the tone. Not used in `variant="rank"`. */
    valueText: string | undefined;
    /** The previous rank (`variant="rank"`). Without it, the rank is new. */
    previous: number | undefined;
    /** `change` (default): a change with a mark. `count`: a figure that only grows ("+12"). `rank`: a move between ranks. */
    variant: "change" | "count" | "rank";
    /** `standard` (default) shows the full number; `compact` shortens from 10,000 (12.3K). */
    notation: "standard" | "compact";
    /** Intl.NumberFormat options for the change (`{"style":"percent"}` shows 0.084 as 8.4 %). */
    format: Intl.NumberFormatOptions | undefined;
    /** Down is good (costs, a position in a queue). */
    inverted: boolean;
    /** There is no previous value: the element shows "New". */
    new: boolean;
    /** Text after the change ("since midnight"). */
    label: string | undefined;
    /** Upper ranks of the tiers in `variant="rank"`, separated by spaces ("3 10 50"). */
    tiers: string | undefined;
    private i18n;
    private tierList;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<this>): void;
    private mark;
    /** The visible part (hidden from screen readers) and the text that screen readers announce instead. */
    private pair;
    private renderChange;
    private renderRank;
    render(): typeof nothing | TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-delta": BkDelta;
    }
}
//# sourceMappingURL=bk-delta.d.ts.map