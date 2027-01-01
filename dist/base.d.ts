/**
 * Base rules for the shadow roots of an app's own components: the same box sizing, font,
 * `hidden` and thin scroll bars that the library's components get, and the focus ring on native
 * links, buttons, summaries and elements with a `tabindex`. A plain `<a href>` has the look of `bk-link`.
 *
 * ```ts
 * import { base } from "@bk2k/ui/base.js";
 * static styles = [base, css`…`];
 * ```
 *
 * The scroll bars take their colours from `--bk-scrollbar-thumb` and `--bk-scrollbar-track`
 * (`scrollbar-color` inherits). Do not add `::-webkit-scrollbar` rules: Chromium ignores them
 * when `scrollbar-color` or `scrollbar-width` is set.
 */
export declare const base: import("lit").CSSResult;
/**
 * The cloak for the shadow root of an app's own component. `tokens.css` hides each element of the
 * library until its module defines it, but only in the light DOM: its rule does not reach into a
 * shadow root. Add `cloak` to the styles of a component that renders elements of the library:
 *
 * ```ts
 * import { base, cloak } from "@bk2k/ui/base.js";
 * static styles = [base, cloak, css`…`];
 * ```
 *
 * The rule is the same as in `tokens.css`: after `--bk-cloak-timeout` (default `3s`) the elements show
 * again, and `--bk-cloak-timeout: 0s` switches the cloak off (the token inherits into the shadow root).
 * `data-bk-cloak="off"` works only inside the same shadow root.
 */
export declare const cloak: import("lit").CSSResult;
//# sourceMappingURL=base.d.ts.map