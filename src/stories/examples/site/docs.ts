import { html } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { articleConfig, articleConnect, articleIntro, articleNext, chapters, daysAgo, snippets } from "./data.js";
import "../../../index.js";

/** The chapters of the documentation: the sidebar of the app shell. On narrow screens it is in the menu. */
export const docsSidebar = () => html`<bk-nav slot="sidebar" label="Documentation">
  ${chapters.map((chapter) => html`<bk-nav-group label=${chapter.group}>
    ${chapter.items.map(([name, icon]) => html`<bk-nav-item href="#" icon=${icon} ?current=${name === "Quickstart"}>${name}</bk-nav-item>`)}
  </bk-nav-group>`)}
</bk-nav>`;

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
  <bk-page-pager previous-href="#" previous-label="Overview" next-href="#" next-label="Your first deploy"></bk-page-pager>
  <bk-bar>
    <bk-text variant="small" muted>Was this page helpful?</bk-text>
    <bk-cluster slot="end">
      <bk-button size="sm" icon="check" @click=${() => toast("Thank you for the answer", { tone: "success" })}>Yes</bk-button>
      <bk-button size="sm" icon="close" @click=${() => toast("Thank you. Tell us what is missing on the contact page.")}>No</bk-button>
    </bk-cluster>
  </bk-bar>
</bk-stack>`;

/**
 * One section: the head of the page and the article, with the parts of the page beside them at the end. The
 * table of contents reads the headings of the article and marks the part in view. Where it does not fit beside the
 * article, it stands above it.
 */
export const docsPage = () => html`
  <bk-page-section class="docs" width="narrow" aside-position="end">
    <bk-nav-toc slot="aside" for="quickstart" label="On this page"></bk-nav-toc>
    <bk-stack id="quickstart">
      <bk-page-header heading="Quickstart" description="From a repository to a public address in five minutes.">
        <bk-breadcrumbs slot="breadcrumbs"><a href="#">Docs</a><a href="#">Get started</a><span>Quickstart</span></bk-breadcrumbs>
        <bk-chip slot="badges" size="sm" icon="schedule">5 min</bk-chip>
        <span slot="meta">Updated <bk-time-relative datetime=${daysAgo(6)}></bk-time-relative></span>
        <span slot="meta">Acme CLI 4.2</span>
        <bk-button slot="actions" size="sm" icon="edit" href="#">Edit this page</bk-button>
      </bk-page-header>
      ${article}
    </bk-stack>
  </bk-page-section>
`;
