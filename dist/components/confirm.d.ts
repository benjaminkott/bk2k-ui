import "./bk-button.js";
import "./bk-icon-tile.js";
import "./bk-stack.js";
import "./bk-dialog.js";
export interface ConfirmOptions {
    heading: string;
    /** Body text under the heading. A blank line starts a new paragraph, a line break stays one. */
    message?: string;
    /** Icon before the heading, in a tile (default for `danger`: `warning`). */
    icon?: string;
    /** Confirm button label (default: i18n `confirm`). */
    confirmLabel?: string;
    /** Cancel button label (default: i18n `cancel`). */
    cancelLabel?: string;
    /** Styles the confirm button as destructive and opens an alert dialog (`role="alertdialog"`): focus starts on Cancel and a click on the backdrop does not dismiss it. */
    danger?: boolean;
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
//# sourceMappingURL=confirm.d.ts.map