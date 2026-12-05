import { html } from "lit";
import { themeMenu } from "../theme-control.js";
import { footerLinks, navigation } from "./data.js";
import "../../../index.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";

/** The logo: a house on a round tile in the accent, with a folded sheet in the second accent. */
const logo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="8" fill="oklch(0.66 0.19 40)" />
  <path fill="#fff" d="M12 4.5 4.5 11v8.5h15V11z" />
  <path fill="oklch(0.62 0.12 185)" d="M9 12.5h6v7H9z" />
</svg>`;

/** The name of the product with its logo. */
export const brand = (slot: string) => html`<bk-brand slot=${slot} href="#">${logo()}Example Household</bk-brand>`;

/** The footer of the site: the brand with one sentence, the link columns and the legal row. */
const footer = html`<bk-page-footer slot="footer">
  ${brand("brand")}
  <bk-text slot="brand" variant="small" muted>Bills, contracts and the tax return of your home, in one app.</bk-text>
  ${footerLinks.map((column) => html`<bk-page-footer-column heading=${column.label}>
    ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
  </bk-page-footer-column>`)}
  <span slot="legal">© 2026 Example Household Ltd.</span>
  <span slot="notes">Prices include VAT.</span>
  <bk-link slot="legal-end" variant="quiet" href="#">Privacy</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Terms</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Imprint</bk-link>
</bk-page-footer>`;

/**
 * The frame of the site: a flat app shell with the brand, the top navigation and the account actions.
 * The document scrolls. Below the breakpoint, or when the navigation does not fit, the shell moves it
 * to the menu. "Sign in" gives way first and shows in the menu too.
 */
export const householdFrame = (content: unknown) => html`<bk-shell-app class="household" data-bk-scope>
  ${brand("header")}
  <bk-nav slot="nav" orientation="horizontal" label="Site">
    ${navigation.map((name) => html`<bk-nav-item href="#">${name}</bk-nav-item>`)}
  </bk-nav>
  <bk-cluster slot="header-end" nowrap>
    ${themeMenu({ size: "sm" })}
    <bk-button data-header-priority variant="ghost" href="#">Sign in</bk-button>
    <bk-button variant="solid" tone="accent" href="#">Start for free</bk-button>
  </bk-cluster>
  <bk-nav slot="drawer" label="Account"><bk-nav-item href="#" icon="login">Sign in</bk-nav-item></bk-nav>
  ${content}
  ${footer}
</bk-shell-app>`;
