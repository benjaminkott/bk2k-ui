import { html } from "lit";
import { deliveries, features, flows, matchSteps, payouts, problems, resources } from "./data.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chart-bar-list.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-divider.js";
import "../../../components/bk-feature.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-number.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-steps.js";
import "../../../components/bk-steps-item.js";
import "../../../components/bk-surface.js";
import "../../../components/bk-tabs.js";
import "../../../components/bk-tabs-item.js";
import "../../../components/bk-tabs-panel.js";
import "../../../components/bk-testimonial.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/check.js";
import "../../../icons/set/local-shipping.js";
// end of icons

/*
 * The use-case page is a sequence of bands: a `bk-page-hero` and `bk-page-section` elements, direct children of the
 * app shell. Most sections are split: the head stands in a column at the start, the content beside it.
 * The background changes only where the topic changes: the proof (the case story) and the call to action.
 */

/** The picture of the carrier flow: the deliveries of today, each paid when its proof of delivery is in. */
const carrierPicture = () => html`<bk-surface layer="raised" padding="lg">
  <bk-stack>
    <bk-bar>
      <bk-text variant="h3" level="3">Deliveries today</bk-text>
      <bk-chip slot="end" tone="success" icon="check">3 of 4 paid</bk-chip>
    </bk-bar>
    <bk-item-group label="Deliveries today" divided>
      ${deliveries.map((d) => html`<bk-item icon="local-shipping" description=${d.route}>${d.id}
        <bk-text slot="end" variant="small"><bk-number value=${d.amount} currency="EUR" digits="0"></bk-number></bk-text>
        ${d.state === "paid"
          ? html`<bk-chip slot="end" size="sm" tone="success">Paid</bk-chip>`
          : html`<bk-chip slot="end" size="sm" tone="attention">Check rate</bk-chip>`}
      </bk-item>`)}
    </bk-item-group>
  </bk-stack>
</bk-surface>`;

/** The picture of the supplier flow: the steps of a three-way match. */
const supplierPicture = () => html`<bk-surface layer="raised" padding="lg">
  <bk-stack>
    <bk-bar>
      <bk-text variant="h3" level="3">Invoice 7731</bk-text>
      <bk-text slot="end" variant="small" muted><bk-number value="12400" currency="EUR" digits="0"></bk-number></bk-text>
    </bk-bar>
    <bk-steps label="Three-way match of invoice 7731">
      ${matchSteps.map((s) => html`<bk-steps-item state=${s.state} heading=${s.name} description=${s.text}></bk-steps-item>`)}
    </bk-steps>
  </bk-stack>
</bk-surface>`;

/** The picture of the marketplace flow: the payouts of a week by currency. */
const marketplacePicture = () => html`<bk-surface layer="raised" padding="lg">
  <bk-stack>
    <bk-bar>
      <bk-text variant="h3" level="3">Payouts this week</bk-text>
      <bk-text slot="end" variant="small" muted>In euros</bk-text>
    </bk-bar>
    <bk-chart-bar-list label="Payouts this week by currency" value-format='{"style":"currency","currency":"EUR","notation":"compact"}'
      .data=${payouts}></bk-chart-bar-list>
  </bk-stack>
</bk-surface>`;

const pictures = { carriers: carrierPicture, suppliers: supplierPicture, marketplaces: marketplacePicture };

/**
 * A row of picture and text in a tab panel. The picture comes first in the markup, so on a phone it stands above
 * its text. `bk-grid ratio="1:1"` puts both side by side where each half has room for `min`.
 */
const flowRow = (f: (typeof flows)[number]) => html`<bk-grid ratio="1:1" min="lg" align="center">
  ${pictures[f.value]()}
  <bk-stack>
    <bk-lines>
      <bk-text variant="eyebrow">${f.tab}</bk-text>
      <bk-text variant="h2" level="3">${f.name}</bk-text>
    </bk-lines>
    <bk-text variant="lead" muted>${f.text}</bk-text>
    <bk-link href="#">${f.link}</bk-link>
  </bk-stack>
</bk-grid>`;

