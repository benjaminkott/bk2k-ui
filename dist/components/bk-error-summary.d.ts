import { LitElement, type PropertyValues } from "lit";
import "./bk-alert.js";
import "#bk/i18n/parts/en/components/bk-error-summary.js";
import "#bk/i18n/parts/de/components/bk-error-summary.js";
import "#bk/i18n/parts/load/components/bk-error-summary.js";
/** One invalid field of the form. */
export interface ErrorSummaryEntry {
    /** The field; a click on the entry focuses it. */
    field: HTMLElement;
    /** Name of the field: its `label`, its `<label>`, its `aria-label`, else its `name`. */
    label: string;
    /** The validation message of the field. */
    message: string;
}
/**
 * Lists the invalid fields of a form after a failed submit, each as a link to its field.
 *
 * The GOV.UK "error summary" pattern. Place it at the top of the form, or anywhere
 * with `for` set to the form's id.
 *
 * ```html
 * <form id="signup">
 *   <bk-error-summary></bk-error-summary>
 *   <bk-input-text name="email" type="email" label="Email" required></bk-input-text>
 *   <bk-button type="submit">Sign up</bk-button>
 * </form>
 * ```
 *
 * A submit attempt fails when the user clicks a submit button or presses Enter in a field, or when the app calls
 * `requestSubmit()` or `reportValidity()` of the form. (`checkValidity()` only answers, as natively.) Then the
 * summary collects every invalid field, shows itself and takes focus, so screen readers read the heading and
 * the list. It shows the focus ring only when a key press caused the submit (Enter in a field), not after a
 * click. A single field that reports itself (for example `reportValidity()` on blur) does not open the summary
 * and does not move focus. An open summary only updates its list. The summary replaces the browser bubble on
 * native fields. Fields of the library still show their message inline. While the user corrects the fields,
 * the list updates. When every field is valid, the summary hides. A successful submit or a reset clears it.
 *
 * Server-side errors: the app sets them with `setCustomValidity()` on the fields and calls `report()`. The
 * default slot adds content below the list (for example an error that belongs to no field).
 *
 * It renders a `<bk-alert tone="danger">`. Use the `--bk-alert-*` tokens to style it.
 *
 * i18n keys: errorSummaryHeading (default heading), errorSummaryEntry (text of an entry).
 *
 * @slot - More content below the list. The summary also shows when only this slot has content.
 * @csspart alert - The `<bk-alert>`.
 * @csspart list - The list of entries.
 * @csspart link - The link of an entry.
 * @cssprop --bk-error-summary-gap - Space between the entries (default --bk-space-1).
 * @cssprop --bk-error-summary-link-fg - Colour of the links (default --bk-danger-text).
 * @cssprop --bk-alert-* - Look of the box, see `<bk-alert>`.
 *
 * @tag bk-error-summary
 */
export declare class BkErrorSummary extends LitElement {
    static properties: {
        htmlFor: {
            attribute: string;
        };
        heading: {};
        level: {
            type: NumberConstructor;
        };
        entries: {
            state: boolean;
        };
    };
    /** Id of the form to watch. Unset: the closest `<form>` around the summary. */
    htmlFor: string;
    /** Heading text (default: i18n `errorSummaryHeading`, "There is a problem"). */
    heading: string;
    /** Level of the heading (1-6, default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** The invalid fields shown now. */
    entries: ErrorSummaryEntry[];
    private i18n;
    private slots;
    private readonly internals;
    private watched;
    private pending;
    private focusPending;
    /** Set while a submit attempt of the watched form runs: only then do `invalid` events open the summary. */
    private attempt;
    private attemptTimer;
    /** Form methods this summary wrapped on the watched form instance (removed on unwatch). */
    private wrapped;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The form whose fields the summary lists. */
    get form(): HTMLFormElement | null;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /**
     * Lists the invalid fields of the form now, without a submit (for example after server-side validation
     * with `setCustomValidity()`). Fires no `invalid` events. Returns the number of entries.
     */
    report(): number;
    /** Empties and hides the summary. */
    clear(): void;
    protected willUpdate(changed: PropertyValues): void;
    /**
     * Focuses the summary. The summary gets `tabindex="-1"` only for this focus and removes it when the focus leaves:
     * the element has no attribute that the app did not write until the summary opens.
     */
    focus(options?: FocusOptions): void;
    protected updated(): void;
    private watch;
    private unwatch;
    /** The invalid fields of the form, in document order; radios of one name count once. */
    private collect;
    /** Runs `fn` once after the current task: the fields have updated their validity by then. */
    private later;
    /** Marks a submit attempt until the end of the current task (the `invalid` events fire in it). */
    private markAttempt;
    /** A click on a submit button (native `<button>`, `<input type=submit|image>`, `<bk-button type=submit>`). */
    private onClick;
    /** Enter in a field submits the form (implicit submission); not in a text area or editable content. */
    private onKeydown;
    private onInvalid;
    private onEdit;
    private onSubmit;
    private onReset;
    private go;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-error-summary": BkErrorSummary;
    }
}
//# sourceMappingURL=bk-error-summary.d.ts.map