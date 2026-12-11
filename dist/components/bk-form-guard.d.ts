import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-form-guard.js";
import "#bk/i18n/parts/de/components/bk-form-guard.js";
import "#bk/i18n/parts/load/components/bk-form-guard.js";
/**
 * True when the user changed a field of the form. Fields of the library answer with their `dirty` state (the
 * value differs from the start value); native controls differ from their default value.
 */
export declare function formIsDirty(form: HTMLFormElement): boolean;
export interface GuardOptions {
    /** Asks the user, resolves to true to discard. Default: `confirmDialog()` with the texts of the library. */
    confirm?: () => Promise<boolean>;
    /** Called when the dirty state changes. */
    onChange?: (dirty: boolean) => void;
}
/** The handle that `guardUnsaved()` returns. */
export interface FormGuardHandle {
    /** The form has unsaved changes. */
    readonly dirty: boolean;
    /** Counts the form as saved until the next change. */
    markClean(): void;
    /** Removes every listener. */
    destroy(): void;
}
/**
 * Warns before the app loses the changes of a form. Without an element: `const guard = guardUnsaved(form)`.
 * `<bk-form-guard>` does the same as an element. While the form is dirty, the guard
 *
 * - sets `beforeunload` (tab close, reload, a link to another site),
 * - asks with `confirmDialog()` before an in-app navigation (the Navigation API `navigate` event, where it exists),
 * - asks before a `bk-dialog` or `bk-drawer` around the form closes by Esc, the backdrop or the close button (the
 *   cancelable `cancel` event). A discard then resets the form.
 *
 * Submit and reset clear the dirty state; the next change sets it again.
 */
export declare function guardUnsaved(form: HTMLFormElement, options?: GuardOptions): FormGuardHandle;
/**
 * Warns before the changes of the form inside are lost. Behaviour, no surface: the element only wraps a `<form>`.
 *
 * ```html
 * <bk-form-guard>
 *   <form>…</form>
 * </bk-form-guard>
 * ```
 *
 * While a field of the form has a change that the user did not save, the element
 *
 * - asks the browser to warn on tab close, reload and a link to another site (`beforeunload`),
 * - asks with a dialog ("Discard changes?") before an in-app navigation (Navigation API),
 * - asks before a `bk-dialog` or `bk-drawer` that holds it closes by Esc, the backdrop or the close button. A
 *   discard resets the form. A footer button with `data-close` closes the dialog at once: it is an explicit action.
 *
 * Submit and reset clear the state. The element reflects it as the attribute `dirty` and the property `dirty`, so a
 * save bar can enable itself: `bk-form-guard[dirty] ~ …`, or listen to `change` on the form. `heading`, `message`,
 * `discard-label` and `keep-label` replace the texts of the question. For an element that is not in the markup (a form
 * that the app builds), call `guardUnsaved(form)`.
 *
 * @slot - The `<form>` to guard (the first form inside).
 * @tag bk-form-guard
 */
export declare class BkFormGuard extends LitElement {
    static properties: {
        dirty: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        heading: {};
        message: {};
        discardLabel: {
            attribute: string;
        };
        keepLabel: {
            attribute: string;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The form has unsaved changes (read-only; reflected). */
    dirty: boolean;
    /** Heading of the question (default: i18n `unsavedHeading`). */
    heading: string;
    /** Text of the question (default: i18n `unsavedMessage`). */
    message: string;
    /** Label of the discard button (default: i18n `discardChanges`). */
    discardLabel: string;
    /** Label of the button that keeps the user in the form (default: i18n `keepEditing`). */
    keepLabel: string;
    /** Switches the guard off. */
    disabled: boolean;
    private i18n;
    private handle?;
    private watched?;
    constructor();
    static styles: import("lit").CSSResult;
    /** The guarded form. */
    get form(): HTMLFormElement | null;
    /** Counts the form as saved until the next change. */
    markClean(): void;
    disconnectedCallback(): void;
    private release;
    /** The form can arrive after the element (markup built later): look again after every update and on slot changes. */
    private attach;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-form-guard": BkFormGuard;
    }
}
//# sourceMappingURL=bk-form-guard.d.ts.map