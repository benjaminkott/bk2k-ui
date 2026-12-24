import { html, nothing } from "lit";
import { themeMenu } from "../theme-control.js";
import { footerLinks, navigation, sites } from "./data.js";
import type { BkButton } from "../../../components/bk-button.js";
import type { MenuSelectDetail } from "../../../components/bk-menu.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
// The font of the example. It is not in the package.
import "@fontsource-variable/archivo";
import "./bk.css";
import "../../../components/bk-bar.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-item.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-group.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-shell-sites.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
import "../../demo-logos/aster.js";
import "../../demo-logos/bevel.js";
import "../../demo-logos/cinder.js";
import "../../demo-logos/commons.js";
import "../../demo-logos/fathom.js";
import "../../demo-logos/loom.js";
import "../../demo-logos/north.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/chevron-down.js";
import "../../../icons/set/download.js";
import "../../../icons/set/language.js";
// end of icons

/** The name of the foundation with its logo. */
export const brand = (slot?: string) => html`<bk-brand slot=${slot ?? ""} href="#"><bk-icon slot="start" name="demo-commons-duo"></bk-icon>Commons</bk-brand>`;

/** The row above the header: links to the other sites of the foundation, tools at the end. */
const siteBand = html`<bk-shell-sites slot="banner">
  ${sites.start.map((name, i) => html`<a href="#" aria-current=${i === 0 ? "page" : nothing}>${name}</a>`)}
  ${sites.end.map((name) => html`<a slot="end" href="#">${name}</a>`)}
</bk-shell-sites>`;

/** The first group opens a wide panel (a mega menu), the others a list of links. */
const mainNav = html`<bk-nav slot="nav" orientation="horizontal" label="Main">
  ${navigation.map((group, i) => html`<bk-nav-group label=${group.label}>
    ${i === 0
      ? html`<bk-grid slot="panel" min="md">
          ${group.links.map(([name, text]) => html`<bk-item href="#" description=${text}>${name}</bk-item>`)}
        </bk-grid>`
      : group.links.map(([name]) => html`<bk-nav-item href="#">${name}</bk-nav-item>`)}
  </bk-nav-group>`)}
</bk-nav>`;

/** The channels of the community: a brand mark and the name of the network. */
const socials = [["mastodon", "Mastodon"], ["bluesky", "Bluesky"], ["linkedin", "LinkedIn"], ["github", "GitHub"], ["youtube", "YouTube"], ["rss", "News feed"]];

/**
 * Footer band 1, dark: the brand, the links of the site and the channels of the community.
 * The links are one navigation, "Footer": each column is a list of links, named by its caption. The
 * channels are a second navigation with icon links; the label of each one is its name.
 */
const footerNav = html`<bk-page-section slot="footer" band="ink">
  <bk-stack>
    ${brand()}
    <bk-grid role="navigation" aria-label="Footer" min="xs">
      ${footerLinks.map((column, i) => html`<bk-lines align="start">
        <bk-text variant="eyebrow" id="commons-footer-${i}">${column.label}</bk-text>
        <bk-lines role="list" aria-labelledby="commons-footer-${i}" align="start">
          ${column.links.map((name) => html`<bk-link role="listitem" variant="quiet" href="#">${name}</bk-link>`)}
        </bk-lines>
      </bk-lines>`)}
    </bk-grid>
    <bk-cluster role="navigation" aria-label="Social media">
      ${socials.map(([icon, name]) => html`<bk-button variant="soft" icon=${icon} label=${name} href="#"></bk-button>`)}
    </bk-cluster>
  </bk-stack>
</bk-page-section>`;

const languages = [["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"]];

/**
 * The language of the site: a button with a menu of radio items. The button shows the language that
 * is chosen. A real site opens the page in that language; the example only changes the button.
 */
const languageMenu = html`<bk-menu slot="end" @select=${(e: CustomEvent<MenuSelectDetail>) => {
  const button = (e.currentTarget as HTMLElement).querySelector<BkButton>("bk-button")!;
  const name = languages.find(([code]) => code === e.detail.value)![1];
  button.textContent = name;
  // The name says what the button is for and contains the visible text (WCAG 2.5.3).
  button.label = `Language: ${name}`;
}}>
  <bk-button slot="trigger" size="sm" variant="ghost" icon="language" icon-end="chevron-down" label="Language: English">English</bk-button>
  ${languages.map(([code, name]) => html`<bk-menu-item type="radio" name="language" value=${code} ?checked=${code === "en"} lang=${code}>${name}</bk-menu-item>`)}
</bk-menu>`;

/** Footer band 2, dark: the legal links and the language. */
const footerLegal = html`<bk-page-section slot="footer" band="ink" size="sm">
  <bk-bar>
    <bk-cluster>
      <bk-text>© 2026 Commons Foundation</bk-text>
      <bk-link variant="quiet" href="#">Privacy</bk-link>
      <bk-link variant="quiet" href="#">Legal notice</bk-link>
      <bk-link variant="quiet" href="#">Terms</bk-link>
    </bk-cluster>
    ${themeMenu({ size: "sm", slot: "end" })}
    ${languageMenu}
  </bk-bar>
</bk-page-section>`;

/**
 * The frame of the site: the band of sites above a flat app shell with the brand, the main
 * navigation and two actions. The document scrolls. The footer is two dark sections.
 */
export const commonsFrame = (content: unknown) => html`<bk-shell-app class="commons" data-bk-scope>
  ${siteBand}
  ${brand("header")}
  ${mainNav}
  <bk-button slot="header-end" data-header-priority variant="outline" href="#">Contact us</bk-button>
  <bk-button slot="header-end" variant="solid" tone="accent" href="#" icon="download">Download 4.0</bk-button>
  ${content}
  ${footerNav}${footerLegal}
</bk-shell-app>`;
