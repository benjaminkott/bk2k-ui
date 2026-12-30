/**
 * Page transitions: a calm cross-fade of the content of a `<bk-shell-app transitions>` while the header,
 * the navigation and the other regions stand still. It uses the View Transitions API.
 *
 * ```ts
 * import { transition } from "@bk2k/ui/transition.js";
 * await transition(() => router.go("/orders/42"));
 * ```
 *
 * `update` changes the DOM (it can be async: the new page is ready when it resolves). The helper runs it
 * inside `document.startViewTransition()` when the browser has it. Without the API, or with reduced motion
 * (`prefers-reduced-motion: reduce`), it only runs `update`. The promise resolves when `update` has changed the DOM,
 * not when the animation ends. Its property `finished` is a promise for the end of the animation. Move focus to the
 * heading of the new page after the change (your task: the helper does not know your page).
 *
 * **One element that moves.** `from` is an element of the old page, `to` returns the same thing on the new page. The
 * element moves to its new place and size, below the regions of the shell. The way back is the same call with the
 * large element as `from`:
 *
 * ```ts
 * await transition(() => router.go("/photos/7"), { from: thumbnail, to: () => document.querySelector(".photo") });
 * ```
 *
 * Both elements are in the document. The browser ignores an element in a shadow root: pass its host.
 *
 * A new call while a transition runs ends that transition at once. The `update` of both calls runs.
 *
 * The duration and the easing are `--bk-duration` and `--bk-ease`, for the moving element `--bk-duration-slow` and
 * `--bk-ease-emphasized`.
 */
export function transition(update: () => void | Promise<void>, { from, to }: TransitionOptions = {}): Transition {
  const doc = document as Document & { startViewTransition?: (cb: () => void | Promise<void>) => { updateCallbackDone: Promise<void>; ready: Promise<void>; finished: Promise<void> } };
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const changed = (async () => update())();
    return withEnd(changed, changed.catch(() => undefined));
  }
  // Two elements with one name cancel the animation, so an earlier transition gives its names back first.
  if (running) restoreNames(running);
  const run: Run = (running = new Map());
  adoptStyles();
  if (from) setName(run, from);
  const view = doc.startViewTransition(async () => {
    restoreNames(run);
    await update();
    const target = from && running === run ? to?.() : null;
    if (target) setName(run, target);
  });
  // A newer transition skips this one; that is no error for the caller.
  view.ready.catch(() => undefined);
  const finished = view.finished.catch(() => undefined).then(() => {
    restoreNames(run);
    if (running !== run) return;
    running = undefined;
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
  });
  return withEnd(view.updateCallbackDone, finished);
}

/** The element that moves from the old page to the new one, see `transition()`. */
export interface TransitionOptions {
  /** The element on the old page. Without it, the content only cross-fades. */
  from?: HTMLElement | null;
  /** Returns the element on the new page. The helper calls it after `update`. Without a result, `from` fades out. */
  to?: () => HTMLElement | null | undefined;
}

/** Resolves when the DOM has changed. `finished` resolves when the animation has ended; it never rejects. */
export interface Transition extends Promise<void> {
  readonly finished: Promise<void>;
}

function withEnd(changed: Promise<void>, finished: Promise<void>): Transition {
  return Object.assign(changed.then(() => undefined), { finished });
}

/** The elements that a transition named, with the inline name that each one had before. */
type Run = Map<HTMLElement, string>;
let running: Run | undefined;

const NAME = "view-transition-name";

function setName(run: Run, el: HTMLElement) {
  run.set(el, el.style.getPropertyValue(NAME));
  el.style.setProperty(NAME, "bk-shared");
}

function restoreNames(run: Run) {
  for (const [el, name] of run) name ? el.style.setProperty(NAME, name) : el.style.removeProperty(NAME);
  run.clear();
}

let sheet: CSSStyleSheet | undefined;

/** The regions of the shell around the content. */
const FRAME = ["banner", "header", "sidebar", "nav-panel", "aside", "statusbar", "footer", "bottom-nav"];

/**
 * The page itself does not animate (the shell stands still): only the content region, `bk-content`, cross-fades. The
 * browser takes names only from the styles of the document, not from a shadow root, so the names of the regions are here.
 * The regions of the frame have names too: the content that scrolled under the header stays under it. The sheet is there
 * only while a transition runs, because each name makes a stacking context.
 */
function adoptStyles() {
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      bk-shell-app[transitions]::part(main) { view-transition-name: bk-content; }
      ::view-transition-group(root) { animation-duration: 0s; }
      ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
      ::view-transition-group(bk-content) { animation-duration: var(--bk-duration); animation-timing-function: var(--bk-ease); }
      ::view-transition-group(bk-shared) { z-index: 1; animation-duration: var(--bk-duration-slow); animation-timing-function: var(--bk-ease-emphasized); }
      ::view-transition-old(bk-shared), ::view-transition-new(bk-shared) { block-size: 100%; object-fit: cover; overflow: clip; }
      ${FRAME.map((part) => `
        bk-shell-app[transitions]::part(${part}) { view-transition-name: bk-frame-${part}; }
        ::view-transition-group(bk-frame-${part}) { z-index: 2; animation-duration: 0s; }
        ::view-transition-old(bk-frame-${part}) { display: none; }
        ::view-transition-new(bk-frame-${part}) { animation: none; }`).join("")}
    `);
  }
  if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}
