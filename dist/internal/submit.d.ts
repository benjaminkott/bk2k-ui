/** The key of the method that tells whether a form-associated element is a submit button, and whether it is disabled. */
export declare const SUBMIT_BUTTON: unique symbol;
/** A form-associated element that can be the default button of its form (`bk-button type="submit"`). */
export interface CustomSubmitButton extends HTMLElement {
    /** `null`: the element is not a submit button now. `true`: it is a submit button that is disabled. */
    [SUBMIT_BUTTON](): boolean | null;
}
/** The default button of the form: its first submit button in tree order, native or a `bk-button type="submit"`. */
export declare function defaultButton(form: HTMLFormElement): HTMLElement | null;
/**
 * Implicit submission from a field of the library (Enter in a single-line field), as the browser does it for a native
 * field. A form with a default button clicks it, so the form submits with that button as the submitter. A disabled
 * default button blocks the submission. A form without a submit button submits.
 *
 * Call it after the field fired its own `change` (a task later, as the existing fields do).
 */
export declare function submitImplicitly(form: HTMLFormElement | null | undefined): void;
/**
 * Starts the listener for Enter in native fields, once for the document. A `bk-button type="submit"` calls it when it
 * connects. The listener writes nothing into the DOM.
 */
export declare function listenForImplicitSubmission(): void;
//# sourceMappingURL=submit.d.ts.map