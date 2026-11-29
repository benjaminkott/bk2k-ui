import { html, nothing } from "lit";
import { ref } from "lit/directives/ref.js";
import { applyPreset, type PresetTokens } from "../../../presets.js";
import { palettes, paletteTokens } from "../../../palettes.js";
import { toast } from "../../../components/bk-toast-group.js";
import { themeMenu } from "../theme-control.js";
import { thimbleoakLogo } from "../logos.js";
import { categories, footerLinks, picture, products } from "./data.js";
import "../../../index.js";

export type Page = "home" | "products" | "about" | "team" | "careers" | "journal" | "contact";

/**
 * The look of the Thimbleoak site: base colours and knobs only (see "Look of an app" in AGENTS.md).
 * A palette of five colours (olive, burnt orange, caramel, cream as the canvas, dark moss as the
 * ink), a serif for display and headings, near-square corners with round chips, flat surfaces and
 * more space than the default. Colour is an accent: the actions, the links, the logo and the badges.
 * The page takes a hint of the cream. Sections that belong together share
 * one background (the page or white, `layer="raised"`); it changes where the topic changes.
 * An app sets the same properties in its one bridge file, on `:root`.
 */
export const look: PresetTokens = {
  ...paletteTokens(palettes.olive.colors),
  "--bk-surface-lift": "0.03",
  "--bk-radius-scale": "0.4",
  "--bk-radius-chip": "var(--bk-radius-full)",
  "--bk-shadow-strength": "0.25",
  "--bk-control-shadow-strength": "0",
  "--bk-line-strength": "0.9",
  "--bk-space-scale": "1.15",
  "--bk-tint": "0.4",
  "--bk-font-display": '"Source Serif 4 Variable", Georgia, serif',
  "--bk-style-display": "italic",
  "--bk-weight-display": "var(--bk-weight-regular)",
  "--bk-font-heading": '"Source Serif 4 Variable", Georgia, serif',
  "--bk-weight-heading": "var(--bk-weight-medium)",
  "--bk-group-label-transform": "uppercase",
  "--bk-group-label-tracking": "0.08em",
  "--bk-padding-container": "var(--bk-space-6)",
  "--bk-app-header-width": "var(--bk-width-page)",
};

/** Sets the look on the root of an example. The root becomes a scope, so the colours are derived again in it. */
const thimbleoakLook = () => ref((el) => {
  if (el) applyPreset(look, el as HTMLElement);
});

/** The name of the company with its logo, an acorn. */
export const brand = (slot?: string) => html`<bk-brand slot=${slot ?? nothing} href="#">
  ${thimbleoakLogo()}Thimbleoak</bk-brand>`;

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
const shopPanel = html`<bk-grid slot="panel" ratio="1:2" min="12rem">
  <bk-item-group heading="Categories" level="2" density="compact">
    ${categories.slice(1).map((name) => html`<bk-item href="#">${name}</bk-item>`)}
    <bk-item href="#" icon="arrow-forward">All products</bk-item>
  </bk-item-group>
  <bk-grid min="10rem">
    ${[products[0], products[5]].map((p) => html`<bk-card href="#" heading=${p.name} level="3" media-ratio="4/3" padding="sm">
      <img slot="media" src=${picture(p.kind, p.hue, p.colours[0].hex, 640, 480)} alt="" />
      <bk-text variant="small" muted>${p.category}</bk-text>
    </bk-card>`)}
  </bk-grid>
</bk-grid>`;

/**
 * Footer band 1: the brand with the newsletter, and the link columns. Each column is a navigation
 * with its own name. The `div` keeps the `min` of the inner grid away from the outer one.
 */
const footerNav = html`<bk-page-section slot="footer">
  <bk-grid ratio="2:3" min="240px">
    <bk-stack>
      ${brand()}
      <bk-text variant="small" muted>Furniture and home goods, made by hand in one workshop and repaired for as long as they are in use.</bk-text>
      <form @submit=${submit("Thank you. The next letter comes on the first of the month.")}>
        <bk-stack>
          <bk-input-text name="email" type="email" label="Letters from the workshop" hint="One mail a month. Leave at any time." required
            autocomplete="email" placeholder="you@example.com"></bk-input-text>
          <bk-cluster><bk-button type="submit" variant="outline">Subscribe</bk-button></bk-cluster>
        </bk-stack>
      </form>
    </bk-stack>
    <div>
      <bk-grid min="130px" fit>
        ${footerLinks.map((column) => html`<bk-lines role="navigation" aria-label=${column.label} align="start">
          <bk-text variant="eyebrow">${column.label}</bk-text>
          ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
        </bk-lines>`)}
      </bk-grid>
    </div>
  </bk-grid>
</bk-page-section>`;

/** Footer band 2: the legal row. One more row is one more section. */
const footerLegal = html`<bk-page-section slot="footer" style="--bk-page-section-padding-block: var(--bk-space-4)">
  <bk-bar>
    <bk-text variant="small" muted>© 2026 Thimbleoak Workshop. Made in Example Valley.</bk-text>
    <bk-cluster slot="end" role="navigation" aria-label="Legal">
      <bk-link variant="quiet" href="#">Privacy</bk-link>
      <bk-link variant="quiet" href="#">Terms</bk-link>
      <bk-link variant="quiet" href="#">Imprint</bk-link>
    </bk-cluster>
  </bk-bar>
</bk-page-section>`;

/**
 * The frame of every page: a flat app shell with the brand, the site navigation and the cart in the
 * header. "Shop" is a mega menu. The document scrolls, and the footer is two sections.
 * Below the breakpoint, or when the navigation does not fit, the shell moves it to the menu.
 * The search gives way first (`data-header-priority`) and shows in the menu too (the `drawer` slot).
 */
export function siteFrame(current: Page, content: unknown) {
  const item = (page: Page, label: string) => html`<bk-nav-item href="#" ?current=${current === page}>${label}</bk-nav-item>`;
  return html`<bk-shell-app ${thimbleoakLook()}>
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal" label="Site">
      <bk-nav-group label="Shop" ?current=${current === "products"}>${shopPanel}</bk-nav-group>
      ${item("about", "About")}
      ${item("team", "Team")}
      ${item("journal", "Journal")}
      ${item("careers", "Careers")}
      ${item("contact", "Contact")}
    </bk-nav>
    <bk-cluster slot="header-end" nowrap>
      <bk-button data-header-priority variant="ghost" size="sm" icon="search" label="Search the shop"></bk-button>
      ${themeMenu({ size: "sm" })}
      <bk-button variant="soft" tone="accent" size="sm" href="#" icon="shopping-bag">Cart<bk-chip slot="end" size="sm" tone="accent" variant="solid">2</bk-chip></bk-button>
    </bk-cluster>
    <bk-nav slot="drawer" label="Search"><bk-nav-item href="#" icon="search">Search the shop</bk-nav-item></bk-nav>
    ${content}
    ${footerNav}${footerLegal}
  </bk-shell-app>`;
}
