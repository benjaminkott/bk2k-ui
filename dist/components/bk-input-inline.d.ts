import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-button.js";
import "../icons/set/check.js";
import "../icons/set/close.js";
import "../icons/set/edit.js";
import "../icons/set/save.js";
import "#bk/i18n/parts/en/components/bk-input-inline.js";
import "#bk/i18n/parts/de/components/bk-input-inline.js";
export interface InputInlineSaveDetail {
    /** The new, trimmed value. */
    value: string;
    /**
     * Confirms the save: `done()` closes the field and accepts the value, `done(message)` keeps the
     * field open and shows the message. Call `event.preventDefault()` to confirm later (async);
     * without it the field accepts the value at once.
     */
    done: (error?: string) => void;
}
/**
 * Text that turns into a field to edit it in place: a title, a name, a label.
 *
 * ```html
 * <bk-input-inline label="Project name" value="Quarterly report"></bk-input-inline>
 * ```
 *
 * A pencil button next to the text (shown on hover and focus, always on touch screens) makes the
 * text editable in place. `--bk-input-inline-edit-opacity: 1` shows it always. A click on the text does the same. The field receives the focus when it opens.
 * The pencil is in the row after the text, also while it is hidden. So the element is never narrower than the text
 * and its pencil: a container that is as wide as its content (a heading in a page header) does not cut the text. Content
 * after the element does not move when the pencil shows. A text that fills the line gets shorter, and the pencil stays inside the line.
 * A field rendered open from the start (`editing` in the markup) waits for the user. On hover the text shows a tint where
 * the frame of the open field is. The check button replaces the pencil.
 * Enter, the check, Tab out of the element and a click outside save, as in a cell of a spreadsheet. Only Esc and the
 * cancel button of an `edit` control cancel. Esc never reaches a surrounding dialog. After Enter, the check or Esc, the
 * focus returns to the pencil. The first Tab reaches the check. The next Tab saves and moves the focus on.
 *
 * Editing does not change the look of the line. The field uses the font, weight, colour and line
 * height of the text. The text stays where it is, and the field is as wide as its text. The frame
 * of the field and the buttons extend over the line around it, so the line does not get taller and
 * the text does not move. The check is where the pencil was. An error shows under the field, over the
 * content below it. Use it for a title or a name on its own: in running text the frame extends
 * over the space to the word before it.
 *
 * Saving fires `save` with `{ value, done }`. For a server round trip call `preventDefault()`,
 * then `done()` on success or `done("Name already taken")` to keep the field open with that
 * error (shown under the field and announced as an alert); the field is busy until then. Without `preventDefault()` the field
 * accepts the new value right away. An unchanged value closes the field like cancel. An empty value also fires `save`
 * (without `required`), so the app can put a default name in its place. An error keeps the field open and takes the focus
 * back, also after Tab or a click outside.
 *
 * **Any field.** Put a form control in the `edit` slot to edit more than text: a select, a date, a text area, a
 * combobox. Put the read view in the `display` slot (a badge, a formatted date, a link); without it the view shows
 * `value` as text.
 *
 * ```html
 * <bk-input-inline label="Due date" value="2026-12-01">
 *   <bk-input-date slot="edit" label="Due date"></bk-input-date>
 * </bk-input-inline>
 * ```
 *
 * `value` stays the saved value as a string. The control opens with it, `save` reads the `value` of the control,
 * cancel puts the saved value back into it. The control checks its own validity (`reportValidity()`) before
 * `save` fires; `done(message)` shows a message under it as it does for text. Enter saves in a one-line
 * text control, Ctrl+Enter (⌘+Enter on a Mac) in a multiline field, and Esc cancels (a control that handles Esc itself, such as an open select list, receives it first).
 * A cancel button next to the check lets a pointer user cancel. Give the control its own `label`
 * (it is not shown as a label row inside the edit view, so use `aria-label`) and, if it has one, remove
 * its hint. The control stays in the form: it submits the saved value while closed.
 *
 * @slot display - The read view. Default: the value as text. A click on it opens the field (not on a link or a button inside it).
 * @slot edit - The form control to edit with. Default: a text field.
 * @csspart display - The wrapper of the `display` slot.
 * @csspart cancel-button - The cancel button next to the check, with an `edit` control.
 * @csspart text - The displayed text.
 * @csspart edit-button - The pencil button.
 * @csspart input - The `<input>` while editing.
 * @csspart save-button - The check button, in the place of the pencil.
 * @csspart error - The error under the field.
 * @cssprop --bk-input-inline-gap - Space between text, field and buttons (default --bk-space-1).
 * @cssprop --bk-input-inline-pad-inline - How far the frame of the field extends beside the text (default --bk-space-1-5).
 * @cssprop --bk-input-inline-pad-block - How far it extends above and below the text (default --bk-space-1).
 * @cssprop --bk-input-inline-hover-bg - Tint of the text on hover, where the field opens (default --bk-hover).
 * @cssprop --bk-input-inline-edit-opacity - Opacity of the pencil at rest, while it has no hover and no focus (default 0: hidden; 1: always visible).
 * @cssprop --bk-input-inline-placeholder-color - Text colour of the placeholder (default --bk-text-faint).
 * @cssprop --bk-input-inline-error-color - Error text colour (default --bk-danger-text).
 * @cssprop --bk-input-inline-error-bg - Background of the error under the field (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-inline-error-shadow - Shadow of the error under the field (default --bk-layer-overlay-shadow).
 * @fires {CustomEvent<InputInlineSaveDetail>} save - The user confirms a changed value; `event.detail` is `{ value, done }`.
 * @fires {Event} cancel - The field closes without saving: Esc, the cancel button or an unchanged value (does not bubble, so dialogs around it stay open).
 *
 * @tag bk-input-inline
 * @keyboard Enter, Space - On the edit button: open the field.
 * @keyboard Enter - In the field: save. A multiline field and a list in the `edit` slot keep their own Enter.
 * @keyboard Ctrl+Enter, ⌘+Enter - In a multiline field: save.
 * @keyboard Tab, Shift+Tab - Out of the element: save and move the focus on. Inside it, Tab reaches the check first.
 * @keyboard Escape - Cancel and show the old value. A dialog around the field stays open.
 * @a11y The read view is text with an edit button that names what it edits. The open field receives the focus and names the Escape key in its description. After save or cancel the focus returns to the edit button. An error is an alert.
 */