export const solutionPage = () => html`
  <bk-page-hero class="reading on-cross" data-bk-scope align="start">
    <bk-text slot="eyebrow" variant="eyebrow">Solutions for logistics</bk-text>
    <span slot="heading">Pay carriers on the day the goods arrive, <bk-text variant="inherit" muted>not 60 days later.</bk-text></span>
    Tallyway connects the shipment, the invoice and the proof of delivery. When all three agree, the platform pays
    the carrier. Your team checks only the exceptions.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Talk to sales</bk-button>
    <bk-button slot="actions" size="lg" href="#flows">See the flows</bk-button>
  </bk-page-hero>

  <bk-page-section class="reading" data-bk-scope layout="split" heading="Freight invoices wait for weeks"
      description="Before a payment goes out, finance needs three documents from three teams.">
    <bk-text slot="eyebrow" variant="eyebrow">The problem</bk-text>
    <bk-grid role="list">
      ${problems.map((p, i) => html`<bk-feature role="listitem" heading=${p.name}>
        <bk-text slot="media" variant="h2" muted aria-hidden="true">${String(i + 1).padStart(2, "0")}</bk-text>${p.text}</bk-feature>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section id="flows" class="reading" data-bk-scope heading="One platform for every party you pay"
      description="Choose a flow. Each flow uses the same ledger and the same rules for approval.">
    <bk-text slot="eyebrow" variant="eyebrow">How it works</bk-text>
    <bk-tabs class="flows" value="carriers">
      ${flows.map((f) => html`<bk-tabs-item value=${f.value}>${f.tab}</bk-tabs-item>`)}
      ${flows.map((f) => html`<bk-tabs-panel value=${f.value}>${flowRow(f)}</bk-tabs-panel>`)}
    </bk-tabs>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken" layout="split" heading="A freight network pays 1,200 carriers each week"
      description="Northcart Haulage moved all its carrier payments to Tallyway in one quarter.">
    <bk-text slot="eyebrow" variant="eyebrow">Customer story</bk-text>
    <bk-link slot="actions" href="#">Read the story</bk-link>
    <bk-stack>
      <bk-stat size="xl" order="value-first" value="0.94" value-format='{"style":"percent"}'
        label="of carrier invoices are paid on the day of the delivery."></bk-stat>
      <bk-divider></bk-divider>
      <bk-testimonial size="lg" name="Alex Rivera" byline="Head of finance, Northcart Haulage">
        Our carriers called about their payments every day. Now the money is there before the truck is back at the depot.
        <bk-avatar slot="avatar" name="Alex Rivera" size="lg" decorative></bk-avatar>
      </bk-testimonial>
    </bk-stack>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Built for the finance team"
      description="The controls that finance needs, without a check by hand for each invoice.">
    <bk-grid>
      ${features.map((f) => html`<bk-feature heading=${f.name}>
        <bk-icon-tile slot="media" icon=${f.icon} variant="outline" size="lg"></bk-icon-tile>${f.text}</bk-feature>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Resources" description="Guides and reports for the teams that pay carriers and suppliers.">
    <bk-link slot="actions" href="#">See all resources</bk-link>
    <bk-grid>
      ${resources.map((r) => html`<bk-card href="#" heading=${r.name} level="3">
        <bk-text slot="eyebrow" variant="small" muted>${r.kind}</bk-text>
        <bk-icon slot="actions" name="arrow-forward" data-reveal></bk-icon>
        ${r.text}
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken" align="center" heading="Pay your carriers on the day of the delivery"
      description="A specialist shows the platform with your own shipments, contracts and invoices.">
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Talk to sales</bk-button>
    <bk-button slot="actions" size="lg" href="#">See pricing</bk-button>
  </bk-page-section>
`;
