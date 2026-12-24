import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { themeMenu } from "../theme-control.js";
import { footerLinks } from "./data.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-link.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-page-footer.js";
import "../../../components/bk-page-footer-column.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
import "../../demo-logos/harbour-house.js";

export type Page = "home" | "rooms" | "journal" | "gallery";

/** The name of the house with its logo, a low sun over the waves. */
export const brand = (slot?: string) => html`<bk-brand slot=${slot ?? nothing} href="#"><bk-icon slot="start" name="demo-harbour-house-duo"></bk-icon>Harbour House</bk-brand>`;

/** A form of the demo does not send: it says what a real one does. */
export const submit = (message: string) => (e: SubmitEvent) => {
  e.preventDefault();
  toast(message, { tone: "success" });
};

/** The footer of the site: the brand with the newsletter, the link columns and the legal row. */
const footer = html`<bk-page-footer slot="footer">
  ${brand("brand")}
  <bk-text slot="brand" variant="small" muted>Nine rooms in an old stone house on the cliff, with a kitchen, a sauna and a tidal pool.</bk-text>
  <form slot="brand" @submit=${submit("Thank you. The next letter comes with the spring tides.")}>
    <bk-stack>
      <bk-input-text name="email" type="email" label="Letters from the coast" hint="Four mails a year. Leave at any time." required
        autocomplete="email" placeholder="you@example.com"></bk-input-text>
      <bk-cluster><bk-button type="submit" variant="outline">Subscribe</bk-button></bk-cluster>
    </bk-stack>
  </form>
  ${footerLinks.map((column) => html`<bk-page-footer-column heading=${column.label}>
    ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
  </bk-page-footer-column>`)}
  <span slot="legal">© 2026 Harbour House.</span>
  <span slot="notes">Cliff Road 4, Saltmere.</span>
  <bk-link slot="legal-end" variant="quiet" href="#">Privacy</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Terms</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Imprint</bk-link>
</bk-page-footer>`;

/**
 * The frame of every page: a flat app shell with the brand, the site navigation, the theme and the
 * booking button in the header. The document scrolls, and the footer is a `bk-page-footer`.
 * Below the breakpoint, or when the navigation does not fit, the shell moves it to the menu.
 */
export function siteFrame(current: Page, content: unknown) {
  const item = (page: Page, label: string) => html`<bk-nav-item href="#" ?current=${current === page}>${label}</bk-nav-item>`;
  return html`<bk-shell-app class="harbour" data-bk-scope>
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal" label="Site">
      ${item("home", "The house")}
      ${item("rooms", "Rooms")}
      ${item("journal", "Journal")}
      ${item("gallery", "Gallery")}
    </bk-nav>
    ${themeMenu({ size: "sm", slot: "header-end" })}
    <bk-button slot="header-end" variant="solid" tone="accent" size="sm" href="#">Book a stay</bk-button>
    ${content}
    ${footer}
  </bk-shell-app>`;
}
