import { html } from "lit";
import { articleBody, articles, daysAgo, picture } from "./data.js";
import { photo } from "./frame.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-chip-group.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-item.js";
import "../../../components/bk-nav-toc.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-pagination.js";
import "../../../components/bk-prose.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
import "../../../components/bk-time.js";
import "../../../components/bk-time-relative.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
// end of icons

/* The journal: stories from the workshop, as a list of cards and as one article. */

type Article = (typeof articles)[number];

/** The category and the read time: what the heading does not say. */
const kicker = (a: Article) => `${a.category} · ${a.minutes} min read`;

const byline = (a: Article) => html`<bk-item>
  <bk-time slot="description" datetime=${daysAgo(a.days)} date-style="long"></bk-time>
  <bk-avatar slot="start" name=${a.author} size="sm" decorative></bk-avatar>${a.author}
</bk-item>`;

const articleCard = (a: Article, level = 2) => html`<bk-card href="#" heading=${a.title} level=${level} media-ratio="3/2" variant="flat" padding="sm">
  <img slot="media" src=${picture(a.kind, a.hue, a.colour.hex, 960, 640)} alt="" />
  <bk-text slot="eyebrow" variant="small" muted>${kicker(a)}</bk-text>
  <bk-text muted>${a.excerpt}</bk-text>
  <bk-bar slot="footer">${byline(a)}</bk-bar>
</bk-card>`;

export const journalPage = () => {
  const [first, ...rest] = articles;
  return html`
    <bk-page-section>
      <bk-page-header heading="Journal" description="Stories from the workshop, the studio and the people who use what we make."></bk-page-header>
    </bk-page-section>

    <bk-page-section class="flush">
      <bk-grid ratio="3:2">
        ${photo(picture(first.kind, first.hue, first.colour.hex, 1200, 800), "", "3/2")}
        <bk-stack>
          <bk-text variant="small" muted>${kicker(first)}</bk-text>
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
        <bk-grid min="lg">${rest.map((x) => articleCard(x))}</bk-grid>
        <bk-pagination page="1" total="42" page-size="6" show-summary label="Pages of articles"></bk-pagination>
      </bk-stack>
    </bk-page-section>
  `;
};

/** One article: the head with its author and date, the picture, the text with its parts beside it. */
export const articlePage = () => {
  const a = articles[0];
  return html`
    <bk-page-section width="narrow">
      <bk-breadcrumbs slot="breadcrumbs"><a href="#">Journal</a><a href="#">${a.category}</a><span>${a.title}</span></bk-breadcrumbs>
      <bk-stack>
        <bk-text variant="small" muted>${kicker(a)}</bk-text>
        <bk-text variant="display" level="1">${a.title}</bk-text>
        <bk-text variant="lead" muted>${a.excerpt}</bk-text>
        <bk-bar>
          <bk-item description="Cabinet maker">
            <bk-avatar slot="start" name=${a.author} decorative></bk-avatar>${a.author}
          </bk-item>
          <bk-text slot="end" variant="small" muted>
            <bk-time datetime=${daysAgo(a.days)} date-style="long"></bk-time> · <bk-time-relative datetime=${daysAgo(a.days)}></bk-time-relative>
          </bk-text>
        </bk-bar>
      </bk-stack>
    </bk-page-section>

    <bk-page-section class="flush">
      ${photo(picture(a.kind, a.hue, a.colour.hex, 1600, 700), "A table top of five oak boards from one tree", "16/7")}
    </bk-page-section>

    <bk-page-section width="narrow">
      <bk-nav-toc slot="aside" for="article-text" label="In this story"></bk-nav-toc>
      <bk-prose id="article-text">
        ${articleBody.map((part) => html`<h2 id=${part.id}>${part.heading}</h2>${part.text.map((p) => html`<p>${p}</p>`)}`)}
      </bk-prose>
    </bk-page-section>

    <bk-page-section layer="raised" heading="More from the journal">
      <bk-grid min="lg">${articles.slice(1, 4).map((x) => articleCard(x, 3))}</bk-grid>
    </bk-page-section>
  `;
};
