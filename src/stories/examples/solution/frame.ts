import { html } from "lit";
import { themeMenu } from "../theme-control.js";
import { footerLinks, navigation } from "./data.js";
import "../../../index.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";

/** Example Settle: two strokes that meet on a square tile in a fixed deep blue. A brand colour stays fixed, as in a real logo. */
const settleLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="5" fill="#1e3a6e" />
  <path d="M6.5 9h11M6.5 15h11" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
  <circle cx="17.5" cy="15" r="2.2" fill="#9ec5ff" />
</svg>`;

/** The name of the product with its logo. */
const brand = (slot: string) => html`<bk-brand slot=${slot} href="#">${settleLogo()}Example Settle</bk-brand>`;

/** The footer of the site: the brand with one sentence, the link columns and the legal row. */
const footer = html`<bk-page-footer slot="footer">
  ${brand("brand")}
  <bk-text slot="brand" variant="small" muted>Payments for carriers, suppliers and marketplaces, released by the proof of delivery.</bk-text>
  ${footerLinks.map((column) => html`<bk-page-footer-column heading=${column.label}>
    ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
  </bk-page-footer-column>`)}
  <span slot="legal">© 2026 Example Settle Ltd.</span>
  <bk-link slot="legal-end" variant="quiet" href="#">Privacy</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Terms</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Imprint</bk-link>
</bk-page-footer>`;

/**
 * The frame of the site: a flat app shell with the brand, the top navigation and the two account actions.
 * The document scrolls, and the footer is a `bk-page-footer`. Below the breakpoint, or when the navigation
 * does not fit, the shell moves it to the menu. "Sign in" gives way first and shows in the menu too.
 */
export const solutionFrame = (content: unknown) => html`<bk-shell-app class="settle" data-bk-scope>
  ${brand("header")}
  <bk-nav slot="nav" orientation="horizontal" label="Site">
    ${navigation.map((name) => html`<bk-nav-item href="#" ?current=${name === "Solutions"}>${name}</bk-nav-item>`)}
  </bk-nav>
  <bk-cluster slot="header-end" nowrap>
    ${themeMenu({ size: "sm" })}
    <bk-button data-header-priority variant="ghost" href="#">Sign in</bk-button>
    <bk-button variant="solid" tone="accent" href="#">Talk to sales</bk-button>
  </bk-cluster>
  <bk-nav slot="drawer" label="Account"><bk-nav-item href="#" icon="login">Sign in</bk-nav-item></bk-nav>
  ${content}
  ${footer}
</bk-shell-app>`;
