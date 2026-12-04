import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-brand.js";
import "./bk-link.js";
import "./bk-nav.js";
import "./bk-nav-item.js";
import "./bk-page-footer.js";
import "./bk-page-footer-column.js";
import "./bk-page-hero.js";
import "./bk-page-section.js";
import "./bk-shell-app.js";
import "./bk-text.js";

type Args = { width: string; layer: string; legalLabel: string };

const columns = [
  { heading: "Product", links: ["Features", "Pricing", "Integrations", "Changelog"] },
  { heading: "Resources", links: ["Documentation", "Guides", "Status", "Support"] },
  { heading: "Company", links: ["About", "Careers", "Press", "Contact"] },
  { heading: "Community", links: ["Forum", "Events", "Partners"] },
];

const footer = (a: Partial<Args> = {}) => html`<bk-page-footer slot="footer" width=${a.width || nothing} layer=${a.layer || nothing}>
  <bk-brand slot="brand" href="#">Backoffice</bk-brand>
  <bk-text slot="brand" variant="small" muted>The tools for a small team: orders, customers and invoices in one place.</bk-text>
  ${columns.map((c) => html`<bk-page-footer-column heading=${c.heading}>
    ${c.links.map((name) => html`<bk-link variant="quiet" href="#">${name}</bk-link>`)}
  </bk-page-footer-column>`)}
  <span slot="legal">© 2026 Backoffice Ltd.</span>
  <span slot="notes">Prices include VAT.</span>
  <span slot="notes">Made in Example Valley.</span>
  <bk-link slot="legal-end" variant="quiet" href="#">Privacy</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Terms</bk-link>
  <bk-link slot="legal-end" variant="quiet" href="#">Imprint</bk-link>
</bk-page-footer>`;

const frame = () => html`<bk-shell-app>
  <bk-brand slot="header" href="#">Backoffice</bk-brand>
  <bk-nav slot="nav" orientation="horizontal" label="Main">
    <bk-nav-item href="#" current>Product</bk-nav-item><bk-nav-item href="#">Pricing</bk-nav-item><bk-nav-item href="#">Company</bk-nav-item>
  </bk-nav>
  <bk-page-hero heading="Run the office from one place." description="Orders, customers and invoices in one tool."></bk-page-hero>
  <bk-page-section heading="Everything in one view.">
    <bk-text muted>The footer below holds its content in the same width as this section.</bk-text>
  </bk-page-section>
  ${footer()}
</bk-shell-app>`;

const meta = {
  title: "Page/Footer",
  component: "bk-page-footer",
  args: { width: "default", layer: "", legalLabel: "" },
  argTypes: {
    width: { control: "inline-radio", options: ["narrow", "default", "wide", "full"] },
    layer: { control: "inline-radio", options: ["", "base", "sunken", "raised"] },
    legalLabel: { control: false },
  },
  render: (a) => footer(a),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The brand, four link columns and the legal row: the copyright, two notes and three legal links. */
export const Playground: Story = {};

/** In the `footer` slot of the app shell, under a hero and a section: the footer lines up with them. */
export const InTheAppFrame: Story = {
  name: "In the app frame",
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false } },
  render: () => frame(),
};

/**
 * On a phone the brand takes the full width, the link columns stand two in a row, and the legal row
 * stacks: the copyright, the notes, then the legal links.
 */
export const InTheAppFrameOnAPhone: Story = {
  name: "In the app frame on a phone",
  parameters: { layout: "fullscreen", stage: "phone" },
  argTypes: { width: { control: false }, layer: { control: false } },
  render: () => frame(),
};

/** The name of the navigation of the legal links comes from the catalog (i18n `footerLegal`); `legal-label` overrides it. */
export const Localized: Story = {
  argTypes: { width: { control: false }, layer: { control: false } },
  render: () => html`<div lang="de"><bk-page-footer>
    <bk-brand slot="brand" href="#">Backoffice</bk-brand>
    <bk-text slot="brand" variant="small" muted>Die Werkzeuge für ein kleines Team: Aufträge, Kunden und Rechnungen an einem Ort.</bk-text>
    <bk-page-footer-column heading="Produkt">
      <bk-link variant="quiet" href="#">Funktionen</bk-link><bk-link variant="quiet" href="#">Preise</bk-link>
    </bk-page-footer-column>
    <bk-page-footer-column heading="Unternehmen">
      <bk-link variant="quiet" href="#">Über uns</bk-link><bk-link variant="quiet" href="#">Karriere</bk-link>
    </bk-page-footer-column>
    <span slot="legal">© 2026 Backoffice GmbH</span>
    <span slot="notes">Alle Preise inklusive Mehrwertsteuer.</span>
    <bk-link slot="legal-end" variant="quiet" href="#">Datenschutz</bk-link>
    <bk-link slot="legal-end" variant="quiet" href="#">Impressum</bk-link>
  </bk-page-footer></div>`,
};
