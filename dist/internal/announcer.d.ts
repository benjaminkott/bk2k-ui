/**
 * Announces a text to screen readers through a shared, visually hidden live region (polite; with
 * `{ assertive: true }` a second, assertive region).
 * A component calls `announce()` after a change the user cannot see through focus, for example a new
 * sort order, a new page, a changed selection.
 *
 * The region lives in `document.body`. While a modal dialog is open, everything outside the
 * dialog is inert and a region there is silent (WCAG 4.1.3). Then the region moves into the
 * topmost modal dialog (for `<bk-dialog>`: into its native `<dialog>` in the shadow root) and
 * returns to `body` with the next call after the dialog closed.
 *
 * The region announces a text that repeats again: it clears the region first.
 */
/** The topmost open modal dialog, also inside the shadow root of a `<bk-dialog>`. */
export declare function topModal(): HTMLDialogElement | undefined;
export interface AnnounceOptions {
    /** Use the assertive region: the text interrupts the screen reader (errors, danger). */
    assertive?: boolean;
}
export declare function announce(text: string, options?: AnnounceOptions): void;
//# sourceMappingURL=announcer.d.ts.map