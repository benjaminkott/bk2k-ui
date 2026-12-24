import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { categories, details, featured, gallery, picture, price, products, reviews, testimonial, values, type Product } from "./data.js";
import { photo } from "./frame.js";
import "../../../components/bk-accordion.js";
import "../../../components/bk-accordion-item.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-carousel.js";
import "../../../components/bk-carousel-item.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-chip-group.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-filter-bar.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-input-number.js";
import "../../../components/bk-input-rating.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-number.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-pagination.js";
import "../../../components/bk-radio.js";
import "../../../components/bk-radio-group.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-swatch.js";
import "../../../components/bk-swatch-group.js";
import "../../../components/bk-testimonial.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/build.js";
import "../../../icons/set/replay.js";
import "../../../icons/set/schedule.js";
// end of icons

/*
 * The pages of the shop. Every page is a sequence of bands: `bk-page-hero` and `bk-page-section`
 * elements, direct children of the app shell.
 */

/** A product in a grid: the picture, the category, the name, the price and the colours. */
export const productCard = (p: Product, level = 3) => html`<bk-card href="#" heading=${p.name} level=${level} media-ratio="4/5" variant="flat" padding="sm">
  <img slot="media" src=${picture(p.kind, p.hue, p.colours[0].hex)} alt="" />
  ${p.badge ? html`<bk-chip slot="media-start" size="sm" tone=${p.badge[1]} variant="solid">${p.badge[0]}</bk-chip>` : nothing}
  <bk-text slot="eyebrow" variant="small" muted>${p.category}</bk-text>
  <bk-bar>
    <bk-text strong tabular><bk-number value=${p.price} currency="EUR" digits="0"></bk-number></bk-text>
    <bk-cluster slot="end" role="img" aria-label="${p.colours.length} colours: ${p.colours.map((c) => c.name).join(", ")}">
      ${p.colours.map((c) => html`<bk-swatch color=${c.hex} size="xs" shape="circle"></bk-swatch>`)}
    </bk-cluster>
  </bk-bar>
</bk-card>`;

/* ---------------------------------------------------------------- home */

export const homePage = () => html`
  <bk-page-hero heading="Furniture for the next owner too.">
    Chairs, tables, lamps and ceramics, made by hand in one workshop from wood we can trace. We repair every piece we make, for as long as it is in use.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Shop the range</bk-button>
    <bk-button slot="actions" size="lg" href="#">Visit the workshop</bk-button>
    ${photo(picture("lounge", 34, "#d9c8a9", 960, 800), "The Arlo lounge chair in oat wool on an oak frame", "6/5", "media")}
  </bk-page-hero>

  <bk-page-section heading="New this season" description="Four pieces that left the workshop for the first time this autumn.">
    <bk-link slot="actions" href="#">All products</bk-link>
    <bk-grid min="xs">${[products[0], products[5], products[8], products[9]].map((p) => productCard(p))}</bk-grid>
  </bk-page-section>

  <bk-page-section layer="raised">
    <bk-grid ratio="1:1">
      ${photo(picture("workshop", 30, "#c79a63", 960, 720), "The bench in the workshop with tools and a chair frame", "4/3")}
      <bk-stack>
        <bk-text variant="eyebrow">Since 2009</bk-text>
        <bk-text variant="h2" level="2">It started with one bench in a garage.</bk-text>
        <bk-text variant="lead" muted>Mara Lind built a bench for her kitchen. A neighbour asked for a second one. Today twenty-two people make our furniture in an old dairy at the edge of Elmbrook.</bk-text>
        <bk-cluster>
          <bk-button href="#" icon-end="arrow-forward">Read our story</bk-button>
          <bk-button variant="ghost" href="#">Meet the team</bk-button>
        </bk-cluster>
      </bk-stack>
    </bk-grid>
  </bk-page-section>

  <bk-page-section layer="raised" heading="What we promise">
    <bk-grid min="sm">
      ${values.map((v) => html`<bk-stack>
        <bk-icon-tile icon=${v.icon} size="lg"></bk-icon-tile>
        <bk-text variant="h3" level="3">${v.name}</bk-text>
        <bk-text muted>${v.text}</bk-text>
      </bk-stack>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section width="narrow">
    <bk-testimonial size="lg" name=${testimonial.name} byline=${testimonial.role}>
      ${testimonial.quote}<bk-avatar slot="avatar" name=${testimonial.name} decorative></bk-avatar>
    </bk-testimonial>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- products */

/** The filters the user set on the catalogue. The app owns them and removes one on `remove`. */
const activeFilters = [{ key: "material", label: "Material: Oak" }, { key: "stock", label: "In stock" }];

