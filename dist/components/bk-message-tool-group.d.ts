import { LitElement } from "lit";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import "../icons/set/error.js";
import "../icons/set/group.js";
/**
 * A run of steps of an agent as one group: a quiet line saying what the run did, which opens to
 * its steps, each a task of its own.
 *
 * ```html
 * <bk-message-tool-group label="Ran 3 commands">
 *   <bk-message-tool name="git status" state="done"></bk-message-tool>
 *   <bk-message-reasoning>The tree is clean, so …</bk-message-reasoning>
 *   <bk-message-tool name="npm test" state="running"></bk-message-tool>
 * </bk-message-tool-group>
 * ```
 *
 * - Its children are the steps: `bk-message-tool` and `bk-message-reasoning`, each with its own
 *   state, line and content. Open, they are the rows of one surface.
 * - The line is a disclosure (WAI-ARIA APG) as wide as its text, the triangle after it: `label`, or
 *   rich text in the `summary` slot.
 * - It takes its state from its steps: while one of them runs, a pulse follows the text (labelled
 *   "Running", i18n `toolRunning`); when some failed, their count in the danger tone (i18n
 *   `toolGroupFailed`). The `end` slot adds a detail after it, for example the running step and its time
 *   while the group is closed.
 * - The open steps are a `group` named by the line.
 *
 * Content: the line has no surface; the open steps sit on a raised `bk-surface`.
 *
 * @slot - The steps (`bk-message-tool`, `bk-message-reasoning`).
 * @slot summary - Rich text of the line instead of `label`.
 * @slot end - A detail after the state, for example the running step and its time.
 * @csspart disclosure - The `bk-disclosure`.
 * @csspart steps - The surface of the open steps.
 * @csspart failed - The count of failed steps.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` when the user opens or closes it. Does not bubble.
 *
 * @tag bk-message-tool-group
 * @a11y A `<bk-disclosure>`: the summary is a button with `aria-expanded`. The steps are a `group` that `label` names. The spinner of a running step and the number of failed steps have names for screen readers.
 */
export declare class BkMessageToolGroup extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        label: {};
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        running: {
            state: boolean;
        };
        failed: {
            state: boolean;
        };
    };
    /** What the run did ("Ran 3 commands"), the text of the line. */
    label: string;
    /** Shows the steps. */
    open: boolean;
    /** One of the steps runs. */
    running: boolean;
    /** How many steps failed. */
    failed: number;
    private i18n;
    private observer;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The state of the group is the state of its steps. */
    private readSteps;
    private onToggle;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-tool-group": BkMessageToolGroup;
    }
}
//# sourceMappingURL=bk-message-tool-group.d.ts.map