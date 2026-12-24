import { html, nothing } from "lit";
import type { BkText } from "../../../components/bk-text.js";
import { faq, features, partners, people, plans, portrait, posts, scene, steps, stories } from "./data.js";
import "../../../components/bk-accordion.js";
import "../../../components/bk-accordion-item.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-logo-wall.js";
import "../../../components/bk-page-cta.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-prose.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
import "../../../components/bk-time.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/check-circle.js";
// end of icons

/*
 * The home page is a sequence of bands: `bk-page-hero` and `bk-page-section` elements, direct
 * children of the app shell. The headings of the bands carry the rule of the look (`--bk-heading-rule`).
 */

/**
 * A post on the home page: a picture and the text of the post. A teaser is a composition, not a card:
 * the title is the link to the post.
 */
const teaser = (p: (typeof posts)[number]) => {
  const picture = html`<bk-picture ratio="3/2">${scene(p.scene, p.shift)}</bk-picture>`;
  const text = html`<bk-lines>
    <bk-text variant="small" muted>${p.category} · <bk-time datetime=${p.date} date-style="long"></bk-time></bk-text>
    <bk-text variant="h3" level="3"><bk-link variant="title" href="#">${p.title}</bk-link></bk-text>
    <bk-text>${p.text}</bk-text>
  </bk-lines>`;
  return html`<bk-stack>${picture}${text}</bk-stack>`;
};

const euro = (value: number) => (value === 0 ? "Free" : `€${value}`);

/** The period of the plans changes the prices of all plans. */
const setPeriod = (e: Event) => {
  const control = e.target as HTMLElement & { value: "monthly" | "yearly" };
  for (const price of control.closest("bk-page-section")!.querySelectorAll<BkText>("bk-text[data-monthly]")) {
    price.textContent = price.dataset[control.value] ?? "";
  }
};

/** A plan: a centred card with a picture, the price and one action. The plan of the user has no action. */
const plan = (p: (typeof plans)[number]) => html`<bk-card class="plan" heading=${p.name} level="3" media-ratio="16/9" ?selected=${!!p.current}>
  ${scene(p.scene, 0, 960, 540, "media")}
  ${p.save ? html`<bk-chip slot="media-end" size="sm" tone="success" variant="solid">${p.save}</bk-chip>` : nothing}
  <bk-stack>
    <bk-text muted>${p.text}</bk-text>
    <bk-lines>
      <bk-text variant="h3" data-monthly=${euro(p.monthly)} data-yearly=${euro(p.yearly)}>${euro(p.yearly)}</bk-text>
      <bk-text variant="small" muted>${p.yearly ? "per year" : "for ever"}${p.setup ? `, plus €${p.setup} to set up` : ""}</bk-text>
    </bk-lines>
  </bk-stack>
  ${p.current
    ? html`<bk-button slot="footer" variant="outline" icon="check-circle" disabled>Your current plan</bk-button>`
    : html`<bk-button slot="footer" variant="solid" tone="accent" href="#">${p.action ?? "Get started"}</bk-button>`}
</bk-card>`;

export const homePage = () => html`
  <bk-page-hero heading="One base that grows with you">
    <bk-link slot="eyebrow" href="#">Version 4.0 is here: read the release notes</bk-link>
    The shared base for every site of the foundation: one set of templates, one design, one release cycle.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#">Get started</bk-button>
    <bk-button slot="actions" variant="ghost" size="lg" href="#">Read the docs</bk-button>
    <bk-picture slot="media" ratio="4/3">${scene("screen", -4, 960, 720)}</bk-picture>
  </bk-page-hero>

  <bk-page-section layer="sunken" heading="What you get" description="One platform, one community, one release cycle.">
    <bk-button slot="actions" variant="solid" tone="accent" href="#">Explore the components</bk-button>
    <bk-grid min="xl">
      ${features.map((f) => html`<bk-card heading=${f.name} level="3" description=${f.text}>
        <bk-link href="#">${f.link}</bk-link>
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section heading="Already running in production" description="Cities, universities and companies run their sites on the platform.">
    <bk-link slot="actions" href="#">Read their stories</bk-link>
    <bk-logo-wall>
      ${partners.map((name) => html`<bk-brand><bk-icon slot="start" name=${`demo-${name.toLowerCase()}`}></bk-icon>${name}</bk-brand>`)}
    </bk-logo-wall>
  </bk-page-section>

  <bk-page-section layer="sunken">
    <bk-grid ratio="1:1">
      <bk-picture ratio="4/3">${scene("desk", 4, 960, 720)}</bk-picture>
      <bk-stack>
        <bk-text variant="h2" level="2">How a migration runs</bk-text>
        <bk-prose>
          <p>You do not move a site in one step. Install the new version beside the old one and move the rest when it holds:</p>
          <ol>${steps.map((step) => html`<li>${step}</li>`)}</ol>
        </bk-prose>
        <bk-cluster><bk-button variant="solid" tone="accent" href="#">Read the migration guide</bk-button></bk-cluster>
      </bk-stack>
    </bk-grid>
  </bk-page-section>

  <bk-page-section heading="Latest from the blog">
    <bk-link slot="actions" href="#">All news</bk-link>
    <bk-grid min="md">${posts.map((p) => teaser(p))}</bk-grid>
  </bk-page-section>

  <bk-page-section heading="Case studies">
    <bk-link slot="actions" href="#">All case studies</bk-link>
    <bk-grid min="md">${stories.map((p) => teaser(p))}</bk-grid>
  </bk-page-section>

  <bk-page-section layer="sunken" heading="Plans" description="Pick the plan that matches how much of the platform you use.">
    <bk-segmented slot="actions" value="yearly" aria-label="Billing period" @change=${setPeriod}>
      <bk-segmented-item value="monthly">Monthly</bk-segmented-item>
      <bk-segmented-item value="yearly">Yearly</bk-segmented-item>
    </bk-segmented>
    <bk-grid>${plans.map(plan)}</bk-grid>
  </bk-page-section>

  <bk-page-section heading="Who you work with">
    <bk-grid min="md">
      ${people.map((p) => html`<bk-card heading=${p.name} level="3" description=${p.role}>
        <bk-avatar slot="actions" name=${p.name} src=${portrait(p.skin, p.shirt, p.hue)} size="lg" decorative></bk-avatar>
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section heading="Before you ask">
    <bk-accordion>
      ${faq.map(([question, answer], i) => html`<bk-accordion-item heading=${question} level="3" ?open=${i === 0}>${answer}</bk-accordion-item>`)}
    </bk-accordion>
  </bk-page-section>

  <bk-page-section class="on-angle" band="ink">
    <bk-page-cta variant="plain" heading="Start with one page">
      Point one template at the new version, compare it with the old one, and move the rest when it holds.
      <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#">Download 4.0</bk-button>
      <bk-button slot="actions" variant="ghost" size="lg" href="#">Talk to the team</bk-button>
    </bk-page-cta>
  </bk-page-section>
`;
