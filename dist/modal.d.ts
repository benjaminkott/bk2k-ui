/** Whether a modal dialog is open now. On the server it is false. */
export declare function isModalOpen(): boolean;
/**
 * Calls `listener` when the state of `isModalOpen()` changes: with `true` when the first modal opens and with `false`
 * when the last modal closes. A second modal on top of the first one does not call it. Returns the function that
 * stops the listener.
 */
export declare function onModalChange(listener: (open: boolean) => void): () => void;
//# sourceMappingURL=modal.d.ts.map