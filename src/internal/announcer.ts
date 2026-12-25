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

/** The native dialogs of the open modal `<bk-dialog>`s (and `<bk-drawer>`s), in the order in which they opened. */
const modals: HTMLDialogElement[] = [];
const modalWatchers = new Set<() => void>();

/**
 * A `<bk-dialog>` reports its native dialog when it opens as a modal (`open` true) and when it closes. So
 * `topModal()` also finds a dialog in the shadow root of another element (the drawer of `<bk-shell-app>`).
 */
export function trackModal(dialog: HTMLDialogElement, open: boolean) {
  const at = modals.indexOf(dialog);
  if (at >= 0) modals.splice(at, 1);
  if (open) modals.push(dialog);
  for (const watcher of [...modalWatchers]) watcher();
}

/** A native `<dialog>` of the document opens or closes. The events do not bubble, but the document can capture them. */
function onNativeDialog(e: Event) {
  if (e.target instanceof HTMLDialogElement) for (const watcher of [...modalWatchers]) watcher();
}

/**
 * Calls `watcher` after a `<bk-dialog>` opens or closes as a modal, and after a native `<dialog>` of the document opens
 * or closes. Returns the function that stops it.
 */
export function watchModals(watcher: () => void): () => void {
  if (!modalWatchers.size) for (const type of ["toggle", "close"]) document.addEventListener(type, onNativeDialog, true);
  modalWatchers.add(watcher);
  return () => {
    modalWatchers.delete(watcher);
    if (!modalWatchers.size) for (const type of ["toggle", "close"]) document.removeEventListener(type, onNativeDialog, true);
  };
}

/** The topmost open modal dialog: a `<bk-dialog>` in any shadow root, else a native modal `<dialog>` of the document. */
export function topModal(): HTMLDialogElement | undefined {
  for (let i = modals.length - 1; i >= 0; i--) {
    const d = modals[i];
    if (d.isConnected && d.matches(":modal")) return d;
  }
  let top: HTMLDialogElement | undefined;
  for (const d of document.querySelectorAll<HTMLDialogElement>("dialog")) if (d.matches(":modal")) top = d;
  return top;
}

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

const regions: Record<"polite" | "assertive", { el?: HTMLElement; timer?: ReturnType<typeof setTimeout>; pending: { text: string; source?: object }[] }> =
  { polite: { pending: [] }, assertive: { pending: [] } };

export function announce(text: string, options: AnnounceOptions = {}) {
  if (!text || typeof document === "undefined") return;
  const kind = options.assertive ? "assertive" : "polite";
  const slot = regions[kind];
  if (!slot.el) {
    const el = (slot.el = document.createElement("div"));
    el.setAttribute("aria-live", kind);
    el.setAttribute("aria-atomic", "true");
    el.setAttribute("data-bk-announcer", kind === "polite" ? "" : kind);
    // The same hidden-text pattern as `srOnly`; inline, because the region has no stylesheet.
    el.style.cssText = "position:fixed;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
  }
  const live = slot.el;
  const home: ParentNode = topModal() ?? document.body;
  if (live.parentNode !== home) home.append(live);
  // The messages of different senders in one short window are read together, each as its own line, in the order of
  // the calls: two alerts that connect in one update do not drop each other.
  const at = slot.pending.findIndex((m) => m.source === options.source);
  if (at >= 0) slot.pending.splice(at, 1);
  slot.pending.push({ text, source: options.source });
  live.textContent = "";
  clearTimeout(slot.timer);
  // A short pause after clearing makes the same text count as a new message.
  slot.timer = setTimeout(() => {
    live.replaceChildren(...slot.pending.map((m) => Object.assign(document.createElement("div"), { textContent: m.text })));
    slot.pending = [];
  }, 50);
}
