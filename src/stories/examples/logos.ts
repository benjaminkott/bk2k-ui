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

/** Example Payroll: a payslip on a round tile in the accent, the lines in the text colour on the accent. */
export const payrollLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="7" class="demo-logo-accent" />
  <rect x="6.5" y="6.5" width="7" height="2.5" rx="1.25" class="demo-logo-on-accent" />
  <rect x="6.5" y="11" width="11" height="2.5" rx="1.25" class="demo-logo-on-accent" opacity=".7" />
  <rect x="6.5" y="15.5" width="11" height="2.5" rx="1.25" class="demo-logo-on-accent" />
</svg>`;

/** Example Cloud: a cloud of three round lobes on a tile in the accent, with a spark in the accent. */
export const cloudLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="7" class="demo-logo-accent" />
  <path class="demo-logo-on-accent" d="M7.5 17.5a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 16.8 9a4.25 4.25 0 0 1-.3 8.5z" />
  <path class="demo-logo-accent" d="M12.75 9.5 10 13.5h2l-.75 3 2.75-4h-2z" />
</svg>`;

/** Harbour House: a low sun over two waves, the sun in the second accent, the waves in the text colour. */
export const harbourLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <path class="demo-logo-accent-2" d="M6.5 12a5.5 5.5 0 0 1 11 0z" />
  <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M2.5 15.5q2.4-2 4.75 0t4.75 0 4.75 0 4.75 0M2.5 20q2.4-2 4.75 0t4.75 0 4.75 0 4.75 0" />
</svg>`;

/** Example Household: a house on a round tile in the accent, with a folded sheet in the second accent. */
export const householdLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="8" class="demo-logo-accent" />
  <path class="demo-logo-on-accent" d="M12 4.5 4.5 11v8.5h15V11z" />
  <path class="demo-logo-accent-2" d="M9 12.5h6v7H9z" />
</svg>`;

/** Example Settle: two strokes that meet on a square tile in the accent, the strokes in the text colour on the accent. */
export const settleLogo = (slot = "start") => html`<svg slot=${slot} viewBox="0 0 24 24" aria-hidden="true">
  <rect width="24" height="24" rx="5" class="demo-logo-accent" />
  <path class="demo-logo-stroke-on-accent" d="M6.5 9h11M6.5 15h11" fill="none" stroke-width="2.4" stroke-linecap="round" />
  <circle cx="17.5" cy="15" r="2.2" class="demo-logo-on-accent" opacity=".6" />
</svg>`;
