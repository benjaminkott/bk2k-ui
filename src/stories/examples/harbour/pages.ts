import { html } from "lit";
import { photos, type Photo } from "../../photos.js";
import { experiences, review, rooms, stories, type Room } from "./data.js";
import { submit } from "./frame.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-carousel.js";
import "../../../components/bk-carousel-controls.js";
import "../../../components/bk-carousel-item.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-feature.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-date-range.js";
import "../../../components/bk-lightbox.js";
import "../../../components/bk-link.js";
import "../../../components/bk-number.js";
import "../../../components/bk-page-cta.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-prose.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-testimonial.js";
import "../../../components/bk-text.js";
import "../../../components/bk-time.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/chair.js";
import "../../../icons/set/coffee.js";
import "../../../icons/set/do-not-disturb-on.js";
import "../../../icons/set/eco.js";
import "../../../icons/set/favorite.js";
import "../../../icons/set/home.js";
import "../../../icons/set/location-on.js";
import "../../../icons/set/search.js";
// end of icons

/*
 * The pages of the Harbour House site. Every page is a sequence of bands: `bk-page-hero` and
 * `bk-page-section` elements, direct children of the app shell. The pages open with a photo in the
 * `background` slot of the hero: the hero is then a dark band, and its text and buttons follow.
 */

/** A picture on its own: it fills its column at a fixed ratio and takes the corners of the containers. */
const picture = (p: Photo, ratio: string, decorative = false) =>
  html`<bk-picture src=${p.src} alt=${decorative ? "" : p.alt} ratio=${ratio}></bk-picture>`;

/** A date of the journal, in the locale of the page. */

/** A room as a card: the photo, the name, a short text and the price for one night. */
const roomCard = (r: Room) => html`<bk-card href="#" heading=${r.name} level="3" media-ratio="4/3" variant="flat" padding="sm">
  <img slot="media" src=${r.photo.src} alt="" loading="lazy" />
  <bk-text slot="eyebrow" variant="small" muted>${r.view} · ${r.size} m² · ${r.guests} guests</bk-text>
  <bk-text muted>${r.text}</bk-text>
  <bk-text slot="footer" variant="small">From <bk-text strong tabular><bk-number value=${r.price} currency="EUR" digits="0"></bk-number></bk-text> a night</bk-text>
</bk-card>`;

/** A story of the journal as a card. */
const storyCard = (s: (typeof stories)[number]) => html`<bk-card href="#" heading=${s.heading} level="3" media-ratio="3/2" variant="flat" padding="sm">
  <img slot="media" src=${s.photo.src} alt="" loading="lazy" />
  <bk-text slot="eyebrow" variant="small" muted>${s.topic} · ${s.minutes} min read</bk-text>
  <bk-text muted>${s.lead}</bk-text>
</bk-card>`;

/** The booking bar: the dates, the guests and the search. */
const booking = html`<form @submit=${submit("A real site now shows the free rooms for these dates.")}>
  <bk-grid ratio="3:1:1" min="xs" align="end">
    <bk-input-date-range name="dates" label="Arrival and departure" required></bk-input-date-range>
    <bk-select name="guests" label="Guests" value="2" class="guests">
      <option value="1">1 guest</option>
      <option value="2">2 guests</option>
      <option value="3">3 guests</option>
    </bk-select>
    <bk-button type="submit" variant="solid" tone="accent" icon="search">Find a room</bk-button>
  </bk-grid>
</form>`;

/* ---------------------------------------------------------------- home */

