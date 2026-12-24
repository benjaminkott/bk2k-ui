import { html, nothing } from "lit";
import { faq, outcomes, plans, proof, rating, steps, testimonials, upcoming } from "./data.js";
import "../../../components/bk-accordion.js";
import "../../../components/bk-accordion-item.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-feature.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-progress.js";
import "../../../components/bk-rating.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-surface.js";
import "../../../components/bk-testimonial.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/check.js";
// end of icons

/*
 * The landing page is a sequence of bands: a `bk-page-hero` and `bk-page-section` elements, direct
 * children of the app shell. Each band is a reading scope (class "reading", data-bk-scope).
 * The background changes where the topic changes: the product, the steps, the results (the one colour
 * band of the site), the people, the plans, the help and the call to action.
 */

/**
 * The media of the hero: a small screen of the app, made of library parts, not a picture. It stands on a
 * tile in the soft accent, the colour block of the hero.
 */
const screen = html`<bk-surface slot="media" tone="accent" radius="xl" padding="lg">
  <bk-card variant="elevated" heading="Good morning, Sam" description="Three things need you this week." level="2">
    <bk-avatar slot="start" name="Sam Okafor" decorative></bk-avatar>
    <bk-stack>
      <bk-item-group label="Coming up" divided>
        ${upcoming.map((u) => html`<bk-item description=${u.due}>
          <bk-icon-tile slot="start" icon=${u.icon} tone="accent"></bk-icon-tile>
          ${u.name}
          <bk-text slot="end" strong>${u.amount}</bk-text>
        </bk-item>`)}
      </bk-item-group>
      <bk-surface layer="sunken">
        <bk-progress label="Tax return 2026" value="4" max="6">4 of 6 receipts</bk-progress>
      </bk-surface>
    </bk-stack>
  </bk-card>
</bk-surface>`;

/** A plan: a tile with the price, one sentence, one action and what the plan includes. */
const plan = (p: (typeof plans)[number]) => {
  const recommended = "recommended" in p;
  return html`<bk-card heading=${p.name} level="3" tone=${recommended ? "accent" : nothing} ?selected=${recommended}>
    ${recommended ? html`<bk-chip slot="actions" size="sm" tone="accent" variant="solid">Most chosen</bk-chip>` : nothing}
    <bk-stack>
      <bk-text muted>${p.text}</bk-text>
      <bk-lines>
        <bk-text variant="h2">${p.price}</bk-text>
        <bk-text variant="small" muted>${p.unit}</bk-text>
      </bk-lines>
      <bk-button block size="lg" variant=${recommended ? "solid" : "outline"} tone=${recommended ? "accent" : "neutral"} href="#">${p.action}</bk-button>
      <bk-item-group label="Included in ${p.name}">
        ${p.includes.map((line) => html`<bk-item><bk-icon slot="start" name="check" tone="success"></bk-icon>${line}</bk-item>`)}
      </bk-item-group>
    </bk-stack>
  </bk-card>`;
};

export const homePage = () => html`
  <bk-page-hero class="reading" data-bk-scope align="start">
    <span slot="heading">Your household paperwork, sorted. <bk-text variant="inherit" muted>Bills, contracts and taxes in one place.</bk-text></span>
    Take a photo of a letter. Hearthfile files it, tells you what to pay and when, and keeps the receipts ready for the tax return.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Start for free</bk-button>
    <bk-button slot="actions" size="lg" href="#">See how it works</bk-button>
    <span slot="proof"><bk-rating value=${rating.value} size="sm"></bk-rating>${rating.text}</span>
    ${proof.map(([icon, text]) => html`<span slot="proof"><bk-icon name=${icon} size="sm"></bk-icon>${text}</span>`)}
    ${screen}
  </bk-page-hero>

  <bk-page-section class="reading" data-bk-scope layer="sunken" heading="Three steps to a tidy home"
      description="You do not need to know anything about filing. The app does the sorting for you.">
    <bk-grid role="list" min="md">
      ${steps.map((s, i) => html`<bk-card role="listitem">
        <bk-feature heading=${s.name}>
          <bk-icon-tile slot="media" tone="accent" variant="solid" size="lg" aria-hidden="true">${i + 1}</bk-icon-tile>
          ${s.text}
        </bk-feature>
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading results" data-bk-scope band="accent-2" heading="Less paperwork, more evenings"
      description="The results of 2,000 households in a survey after three months with the app.">
    <bk-grid min="md">
      ${outcomes.map((o) => html`<bk-surface layer="raised" radius="xl" padding="lg">
        <bk-stat size="xl" order="value-first" .value=${o.value} .valueFormat=${o.format} label=${o.label}></bk-stat>
      </bk-surface>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Loved by busy homes" description="People who sort their papers with Hearthfile.">
    <bk-grid>
      ${testimonials.map((t) => html`<bk-card>
        <bk-testimonial name=${t.name} byline=${t.byline}>
          ${t.quote}<bk-avatar slot="avatar" name=${t.name} decorative></bk-avatar>
        </bk-testimonial>
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken" heading="A plan for every home"
      description="Start for free. Each paid plan starts with a free month, and you can cancel at any time.">
    <bk-grid>${plans.map(plan)}</bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layout="split" heading="Questions" description="The questions that people ask before they start.">
    <bk-link slot="actions" href="#">Visit the help centre</bk-link>
    <bk-accordion>
      ${faq.map(([question, answer], i) => html`<bk-accordion-item heading=${question} level="3" ?open=${i === 0}>${answer}</bk-accordion-item>`)}
    </bk-accordion>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken" align="center" heading="Sort your first letter today"
      description="Install the app, take a photo of one letter and see where it goes. It is free to start.">
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Start for free</bk-button>
    <bk-button slot="actions" size="lg" href="#">See the plans</bk-button>
  </bk-page-section>
`;
