/*
 * The art of the covers of the releases: made-up sleeve art, as a label shows its own art. make-covers.mjs draws each
 * cover and each sleeve from it once and saves them as WebP files in covers/ (covers.ts loads them): a browser draws a
 * picture faster than an SVG with a grain filter. A cover is a picture: its colours stay
 * fixed, as in a photo. It has no text: the card names the release. A grain over each cover gives it the look of a
 * print on paper.
 */

const ink = "#1b2238", cream = "#f4e8d3", sun = "#ef5a1f", peach = "#f59a4a", sea = "#16626b", teal = "#2b8a91";
const sky = "#8fcfd9", leaf = "#245c35", leafLight = "#3d8a4f", pink = "#f1a39a", rose = "#d9675d", sand = "#e9c98f";

/** A print grain over the whole cover: fine noise, a little darker where it falls. */
const grain = `<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" stitchTiles="stitch"/>
  <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 0.9"/></filter><rect width="100%" height="100%" filter="url(#g)" opacity=".22"/>`;

/** Horizontal cuts through a shape, the retro sun of the seventies. */
const cuts = (x: number, y: number, w: number, from: number, colour: string) =>
  [0, 1, 2, 3].map((i) => `<rect x="${x}" y="${from + i * 6}" width="${w}" height="${1 + i * 0.9}" fill="${colour}"/>`).join("") + (y ? "" : "");

/** A low sun with cuts over a calm sea, and its light on the water. */
const sunset = `<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="${sea}"/><stop offset="1" stop-color="${teal}"/></linearGradient></defs>
  <rect width="100" height="100" fill="url(#s)"/><circle cx="58" cy="60" r="30" fill="${sun}"/>${cuts(20, 0, 80, 44, teal)}
  <rect y="64" width="100" height="36" fill="${ink}"/>
  ${[68, 73, 79, 86, 94].map((y, i) => `<rect x="${44 - i * 3}" y="${y}" width="${28 + i * 6}" height="${1.6 + i * 0.4}" rx="1" fill="${sun}" opacity="${0.9 - i * 0.12}"/>`).join("")}`;

/** Rolling waves, each with a darker shadow under its crest. */
const waves = `<rect width="100" height="100" fill="${sky}"/><circle cx="76" cy="22" r="11" fill="${cream}"/>` + [26, 42, 58, 74, 90]
  .map((y, i) => `<path d="M-10 ${y + 3}q12.5-10 25 0t25 0 25 0 25 0 25 0V110H-10z" fill="${ink}" opacity=".25"/>
    <path d="M-10 ${y}q12.5-10 25 0t25 0 25 0 25 0 25 0V110H-10z" fill="${i % 2 ? cream : i % 4 ? teal : sea}"/>`).join("");

/** A palm frond: a stem with leaflets on both sides. */
const frond = (x: number, y: number, angle: number, scale: number, colour: string) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="${colour}"><path d="M0 0Q30 -4 60 0" stroke="${colour}" stroke-width="1.4" fill="none"/>` +
  [6, 14, 22, 30, 38, 46, 54].map((d, i) => `<path d="M${d} -1q${8 - i * 0.6} -${12 - i} ${14 - i * 1.4} -${16 - i * 1.5}q-${2} ${9 - i} -${12 - i * 1.2} ${16 - i * 1.5}z"/>
    <path d="M${d} 1q${8 - i * 0.6} ${12 - i} ${14 - i * 1.4} ${16 - i * 1.5}q-${2} -${9 - i} -${12 - i * 1.2} -${16 - i * 1.5}z"/>`).join("") + "</g>";

/** Palm fronds in front of a large sun. */
const palms = `<rect width="100" height="100" fill="${sand}"/><circle cx="56" cy="46" r="30" fill="${peach}"/>
  ${frond(-6, 18, 18, 1.2, leaf)}${frond(106, 30, 160, 1.1, leafLight)}${frond(-4, 86, -24, 1, leafLight)}${frond(104, 96, -150, 1.2, leaf)}${frond(40, 108, -70, 0.9, leaf)}`;

/** A puffy cloud: overlapping circles over a flat base, with a soft shadow. */
const cloud = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
  <g fill="${teal}" opacity=".25" transform="translate(2 3)"><circle cx="0" cy="0" r="9"/><circle cx="11" cy="-5" r="12"/><circle cx="24" cy="0" r="9"/><rect x="-9" y="0" width="42" height="9"/></g>
  <g fill="#fff"><circle cx="0" cy="0" r="9"/><circle cx="11" cy="-5" r="12"/><circle cx="24" cy="0" r="9"/><rect x="-9" y="0" width="42" height="9" rx="4.5"/></g></g>`;