export const homePage = () => html`
  <bk-page-hero class="cover" align="start" heading="A stone house at the edge of the sea.">
    <img slot="background" src=${photos.coast.src} alt="" fetchpriority="high" />
    <bk-text slot="eyebrow" variant="eyebrow">Saltmere · Open all year</bk-text>
    Nine rooms, a long table and a sauna on the cliff. Come for the quiet, the cold water and the light at the end of the day.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#">Book a stay</bk-button>
    <bk-button slot="actions" variant="outline" size="lg" href="#" icon-end="arrow-forward">See the rooms</bk-button>
    <span slot="proof"><bk-icon name="home" size="sm"></bk-icon>Nine rooms</span>
    <span slot="proof"><bk-icon name="eco" size="sm"></bk-icon>Dinner from the bay</span>
    <span slot="proof"><bk-icon name="location-on" size="sm"></bk-icon>45 minutes from the station</span>
  </bk-page-hero>

  <bk-page-section layer="raised" size="sm">${booking}</bk-page-section>

  <bk-page-section>
    <bk-grid ratio="1:1">
      ${picture(photos.dining, "4/3")}
      <bk-stack>
        <bk-text variant="eyebrow">The house</bk-text>
        <bk-text variant="h2" level="2">One table for everyone who stays.</bk-text>
        <bk-text variant="lead" muted>At seven the guests sit down at one long table on the terrace. The fish comes from the harbour below, the bread from the oven of the house, the greens from the garden behind it.</bk-text>
        <bk-text muted>The house was a coastguard station for a hundred years. We kept the stone walls and the view, and changed almost everything else.</bk-text>
        <bk-cluster>
          <bk-button href="#" icon-end="arrow-forward">About the kitchen</bk-button>
        </bk-cluster>
      </bk-stack>
    </bk-grid>
  </bk-page-section>

  <bk-page-section heading="Rooms" description="Each room looks at the sea or at the garden. None has a television.">
    <bk-link slot="actions" href="#">All rooms</bk-link>
    <bk-grid min="md" cols="3">${rooms.map(roomCard)}</bk-grid>
  </bk-page-section>

  <bk-page-section band="ink" heading="Days on the coast" description="Things to do between breakfast and dinner, or nothing at all.">
    <bk-carousel-controls slot="actions" for="harbour-days"></bk-carousel-controls>
    <bk-carousel id="harbour-days" label="Days on the coast" class="days">
      ${experiences.map((x) => html`<bk-carousel-item>
        <bk-stack>
          ${picture(x.photo, "4/5", true)}
          <bk-text variant="h3" level="3">${x.heading}</bk-text>
          <bk-text muted>${x.text}</bk-text>
        </bk-stack>
      </bk-carousel-item>`)}
    </bk-carousel>
  </bk-page-section>

  <bk-page-section class="on-sand" width="narrow" align="center">
    <bk-testimonial size="lg" name=${review.name} byline=${review.byline}>
      ${review.quote}<bk-avatar slot="avatar" name=${review.name} decorative></bk-avatar>
    </bk-testimonial>
  </bk-page-section>

  <bk-page-section heading="From the journal">
    <bk-link slot="actions" href="#">All stories</bk-link>
    <bk-grid min="md">${stories.map(storyCard)}</bk-grid>
  </bk-page-section>

  <bk-page-section>
    <bk-page-cta heading="The light is best in October.">
      Book three nights in autumn and the third night is on the house: dinner included.
      <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#">Book a stay</bk-button>
      <bk-button slot="actions" size="lg" href="#">See the offers</bk-button>
    </bk-page-cta>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- rooms */

/** One room as a band: the photo beside the text, the facts and the booking. Every second room has the photo at the end. */
const roomBand = (r: Room, i: number) => html`<bk-page-section layer=${i % 2 ? "raised" : "base"}>
  <bk-grid ratio="3:2" ?reversed=${i % 2 === 1}>
    ${picture(r.photo, "3/2")}
    <bk-stack>
      <bk-text variant="eyebrow">${r.view}</bk-text>
      <bk-text variant="h2" level="2">${r.name}</bk-text>
      <bk-text variant="lead" muted>${r.text}</bk-text>
      <bk-facts>
        <bk-facts-item label="Size">${r.size} m²</bk-facts-item>
        <bk-facts-item label="Guests">Up to ${r.guests}</bk-facts-item>
        <bk-facts-item label="A night from"><bk-number value=${r.price} currency="EUR" digits="0"></bk-number></bk-facts-item>
      </bk-facts>
      <bk-cluster>
        <bk-button variant="solid" tone="accent" href="#">Book the ${r.name.toLowerCase()}</bk-button>
        <bk-button variant="ghost" href="#">See the photos</bk-button>
      </bk-cluster>
    </bk-stack>
  </bk-grid>