export declare class BkInputInline extends BkElement {
    static properties: {
        value: {};
        label: {};
        placeholder: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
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
    /** An empty value cannot be saved. */
    required: boolean;
    /** Accessible name of the pencil (default: i18n `editItem` with `label`, else `edit`). */
    editLabel: string;
    /** Whether the field is open. Set it to open or close the field. */
    editing: boolean;
    private busy;
    private error;
    private i18n;
    private internals;
    private restoreFocus;
    private customDisplay;
    private customEdit;
    private adopted;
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
    /** The slotted form control of the `edit` slot. */
    private get control();
    /** The slotted control is a field of several lines, where Enter makes a new line. */
    private get multiline();
    /** Puts the saved value into the slotted control. */
    private syncControl;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): Promise<void>;
    /** Saves the field's value (as Enter does). */
    save(): void;
    private onKeydown;
    /** Enter and Esc in an `edit` control. A one-line text control saves on Enter before it submits a form. A multiline one saves on Ctrl+Enter or ⌘+Enter. Any other control keeps its own Enter and Esc (list picks, open lists) and receives them first. */
    private onControlKey;
    private renderPencil;
    /** The check, in the place of the pencil: the line keeps its length. */
    private renderSave;
    /** A click on the read view opens the field, unless it hits a link or a button of the view. */
    private onDisplayClick;
    /** A press outside the element saves; a save in progress stays. */
    private onOutside;
    /**
     * Focus that leaves the element (Tab, Shift+Tab) saves. Focus that moves inside it (the check, the popup of a control)
     * does not. Without a new target (the window loses the focus) the field stays open.
     */
    private onFocusOut;
    disconnectedCallback(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-inline": BkInputInline;
    }
}
//# sourceMappingURL=bk-input-inline.d.ts.map