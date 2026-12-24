// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/build.js";
import "../../../icons/set/chair.js";
import "../../../icons/set/favorite.js";
import "../../../icons/set/history.js";
import "../../../icons/set/home.js";
import "../../../icons/set/savings.js";
import "../../../icons/set/schedule.js";
// end of icons
// Sample data for the Thimbleoak site. Every name, place, product and number is invented.
// The pictures are generated SVGs, so the stories need no network.

/** An ISO date that lies `days` before now, so relative dates read the same on every run. */
export const daysAgo = (days: number) => new Date(Date.now() - days * 864e5).toISOString();

/** A price in the page language. */
export const price = (value: number) =>
  new Intl.NumberFormat(document.documentElement.lang || "en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);


/* ---------------------------------------------------------------- pictures */

export type Kind = "chair" | "lounge" | "stool" | "table" | "side-table" | "lamp" | "floor-lamp" | "shelf" | "throw" | "vase" | "bowl" | "mug" | "workshop" | "shop";

/** The objects, drawn in a box of 100 × 100 units that stands on the floor line (y = 100). */
const shapes: Record<Kind, (c: string, d: string) => string> = {
  chair: (c, d) => `<rect x="30" y="8" width="40" height="44" rx="4" fill="${c}"/><rect x="26" y="52" width="48" height="9" rx="2" fill="${d}"/>
    <rect x="30" y="61" width="5" height="39" fill="${d}"/><rect x="65" y="61" width="5" height="39" fill="${d}"/>`,
  lounge: (c, d) => `<path d="M14 30 Q14 14 30 14 H70 Q86 14 86 30 V62 H14 Z" fill="${c}"/><rect x="8" y="48" width="84" height="20" rx="8" fill="${c}" opacity=".85"/>
    <rect x="16" y="68" width="5" height="32" fill="${d}"/><rect x="79" y="68" width="5" height="32" fill="${d}"/>`,
  stool: (c, d) => `<ellipse cx="50" cy="40" rx="26" ry="7" fill="${c}"/><path d="M34 44 L26 100 M66 44 L74 100 M50 46 V100" stroke="${d}" stroke-width="5"/>`,
  table: (c, d) => `<rect x="0" y="46" width="100" height="8" rx="2" fill="${c}"/><rect x="8" y="54" width="6" height="46" fill="${d}"/><rect x="86" y="54" width="6" height="46" fill="${d}"/>`,
  "side-table": (c, d) => `<ellipse cx="50" cy="44" rx="30" ry="8" fill="${c}"/><rect x="46" y="48" width="8" height="48" fill="${d}"/><ellipse cx="50" cy="98" rx="18" ry="4" fill="${d}"/>`,
  lamp: (c, d) => `<path d="M30 30 H70 L78 60 H22 Z" fill="${c}"/><rect x="48" y="60" width="4" height="30" fill="${d}"/><ellipse cx="50" cy="96" rx="20" ry="5" fill="${d}"/>`,
  "floor-lamp": (c, d) => `<path d="M38 0 H62 L70 22 H30 Z" fill="${c}"/><rect x="48" y="22" width="4" height="74" fill="${d}"/><ellipse cx="50" cy="98" rx="16" ry="3" fill="${d}"/>`,
  shelf: (c, d) => `<rect x="14" y="0" width="5" height="100" fill="${d}"/><rect x="81" y="0" width="5" height="100" fill="${d}"/>
    ${[18, 46, 74].map((y) => `<rect x="14" y="${y}" width="72" height="5" fill="${c}"/>`).join("")}
    <rect x="24" y="4" width="8" height="14" fill="${c}" opacity=".6"/><circle cx="66" cy="38" r="8" fill="${c}" opacity=".6"/><rect x="40" y="58" width="20" height="16" rx="2" fill="${c}" opacity=".6"/>`,
  throw: (c, d) => `<rect x="10" y="56" width="80" height="14" rx="4" fill="${c}"/><rect x="14" y="70" width="72" height="14" rx="4" fill="${d}"/><rect x="10" y="84" width="80" height="16" rx="4" fill="${c}"/>
    <path d="M10 63 H90 M10 92 H90" stroke="${d}" stroke-width="2" opacity=".6"/>`,
  vase: (c, d) => `<path d="M40 20 H60 V28 Q76 40 74 66 Q72 98 50 100 Q28 98 26 66 Q24 40 40 28 Z" fill="${c}"/><rect x="38" y="18" width="24" height="5" rx="2" fill="${d}"/>`,
  bowl: (c, d) => `<path d="M10 62 H90 Q88 98 50 100 Q12 98 10 62 Z" fill="${c}"/><ellipse cx="50" cy="62" rx="40" ry="6" fill="${d}"/>`,
  mug: (c, d) => `<rect x="26" y="48" width="40" height="52" rx="6" fill="${c}"/><path d="M66 60 Q82 60 82 74 Q82 88 66 88" fill="none" stroke="${c}" stroke-width="7"/><ellipse cx="46" cy="49" rx="20" ry="3" fill="${d}"/>`,
  workshop: (c, d) => `<rect x="0" y="54" width="100" height="8" fill="${c}"/><rect x="6" y="62" width="7" height="38" fill="${d}"/><rect x="87" y="62" width="7" height="38" fill="${d}"/>
    <rect x="18" y="38" width="30" height="16" rx="2" fill="${d}" opacity=".7"/><path d="M60 54 L70 30 L80 54 Z" fill="${d}" opacity=".7"/><rect x="10" y="0" width="80" height="4" fill="${d}" opacity=".4"/>`,
  shop: (c, d) => `<rect x="4" y="10" width="92" height="90" fill="${d}" opacity=".25"/><rect x="14" y="24" width="32" height="44" fill="${c}" opacity=".8"/><rect x="54" y="24" width="32" height="76" fill="${c}"/>
    <rect x="4" y="4" width="92" height="10" fill="${d}"/><circle cx="80" cy="64" r="2" fill="${d}"/>`,
};

/** The colour `#rrggbb` a third darker: the legs and edges of an object. */
const darken = (hex: string) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.65).toString(16).padStart(2, "0")).join("");

