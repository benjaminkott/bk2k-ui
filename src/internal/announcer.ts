/**
 * Announces a text to screen readers through one shared, visually hidden live region in
 * `document.body` (polite). A component calls `announce()` after a change the user cannot see
 * through focus, e.g. a new sort order, a new page, a changed selection.
 *
 * The region is out of the shadow roots, so it works from every component. A text that repeats
 * is announced again: the region is cleared first.
 */
let region: HTMLElement | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

export function announce(text: string) {
  if (!text || typeof document === "undefined") return;
  if (!region?.isConnected) {
    region = document.createElement("div");
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "true");
    region.setAttribute("data-bk-announcer", "");
    // The same hidden-text pattern as `srOnly`; inline, because the region has no stylesheet.
    region.style.cssText = "position:fixed;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
    document.body.append(region);
  }
  const live = region;
  live.textContent = "";
  clearTimeout(timer);
  // A short pause after clearing makes the same text count as a new message.
  timer = setTimeout(() => { live.textContent = text; }, 50);
}
