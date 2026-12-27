import "./bk-alert.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-dialog.js";
import "../icons/set/close.js";
import "../icons/set/warning.js";
import "#bk/i18n/parts/en/components/confirm.js";
import "#bk/i18n/parts/de/components/confirm.js";
import "#bk/i18n/parts/load/components/confirm.js";
export interface ConfirmOptions {
    heading: string;
    /** Body text under the heading. A blank line starts a new paragraph, a line break stays one. A word that is longer than the line breaks. */
    message?: string;
    /** Icon before the heading, in a tile (default for `danger`: `warning`). */
    icon?: string;
    /** Confirm button label (default: i18n `confirm`). */
    confirmLabel?: string;
    /** Cancel button label (default: i18n `cancel`). */
    cancelLabel?: string;
    /** Styles the confirm button as destructive and opens an alert dialog (`role="alertdialog"`): focus starts on Cancel and a click on the backdrop does not dismiss it. */
    danger?: boolean;
    /**
     * An async action that the confirm button starts. While it runs, the confirm button shows `loading`, Cancel is disabled,
     * and Esc, the backdrop and the close button do not dismiss the dialog. When the action fulfils, the dialog closes and
     * the promise resolves to true. When it rejects, the dialog stays open and shows the error message in a `bk-alert`
     * (the message "Cannot complete the action." if the error has no message). The user can try again or cancel.
     */
    action?: () => Promise<unknown>;
}
export interface ChooseOptions extends ConfirmOptions {
    /** Further answers, shown between Cancel and the confirm button. */
    choices: {
        value: string;
        label: string;
        icon?: string;
    }[];
}
/**
 * Asks a yes/no question in a `<bk-dialog>` and resolves to true when confirmed. Composed from
 * `<bk-dialog>` and `<bk-button>`, so it picks up every token override of those.
 *
 *   if (await confirmDialog({ heading: "Delete project?", message: "This cannot be undone.", danger: true, confirmLabel: "Delete" })) { ... }
 *
 * With `action`, the dialog runs the async action on confirm and stays open until it fulfils (see `ConfirmOptions.action`):
 *
 *   await confirmDialog({ heading: "Delete project?", danger: true, confirmLabel: "Delete", action: () => api.deleteProject(id) });
 *
 * Focus: with `danger`, the focus starts on Cancel (the safe answer); otherwise on the confirm button. The focus does not
 * change the answer: Enter activates the focused button, as in a native dialog.
 */
export declare function confirmDialog(o: ConfirmOptions): Promise<boolean>;
/**
 * Asks a question with more answers than yes and no: the `choices` stand between Cancel and the
 * confirm button. Resolves to the chosen answer's `value`, `"confirm"` for the confirm button, or
 * `null` for Cancel (also Esc).
 *
 *   const choice = await chooseDialog({ heading: "Start fresh?", confirmLabel: "Start fresh",
 *     choices: [{ value: "handoff", label: "Hand off first", icon: "description" }] });
 */
export declare function chooseDialog(o: ChooseOptions): Promise<string | null>;
export interface PromptOptions extends Omit<ConfirmOptions, "danger" | "action"> {
    /** The label of the field. */
    label: string;
    /** The text in the field when the dialog opens, for example the current name. */
    value?: string;
    /** A hint under the field. */
    hint?: string;
    /** Placeholder of the empty field. */
    placeholder?: string;
    /** The answer may not be empty (default true). An answer of only spaces counts as empty. */
    required?: boolean;
    /** Removes the spaces at the start and the end of the answer (default true). */
    trim?: boolean;
    /** Checks the answer (after `trim`) when the user confirms: a message keeps the dialog open and shows in the field; null accepts. */
    validate?: (value: string) => string | null | undefined;
    /**
     * An async action that the confirm button starts with the answer, after `validate` accepts it. While it runs, the confirm
     * button shows `loading`, Cancel is disabled, the field is read-only, and Esc, the backdrop and the close button do not
     * dismiss the dialog. When the action fulfils, the dialog closes and the promise resolves to the answer. When it rejects,
     * the dialog stays open and shows the error message in a `bk-alert` (the message "Cannot complete the action." if the
     * error has no message). The user can change the answer and try again, or cancel.
     */
    action?: (value: string) => Promise<unknown>;
}
/**
 * Asks for one line of text in a `<bk-dialog>`, for example a new name. Resolves to the text when the user confirms
 * (the button or Enter), or `null` for Cancel and Esc. The field is a `<bk-input-text>`: it starts with `value`
 * selected, and a `required` field (default) does not let an empty answer through. The answer has no spaces at its ends
 * (`trim`, default true). `validate` checks the answer: its message shows in the field, and the dialog stays open.
 *
 *   const name = await promptDialog({ heading: "Rename the project", label: "Name", value: project.name, confirmLabel: "Rename",
 *     validate: (v) => (names.includes(v) ? "A project with this name exists." : null) });
 *
 * With `action`, the dialog runs the async action with the answer and stays open until it fulfils (see `PromptOptions.action`):
 *
 *   await promptDialog({ heading: "New project", label: "Name", confirmLabel: "Create", action: (name) => api.createProject(name) });
 */
export declare function promptDialog(o: PromptOptions): Promise<string | null>;
//# sourceMappingURL=confirm.d.ts.map