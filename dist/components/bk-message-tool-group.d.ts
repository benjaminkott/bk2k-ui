import { LitElement } from "lit";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import "../icons/set/error.js";
import "../icons/set/group.js";
import "#bk/i18n/parts/en/components/bk-message-tool-group.js";
import "#bk/i18n/parts/de/components/bk-message-tool-group.js";
import "#bk/i18n/parts/load/components/bk-message-tool-group.js";
/**
 * A run of steps of an agent as one group. A quiet line says what the run did. The line opens to show
 * the steps. Each step is a task of its own.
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
 *   state, line and content. When the group is open, the steps are the rows of one surface.
 * - The line is a disclosure (WAI-ARIA APG) as wide as its text, with the triangle after it. It shows `label`, or
 *   rich text from the `summary` slot.
 * - It gets its state from its steps. While one of the steps runs, a pulse follows the text (labelled
 *   "Running", i18n `toolRunning`). When some steps failed, their count shows in the danger tone (i18n
 *   `toolGroupFailed`). The `end` slot adds a detail after the state, for example the running step and its time
 *   while the group is closed.
 * - The open steps are a `group` that the line names.
 *
 * Content: the line has no surface. The open steps are on a raised `bk-surface`.
 *
 * @slot - The steps (`bk-message-tool`, `bk-message-reasoning`).
 * @slot summary - Rich text of the line instead of `label`.
 * @slot end - A detail after the state, for example the running step and its time.
 * @csspart disclosure - The `bk-disclosure`.
 * @csspart steps - The surface of the open steps.
 * @csspart failed - The count of failed steps.
 * @cssprop --bk-message-tool-group-padding - Inner padding of the surface of the open steps (default --bk-space-2).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires when the user opens or closes the group. Does not bubble.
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
    /** What the run did ("Ran 3 commands"). It is the text of the line. */
    label: string;
    /** Shows the steps. */
    open: boolean;
    /** One of the steps runs. */
    running: boolean;
    /** The number of steps that failed. */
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