export const productsPage = () => html`
  <bk-page-section>
    <bk-breadcrumbs slot="breadcrumbs"><a href="#">Home</a><span>Shop</span></bk-breadcrumbs>
    <bk-page-header heading="All products" description="Furniture, lighting, textiles and ceramics. Everything is made in our workshop and studio.">
    </bk-page-header>
  </bk-page-section>

  <bk-page-section sticky layer="raised">
    <bk-bar>
      <bk-chip-group selection="single" label="Category" value="All">
        ${categories.map((name) => html`<bk-chip value=${name}>${name}</bk-chip>`)}
      </bk-chip-group>
      <bk-select slot="end" size="sm" aria-label="Sort by" value="new" class="shop-sort">
        <option value="new">Newest first</option>
        <option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option>
        <option value="name">Name</option>
      </bk-select>
    </bk-bar>
  </bk-page-section>

  <bk-page-section layer="raised" size="sm">
    <bk-stack>
      <bk-filter-bar .items=${activeFilters} @remove=${(e: CustomEvent<{ key: string }>) => toast(`Filter removed: ${e.detail.key}`)}
          @clear=${() => toast("All filters removed")}>
        <bk-text slot="start" variant="small" muted>48 products</bk-text>
      </bk-filter-bar>
      <bk-grid min="md">${products.map((p) => productCard(p, 2))}</bk-grid>
      <bk-pagination page="1" total="48" page-size="12" show-summary label="Pages of products"></bk-pagination>
    </bk-stack>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- product detail */

const addToCart = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  const colour = featured.colours.find((c) => c.hex === data.get("colour"))?.name;
  toast(`Added to your cart: ${data.get("quantity")} × ${featured.name}, ${colour}, ${data.get("size")}`, { tone: "success" });
};

/** The pictures of the product: one slide each. Each card is a frame for its picture. */
const productGallery = html`<bk-carousel label="Pictures of ${featured.name}" loop>
  ${gallery.map((g) => html`<bk-carousel-item label=${g.alt}>
    ${photo(picture(g.kind, g.hue, g.colour.hex, 1000, 1000), g.alt, "1")}
  </bk-carousel-item>`)}
</bk-carousel>`;

const buyForm = html`<form @submit=${addToCart}>
  <bk-stack>
    <bk-swatch-group name="colour" label="Cover" value=${featured.colours[0].hex} shape="circle" size="lg">
      ${featured.colours.map((c) => html`<option value=${c.hex}>${c.name}</option>`)}
    </bk-swatch-group>
    <bk-radio-group name="size" label="Size" variant="card" orientation="horizontal" value="single">
      <bk-radio value="single" description="78 cm wide">Single</bk-radio>
      <bk-radio value="wide" description="96 cm wide, + ${price(180)}">Wide</bk-radio>
    </bk-radio-group>
    <bk-cluster align="end">
      <bk-input-number name="quantity" label="Quantity" value="1" min="1" max="8" size="lg" class="shop-quantity"></bk-input-number>
      <bk-button type="submit" variant="solid" tone="accent" size="lg">Add to cart</bk-button>
    </bk-cluster>
    <bk-item-group label="Delivery and returns">
      <bk-item icon="schedule" description="Made for you, then delivered into the room">Ready in 4 to 6 weeks</bk-item>
      <bk-item icon="replay" description="We collect it for free">30 days to return it</bk-item>
      <bk-item icon="build" description="For as long as it is in use">Free repairs</bk-item>
    </bk-item-group>
  </bk-stack>
</form>`;

export const productPage = () => html`
  <bk-page-section>
    <bk-breadcrumbs slot="breadcrumbs"><a href="#">Home</a><a href="#">Shop</a><a href="#">${featured.category}</a><span>${featured.name}</span></bk-breadcrumbs>
    <bk-stack>
      <bk-grid ratio="1:1" min="lg" align="start">
        ${productGallery}
        <bk-stack>
          <bk-lines>
            <bk-text variant="eyebrow">${featured.material}</bk-text>
            <bk-text variant="h1" level="1">${featured.name}</bk-text>
          </bk-lines>
          <bk-cluster>
            <bk-input-rating readonly .value=${reviews.rating} step="0.5" aria-label="Average rating" size="sm"></bk-input-rating>
            <bk-link href="#">${reviews.rating} · ${reviews.count} reviews</bk-link>
          </bk-cluster>
          <bk-text variant="h2" tabular><bk-number value=${featured.price} currency="EUR" digits="0"></bk-number></bk-text>
          <bk-text muted>${featured.text}</bk-text>
          ${buyForm}
        </bk-stack>
      </bk-grid>
    </bk-stack>
  </bk-page-section>

  <bk-page-section layer="raised" heading="Details">
    <bk-accordion multiple>
      ${details.map(([heading, text], i) => html`<bk-accordion-item heading=${heading} level="3" ?open=${i === 0}>${text}</bk-accordion-item>`)}
    </bk-accordion>
  </bk-page-section>

  <bk-page-section layer="raised" heading="Pairs well with">
    <bk-link slot="actions" href="#">All seating</bk-link>
    <bk-grid min="xs">${[products[3], products[5], products[8], products[6]].map((p) => productCard(p))}</bk-grid>
  </bk-page-section>
`;
