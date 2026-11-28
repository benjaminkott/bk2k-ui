import { html, nothing } from "lit";
import { ref } from "lit/directives/ref.js";
import { applyPreset, type PresetTokens } from "../../../presets.js";
import { themeMenu } from "../theme-control.js";
import { footerLinks } from "./data.js";
import "../../../index.js";

export type Page = "home" | "pricing" | "docs" | "changelog" | "contact";

/**
 * The look of the Acme site: base colours and knobs only (see "Look of an app" in AGENTS.md).
 * A blue accent runs into a cyan second accent, corners are round, headings are bold.
 * An app sets the same properties in its one bridge file, on `:root`.
 */
export const look: PresetTokens = {
  "--bk-accent": "oklch(0.55 0.21 268)",
  "--bk-accent-2": "oklch(0.68 0.15 205)",
  "--bk-gradient": "1",
  "--bk-gradient-angle": "100deg",
  "--bk-neutral": "oklch(0.55 0.018 262)",
  "--bk-bg-light": "0.99",
  "--bk-bg-dark": "0.145",
  "--bk-radius-scale": "1.3",
  "--bk-radius-control": "var(--bk-radius-lg)",
  "--bk-radius-chip": "var(--bk-radius-full)",
  "--bk-shadow-strength": "0.7",
  "--bk-glow-strength": "0.6",
  "--bk-line-strength": "0.8",
  "--bk-current-tint": "1",
  "--bk-weight-heading": "var(--bk-weight-bold)",
  "--bk-padding-container": "var(--bk-space-6)",
};

/** Sets the look on the root of an example. The root becomes a scope, so the colours are derived again in it. */
export const acmeLook = () => ref((el) => {
  if (el) applyPreset(look, el as HTMLElement);
});

/** The name of the site with its mark: an accent tile, so the mark shows the gradient. */
export const brand = (slot?: string) => html`<bk-brand slot=${slot ?? nothing} href="#">
  <bk-icon-tile slot="start" icon="bolt" variant="solid" size="sm"></bk-icon-tile>Acme</bk-brand>`;

/**
 * Footer band 1: the brand and the link columns. Each column is a navigation with its own name:
 * quiet links under their caption, so the columns start on the line of the brand.
 * The `div` keeps the `min` of the inner grid away from the outer one: a grid with `ratio` reads
 * the minimum on each of its items.
 */
const footerNav = html`<bk-page-section slot="footer">
  <bk-grid ratio="1:3" min="220px">
    <bk-stack>
      ${brand()}
      <bk-text variant="small" muted>Ship every change with confidence.</bk-text>
    </bk-stack>
    <div>
      <bk-grid min="140px" fit>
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
  return html`<bk-shell-app ${acmeLook()}>
    ${brand("header")}
    <bk-nav slot="nav" orientation="horizontal">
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
    <bk-cluster slot="header-end" nowrap>
      ${themeMenu({ size: "sm" })}
      <bk-button data-header-priority variant="ghost" href="#">Sign in</bk-button>
      <bk-button variant="solid" tone="accent" href="#">Get started</bk-button>
    </bk-cluster>
    <bk-nav slot="drawer" label="Account"><bk-nav-item href="#" icon="login">Sign in</bk-nav-item></bk-nav>
    ${opts.sidebar ?? nothing}
    ${content}
    ${footerNav}${footerLegal}
  </bk-shell-app>`;
}

/** The frame of a page with one thing to do (sign up, an error): brand on top, the content in the middle. */
export const centeredFrame = (content: unknown, media: unknown = nothing) => html`<bk-shell-centered ${acmeLook()}>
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
