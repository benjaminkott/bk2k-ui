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
/**
 * A `<bk-dialog>` reports its native dialog when it opens as a modal (`open` true) and when it closes. So
 * `topModal()` also finds a dialog in the shadow root of another element (the drawer of `<bk-shell-app>`).
 */
export declare function trackModal(dialog: HTMLDialogElement, open: boolean): void;
/**
 * Calls `watcher` after a `<bk-dialog>` opens or closes as a modal, and after a native `<dialog>` of the document opens
 * or closes. Returns the function that stops it.
 */
export declare function watchModals(watcher: () => void): () => void;
/** The topmost open modal dialog: a `<bk-dialog>` in any shadow root, else a native modal `<dialog>` of the document. */
export declare function topModal(): HTMLDialogElement | undefined;
export interface AnnounceOptions {
    /** Use the assertive region: the text interrupts the screen reader (errors, danger). */
    assertive?: boolean;
    /**
     * The sender. In one short window a new message replaces the pending message of the same sender. Messages of
     * different senders are read together (two alerts that connect in one update). Messages without a sender replace
     * each other (a count that changes quickly).
     */
    source?: object;
}
export declare function announce(text: string, options?: AnnounceOptions): void;
//# sourceMappingURL=announcer.d.ts.map