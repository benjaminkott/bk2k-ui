import { unsafeHTML } from "lit/directives/unsafe-html.js";

/*
 * The content of the Commons example: the site of an open-source foundation that does not exist.
 * The pictures and the partner logos are inline SVGs in the colours of the palette. The portraits
 * are SVG data URIs. The example needs no files.
 */

type Scene = "screen" | "box" | "building" | "talk" | "papers" | "desk";

/** The objects of a scene, in a box of 100 × 100: `c` is the colour of the object, `d` its dark
 * edges, `p` paper and walls. */
const objects: Record<Scene, (c: string, d: string, p: string) => string> = {
  screen: (c, d, p) => `<rect x="18" y="22" width="64" height="42" rx="3" fill="${d}"/><rect x="22" y="26" width="56" height="34" fill="${p}"/>
    <rect x="26" y="30" width="22" height="12" fill="${c}"/><rect x="52" y="30" width="22" height="4" fill="${d}" opacity=".7"/>
    <rect x="52" y="37" width="16" height="3" fill="${c}"/><rect x="26" y="46" width="48" height="3" fill="${d}" opacity=".4"/>
    <rect x="26" y="52" width="36" height="3" fill="${d}" opacity=".4"/><path d="M10 64 H90 L86 70 H14 Z" fill="${d}"/>`,
  box: (c, d) => `<rect x="20" y="34" width="60" height="36" rx="3" fill="${d}"/><rect x="18" y="26" width="64" height="12" rx="3" fill="${d}" opacity=".85"/>
    <path d="M44 34 H56 V50 Q50 58 44 50 Z" fill="${c}"/>`,
  building: (c, d, p) => `<rect x="12" y="30" width="76" height="40" fill="${p}" opacity=".8"/><rect x="12" y="26" width="76" height="6" fill="${d}"/>
    ${[18, 32, 46, 60].map((x) => `<rect x="${x}" y="38" width="10" height="26" fill="${d}" opacity=".75"/>`).join("")}
    <rect x="74" y="34" width="8" height="36" fill="${c}"/>`,
  talk: (c, d, p) => `<rect x="44" y="16" width="44" height="28" fill="${p}"/><rect x="50" y="22" width="18" height="10" fill="${c}"/>
    <circle cx="30" cy="34" r="6" fill="${d}"/><rect x="24" y="40" width="12" height="24" rx="4" fill="${d}"/>
    ${[12, 30, 48, 66, 84].map((x) => `<circle cx="${x}" cy="74" r="7" fill="${d}" opacity=".85"/><rect x="${x - 9}" y="80" width="18" height="20" rx="6" fill="${d}" opacity=".85"/>`).join("")}`,
  papers: (c, d, p) => `<rect x="20" y="24" width="40" height="52" fill="${p}" transform="rotate(-8 40 50)"/>
    <rect x="34" y="20" width="40" height="52" fill="${p}"/><rect x="38" y="26" width="32" height="14" fill="${c}"/>
    <rect x="38" y="44" width="32" height="3" fill="${d}" opacity=".4"/><rect x="38" y="50" width="24" height="3" fill="${d}" opacity=".4"/>
    <rect x="38" y="58" width="14" height="10" fill="${c}" opacity=".6"/><rect x="56" y="58" width="14" height="10" fill="${d}" opacity=".5"/>`,
  desk: (c, d, p) => `<rect x="6" y="58" width="88" height="6" fill="${d}"/><rect x="20" y="40" width="26" height="18" rx="2" fill="${d}" opacity=".85"/>
    <rect x="54" y="48" width="22" height="10" fill="${p}"/><rect x="56" y="50" width="10" height="4" fill="${c}"/>
    <circle cx="30" cy="24" r="7" fill="${d}"/><circle cx="70" cy="28" r="7" fill="${d}" opacity=".8"/><circle cx="84" cy="50" r="4" fill="${c}"/>`,
};

/**
 * A still life for a teaser, a plan or a hero: objects on a table in front of a wall, as an inline
 * SVG. The colours come from the tokens of the palette, so the picture follows the palette of the
 * page and its theme: the wall and the table in tints of the accent (pale in light, deep in dark), the objects in
 * the second accent. `shift`
 * turns the hue a little, so the pictures of a row differ. The SVG has the size of
 * `w` × `h`; in a box of another ratio it covers the box like an image with `object-fit: cover`.
 */
