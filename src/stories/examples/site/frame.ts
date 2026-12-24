import { html, nothing } from "lit";
import { themeMenu } from "../theme-control.js";
import { footerLinks } from "./data.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../../components/bk-bar.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-group.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-shell-centered.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
import "../../demo-logos/acme.js";
import "../../demo-logos/kite-and-anchor.js";
import "../../demo-logos/mossgate.js";
import "../../demo-logos/northfield.js";
import "../../demo-logos/orbit-nine.js";
import "../../demo-logos/riverbend.js";
import "../../demo-logos/tallpine.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/login.js";
// end of icons

export type Page = "home" | "pricing" | "docs" | "changelog" | "contact";

/** The name of the site with its logo: a bolt on a tile in the gradient of the two accents. */
export const brand = (slot?: string) => html`<bk-brand slot=${slot ?? nothing} href="#">
  <bk-icon slot="start" name="demo-acme-duo"></bk-icon>Acme</bk-brand>`;

/**
 * Footer band 1: the brand and the link columns. Each column is a navigation with its own name:
 * quiet links under their caption, so the columns start on the line of the brand.
 * The `div` keeps the `min` of the inner grid away from the outer one: a grid with `ratio` reads
 * the minimum on each of its items.
 */
const footerNav = html`<bk-page-section slot="footer">
  <bk-grid ratio="1:3" min="sm">
    <bk-stack>
      ${brand()}
      <bk-text variant="small" muted>Ship every change with confidence.</bk-text>
    </bk-stack>
    <div>
      <bk-grid min="2xs">
        ${footerLinks.map((column) => html`<bk-lines role="navigation" aria-label=${column.label} align="start">
          <bk-text variant="eyebrow">${column.label}</bk-text>
          ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
        </bk-lines>`)}
      </bk-grid>
    </div>
  </bk-grid>
</bk-page-section>`;

/** Footer band 2: the legal row. One more row is one more section. */
const footerLegal = html`<bk-page-section slot="footer" size="sm">
  <bk-bar>
    <span>© 2026 Acme, Inc. All rights reserved.</span>
    <bk-chip slot="end" size="sm" tone="success" dot>All systems normal</bk-chip>
  </bk-bar>
</bk-page-section>`;

/**
 * The frame of every page of the site: a flat app shell with the brand, a top navigation and the
 * account buttons in the header. The document scrolls. The footer is two sections.
 * Below the breakpoint the shell moves the navigation to the menu. "Sign in" gives way first and
 * shows in the menu too (the `drawer` slot).
 */
export function siteFrame(current: Page, content: unknown, opts: { sidebar?: unknown } = {}) {
  const item = (page: Page, label: string) => html`<bk-nav-item href="#" ?current=${current === page}>${label}</bk-nav-item>`;
  return html`<bk-shell-app class="acme" data-bk-scope>
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal" variant="pills">
      ${item("home", "Product")}
      ${item("pricing", "Pricing")}
      ${item("docs", "Docs")}
      ${item("changelog", "Changelog")}
      <bk-nav-group label="Company">
        <bk-nav-item href="#">About</bk-nav-item>
        <bk-nav-item href="#">Customers</bk-nav-item>
        ${item("contact", "Contact")}
      </bk-nav-group>
    </bk-nav>
    ${themeMenu({ size: "sm", slot: "header-end" })}
    <bk-button slot="header-end" data-header-priority variant="ghost" href="#">Sign in</bk-button>
    <bk-button slot="header-end" variant="solid" tone="accent" href="#">Get started</bk-button>
    <bk-nav slot="drawer" label="Account"><bk-nav-item href="#" icon="login">Sign in</bk-nav-item></bk-nav>
    ${opts.sidebar ?? nothing}
    ${content}
    ${footerNav}${footerLegal}
  </bk-shell-app>`;
}

/** The frame of a page with one thing to do (sign up, an error): brand on top, the content in the middle. */
export const centeredFrame = (content: unknown, media: unknown = nothing) => html`<bk-shell-centered class="acme" data-bk-scope>
  ${brand("header")}
  ${content}
  <bk-cluster slot="footer">
    <span>© 2026 Acme, Inc.</span>
    <bk-link variant="inline" href="#">Privacy</bk-link>
    <bk-link variant="inline" href="#">Terms</bk-link>
    <bk-link variant="inline" href="#">Help</bk-link>
    ${themeMenu({ size: "sm" })}
  </bk-cluster>
  ${media}
</bk-shell-centered>`;
