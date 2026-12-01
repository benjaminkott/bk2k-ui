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
export function topModal(): HTMLDialogElement | undefined {
  let top: HTMLDialogElement | undefined;
  const scan = (root: ParentNode) => {
    for (const d of root.querySelectorAll<HTMLDialogElement>("dialog")) if (d.matches(":modal")) top = d;
    for (const h of root.querySelectorAll("bk-dialog")) if (h.shadowRoot) scan(h.shadowRoot);
  };
  scan(document);
  return top;
}

export interface AnnounceOptions {
  /** Use the assertive region: the text interrupts the screen reader (errors, danger). */
  assertive?: boolean;
}

const regions: Record<"polite" | "assertive", { el?: HTMLElement; timer?: ReturnType<typeof setTimeout> }> = { polite: {}, assertive: {} };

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
  live.textContent = "";
  clearTimeout(slot.timer);
  // A short pause after clearing makes the same text count as a new message.
  slot.timer = setTimeout(() => { live.textContent = text; }, 50);
}