/** Clouds in a deep blue sky, a pink glow at the horizon. */
const clouds = `<defs><linearGradient id="c" x2="0" y2="1"><stop offset="0" stop-color="${teal}"/><stop offset=".7" stop-color="${sky}"/><stop offset="1" stop-color="${pink}"/></linearGradient></defs>
  <rect width="100" height="100" fill="url(#c)"/>${cloud(14, 70, 1.1)}${cloud(58, 34, 0.9)}${cloud(70, 82, 0.6)}${cloud(-6, 30, 0.6)}`;

/** Half an orange on a pink cloth, its shadow below. */
const orange = `<rect width="100" height="100" fill="${pink}"/><ellipse cx="54" cy="58" rx="38" ry="36" fill="${rose}" opacity=".55"/>
  <circle cx="50" cy="50" r="36" fill="${sun}"/><circle cx="50" cy="50" r="31" fill="${cream}"/><circle cx="50" cy="50" r="29" fill="${peach}"/>` +
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<path d="M50 50L${50 + 27 * Math.cos((i * 36 + 4) * Math.PI / 180)} ${50 + 27 * Math.sin((i * 36 + 4) * Math.PI / 180)}A27 27 0 0 1 ${50 + 27 * Math.cos((i * 36 + 32) * Math.PI / 180)} ${50 + 27 * Math.sin((i * 36 + 32) * Math.PI / 180)}z" fill="${sun}" opacity=".55"/>`).join("") +
  `<circle cx="50" cy="50" r="4" fill="${cream}"/>`;

/** The bands of a sunset over hills and a road to the horizon. */
const dusk = `<rect width="100" height="100" fill="${ink}"/>` + [sun, peach, pink, sand, cream].map((c, i) => `<rect y="${10 + i * 8}" width="100" height="8" fill="${c}"/>`).join("") +
  `<circle cx="50" cy="50" r="14" fill="${sun}"/><path d="M0 58Q25 44 50 56T100 52V100H0z" fill="${rose}"/><path d="M0 64Q30 54 60 62T100 60V100H0z" fill="#3a2a4a"/>
  <path d="M0 70H100V100H0z" fill="${ink}"/><path d="M50 70 26 100H74z" fill="#2c3550"/><path d="M50 72V100" stroke="${sand}" stroke-width="1.4" stroke-dasharray="3 4"/>`;

const art = { sunset, waves, palms, clouds, orange, dusk };
export type Cover = keyof typeof art;

/** The names of the covers. */
export const covers = Object.keys(art) as Cover[];

const url = (viewBox: string, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice">${body}</svg>`)}`;

/**
 * The corners of a sleeve: a record sleeve has the same small round corners everywhere, in each card and beside its
 * record. The SVG draws them, so the picture that shows a whole cover has no radius of its own (class "record").
 */
const corners = `<clipPath id="corners"><rect width="100" height="100" rx="3"/></clipPath>`;

/** The URL of a cover: an SVG image that fills a square, with the round corners of a sleeve. */
export const cover = (name: Cover) => url("0 0 100 100", `${corners}<g clip-path="url(#corners)">${art[name]}${grain}</g>`);

/**
 * The URL of a sleeve with its record half out of it: the cover on the left, the black disc with its grooves and the
 * label in the colour of the label beside it. The ground is transparent, so the page shows around the record.
 */
export const sleeve = (name: Cover) => url("0 0 150 100", `
  <g transform="translate(45 0)"><circle cx="50" cy="50" r="48" fill="#111"/>
  ${[44, 40, 36, 32, 28, 24].map((r) => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="#2a2a2a" stroke-width=".6"/>`).join("")}
  <path d="M50 8A42 42 0 0 1 92 50" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="5"/>
  <circle cx="50" cy="50" r="15" fill="${sun}"/><circle cx="50" cy="50" r="1.6" fill="${cream}"/></g>
  ${corners}<svg width="100" height="100" viewBox="0 0 100 100"><g clip-path="url(#corners)">${art[name]}${grain}</g></svg>
  <rect x=".25" y=".25" width="99.5" height="99.5" rx="3" fill="none" stroke="#000" stroke-opacity=".15" stroke-width=".5"/>`);
