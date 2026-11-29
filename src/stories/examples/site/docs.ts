import { html } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { articleConfig, articleConnect, articleIntro, articleNext, chapters, daysAgo, onThisPage, snippets } from "./data.js";
import "../../../index.js";

/** The chapters of the documentation: the sidebar of the app shell. On narrow screens it is in the menu. */
export const docsSidebar = () => html`<bk-nav slot="sidebar" label="Documentation">
  ${chapters.map((chapter) => html`<bk-nav-group label=${chapter.group}>
    ${chapter.items.map(([name, icon]) => html`<bk-nav-item href="#" icon=${icon} ?current=${name === "Quickstart"}>${name}</bk-nav-item>`)}
  </bk-nav-group>`)}
</bk-nav>`;

const anchor = (name: string) => `#${name.toLowerCase().replaceAll(" ", "-")}`;

/** The article: prose from a CMS between parts of the library (tabs, code, a note, a field to copy). */
const article = html`<bk-stack>
  <bk-prose .html=${articleIntro}></bk-prose>
  <bk-tabs value="npm" label="Package manager">
    <bk-tabs-item value="npm">npm</bk-tabs-item>
    <bk-tabs-item value="pnpm">pnpm</bk-tabs-item>
    <bk-tabs-panel value="npm"><bk-code language="bash" copyable>${snippets.npm}</bk-code></bk-tabs-panel>
    <bk-tabs-panel value="pnpm"><bk-code language="bash" copyable>${snippets.pnpm}</bk-code></bk-tabs-panel>
  </bk-tabs>
  <bk-alert tone="info" heading="Behind a proxy?">Set <code>HTTPS_PROXY</code> before you sign in. The command line uses it for every request.</bk-alert>
  <bk-prose .html=${articleConnect}></bk-prose>
  <bk-code variant="terminal" verbatim>${snippets.deploy}</bk-code>
  <bk-input-text readonly mono label="Preview address" value="https://quickstart-7f3a.preview.example.com" hint="Share it with the people who review the change.">
    <bk-button-copy slot="end"></bk-button-copy>
  </bk-input-text>
  <bk-prose .html=${articleConfig}></bk-prose>
  <bk-code language="json" heading="acme.config.json" copyable>${snippets.config}</bk-code>
  <bk-prose .html=${articleNext}></bk-prose>
  <bk-divider></bk-divider>
  <bk-grid min="220px" fit>
    <bk-card href="#" heading="Overview" level="2">
      <bk-text slot="eyebrow" variant="small" muted>Previous</bk-text>
      <bk-icon slot="start" name="arrow-back"></bk-icon>
    </bk-card>
    <bk-card href="#" heading="Your first deploy" level="2">
      <bk-text slot="eyebrow" variant="small" muted>Next</bk-text>
      <bk-icon slot="actions" name="arrow-forward"></bk-icon>
    </bk-card>
  </bk-grid>
  <bk-bar>
    <bk-text variant="small" muted>Was this page helpful?</bk-text>
    <bk-cluster slot="end">
      <bk-button size="sm" icon="check" @click=${() => toast("Thank you for the answer", { tone: "success" })}>Yes</bk-button>
      <bk-button size="sm" icon="close" @click=${() => toast("Thank you. Tell us what is missing on the contact page.")}>No</bk-button>
    </bk-cluster>
  </bk-bar>
</bk-stack>`;

/** The parts of the page. It stays in view beside the article and gives way on narrow screens. */
const pageNav = html`<bk-nav class="demo-site-toc" label="On this page" density="compact">
  <bk-nav-group label="On this page">
    ${onThisPage.map((name, i) => html`<bk-nav-item href=${anchor(name)} ?current=${i === 0}>${name}</bk-nav-item>`)}
  </bk-nav-group>
</bk-nav>`;

export const docsPage = () => html`
  <bk-page-section style="--bk-page-section-padding-block: var(--bk-space-8)">
    <bk-page-header heading="Quickstart" description="From a repository to a public address in five minutes.">
      <bk-breadcrumbs slot="breadcrumbs"><a href="#">Docs</a><a href="#">Get started</a><span>Quickstart</span></bk-breadcrumbs>
      <bk-chip slot="badges" size="sm" icon="schedule">5 min</bk-chip>
      <span slot="meta">Updated <bk-time-relative datetime=${daysAgo(6)}></bk-time-relative></span>
      <span slot="meta">Acme CLI 4.2</span>
      <bk-button slot="actions" size="sm" icon="edit" href="#">Edit this page</bk-button>
    </bk-page-header>
  </bk-page-section>

  <bk-page-section style="--bk-page-section-border: var(--bk-border-width) solid var(--bk-line)">
    <div class="demo-site-docs">${article}${pageNav}</div>
  </bk-page-section>
`;
