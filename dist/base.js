import { css } from "lit";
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
export const base = css `
  /* border-box, not inherit as inside the library: this rule also reaches the library's elements in the
     app's shadow root and wins over their own :host rule. */
  :host { box-sizing: border-box; font-family: var(--bk-font); }
  *, *::before, *::after { box-sizing: border-box; }
  :host([hidden]), [hidden] { display: none !important; }
  :host, * { scrollbar-width: var(--bk-scrollbar-width, thin); }
  a:focus-visible, button:focus-visible, summary:focus-visible, [tabindex]:focus-visible {
    outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset);
  }
`;
//# sourceMappingURL=base.js.map