/**
 * A still life: the object on a floor in front of a wall, in warm tints of `hue`, as a data URI.
 * `color` is the colour of the object (a product colour).
 */
export function picture(kind: Kind, hue: number, color: string, w = 800, h = 1000) {
  const unit = Math.min(w, h) * 0.5;
  const floor = h * 0.74;
  const dark = darken(color);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="hsl(${hue} 32% 86%)"/>
    <rect y="${floor}" width="${w}" height="${h - floor}" fill="hsl(${hue} 26% 76%)"/>
    <ellipse cx="${w / 2}" cy="${floor}" rx="${unit * 0.62}" ry="${unit * 0.06}" fill="#3b2a1a" opacity=".16"/>
    <g transform="translate(${w / 2 - unit / 2} ${floor - unit}) scale(${unit / 100})">${shapes[kind](color, dark)}</g>
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

/* ---------------------------------------------------------------- products */

export interface Colour { name: string; hex: string }

export interface Product {
  id: string;
  name: string;
  category: string;
  kind: Kind;
  price: number;
  material: string;
  text: string;
  hue: number;
  colours: Colour[];
  badge?: [string, "attention" | "success" | "neutral"];
}

const oak = { name: "Natural oak", hex: "#c79a63" };
const walnut = { name: "Walnut", hex: "#6b4630" };
const ash = { name: "Black ash", hex: "#3a3633" };
const clay = { name: "Clay", hex: "#b8674a" };
const sage = { name: "Sage", hex: "#8c9a7b" };
const oat = { name: "Oat", hex: "#d9c8a9" };
const ink = { name: "Ink blue", hex: "#3d4a63" };

export const products: Product[] = [
  { id: "arlo", name: "Arlo lounge chair", category: "Seating", kind: "lounge", price: 890, material: "Solid oak, wool", hue: 34, colours: [oat, sage, ink], badge: ["New", "attention"],
    text: "A low, deep chair for long evenings. The frame is solid oak with pegged joints, the cushions are wool over natural latex." },
  { id: "brae", name: "Brae dining chair", category: "Seating", kind: "chair", price: 340, material: "Solid oak", hue: 28, colours: [oak, walnut, ash],
    text: "A light chair with a curved back that holds you upright through a long dinner. It stacks two high." },
  { id: "common", name: "Common stool", category: "Seating", kind: "stool", price: 180, material: "Solid ash", hue: 40, colours: [oak, ash],
    text: "Three legs, one round seat, no screws. It stands firm on an uneven floor." },
  { id: "fold", name: "Fold side table", category: "Tables", kind: "side-table", price: 260, material: "Oak veneer, steel", hue: 22, colours: [oak, walnut, ash],
    text: "A small round table on one leg. Big enough for a book, a lamp and a cup." },
  { id: "long", name: "Long dining table", category: "Tables", kind: "table", price: 1850, material: "Solid oak", hue: 30, colours: [oak, walnut], badge: ["Made to order", "neutral"],
    text: "Seats eight. Each top comes from one tree, and we send you a photo of yours before we cut it." },
  { id: "halo", name: "Halo floor lamp", category: "Lighting", kind: "floor-lamp", price: 420, material: "Brass, linen", hue: 44, colours: [oat, clay],
    text: "A linen shade on a thin brass stem. The light is warm and goes down to the page you read." },
  { id: "pebble", name: "Pebble table lamp", category: "Lighting", kind: "lamp", price: 190, material: "Stoneware, linen", hue: 20, colours: [clay, sage, oat],
    text: "A stoneware base with a soft glaze, thrown by hand in our studio. No two are the same." },
  { id: "ledge", name: "Ledge wall shelf", category: "Storage", kind: "shelf", price: 560, material: "Solid oak", hue: 36, colours: [oak, walnut, ash], badge: ["Back in stock", "success"],
    text: "Three shelves between two posts that lean on the wall. You need one screw to hold it." },
  { id: "ridge", name: "Ridge wool throw", category: "Textiles", kind: "throw", price: 140, material: "Lambswool", hue: 26, colours: [sage, clay, ink],
    text: "Woven on a slow loom from undyed lambswool. It gets softer with every wash." },
  { id: "loam", name: "Loam vase", category: "Ceramics", kind: "vase", price: 68, material: "Stoneware", hue: 18, colours: [clay, sage, oat],
    text: "A round vase with a narrow neck that holds a single branch upright." },
  { id: "tide", name: "Tide bowl set", category: "Ceramics", kind: "bowl", price: 54, material: "Stoneware", hue: 210, colours: [ink, oat],
    text: "Four bowls for soup, salad or fruit. They go in the dishwasher and the oven." },
  { id: "morning", name: "Morning mug", category: "Ceramics", kind: "mug", price: 24, material: "Stoneware", hue: 32, colours: [oat, clay, sage],
    text: "A heavy mug that keeps the coffee warm. The handle takes three fingers." },
];

export const categories = ["All", "Seating", "Tables", "Lighting", "Storage", "Textiles", "Ceramics"];

/** The product of the detail page. */
export const featured = products[0];

/** The pictures of the product on its page: the colours and a view of the room. */
export const gallery = [
  { kind: "lounge", hue: 34, colour: oat, alt: "Arlo lounge chair in oat, from the front" },
  { kind: "lounge", hue: 120, colour: sage, alt: "Arlo lounge chair in sage" },
  { kind: "lounge", hue: 220, colour: ink, alt: "Arlo lounge chair in ink blue" },
  { kind: "side-table", hue: 34, colour: oak, alt: "The Fold side table that goes with the chair" },
] as const;

export const details = [
  ["Dimensions", "Width 78 cm, depth 84 cm, height 72 cm, seat height 38 cm. Weight 14 kg."],
  ["Materials", "Frame of solid European oak from managed forests, finished with a hard wax oil. Cushions of pure new wool over natural latex. No foam, no glue in the joints."],
  ["Delivery", "Made in our workshop in four to six weeks. We bring it into the room and take the packaging back. Delivery is free in the country."],
  ["Care and repair", "Wipe the wood with a dry cloth and oil it once a year. The covers come off for cleaning. We repair every piece we make, for as long as it is in use."],
] as const;

export const reviews = { rating: 4.8, count: 126 };

/* ---------------------------------------------------------------- company */

export const values = [
  { icon: "history", name: "Made to last", text: "We build furniture for the next owner too. Solid wood, joints you can tighten, covers you can change." },
  { icon: "build", name: "Repaired for free", text: "A loose leg or a worn cushion: send it back and we repair it. For as long as the piece is in use." },
  { icon: "favorite", name: "Made by hand", text: "Twenty-two people make every piece in one workshop. You can visit us and watch the work." },
] as const;

export const milestones = [
  { year: "2009", heading: "One bench in a garage", text: "Mara Lind builds a bench for her kitchen. A neighbour asks for a second one." },
  { year: "2012", heading: "The first workshop", text: "Four people move into an old dairy at the edge of town. The Brae chair is our first product." },
  { year: "2016", heading: "A studio for ceramics", text: "We add a kiln and a potter. The lamps and the tableware come from there." },
  { year: "2020", heading: "Repairs for life", text: "We promise to repair every piece we make. Since then, more than 3,000 pieces came back to us." },
  { year: "2025", heading: "Our own shop", text: "We open a shop next to the workshop. You sit on a chair before you buy it." },
] as const;

export const companyStats = [
  { label: "Pieces made since 2009", value: 48200, format: {} },
  { label: "People in the workshop", value: 22, format: {} },
  { label: "Pieces repaired last year", value: 640, format: {} },
  { label: "Wood from managed forests", value: 1, format: { style: "percent" } },
] as const;

export const testimonial = {
  quote: "We bought two Brae chairs ten years ago. Last spring one leg came loose. They fixed it in a week and sent it back with a new coat of oil.",
  name: "Alex Rivera",
  role: "Customer since 2014",
};

/* ---------------------------------------------------------------- team */

export const team = [
  { group: "Founders", people: [
    { name: "Mara Lind", role: "Founder and designer", bio: "Builds the first version of every piece by hand, then hands it to the workshop." },
    { name: "Jonas Weller", role: "Managing director", bio: "Keeps the books, the suppliers and the promise to repair every piece." },
  ] },
  { group: "Workshop", people: [
    { name: "Ines Calder", role: "Head of workshop", bio: "Twenty years at the bench. Plans the work of the week every Monday at seven." },
    { name: "Teo Marques", role: "Cabinet maker", bio: "Makes the tables. Picks the boards for each top by hand." },
    { name: "Noor Haddad", role: "Upholsterer", bio: "Sews every cushion and cover. Also runs the repair desk." },
    { name: "Sam Whitaker", role: "Apprentice", bio: "In the second year. Makes the Common stool from start to end." },
  ] },
  { group: "Studio", people: [
    { name: "Priya Raman", role: "Potter", bio: "Throws the lamp bases and the tableware, and mixes all our glazes." },
    { name: "Ravi Anand", role: "Textile designer", bio: "Designs the throws and the covers with a weaver in the next valley." },
  ] },
  { group: "Shop and service", people: [
    { name: "Lea Brandt", role: "Shop manager", bio: "Helps you choose and measures your room if you ask her." },
    { name: "Mina Okafor", role: "Customer service", bio: "Answers every mail and every call, and tracks each delivery." },
    { name: "Ken Takeda", role: "Delivery", bio: "Drives the van, carries the pieces in and takes the boxes back." },
  ] },
];

/* ---------------------------------------------------------------- careers */

export const departments = ["All", "Workshop", "Studio", "Shop", "Office"];

export const jobs = [
  { id: "cabinet", title: "Cabinet maker", department: "Workshop", place: "Elmbrook", type: "Full time", days: 4 },
  { id: "upholstery", title: "Upholsterer", department: "Workshop", place: "Elmbrook", type: "Full time", days: 12 },
  { id: "apprentice", title: "Apprentice in joinery", department: "Workshop", place: "Elmbrook", type: "Apprenticeship, 3 years", days: 20 },
  { id: "potter", title: "Studio potter", department: "Studio", place: "Elmbrook", type: "Part time, 30 hours", days: 9 },
  { id: "shop", title: "Shop assistant", department: "Shop", place: "Wrenfield", type: "Part time, 20 hours", days: 2 },
  { id: "service", title: "Customer service lead", department: "Office", place: "Elmbrook or remote", type: "Full time", days: 31 },
];

export const benefits = [
  { icon: "schedule", name: "A four-day week", text: "Thirty-six hours from Monday to Thursday. The workshop is closed on Fridays." },
  { icon: "savings", name: "A share of the profit", text: "Ten per cent of the profit goes to the people who made it, in equal parts." },
  { icon: "home", name: "Furniture at cost", text: "Furnish your home with what you make, at the cost of the material." },
] as const;

/* ---------------------------------------------------------------- journal */

export const articles = [
  { id: "one-tree", title: "One tree, one table", category: "Workshop", minutes: 6, days: 5, author: "Teo Marques", kind: "table", hue: 30, colour: oak,
    excerpt: "Why each top of the Long table comes from one trunk, and how we choose it in the yard." },
  { id: "glaze", title: "Mixing a glaze that looks like clay", category: "Studio", minutes: 4, days: 19, author: "Priya Raman", kind: "vase", hue: 18, colour: clay,
    excerpt: "Forty test tiles, three firings and one happy accident." },
  { id: "repair", title: "The chair that came back", category: "Repairs", minutes: 3, days: 33, author: "Noor Haddad", kind: "chair", hue: 26, colour: walnut,
    excerpt: "A Brae chair from 2012 returned to the bench. What we changed, and what we left as it was." },
  { id: "wool", title: "Undyed wool, nine colours", category: "Textiles", minutes: 5, days: 48, author: "Ravi Anand", kind: "throw", hue: 110, colour: sage,
    excerpt: "The sheep give the colour. A visit to the weaver who makes our throws." },
  { id: "light", title: "Light for reading", category: "Design", minutes: 7, days: 62, author: "Mara Lind", kind: "floor-lamp", hue: 44, colour: oat,
    excerpt: "How the Halo lamp got its low, warm light after eleven shades." },
  { id: "oil", title: "Oil, not lacquer", category: "Workshop", minutes: 4, days: 71, author: "Ines Calder", kind: "stool", hue: 40, colour: oak,
    excerpt: "Why our wood stays open to the touch, and how you care for it at home." },
  { id: "shop", title: "A shop next to the workshop", category: "News", minutes: 2, days: 90, author: "Lea Brandt", kind: "shop", hue: 36, colour: oak,
    excerpt: "Sit on a chair before you buy it. The shop is open from Tuesday to Saturday." },
] as const;

/** The article page: the text as a CMS gives it. The headings have ids for the table of contents. */
export const articleBody = [
  { id: "the-yard", heading: "The yard", text: [
    "Every spring a truck brings the boards we bought in winter. They come from three forests within 200 km of the workshop, and each stack is one tree, cut and dried in the order it grew.",
    "We keep a stack together until the table is done. The grain then runs across the top as it ran in the trunk, and the colour does not change from board to board.",
  ] },
  { id: "choosing", heading: "Choosing the boards", text: [
    "A table of eight seats needs five boards of 2.4 metres. We look for boards with straight grain at the edges and a quiet pattern in the middle, where the plates stand.",
    "A knot is not a fault. We keep small, sound knots and fill a crack with a butterfly key of the same wood. You see it, and that is the point.",
  ] },
  { id: "your-tree", heading: "A photo of your tree", text: [
    "Before we cut, we lay the boards out and send you a photo. You can ask for another stack. Most people keep the first one, and some come to the workshop to choose.",
  ] },
  { id: "the-finish", heading: "The finish", text: [
    "We oil the top three times with a hard wax oil and let it cure for a week. A ring from a glass comes out with a cloth and a drop of oil. A deep scratch, we repair.",
  ] },
];

/* ---------------------------------------------------------------- contact */

export const locations = [
  { name: "Workshop and shop", kind: "workshop", hue: 34, address: "1 Dairy Lane, Elmbrook", hours: "Tue to Sat, 10:00 to 18:00", note: "Tours of the workshop on Saturdays at 11:00." },
  { name: "City showroom", kind: "shop", hue: 210, address: "24 Market Street, Wrenfield", hours: "Thu to Sat, 11:00 to 19:00", note: "Ten pieces to sit on, and the full range of fabrics." },
] as const;

export const faq = [
  ["How long does a delivery take?", "Pieces in stock leave the workshop in three working days. Pieces made to order take four to six weeks. We tell you the day of delivery one week before."],
  ["Can I return a piece?", "Yes, within 30 days, in the state you got it. We collect it for free. Pieces made to order in your own fabric are not returnable."],
  ["Do you deliver abroad?", "We deliver to the neighbouring countries for a flat fee. Ceramics and textiles go everywhere by post."],
  ["How does a repair work?", "Write to us with a photo. We tell you what we can do, collect the piece and bring it back. The repair is free for pieces we made; you pay only for new fabric."],
  ["Can I see the fabrics before I order?", "Order up to six samples for free, or see them all in the shop."],
];

/* ---------------------------------------------------------------- footer */

export const footerLinks = [
  { label: "Shop", links: ["Seating", "Tables", "Lighting", "Storage", "Textiles", "Ceramics"] },
  { label: "Company", links: ["About", "Team", "Careers", "Journal"] },
  { label: "Help", links: ["Contact", "Delivery", "Returns", "Repairs", "Care guides"] },
];
