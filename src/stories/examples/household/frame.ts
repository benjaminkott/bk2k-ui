import { html } from "lit";
import { themeMenu } from "../theme-control.js";
import { footerLinks, navigation } from "./data.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
// The font of the example. It is not in the package.
import "@fontsource-variable/bricolage-grotesque";
import "./bk.css";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-link.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-page-footer.js";
import "../../../components/bk-page-footer-column.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-text.js";
import "../../demo-logos/hearthfile.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/login.js";
// end of icons

/** The name of the product with its logo. */
export const brand = (slot: string) => html`<bk-brand slot=${slot} href="#"><bk-icon slot="start" name="demo-hearthfile-duo"></bk-icon>Hearthfile</bk-brand>`;

/** The footer of the site: the brand with one sentence, the link columns and the legal row. */
const footer = html`<bk-page-footer slot="footer">
  ${brand("brand")}
  <bk-text slot="brand" variant="small" muted>Bills, contracts and the tax return of your home, in one app.</bk-text>
  ${footerLinks.map((column) => html`<bk-page-footer-column heading=${column.label}>
    ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
  </bk-page-footer-column>`)}
  <span slot="legal">© 2026 Hearthfile Ltd.</span>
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
  ${themeMenu({ size: "sm", slot: "header-end" })}
  <bk-button slot="header-end" data-header-priority variant="ghost" href="#">Sign in</bk-button>
  <bk-button slot="header-end" variant="solid" tone="accent" href="#">Start for free</bk-button>
  <bk-nav slot="drawer" label="Account"><bk-nav-item href="#" icon="login">Sign in</bk-nav-item></bk-nav>
  ${content}
  ${footer}
</bk-shell-app>`;
