/**
 * Base rules for the shadow roots of an app's own components: the same box sizing, font,
 * `hidden` and thin scroll bars that the library's components get, and the focus ring on native
 * links, buttons, summaries and elements with a `tabindex`.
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
//# sourceMappingURL=base.d.ts.map