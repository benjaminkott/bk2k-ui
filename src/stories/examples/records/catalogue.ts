import { html } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { cover, sleeve } from "./covers.js";
import { artists, catalogue, concerts, formats, record, type Artist, type Release } from "./data.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-chip-group.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-pagination.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-radio.js";
import "../../../components/bk-radio-group.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/play-arrow.js";
// end of icons

/*
 * The pages of the shop and of the artists: the catalogue, one release, the artists and one artist. Each page opens
 * with its title in the display face on the orange; the releases and the artists are cream cards (class "sleeve").
 */

/** A release as a cream card: the title and the artist on top, the format (and "New") at the end, the cover below. */
export const release = (r: Release, level = 3, fresh = false) => html`<bk-card class="sleeve" data-theme="light" href="#" heading=${r.title} description=${r.artist} level=${level}>
  ${fresh ? html`<bk-chip slot="actions" size="sm" tone="accent" variant="solid">New</bk-chip>` : ""}
  <bk-chip slot="actions" size="sm" tone="neutral" variant="solid">${r.format}</bk-chip>
  <bk-picture class="record" src=${cover(r.cover)} alt="" ratio="1/1"></bk-picture>
</bk-card>`;

/** An artist as a cream card: the name, one line, and the sleeve of the newest record. */
const artistCard = (a: Artist) => html`<bk-card class="sleeve" data-theme="light" href="#" heading=${a.name} description=${a.line} level="2">
  <bk-chip slot="actions" size="sm" tone="neutral" variant="solid">${a.releases} releases</bk-chip>
  <bk-picture class="record" src=${cover(a.cover)} alt="" ratio="1/1"></bk-picture>
</bk-card>`;

/** The title of a page in the display face, with one line below it. */
const title = (heading: string, lead: string) => html`<bk-page-section class="reading" data-bk-scope>
  <bk-stack>
    <bk-text variant="display" level="1">${heading}</bk-text>
    <bk-text variant="lead">${lead}</bk-text>
  </bk-stack>
</bk-page-section>`;

const day = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" });
const weekday = new Intl.DateTimeFormat("en", { weekday: "long" });

/* ---------------------------------------------------------------- releases */

export const releasesPage = () => html`
  ${title("Releases", "Every record of the label, on vinyl, CD and as files. New pressings arrive on the first Friday of the month.")}
  <bk-page-section class="reading" data-bk-scope>
    <bk-stack>
      <bk-bar>
        <bk-chip-group selection="single" label="Format" value="All">
          ${formats.map((f) => html`<bk-chip value=${f}>${f}</bk-chip>`)}
        </bk-chip-group>
        <bk-select slot="end" size="sm" aria-label="Sort by" value="new">
          <option value="new">Newest first</option>
          <option value="artist">Artist</option>
          <option value="title">Title</option>
        </bk-select>
      </bk-bar>
      <bk-grid min="md">${catalogue.map((r) => release(r, 2))}</bk-grid>
      <bk-pagination page="1" total="32" page-size="8" show-summary label="Pages of releases"></bk-pagination>
    </bk-stack>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- one release */

const addToCart = (e: SubmitEvent) => {
  e.preventDefault();
  const format = record.formats.find((f) => f.value === new FormData(e.target as HTMLFormElement).get("format"));
  toast(`Added to your cart: ${record.title}, ${format?.label}`, { tone: "success" });
};

export const releasePage = () => html`
  <bk-page-section class="reading" data-bk-scope>
    <bk-breadcrumbs slot="breadcrumbs"><a href="#">Releases</a><span>${record.title}</span></bk-breadcrumbs>
    <bk-grid ratio="1:1" min="lg" align="start">
      <bk-picture class="record" src=${sleeve(record.cover)} alt="The sleeve of ${record.title}, a low sun over the sea, with the record half out of it" ratio="3/2" loading="eager"></bk-picture>
      <bk-stack>
        <bk-lines>
          <bk-text variant="eyebrow" tone="accent">${record.artist} · ${record.year}</bk-text>
          <bk-text variant="display" level="1">${record.title}</bk-text>
        </bk-lines>
        <bk-text variant="lead">${record.text}</bk-text>
        <form @submit=${addToCart}>
          <bk-stack>
            <bk-radio-group name="format" label="Format" variant="card" orientation="horizontal" value="lp">
              ${record.formats.map((f) => html`<bk-radio value=${f.value} description="${f.description} · ${f.price}">${f.label}</bk-radio>`)}
            </bk-radio-group>
            <bk-cluster>
              <bk-button type="submit" variant="solid" tone="accent" size="lg">Add to cart</bk-button>
              <bk-button variant="outline" size="lg" icon="play-arrow" href="#">Listen</bk-button>
            </bk-cluster>
          </bk-stack>
        </form>
      </bk-stack>
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Tracks">
    <bk-grid ratio="2:1" align="start">
      <bk-item-group label="Tracks of ${record.title}" divided>
        ${record.tracks.map(([name, length], i) => html`<bk-item href="#">
          <bk-text slot="start" tone="accent" strong tabular>${String(i + 1).padStart(2, "0")}</bk-text>${name}
          <bk-text slot="end" tabular>${length}</bk-text>
        </bk-item>`)}
      </bk-item-group>
      <bk-facts label="Credits">
        ${record.credits.map(([term, value]) => html`<bk-facts-item label=${term}>${value}</bk-facts-item>`)}
        <bk-facts-item label="Catalogue number">${record.catalogueNo}</bk-facts-item>
      </bk-facts>
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="More from the label">
    <bk-button slot="actions" variant="outline" href="#">All releases</bk-button>
    <bk-grid min="sm">${catalogue.slice(4, 8).map((r) => release(r))}</bk-grid>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- artists */

