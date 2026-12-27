import { LitElement, type PropertyValues } from "lit";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-steps.js";
import "#bk/i18n/parts/en/components/bk-form-steps.js";
import "#bk/i18n/parts/de/components/bk-form-steps.js";
import "#bk/i18n/parts/load/components/bk-form-steps.js";
/** Detail of the cancelable `step` event, fired before the step changes. */
export interface FormStepDetail {
    /** Index of the step that shows now, counted over all `data-step` elements. */
    from: number;
    /** Index of the step that shows next. */
    to: number;
    direction: "next" | "back" | "goto";
}
type Step = HTMLElement & {
    disabled?: boolean;
};
/**
 * It shows one question after the other in one form: onboarding, intake, surveys, configuration wizards. It is
 * behaviour, not a surface. It wraps a `<form>` whose steps have `data-step`. It adds the Back and Next buttons, the
 * progress and the rules for moving on.
 *
 * ```html
 * <bk-form-steps persist-key="intake">
 *   <form>
 *     <bk-fieldset data-step legend="Team size">
 *       <bk-radio-group name="size" required variant="card">…</bk-radio-group>
 *     </bk-fieldset>
 *     <bk-fieldset data-step data-when="size=large" legend="Your platform">…</bk-fieldset>
 *     <bk-fieldset data-step legend="Contact">…</bk-fieldset>
 *   </form>
 * </bk-form-steps>
 * ```
 *
 * - **One step shows.** The component hides the other steps and does not remove them: the browser submits every value once, natively, as
 *   one form. Use `<bk-fieldset>` or `<fieldset>` for a step.
 * - **Next validates the step.** The fields of the current step report their problems, and the user stays on the step.
 *   On the last step the Next button shows "Submit" and submits the form. Enter in a field does the same as Next.
 * - **`data-when="field=value"`** shows a step only while a field of the form has that value (`field!=value`: while it
 *   has not). The component disables a skipped step, so it neither blocks nor submits.
 * - **Progress.** The element announces "Step 2 of 3" (a live region). A `<bk-steps slot="progress">` with one
 *   `<bk-steps-item>` for each step shows it as a list: the element sets the `state` of the items, and hides the item of a skipped step.
 * - **`step` event**: cancelable, fired before the step changes, with `{ from, to, direction }`. Cancel it to stay on the current step
 *   (for a check on the server). `current` is the index of the step that shows; `next()`, `back()` and `goTo(i)` change it.
 * - **`persist-key`** saves the step in the app state (entry `form-steps:<key>`) and restores it on load. The form
 *   values come back with the browser's form restore.
 * - **`shortcuts`** makes the number keys 1 to 9 select the choice of a card group in the step (`bk-radio` or `bk-checkbox`), when the focus is not in a text field.
 *
 * It works inline, in a `bk-card` and in a `bk-dialog`. The focus moves to the first field of a step when the user moves
 * to it. `back-label`, `next-label` and `submit-label` replace the button names.
 *
 * @slot - The `<form>` with its `data-step` elements.
 * @slot progress - A `<bk-steps>` that shows the progress.
 * @csspart progress - The "Step 2 of 3" text.
 * @csspart nav - The row with the Back and Next buttons.
 * @csspart back - The Back button.
 * @csspart next - The Next (Submit) button.
 * @fires {CustomEvent<FormStepDetail>} step - `CustomEvent<FormStepDetail>`. Before the step changes; cancelable. Bubbles.
 * @tag bk-form-steps
 * @keyboard Enter - In a field: the same as the Next button (validate the step and move on, or submit on the last step).
 * @keyboard 1–9 - With `shortcuts`: pick that choice of the step, when the focus is not in a text field.
 * @a11y Only the current step shows; the other steps are hidden from all users. A live region announces the progress ("Step 2 of 3"). After a move the focus goes to the first field of the new step.
 */
export declare class BkFormSteps extends LitElement {
    static properties: {
        current: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        persistKey: {
            attribute: string;
        };
        shortcuts: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        backLabel: {
            attribute: string;
        };
        nextLabel: {
            attribute: string;
        };
        submitLabel: {
            attribute: string;
        };
        skipped: {
            state: boolean;
        };
    };
    /** Index of the step that shows (over all `data-step` elements, skipped ones included). */
    current: number;
    /** Keeps the step in the app state and restores it on load. */
    persistKey: string | undefined;
    /** The number keys pick a card choice of the step. */
    shortcuts: boolean;
    /** Name of the Back button (default: i18n `stepBack`). */
    backLabel: string;
    /** Name of the Next button (default: i18n `stepNext`). */
    nextLabel: string;
    /** Name of the button on the last step (default: i18n `stepSubmit`). */
    submitLabel: string;
    private skipped;
    private i18n;
    private slots;
    private disabledByUs;
    private stored;
    private restored;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The steps: the `data-step` elements of the form. */
    get steps(): Step[];
    private get form();
    /** Indexes of the steps that show in the flow, in order. */
    private get flow();
    private get lastIndex();
    /** Reads `data-when` of every step and disables the skipped ones, one after the other: a later step sees the result of the earlier ones. */
    private refresh;
    /** The controls of a step. */
    private controlsOf;
    /** Reports the problems of the fields of a step. True when the step is valid. */
    private validate;
    private go;
    /** Moves to the next step of the flow after the current one is valid. On the last step: submits. */
    next(): boolean;
    /** Moves to the step before the current one in the flow. */
    back(): boolean;
    /** Moves to step `i` (no validation). */
    goTo(i: number): boolean;
    private focusStep;
    /** Enter in a field of an earlier step is Next, not a submit with hidden steps. */
    private onSubmit;
    /** A field of a hidden step fails on submit: show its step. */
    private onInvalid;
    private onKeydown;
    connectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-form-steps": BkFormSteps;
    }
}
export {};
//# sourceMappingURL=bk-form-steps.d.ts.map