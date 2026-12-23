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
export declare function transition(update: () => void | Promise<void>): Promise<void>;
//# sourceMappingURL=transition.d.ts.map