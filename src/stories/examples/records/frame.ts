import { html } from "lit";
import { themeMenu } from "../theme-control.js";
import { footerLinks, navigation } from "./data.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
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
import "../../../components/bk-toast-group.js";
import "../../demo-logos/lemonwave.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/login.js";
import "../../../icons/set/search.js";
// end of icons

/** The name of the label with its logo. */
export const brand = (slot: string) => html`<bk-brand slot=${slot} href="#"><bk-icon slot="start" name="demo-lemonwave-duo"></bk-icon>Lemonwave</bk-brand>`;

/** The footer of the site: the brand with one sentence, the link columns and the legal row. */
const footer = html`<bk-page-footer slot="footer">
  ${brand("brand")}
  <bk-text slot="brand" variant="small" muted>A record label and listening club for sunny melodies and soft edges.</bk-text>
  ${footerLinks.map((column) => html`<bk-page-footer-column heading=${column.label}>
    ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
  </bk-page-footer-column>`)}
  <span slot="legal">© 2026 Lemonwave</span>
  <bk-link slot="legal-end" variant="quiet" href="#">Privacy</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Terms</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Imprint</bk-link>
</bk-page-footer>`;

/**
 * The frame of the site: a flat app shell with the brand, the top navigation, search, the theme and the account.
 * In the light theme the page is orange; in the dark theme it is a deep warm black (bk.css).
 */
export const recordsFrame = (content: unknown, current = "Home") => html`<bk-shell-app class="records" data-bk-scope>
  ${brand("header")}
  <bk-nav slot="nav" orientation="horizontal" label="Site">
    ${navigation.map((name) => html`<bk-nav-item href="#" ?current=${name === current}>${name}</bk-nav-item>`)}
  </bk-nav>
  <bk-button slot="header-end" variant="ghost" icon="search" label="Search" href="#"></bk-button>
  ${themeMenu({ size: "sm", slot: "header-end" })}
  <bk-button slot="header-end" data-header-priority variant="outline" href="#">Sign in</bk-button>
  <bk-nav slot="drawer" label="Account"><bk-nav-item href="#" icon="login">Sign in</bk-nav-item></bk-nav>
  ${content}
  ${footer}
  <!-- The messages of the shop (added to the cart, welcome to the club) show in the look of the label. -->
  <bk-toast-group></bk-toast-group>
</bk-shell-app>`;
