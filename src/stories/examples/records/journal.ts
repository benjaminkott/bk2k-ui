import { html } from "lit";
import { cover } from "./covers.js";
import { articleBody, articles, type Article } from "./data.js";
import "../../../index.js";

/*
 * The journal of the label: the list of articles and one article. The cards are cream (class "sleeve"); the text of
 * an article stands on the orange in the reading width.
 */

const date = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric" });
const kicker = (a: Article) => html`${a.category} · <time datetime=${a.date}>${date.format(new Date(a.date))}</time> · ${a.minutes} min read`;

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
      <bk-grid ratio="3:2" min="18rem" align="center">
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
      <bk-grid min="18rem">${rest.map((a) => articleCard(a, 3))}</bk-grid>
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
      <bk-grid min="18rem">${articles.slice(1).map((x) => articleCard(x, 3))}</bk-grid>
    </bk-page-section>
  `;
};
