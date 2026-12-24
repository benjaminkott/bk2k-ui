import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { themeMenu } from "../theme-control.js";
import { categories, footerLinks, picture, products } from "./data.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
// The font of the example. It is not in the package.
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "./bk.css";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-link.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-group.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-page-footer.js";
import "../../../components/bk-page-footer-column.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
import "../../demo-logos/thimbleoak.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/search.js";
import "../../../icons/set/shopping-bag.js";
// end of icons

export type Page = "home" | "products" | "about" | "team" | "careers" | "journal" | "contact";

/** The name of the company with its logo, an acorn. */
export const brand = (slot?: string) => html`<bk-brand slot=${slot ?? nothing} href="#">
  <bk-icon slot="start" name="demo-thimbleoak-accent"></bk-icon>Thimbleoak</bk-brand>`;

/** A picture on its own: it fills its column at a fixed ratio and takes the corners of the containers. */
export const photo = (src: string, alt: string, ratio: string, slot?: string) =>
  html`<bk-picture slot=${slot ?? nothing} src=${src} alt=${alt} ratio=${ratio}></bk-picture>`;

/** A form of the demo does not send: it says what a real one does. */
export const submit = (message: string) => (e: SubmitEvent) => {
  e.preventDefault();
  toast(message, { tone: "success" });
};

/**
 * The mega menu of "Shop": the categories in one column, two new products as pictures, and a
 * link to the whole range. In the drawer the same content is the sub-tree of the group.
 */
const shopPanel = html`<bk-grid slot="panel" ratio="1:2" min="sm">
  <bk-item-group heading="Categories" level="2">
    ${categories.slice(1).map((name) => html`<bk-item href="#">${name}</bk-item>`)}
    <bk-item href="#" icon="arrow-forward">All products</bk-item>
  </bk-item-group>
  <bk-grid min="xs">
    ${[products[0], products[5]].map((p) => html`<bk-card href="#" heading=${p.name} level="3" media-ratio="4/3" padding="sm">
      <img slot="media" src=${picture(p.kind, p.hue, p.colours[0].hex, 640, 480)} alt="" />
      <bk-text variant="small" muted>${p.category}</bk-text>
    </bk-card>`)}
  </bk-grid>
</bk-grid>`;

/**
 * The footer of the site: the brand with the newsletter, the link columns and the legal row. Each
 * column is a navigation with the name of its heading.
 */
const footer = html`<bk-page-footer slot="footer">
  ${brand("brand")}
  <bk-text slot="brand" variant="small" muted>Furniture and home goods, made by hand in one workshop and repaired for as long as they are in use.</bk-text>
  <form slot="brand" @submit=${submit("Thank you. The next letter comes on the first of the month.")}>
    <bk-stack>
      <bk-input-text name="email" type="email" label="Letters from the workshop" hint="One mail a month. Leave at any time." required
        autocomplete="email" placeholder="you@example.com"></bk-input-text>
      <bk-cluster><bk-button type="submit" variant="outline">Subscribe</bk-button></bk-cluster>
    </bk-stack>
  </form>
  ${footerLinks.map((column) => html`<bk-page-footer-column heading=${column.label}>
    ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
  </bk-page-footer-column>`)}
  <span slot="legal">© 2026 Thimbleoak Workshop.</span>
  <span slot="notes">Made in Elmbrook.</span>
  <bk-link slot="legal-end" variant="quiet" href="#">Privacy</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Terms</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Imprint</bk-link>
</bk-page-footer>`;

/**
 * The frame of every page: a flat app shell with the brand, the site navigation and the cart in the
 * header. "Shop" is a mega menu. The document scrolls, and the footer is a `bk-page-footer`.
 * Below the breakpoint, or when the navigation does not fit, the shell moves it to the menu.
 * The search gives way first (`data-header-priority`) and shows in the menu too (the `drawer` slot).
 */
export function siteFrame(current: Page, content: unknown) {
  const item = (page: Page, label: string) => html`<bk-nav-item href="#" ?current=${current === page}>${label}</bk-nav-item>`;
  return html`<bk-shell-app class="thimbleoak" data-bk-scope>
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal" label="Site">
      <bk-nav-group label="Shop" ?current=${current === "products"}>${shopPanel}</bk-nav-group>
      ${item("about", "About")}
      ${item("team", "Team")}
      ${item("journal", "Journal")}
      ${item("careers", "Careers")}
      ${item("contact", "Contact")}
    </bk-nav>
    <bk-button slot="header-end" data-header-priority variant="ghost" size="sm" icon="search" label="Search the shop"></bk-button>
    ${themeMenu({ size: "sm", slot: "header-end" })}
    <bk-button slot="header-end" variant="soft" tone="accent" size="sm" href="#" icon="shopping-bag">Cart<bk-chip slot="end" size="sm" tone="accent" variant="solid">2</bk-chip></bk-button>
    <bk-nav slot="drawer" label="Search"><bk-nav-item href="#" icon="search">Search the shop</bk-nav-item></bk-nav>
    ${content}
    ${footer}
  </bk-shell-app>`;
}
