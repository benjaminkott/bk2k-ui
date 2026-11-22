import { LitElement, type PropertyValues } from "lit";
import "./bk-icon-button.js";
import "./bk-input.js";
export interface InlineEditSaveDetail {
    /** The new, trimmed value. */
    value: string;
    /**
     * Confirms the save: `done()` closes the field and takes the value, `done(message)` keeps the
     * field open and shows the message. Call `event.preventDefault()` to confirm later (async);
     * without it the value is taken at once.
     */
    done: (error?: string) => void;
}
/**
 * Text that turns into a field to edit it in place: a title, a name, a label.
 *
 * ```html
 * <bk-inline-edit label="Project name" value="Quarterly report"></bk-inline-edit>
 * ```
 *
 * A pencil button next to the text (shown on hover and focus, always on touch screens) opens a
 * `<bk-input>`. Enter or the check button saves, Esc or the cross cancels; Esc never reaches a
 * surrounding dialog. Focus returns to the pencil afterwards.
 *
 * The pencil does not make the line taller: next to a title or on a tab the text keeps its height and
 * place, and the pencil reaches over the line above and below.
 *
 * Saving fires `save` with `{ value, done }`. For a server round trip call `preventDefault()`,
 * then `done()` on success or `done("Name already taken")` to keep the field open with that
 * error (shown under the field and announced as an alert); the field is busy meanwhile. Without `preventDefault()` the new
 * value is taken right away. An unchanged value closes the field like cancel.
 *
 * @csspart text - The displayed text.
 * @csspart edit-button - The pencil button.
 * @csspart input - The `<bk-input>` while editing.
 * @csspart save-button - The check button.
 * @csspart cancel-button - The cross button.
 * @cssprop --bk-inline-edit-gap - Space between text, field and buttons (default --bk-space-1).
 * @cssprop --bk-inline-edit-placeholder-color - Text colour of the placeholder (default --bk-text-faint).
 * @cssprop --bk-inline-edit-error-color - Error text colour (default --bk-danger-text).
 * @fires save - The user confirmed a changed value; `event.detail` is `{ value, done }`.
 * @fires cancel - The field closed without saving (does not bubble, so dialogs around it stay open).
 *
 * @tag bk-inline-edit
 */
export declare class BkInlineEdit extends LitElement {
    static properties: {
        value: {};
        label: {};
        placeholder: {};
        size: {
            reflect: boolean;
        };
        disabledReason: {
            attribute: string;
        };
        required: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        editLabel: {
            attribute: string;
        };
        editing: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        busy: {
            state: boolean;
        };
        error: {
            state: boolean;
        };
    };
    /** The current text. */
    value: string;
    /** What is edited ("Project name"): the field's accessible name and part of the pencil's name. */
    label: string;
    /** Shown (faint) when the value is empty, and as the field's placeholder. */
    placeholder: string;
    /** `sm`, `md` (default) or `lg`: size of the pencil, field and buttons (heights from --bk-control-*). */
    size: "sm" | "md" | "lg";
    /** Disables editing; the text explains why, as the pencil's tooltip. */
    disabledReason: string;
    /** An empty value can't be saved. */
    required: boolean;
    /** Accessible name of the pencil (default: i18n `editItem` with `label`, else `edit`). */
    editLabel: string;
    /** Whether the field is open. Set it to open or close the field yourself. */
    editing: boolean;
    private busy;
    private error;
    private i18n;
    private restoreFocus;
    constructor();
    static styles: import("lit").CSSResult[];
    private get controlSize();
    private get input();
    private get pencil();
    /** Opens the field. */
    edit(): void;
    /** Closes the field without saving. */
    cancel(): void;
    private close;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): Promise<void>;
    /** Saves the field's value (as Enter does). */
    save(): void;
    private onKeydown;
    private renderPencil;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-inline-edit": BkInlineEdit;
    }
}
//# sourceMappingURL=bk-inline-edit.d.ts.map