export function scene(kind: Scene, shift = 0, w = 960, h = 640, slot?: string) {
  const unit = Math.min(w, h) * 0.8;
  // Each colour has a light and a dark value: in the dark theme the wall and the table are deep tints, so the picture does not glare.
  const tone = (light: [number, string], dark: [number, string], turn = `calc(h + ${shift})`) =>
    `light-dark(oklch(from var(--bk-accent-solid) ${light[0]} ${light[1]} ${turn}), oklch(from var(--bk-accent-solid) ${dark[0]} ${dark[1]} ${turn}))`;
  const tint = (light: [number, string], dark: [number, string]) => tone(light, dark);
  const shapes = objects[kind]("var(--bk-accent-2-solid)", tone([0.27, "0.02"], [0.17, "0.02"], "h"), tone([0.97, "0.012"], [0.88, "0.012"], "h"));
  const svg = `<svg ${slot ? `slot="${slot}"` : ""} viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="${w}" height="${h}" fill="${tint([0.9, "calc(c * 0.3)"], [0.3, "calc(c * 0.25)"])}"/>
    <path d="M${w * 0.62} 0 L${w} 0 L${w} ${h} L${w * 0.82} ${h} Z" fill="${tint([0.78, "calc(c * 0.6)"], [0.36, "calc(c * 0.4)"])}"/>
    <rect y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="${tint([0.66, "c"], [0.46, "calc(c * 0.8)"])}"/>
    <g transform="translate(${w / 2 - unit / 2} ${h * 0.72 - unit * 0.7}) scale(${unit / 100})">${shapes}</g>
  </svg>`;
  // A presentation attribute cannot read a custom property: the fills become style properties.
  return unsafeHTML(svg.replace(/fill="([^"]*)"/g, 'style="fill: $1"'));
}

