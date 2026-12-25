import { css, unsafeCSS } from "lit";
import { cloakCss } from "./internal/cloak.js";
import { plainLinkCss } from "./internal/link-styles.js";
const base = css`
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
const cloak = unsafeCSS(cloakCss);
export {
  base,
  cloak
};
//# sourceMappingURL=base.js.map
