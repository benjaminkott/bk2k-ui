import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/check.js";
/**
 * One instruction that the user follows now, large enough to read from a distance: an icon, a few words and how far to go
 * ("Lower 6 cm"). Use it in a guided task where the user looks at something else than the screen: an alignment, a
 * repair, a workout. For a message about the state of a page use `<bk-alert>`. For the list of the steps use `<bk-steps>`.
 *
 * ```html
 * <bk-instruction icon="arrow-down" value="6 cm">Lower</bk-instruction>
 * <bk-instruction done>Height set</bk-instruction>
 * ```
 *
 * The text gets smaller in a narrow container, so a short instruction stays on one line. Write two or three words, and in `value` only the amount ("7 stops"), not the instruction again. A value without room goes below the text. Put a
 * `<bk-scale>` in the `detail` slot to show the way to the goal. The instruction keeps its height when it changes.
 *
 * @slot - The instruction in two or three words.
 * @slot detail - Content below the line, for example a `<bk-scale>` or the next action.
 * @csspart line - The line with icon, text and value.
 * @csspart icon - The icon.
 * @csspart value - The value.
 * @cssprop --bk-instruction-size - Largest text size (default from `size`: --bk-type-h3, --bk-type-h1, --bk-type-display).
 * @cssprop --bk-instruction-weight - Weight of the text (default --bk-weight-heading).
 * @cssprop --bk-instruction-color - Colour of the text (default --bk-text).
 * @cssprop --bk-instruction-value-color - Colour of the icon and the value (default --bk-accent-text).
 * @cssprop --bk-instruction-done-color - Colour of all parts while `done` (default --bk-success-text).
 * @cssprop --bk-instruction-gap - Space between icon, text and value (default --bk-space-inline).
 * @a11y The line is a polite live region (`role="status"`): a screen reader announces a new instruction. A change of `value` alone is silent, so the value can move all the time; the screen reader says it with the next new instruction. The `done` state shows a check mark too, not only a colour.
 * @tag bk-instruction
 */
export declare class BkInstruction extends BkElement {
    static properties: {
        icon: {};
        value: {};
        done: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Registry name of the icon: the direction or the action. */
    icon: string | undefined;
    /** How far or how much ("6 cm"). */
    value: string | undefined;
    /** The step is complete: a check mark instead of the icon, in the colour of success. */
    done: boolean;
    /** `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-instruction": BkInstruction;
    }
}
//# sourceMappingURL=bk-instruction.d.ts.map