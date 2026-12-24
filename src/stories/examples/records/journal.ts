import { html } from "lit";
import { cover } from "./covers.js";
import { articleBody, articles, type Article } from "./data.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-prose.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
import "../../../components/bk-time.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
// end of icons

/*
 * The journal of the label: the list of articles and one article. The cards are cream (class "sleeve"); the text of
 * an article stands on the orange in the reading width.
 */

const kicker = (a: Article) => html`${a.category} · <bk-time datetime=${a.date} date-style="long"></bk-time> · ${a.minutes} min read`;

/** An article as a cream card: the cover, the category and the date, the title and the first lines. */
const articleCard = (a: Article, level = 2) => html`<bk-card class="sleeve" data-theme="light" href="#" heading=${a.title} level=${level}>
  <bk-text slot="eyebrow" variant="small">${kicker(a)}</bk-text>
  <bk-stack>
    <bk-picture src=${cover(a.cover)} alt="" ratio="16/9"></bk-picture>
    <bk-text muted>${a.excerpt}</bk-text>
  </bk-stack>
</bk-card>`;

export const journalPage = () => {
  const [first, ...rest] = articles;
  return html`
    <bk-page-section class="reading" data-bk-scope>
      <bk-stack>
        <bk-text variant="display" level="1">Journal</bk-text>
        <bk-text variant="lead">Stories from the studio, the pressing plant and the people who make the records.</bk-text>
      </bk-stack>
    </bk-page-section>

    <bk-page-section class="reading" data-bk-scope>
      <bk-grid ratio="3:2">
        <bk-picture src=${cover(first.cover)} alt="" ratio="3/2"></bk-picture>
        <bk-stack>
          <bk-text variant="small">${kicker(first)}</bk-text>
          <bk-text variant="h1" level="2">${first.title}</bk-text>
          <bk-text variant="lead">${first.excerpt}</bk-text>
          <bk-cluster><bk-button variant="solid" tone="accent" href="#" icon-end="arrow-forward">Read the story</bk-button></bk-cluster>
        </bk-stack>
      </bk-grid>
    </bk-page-section>

    <bk-page-section class="reading" data-bk-scope heading="More stories">
      <bk-grid min="lg">${rest.map((a) => articleCard(a, 3))}</bk-grid>
    </bk-page-section>
  `;
};

export const articlePage = () => {
  const a = articles[0];
  return html`
    <bk-page-section class="reading" data-bk-scope width="narrow">
      <bk-breadcrumbs slot="breadcrumbs"><a href="#">Journal</a><span>${a.title}</span></bk-breadcrumbs>
      <bk-stack>
        <bk-text variant="small">${kicker(a)}</bk-text>
        <bk-text variant="display" level="1">${a.title}</bk-text>
        <bk-text variant="lead">${a.excerpt}</bk-text>
      </bk-stack>
    </bk-page-section>

    <bk-page-section class="reading" data-bk-scope>
      <bk-picture src=${cover(a.cover)} alt="An orange cut in half on a pink ground, the sleeve of the club mix" ratio="21/9" loading="eager"></bk-picture>
    </bk-page-section>

    <bk-page-section class="reading" data-bk-scope width="narrow">
      <bk-prose>
        ${articleBody.map((part) => html`<h2 id=${part.id}>${part.heading}</h2>${part.text.map((p) => html`<p>${p}</p>`)}`)}
        <blockquote><p>A record is finished when it sounds the same in the kitchen as in the studio.</p></blockquote>
      </bk-prose>
    </bk-page-section>

    <bk-page-section class="reading" data-bk-scope heading="More from the journal">
      <bk-grid min="lg">${articles.slice(1).map((x) => articleCard(x, 3))}</bk-grid>
    </bk-page-section>
  `;
};
