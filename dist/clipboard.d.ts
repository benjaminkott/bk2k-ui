import { type TemplateResult } from "lit";
import "#bk/i18n/parts/en/clipboard.js";
import "#bk/i18n/parts/de/clipboard.js";
import "#bk/i18n/parts/load/clipboard.js";
/**
 * Writes `text` to the clipboard and throws an `Error` when it cannot. Uses the async Clipboard API;
 * where it is missing or refused (an insecure context, an old browser), it falls back to a hidden
 * `<textarea>` and `document.execCommand("copy")`.
 */
export declare function copyTextOrThrow(text: string): Promise<void>;
/** Writes `text` to the clipboard (see `copyTextOrThrow`). Resolves `true` when it copied the text, `false` when it could not. */
export declare function copyText(text: string): Promise<boolean>;
/**
 * Writes `text` to the clipboard (see `copyTextOrThrow`). When the browser refuses the copy, it opens the dialog of
 * `copyByHand()`, so the user can copy the text with the keyboard. Resolves `true` when it copied the text. Resolves
 * `false` after the user closes the dialog.
 */
export declare function copyTextOrByHand(text: string, options?: CopyByHandOptions): Promise<boolean>;
/** The detail of `copyfailed`: the reason that the browser gave, and the text that the element did not copy. */
export interface CopyFailedDetail {
    error: Error;
    text: string;
}
export interface CopyByHandOptions {
    /** The heading of the dialog (default: i18n `copyByHandHeading`). */
    heading?: string;
    /** The label of the field (default: i18n `copyByHandLabel`). */
    label?: string;
    /** The instruction under the field (default: i18n `copyByHandKeys` with the copy shortcut of the platform, `copyByHandTouch` on a touch screen). */
    instruction?: string;
    /** The label of the button that closes the dialog (default: i18n `copyByHandDone`). */
    doneLabel?: string;
    /** The language of the texts (default: the language of the page). */
    locale?: string;
}
/**
 * The content of the dialog of `copyByHand()`: a read-only field with `text`, and the instruction as its hint. The field
 * selects the whole text when it gets the focus. Use it inline where a page shows the text to copy itself. It needs
 * `bk-input-text` (`import "@bk2k/ui/bk-input-text.js"`).
 */
export declare function copyByHandContent(text: string, options?: CopyByHandOptions & {
    autofocus?: boolean;
}): TemplateResult;
/**
 * Shows `text` in a dialog for a copy by hand. Use it where the browser refuses every copy (an insecure context, a
 * refused permission, an embedded web view). The text is in a read-only field. The field has the focus, and its text is
 * selected. The instruction names the copy shortcut of the platform (Ctrl+C, ⌘C). A button closes the dialog. The
 * promise resolves when the dialog closes.
 *
 *   if (!(await copyText(url))) await copyByHand(url);
 *
 * The dialog is a `<bk-dialog>` with `copyByHandContent()` and a `<bk-button>`, so it uses their tokens. The function
 * loads these elements on its first call. With the condition `bk-static`, the app imports them.
 */
export declare function copyByHand(text: string, options?: CopyByHandOptions): Promise<void>;
//# sourceMappingURL=clipboard.d.ts.map