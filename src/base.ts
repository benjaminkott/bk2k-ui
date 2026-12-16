import { css, unsafeCSS } from "lit";
import { cloakCss } from "./internal/cloak.js";
import { plainLinkCss } from "./internal/link-styles.js";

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
export const base = css`
  /* border-box, not inherit as inside the library: this rule also reaches the library's elements in the
     app's shadow root and wins over their own :host rule. */
  :host { box-sizing: border-box; font-family: var(--bk-font); }
  *, *::before, *::after { box-sizing: border-box; }
  :host([hidden]), [hidden] { display: none !important; }
  :host, * { scrollbar-width: var(--bk-scrollbar-width, thin); }
  a:focus-visible, button:focus-visible, summary:focus-visible, [tabindex]:focus-visible {
    outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset);
  }
  ${unsafeCSS(plainLinkCss)}
`;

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
export const cloak = unsafeCSS(cloakCss);
