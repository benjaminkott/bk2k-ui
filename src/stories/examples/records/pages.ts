import { html } from "lit";
import { release } from "./catalogue.js";
import { sleeve } from "./covers.js";
import { arrivals, featured, playlists } from "./data.js";
import { cover } from "./covers.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/play-arrow.js";
// end of icons

/*
 * The home page is a sequence of bands on the one orange page: the hero with the record of the month half out of its
 * sleeve and its tracks, the new arrivals, the club on the one petrol band of the site (the third accent), and the playlists. The
 * releases are cream cards (class "sleeve"). Each band is a reading scope (class "reading").
 */

/** The tracks of the record of the month: the number in the sun yellow, the title, the length. */
const tracks = html`<bk-item-group label="Tracks of ${featured.title}" divided>
  ${featured.tracks.map(([name, length], i) => html`<bk-item href="#">
    <bk-text slot="start" tone="accent" strong tabular>${String(i + 1).padStart(2, "0")}</bk-text>${name}
    <bk-text slot="end" tabular>${length}</bk-text>
  </bk-item>`)}
</bk-item-group>`;

export const homePage = () => html`
  <bk-page-hero class="reading claim" data-bk-scope>
    <bk-chip slot="eyebrow" tone="accent" variant="solid">New: ${featured.title}</bk-chip>
    <span slot="heading">Sunny pop on vinyl</span>
    Lemonwave is a record label and listening club for sunny melodies, soft edges and songs that stay.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#">Browse releases</bk-button>
    <bk-button slot="actions" variant="outline" size="lg" href="#">Join the club</bk-button>
    <bk-stack slot="media">
      <bk-picture class="record" src=${sleeve(featured.cover)} alt="The sleeve of ${featured.title}, a low sun over the sea, with the record half out of it" ratio="3/2" loading="eager"></bk-picture>
      <bk-bar>
        <bk-lines>
          <bk-text variant="eyebrow" tone="accent">Record of the month</bk-text>
          <bk-text variant="h3">${featured.title} · ${featured.artist}</bk-text>
        </bk-lines>
        <bk-button slot="end" variant="solid" tone="accent" icon="play-arrow" label="Play ${featured.title}"></bk-button>
      </bk-bar>
      ${tracks}
    </bk-stack>
  </bk-page-hero>

  <bk-page-section class="reading" data-bk-scope heading="New arrivals">
    <bk-text slot="eyebrow" variant="eyebrow" tone="accent">This month</bk-text>
    <bk-button slot="actions" variant="outline" href="#">All releases</bk-button>
    <bk-grid min="md">${arrivals.map((r) => release(r, 3, true))}</bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope band="accent-3">
    <bk-grid ratio="3:2" align="center">
      <bk-stack>
        <bk-text variant="eyebrow" tone="accent">Club Records</bk-text>
        <bk-text variant="display" level="2">One record a month, at your door</bk-text>
        <bk-text variant="lead">New pressings, early access and the mixes of our favourite selectors. Pause at any time.</bk-text>
        <bk-cluster>
          <bk-button variant="solid" tone="accent" size="lg" href="#">Join now</bk-button>
          <bk-button variant="outline" size="lg" href="#">See the memberships</bk-button>
        </bk-cluster>
      </bk-stack>
      <bk-picture class="record" src=${sleeve("orange")} alt="" ratio="3/2"></bk-picture>
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Playlists">
    <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Chosen by the label</bk-text>
    <bk-grid>
      ${playlists.map((p) => html`<bk-card class="sleeve" data-theme="light" href="#" heading=${p.name} description=${p.text} level="3">
        <bk-chip slot="actions" size="sm" tone="neutral" variant="solid">${p.tracks} tracks</bk-chip>
        <bk-picture src=${cover(p.cover)} alt="" ratio="16/9"></bk-picture>
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>
`;
