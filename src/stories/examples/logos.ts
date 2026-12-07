import { html } from "lit";
import "./logos.css";

/**
 * Logos of the examples: made-up marks, as an app brings its own. Each one is an inline svg with a
 * `viewBox` in `slot="start"` of `bk-brand`. Parts in `currentColor` follow the text colour, so the
 * mark reads in both themes. The coloured parts read the accents of the palette (`logos.css`), so a logo
 * follows the look of its example. The brand's name is the accessible name, so the svg is `aria-hidden`.
 */

let gradientId = 0;

/** Thimbleoak: an acorn, the cap in the text colour, the nut in the second accent. */
export const thimbleoakLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <path fill="currentColor" d="M11 1.5h2v3h-2z" />
  <path fill="currentColor" d="M3.5 10.5c0-3.6 3.8-6 8.5-6s8.5 2.4 8.5 6v.5h-17z" />
  <path class="demo-logo-accent-2" d="M5.5 12.5h13c0 5.2-3 9.5-6.5 10-3.5-.5-6.5-4.8-6.5-10z" />
</svg>`;

/** Acme: a bolt on a rounded tile in a gradient from the accent to a lighter, cooler hue of it. */
export const acmeLogo = (slot = "start") => {
  const id = `demo-acme-${++gradientId}`;
  return html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
    <defs><linearGradient id=${id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" class="demo-logo-stop-accent" /><stop offset="1" class="demo-logo-stop-accent-2" />
    </linearGradient></defs>
    <rect width="24" height="24" rx="7" fill="url(#${id})" />
    <path class="demo-logo-on-accent" d="M13.5 4 6.5 13.5h5L10.5 20l7-9.5h-5z" />
  </svg>`;
};

/** Metrics: three rising bars in one colour, the accent. */
export const metricsLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect class="demo-logo-accent" x="3" y="13" width="4.5" height="8" rx="1.5" />
  <rect class="demo-logo-accent" x="9.75" y="8" width="4.5" height="13" rx="1.5" />
  <rect class="demo-logo-accent" x="16.5" y="3" width="4.5" height="18" rx="1.5" />
</svg>`;

/** Commons: a half ring in the text colour that opens to a dot in the accent. */
export const commonsLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" d="M19 7.5A8.5 8.5 0 1 0 19.5 16" />
  <circle cx="19.5" cy="12" r="2.6" class="demo-logo-accent" />
</svg>`;

/** Paylark: a lark on a round tile in the accent, the bird in the text colour on the accent, its wing in the accent. */
export const payrollLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="7" class="demo-logo-accent" />
  <path class="demo-logo-on-accent" d="M4.5 18.5 7 16c-1-3.5 1.5-6.5 5-6.5h.6c.6-1.9 2.2-3 4-3 1.3 0 2.3.6 2.9 1.5l1.5.5-1.4.9c.1 4.8-3 8.6-7.6 8.6H9.5z" />
  <path class="demo-logo-accent" d="M9 13.5c1.8-1.6 4.4-1.7 6.2-.4-1.6 1.9-4.2 2.1-6.2.4z" />
  <circle cx="16.8" cy="8.9" r=".8" class="demo-logo-accent" />
</svg>`;

/** Driftdeck: a deck of three cards that drift to the side, on a tile in the accent. */
export const cloudLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="7" class="demo-logo-accent" />
  <rect x="4.5" y="5.5" width="10" height="3.5" rx="1.75" class="demo-logo-on-accent" opacity=".45" />
  <rect x="7" y="10.25" width="10" height="3.5" rx="1.75" class="demo-logo-on-accent" opacity=".7" />
  <rect x="9.5" y="15" width="10" height="3.5" rx="1.75" class="demo-logo-on-accent" />
</svg>`;

/** Harbour House: a low sun over two waves, the sun in the second accent, the waves in the text colour. */
export const harbourLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <path class="demo-logo-accent-2" d="M6.5 12a5.5 5.5 0 0 1 11 0z" />
  <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M2.5 15.5q2.4-2 4.75 0t4.75 0 4.75 0 4.75 0M2.5 20q2.4-2 4.75 0t4.75 0 4.75 0 4.75 0" />
</svg>`;

/** Hearthfile: a sheet with a folded corner on a round tile in the accent, a small flame in the second accent on it. */
export const householdLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="8" class="demo-logo-accent" />
  <path class="demo-logo-on-accent" d="M7.5 4.5h6.5l4.5 4.5v9.5a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z" />
  <path class="demo-logo-accent" opacity=".35" d="M14 4.5V9h4.5z" />
  <path class="demo-logo-accent-2" d="M12 18c-2 0-3.3-1.4-3.3-3.1 0-1.5.9-2.4 1.5-3.5.3.9.8 1.4 1.3 1.5-.1-1.8.6-3.3 1.9-4.2-.1 1.8 1.9 3.3 1.9 5.9 0 2-1.3 3.4-3.3 3.4z" />
</svg>`;

/** Tallyway: a tally of five, four strokes and one across, in the text colour on a square tile in the accent. */
export const settleLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="5" class="demo-logo-accent" />
  <path class="demo-logo-stroke-on-accent" d="M7.5 6.5v11M10.5 6.5v11M13.5 6.5v11M16.5 6.5v11" fill="none" stroke-width="2" stroke-linecap="round" />
  <path class="demo-logo-stroke-on-accent" d="M5 15.5 19 8.5" fill="none" stroke-width="2.2" stroke-linecap="round" opacity=".75" />
</svg>`;

/**
 * Lemonwave: a black record with its grooves and a gloss, the label a slice of lemon in the accent, and the hole in the
 * colour of the page. The black stays fixed, as the record is black; the label follows the palette.
 */
export const recordsLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 32 32" aria-hidden="true">
  <circle cx="16" cy="16" r="15.5" fill="#141414" />
  <circle cx="16" cy="16" r="12.5" fill="none" stroke="#3a3a3a" stroke-width=".7" />
  <circle cx="16" cy="16" r="10.5" fill="none" stroke="#3a3a3a" stroke-width=".7" />
  <path d="M5.5 9.5A12.5 12.5 0 0 1 12 4.2" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round" />
  <circle cx="16" cy="16" r="8" class="demo-logo-accent" />
  <circle cx="16" cy="16" r="6.4" fill="none" class="demo-logo-stroke-sun" stroke-width=".9" />
  <path d="M16 16L21.60 16.00 M16 16L19.96 19.96 M16 16L16.00 21.60 M16 16L12.04 19.96 M16 16L10.40 16.00 M16 16L12.04 12.04 M16 16L16.00 10.40 M16 16L19.96 12.04" class="demo-logo-stroke-sun" stroke-width=".9" stroke-linecap="round" />
  <circle cx="16" cy="16" r="1.4" class="demo-logo-page" />
</svg>`;