</bk-page-section>`;

export const roomsPage = () => html`
  <bk-page-hero class="cover-story" heading="Rooms with the sea in the window.">
    <img slot="background" src=${photos.roomSea.src} alt="" fetchpriority="high" />
    Nine rooms in three kinds. Breakfast in bed, the sauna and the tidal pool are part of every stay.
  </bk-page-hero>

  <bk-page-section layer="raised" size="sm">${booking}</bk-page-section>

  ${rooms.map(roomBand)}

  <bk-page-section heading="In every room">
    <bk-grid>
      <bk-feature icon="chair" heading="Linen from the coast">Beds of washed linen and wool throws from a mill in the next valley.</bk-feature>
      <bk-feature icon="coffee" heading="Breakfast in bed">A tray with coffee, bread, butter and fruit, at the time you choose.</bk-feature>
      <bk-feature icon="do-not-disturb-on" heading="A quiet network">Wi-Fi in the library and the kitchen only. The rooms stay quiet.</bk-feature>
      <bk-feature icon="favorite" heading="Dogs welcome">Two rooms on the ground floor have a door to the garden.</bk-feature>
    </bk-grid>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- article */

/** The text of the story as a CMS gives it, with a photo in the text. */
const storyText = `<p>The alarm goes at five. By six the three boats of the village are on the water, and the bay is still grey. Jonas has fished from this harbour for thirty years. His father did it for forty.</p>
<p>The boats go out a few kilometres only. They set pots for crab and lobster, and lines for mackerel in summer. What they bring back at ten is on the long table at seven.</p>
<h2>A small harbour, a short way</h2>
<p>Ten years ago there were twelve boats. Now there are three. The fish did not go away, but the young people did. The house buys most of the catch, and two restaurants in the town buy the rest.</p>
<p>Guests can go out with the boats twice a week, from April to October. You need warm clothes, boots and no fear of the cold. The crew gives you a coat and a mug of coffee.</p>
<h2>What we cook</h2>
<p>We cook what comes in. On a good day that is crab with brown butter, mackerel from the grill or a pot of mussels with cider. On a bad day it is soup, and nobody minds.</p>`;

export const articlePage = () => html`
  <bk-page-hero class="cover-story" width="prose" heading=${stories[0].heading}>
    <img slot="background" src=${stories[0].photo.src} alt="" fetchpriority="high" />
    <bk-text slot="eyebrow" variant="eyebrow">${stories[0].topic} · <bk-time datetime=${stories[0].date} date-style="long"></bk-time></bk-text>
    ${stories[0].lead}
  </bk-page-hero>

  <bk-page-section width="prose">
    <bk-breadcrumbs slot="breadcrumbs"><a href="#">Home</a><a href="#">Journal</a><span>${stories[0].heading}</span></bk-breadcrumbs>
    <bk-stack>
      <bk-prose .html=${storyText}></bk-prose>
      <bk-picture src=${photos.dining.src} alt=${photos.dining.alt} ratio="3/2">
        <span slot="caption">The catch of the day on the long table.</span>
      </bk-picture>
    </bk-stack>
  </bk-page-section>

  <bk-page-section layer="raised" heading="More stories">
    <bk-grid min="md" cols="3">${stories.slice(1).map(storyCard)}</bk-grid>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- gallery */

const galleryPhotos = Object.values(photos).filter((p) => p !== photos.texture);

export const galleryPage = () => html`
  <bk-page-section>
    <bk-breadcrumbs slot="breadcrumbs"><a href="#">Home</a><span>Gallery</span></bk-breadcrumbs>
    <bk-page-header heading="Gallery" description="The house, the rooms and the coast around it. Select a photo to see it large."></bk-page-header>
  </bk-page-section>
  <bk-page-section>
    <bk-lightbox class="gallery" filmstrip label="Photos of Harbour House">
      ${galleryPhotos.map((p) => html`<img src=${p.src} alt=${p.alt} data-caption=${p.alt} loading="lazy" />`)}
    </bk-lightbox>
  </bk-page-section>
`;
