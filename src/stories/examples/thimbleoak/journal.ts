import { html } from "lit";
import { articleBody, articles, daysAgo, longDate, picture } from "./data.js";
import { photo } from "./frame.js";
import "../../../index.js";

/* The journal: stories from the workshop, as a list of cards and as one article. */

type Article = (typeof articles)[number];

/** The category and the read time: what the heading does not say. */
const kicker = (a: Article) => `${a.category} · ${a.minutes} min read`;

const byline = (a: Article) => html`<bk-item description=${longDate(daysAgo(a.days))}>
  <bk-avatar slot="start" name=${a.author} size="sm" decorative></bk-avatar>${a.author}
</bk-item>`;

const articleCard = (a: Article, level = 2) => html`<bk-card href="#" heading=${a.title} level=${level} media-ratio="3/2" variant="flat" padding="sm">
  <img slot="media" src=${picture(a.kind, a.hue, a.colour.hex, 960, 640)} alt="" />
  <bk-text slot="eyebrow" variant="small" tone="accent">${kicker(a)}</bk-text>
  <bk-stack>
    <bk-text muted>${a.excerpt}</bk-text>
    ${byline(a)}
  </bk-stack>
</bk-card>`;

export const journalPage = () => {
  const [first, ...rest] = articles;
  return html`
    <bk-page-section>
      <bk-page-header heading="Journal" description="Stories from the workshop, the studio and the people who use what we make."></bk-page-header>
    </bk-page-section>

    <bk-page-section style="--bk-page-section-padding-block: 0">
      <bk-grid ratio="3:2" min="320px" align="center">
        ${photo(picture(first.kind, first.hue, first.colour.hex, 1200, 800), "", "3/2")}
        <bk-stack>
          <bk-text variant="small" tone="accent">${kicker(first)}</bk-text>
          <bk-text variant="h1" level="2">${first.title}</bk-text>
          <bk-text variant="lead" muted>${first.excerpt}</bk-text>
          ${byline(first)}
          <bk-cluster><bk-button href="#" icon-end="arrow-forward">Read the story</bk-button></bk-cluster>
        </bk-stack>
      </bk-grid>
    </bk-page-section>

    <bk-page-section>
      <bk-stack>
        <bk-chip-group selection="single" label="Topic" value="All">
          ${["All", "Workshop", "Studio", "Repairs", "Textiles", "Design", "News"].map((t) => html`<bk-chip value=${t}>${t}</bk-chip>`)}
        </bk-chip-group>
        <bk-grid min="320px">${rest.map((x) => articleCard(x))}</bk-grid>
        <bk-pagination page="1" total="42" page-size="6" show-summary label="Pages of articles"></bk-pagination>
      </bk-stack>
    </bk-page-section>
  `;
};

/** One article: the head with its author and date, the picture, the text with its parts beside it. */
export const articlePage = () => {
  const a = articles[0];
  return html`
    <bk-page-section width="narrow" style="--bk-page-section-padding-block: var(--bk-space-10)">
      <bk-stack>
        <bk-breadcrumbs><a href="#">Journal</a><a href="#">${a.category}</a><span>${a.title}</span></bk-breadcrumbs>
        <bk-text variant="small" tone="accent">${kicker(a)}</bk-text>
        <bk-text variant="display" level="1">${a.title}</bk-text>
        <bk-text variant="lead" muted>${a.excerpt}</bk-text>
        <bk-bar>
          <bk-item description="Cabinet maker">
            <bk-avatar slot="start" name=${a.author} decorative></bk-avatar>${a.author}
          </bk-item>
          <bk-text slot="end" variant="small" muted>
            <time datetime=${daysAgo(a.days)}>${longDate(daysAgo(a.days))}</time> · <bk-time-relative datetime=${daysAgo(a.days)}></bk-time-relative>
          </bk-text>
        </bk-bar>
      </bk-stack>
    </bk-page-section>

    <bk-page-section style="--bk-page-section-padding-block: 0">
      ${photo(picture(a.kind, a.hue, a.colour.hex, 1600, 700), "A table top of five oak boards from one tree", "16/7")}
    </bk-page-section>

    <bk-page-section width="narrow">
      <bk-grid ratio="1:3" min="160px" align="start">
        <bk-nav-toc for="article-text" selector="bk-text[level='2']" label="In this story"></bk-nav-toc>
        <bk-stack id="article-text">
          ${articleBody.map((part) => html`<bk-text id=${part.id} variant="h2" level="2">${part.heading}</bk-text>
            ${part.text.map((p) => html`<bk-text>${p}</bk-text>`)}`)}
        </bk-stack>
      </bk-grid>
    </bk-page-section>

    <bk-page-section layer="sunken" heading="More from the journal">
      <bk-grid min="300px">${articles.slice(1, 4).map((x) => articleCard(x, 3))}</bk-grid>
    </bk-page-section>
  `;
};
