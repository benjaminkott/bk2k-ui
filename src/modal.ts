/**
 * Whether a modal is open, and a signal when that changes. An app uses it for work that must wait while the user is
 * in a dialog, for example a reload of the page after a deploy.
 *
 * ```js
 * import { isModalOpen, onModalChange } from "@bk2k/ui/modal.js";
 *
 * if (isModalOpen()) onModalChange((open) => { if (!open) location.reload(); });
 * else location.reload();
 * ```
 *
 * It knows every modal of the library: `bk-dialog` (not `floating`), `bk-drawer`, the drawers of `bk-shell-app`,
 * `confirmDialog()`, `chooseDialog()`, `promptDialog()`, `bk-command-palette` and `bk-lightbox`, also in a shadow root.
 * `isModalOpen()` also sees a native modal `<dialog>` of the document. `onModalChange()` does not see one: the
 * platform has no event for it.
 */
import { topModal, watchModals } from "./internal/announcer.js";

/** Whether a modal dialog is open now. On the server it is false. */
export function isModalOpen(): boolean {
  return typeof document !== "undefined" && topModal() !== undefined;
}

/**
 * Calls `listener` when the state of `isModalOpen()` changes: with `true` when the first modal opens and with `false`
 * when the last modal closes. A second modal on top of the first one does not call it. Returns the function that
 * stops the listener.
 */
export function onModalChange(listener: (open: boolean) => void): () => void {
  let open = isModalOpen();
  return watchModals(() => {
    const now = isModalOpen();
    if (now === open) return;
    open = now;
    listener(now);
  });
}
