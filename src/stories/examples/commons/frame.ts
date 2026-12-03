import { html, nothing } from "lit";
import { themeMenu } from "../theme-control.js";
import { commonsLogo } from "../logos.js";
import { footerLinks, navigation, sites } from "./data.js";
import "../../../index.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";

/** The name of the foundation with its logo. */
export const brand = (slot?: string) => html`<bk-brand slot=${slot ?? ""} href="#">${commonsLogo()}Commons</bk-brand>`;

/** The row above the header: links to the other sites of the foundation, tools at the end. */
const siteBand = html`<bk-shell-sites slot="banner">
  ${sites.start.map((name, i) => html`<a href="#" aria-current=${i === 0 ? "page" : nothing}>${name}</a>`)}
  ${sites.end.map((name) => html`<a slot="end" href="#">${name}</a>`)}
</bk-shell-sites>`;

/** The first group opens a wide panel (a mega menu), the others a list of links. */
const mainNav = html`<bk-nav slot="nav" orientation="horizontal" label="Main">
  ${navigation.map((group, i) => html`<bk-nav-group label=${group.label}>
    ${i === 0
      ? html`<bk-grid slot="panel" min="14rem">
          ${group.links.map(([name, text]) => html`<bk-item href="#" description=${text}>${name}</bk-item>`)}
        </bk-grid>`
      : group.links.map(([name]) => html`<bk-nav-item href="#">${name}</bk-nav-item>`)}
  </bk-nav-group>`)}
</bk-nav>`;

/** Footer band 1, dark: the brand, the link columns and the channels of the community. */
const footerNav = html`<bk-page-section slot="footer" band="ink">
  <bk-stack>
    ${brand()}
    <bk-grid min="160px">
      ${footerLinks.map((column) => html`<bk-lines role="navigation" aria-label=${column.label} align="start">
        <bk-text variant="eyebrow">${column.label}</bk-text>
        ${column.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
      </bk-lines>`)}
    </bk-grid>
    <bk-cluster>
      <bk-button variant="soft" icon="forum" label="Forum" href="#"></bk-button>
      <bk-button variant="soft" icon="chat" label="Chat" href="#"></bk-button>
      <bk-button variant="soft" icon="mail" label="Newsletter" href="#"></bk-button>
      <bk-button variant="soft" icon="campaign" label="News feed" href="#"></bk-button>
    </bk-cluster>
  </bk-stack>
</bk-page-section>`;

/** Footer band 2, dark: the legal links and the language. */
const footerLegal = html`<bk-page-section slot="footer" band="ink" class="legal">
  <bk-bar>
    <bk-cluster>
      <span>© 2026 Commons Foundation</span>
      <bk-link variant="quiet" href="#">Privacy</bk-link>
      <bk-link variant="quiet" href="#">Legal notice</bk-link>
      <bk-link variant="quiet" href="#">Terms</bk-link>
    </bk-cluster>
    <bk-cluster slot="end" nowrap>
      ${themeMenu({ size: "sm" })}
      <bk-button size="sm" variant="solid" tone="accent" icon="language" icon-end="chevron-down">English</bk-button>
    </bk-cluster>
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
  <bk-cluster slot="header-end" nowrap>
    <bk-button data-header-priority variant="outline" href="#">Contact us</bk-button>
    <bk-button variant="solid" tone="accent" href="#" icon="download">Download 4.0</bk-button>
  </bk-cluster>
  ${content}
  ${footerNav}${footerLegal}
</bk-shell-app>`;