export const artistsPage = () => html`
  ${title("Artists", "Six bands and singers, from a balcony in the south to a garage by the sea.")}
  <bk-page-section class="reading" data-bk-scope>
    <bk-grid>${artists.map(artistCard)}</bk-grid>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- one artist */

export const artistPage = () => {
  const a = artists[0];
  return html`
    <bk-page-section class="reading" data-bk-scope>
      <bk-breadcrumbs slot="breadcrumbs"><a href="#">Artists</a><span>${a.name}</span></bk-breadcrumbs>
      <bk-grid ratio="1:1" min="lg" align="center">
        <bk-stack>
          <bk-text variant="eyebrow" tone="accent">${a.releases} releases · On tour</bk-text>
          <bk-text variant="display" level="1">${a.name}</bk-text>
          <bk-text variant="lead">Alex Rivera writes short, warm songs about the sea, about leaving and about coming back. ${a.name} plays them with a nylon guitar, an old organ and a lot of air between the notes.</bk-text>
          <bk-cluster>
            <bk-button variant="solid" tone="accent" size="lg" href="#">Follow</bk-button>
            <bk-button variant="outline" size="lg" icon="play-arrow" href="#">Listen</bk-button>
          </bk-cluster>
        </bk-stack>
        <bk-picture class="record" src=${sleeve(a.cover)} alt="The sleeve of the newest record of ${a.name}, with the record half out of it" ratio="3/2" loading="eager"></bk-picture>
      </bk-grid>
    </bk-page-section>

    <bk-page-section class="reading" data-bk-scope heading="Releases">
      <bk-grid min="md">${catalogue.slice(0, 4).map((r) => release(r))}</bk-grid>
    </bk-page-section>

    <bk-page-section class="reading" data-bk-scope heading="On tour">
      <bk-item-group label="Concerts of ${a.name}" divided>
        ${concerts.map((c) => html`<bk-item description="${c.venue} · ${weekday.format(new Date(c.date))}">
          <bk-text slot="start" tone="accent" strong>${day.format(new Date(c.date))}</bk-text>
          ${c.city}
          ${c.state === "Sold out"
            ? html`<bk-chip slot="end" size="sm">Sold out</bk-chip>`
            : html`<bk-button slot="end" variant="outline" size="sm" href="#">Tickets</bk-button>`}
        </bk-item>`)}
      </bk-item-group>
    </bk-page-section>
  `;
};