/** A portrait: head and shoulders on a soft wall. The colours tell the people apart. */
export function portrait(skin: string, shirt: string, hue: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="hsl(${hue} 30% 86%)"/>
    <path d="M18 100 Q18 70 50 68 Q82 70 82 100 Z" fill="${shirt}"/>
    <rect x="43" y="56" width="14" height="14" fill="${skin}"/>
    <ellipse cx="50" cy="42" rx="17" ry="20" fill="${skin}"/>
    <path d="M32 40 Q32 18 50 18 Q68 18 68 40 Q62 28 50 28 Q38 28 32 40 Z" fill="#2b2522"/>
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

/**
 * A partner logo: a mark and a word in the colour of the text around it (`currentColor`), the way a
 * logo wall shows the logos of others. It is an inline SVG, so it follows the theme. The name of the
 * partner is its name.
 */
function partnerLogo(mark: string, word: string, name: string) {
  return unsafeHTML(`<svg viewBox="0 0 180 56" width="180" height="56" role="img" aria-label="${name}">
    <g fill="currentColor">${mark}
      <text x="56" y="36" font-family="system-ui, sans-serif" font-size="22" font-weight="700" letter-spacing="2">${word}</text>
    </g>
  </svg>`);
}

export const partners = [
  { name: "Fathom", logo: partnerLogo('<path d="M24 8 40 28 24 48 8 28Z M24 18 32 28 24 38 16 28Z" fill-rule="evenodd"/>', "FATHOM", "Fathom") },
  { name: "Cinder", logo: partnerLogo('<path d="M24 10A18 18 0 1 0 40 36 14 14 0 1 1 24 10Z"/>', "CINDER", "Cinder") },
  { name: "Bevel", logo: partnerLogo('<path d="M8 10H40L30 28 40 46H8L18 28Z"/>', "BEVEL", "Bevel") },
  { name: "Aster", logo: partnerLogo('<path d="M24 6 28 22 44 18 32 30 40 46 24 36 8 46 16 30 4 18 20 22Z"/>', "ASTER", "Aster") },
  { name: "Loom", logo: partnerLogo('<circle cx="18" cy="28" r="12"/><circle cx="32" cy="28" r="12" opacity=".6"/>', "LOOM", "Loom") },
  { name: "North", logo: partnerLogo('<path fill-rule="evenodd" d="M24 10A18 18 0 1 1 24 46 18 18 0 1 1 24 10Z M24 16 31 38H17Z"/>', "NORTH", "North") },
];

/** The other sites of the foundation, in the band above the header. */
export const sites = {
  start: ["Commons", "Community", "Project", "News and events"],
  end: ["Extensions", "Documentation", "Services", "My account"],
};

/** The groups of the main navigation and their links. */
export const navigation = [
  { label: "Platform", links: [["What it is", "A content platform for teams of every size."], ["Why choose it", "Open source, long support, a large community."], ["Roadmap", "What comes in the next two releases."], ["Getting started", "Install it and publish a first page."]] },
  { label: "Case studies", links: [["Migration", "Move a site in steps."], ["Relaunch", "A new design on the same content."], ["Launch", "A first site in eight weeks."]] },
  { label: "Services", links: [["Long-term support", "Security fixes for years after a release."], ["Certification", "Prove your skills with an exam."], ["Training", "Courses for editors and developers."]] },
  { label: "Partners", links: [["Find an agency", "Agencies near you that know the platform."], ["Partner program", "Become a partner of the foundation."]] },
];

export const features = [
  { name: "Many sites, many languages", text: "Run any number of sites and languages from one installation, with one set of templates.", link: "Explore multisite" },
  { name: "Releases you can plan", text: "A new release comes every six months. Each one gets security fixes for three years.", link: "See the release policy" },
  { name: "Built for scale", text: "Tens or hundreds of sites, high traffic and many editors work on the same platform.", link: "See the architecture" },
  { name: "Accessible by design", text: "Focus, contrast and the keyboard work in every component. A check runs on each change.", link: "See the rules" },
];

export const steps = [
  "Install the new version beside the old one.",
  "Move one template and compare the two pages.",
  "Move the remaining templates in small steps.",
  "Switch the domain and remove the old version.",
];

export const posts = [
  { category: "Community", date: "2026-09-25", title: "The board publishes the report of the first half of the year", text: "The foundation grew by 140 members. The report shows where the money went and what comes next.", scene: "papers" as Scene, shift: -4 },
  { category: "Events", date: "2026-09-24", title: "Four days, forty talks: the program of the autumn conference", text: "Talks for editors, developers and agencies, and a day of workshops at the end.", scene: "talk" as Scene, shift: 2 },
  { category: "Development", date: "2026-09-21", title: "How the team builds an open assistant for editors", text: "The assistant runs on your own server and reads only the pages that you give it.", scene: "screen" as Scene, shift: -8 },
];

export const stories = [
  { category: "Case study", date: "2026-08-12", title: "A city moves 60 sites to one installation", text: "The team moved one site each week. The editors kept their workflow, and the costs went down by a third.", scene: "building" as Scene, shift: -2 },
  { category: "Case study", date: "2026-07-30", title: "A university relaunches its site in twelve weeks", text: "A new design on the same content: the editors changed nothing, and the pages load twice as fast.", scene: "desk" as Scene, shift: 4 },
  { category: "Case study", date: "2026-06-18", title: "A company runs its shop and its docs on one platform", text: "One team keeps both sites. A change to the design reaches the shop and the docs in the same release.", scene: "box" as Scene, shift: -6 },
];

export const plans = [
  { name: "Community", text: "For one site", setup: 0, monthly: 0, yearly: 0, scene: "screen" as Scene, action: "Start for free" },
  { name: "Support", text: "For a team", setup: 100, monthly: 25, yearly: 250, scene: "box" as Scene, current: true, save: "Save 17 %" },
  { name: "Enterprise", text: "For many sites", setup: 100, monthly: 49, yearly: 490, scene: "building" as Scene, action: "Talk to us", save: "Save 17 %" },
];

export const people = [
  { name: "Maya Lindqvist", role: "Product design lead", skin: "#e0b69a", shirt: "#4d5b46", hue: 30 },
  { name: "Elias Novak", role: "Software engineer", skin: "#c99878", shirt: "#2f3e57", hue: 210 },
  { name: "Amara Okoye", role: "Community manager", skin: "#7a4e36", shirt: "#7a5a8c", hue: 280 },
  { name: "Noor Haddad", role: "Security engineer", skin: "#b9866a", shirt: "#a14b2c", hue: 20 },
];

export const faq: [string, string][] = [
  ["Is the platform free?", "Yes. The platform is open source under the GPL. You pay only for support, training or hosting, if you want them."],
  ["How long does a release get fixes?", "Each release gets bug fixes for eighteen months and security fixes for three years. Long-term support adds three more years."],
  ["Can I move from another system?", "Yes. The migration guide shows the steps. Partners can do the migration for you."],
  ["Who decides what comes next?", "The members of the foundation vote on the budget. The core team plans each release in public."],
];

export const footerLinks = [
  { label: "Platform", links: ["What it is", "Why choose it", "Roadmap", "Getting started", "Release materials"] },
  { label: "Case studies", links: ["Migration", "Relaunch", "Launch"] },
  { label: "Services", links: ["Long-term support", "Certification", "Training"] },
  { label: "Community", links: ["Meet", "Get help", "Contribute"] },
  { label: "News and events", links: ["Newsroom", "Events", "Newsletter"] },
  { label: "Foundation", links: ["About us", "Governance", "Jobs"] },
];

/** A date of the data as a long date in English. */
export const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
