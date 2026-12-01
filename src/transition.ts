/**
 * Page transitions: a calm cross-fade of the content of a `<bk-shell-app transitions>` while the header,
 * the navigation and the other regions stand still. It uses the View Transitions API.
 *
 * ```ts
 * import { transition } from "@bk2k/ui";
 * await transition(() => router.go("/orders/42"));
 * ```
 *
 * `update` changes the DOM (it can be async: the new page is ready when it resolves). The helper runs it
 * inside `document.startViewTransition()` when the browser has it. Without the API, or with reduced motion
 * (`prefers-reduced-motion: reduce`), it only runs `update`. It returns when `update` has changed the DOM, not when
 * the animation ends. Move focus to the heading of the new page afterwards (your task: the helper does not
 * know your page).
 *
 * The duration and the easing are `--bk-duration` and `--bk-ease`. The shell names its content region
 * `bk-content` (view-transition-name) while it has `transitions`.
 */
export async function transition(update: () => void | Promise<void>): Promise<void> {
  const doc = document as Document & { startViewTransition?: (cb: () => void | Promise<void>) => { updateCallbackDone: Promise<void>; ready: Promise<void>; finished: Promise<void> } };
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await update();
    return;
  }
  adoptStyles();
  const view = doc.startViewTransition(update);
  // A newer transition skips this one; that is no error for the caller.
  view.ready.catch(() => undefined);
  view.finished.catch(() => undefined);
  await view.updateCallbackDone;
}

let sheet: CSSStyleSheet | undefined;

/** The page itself does not animate (the shell stands still): only the content region, `bk-content`, cross-fades. */
function adoptStyles() {
  if (sheet) return;
  sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    ::view-transition-group(root) { animation-duration: 0s; }
    ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
    ::view-transition-group(bk-content) { animation-duration: var(--bk-duration); animation-timing-function: var(--bk-ease); }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}
