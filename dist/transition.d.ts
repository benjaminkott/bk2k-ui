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
export declare function transition(update: () => void | Promise<void>, { from, to }?: TransitionOptions): Transition;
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
//# sourceMappingURL=transition.d.ts.map