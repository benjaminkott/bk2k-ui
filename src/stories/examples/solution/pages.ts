import { html } from "lit";
import { deliveries, features, flows, matchSteps, payouts, problems, resources } from "./data.js";
import "../../../index.js";

/*
 * The use-case page is a sequence of bands: a `bk-page-hero` and `bk-page-section` elements, direct children of the
 * app shell. Most sections are split: the head stands in a column at the start, the content beside it.
 * The background changes only where the topic changes: the proof (the case story) and the call to action.
 */

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** The picture of the carrier flow: the deliveries of today, each paid when its proof of delivery is in. */
const carrierPicture = () => html`<bk-surface layer="raised" padding="5">
  <bk-stack>
    <bk-bar>
      <bk-text variant="h3" level="4">Deliveries today</bk-text>
      <bk-chip slot="end" tone="success" icon="check">3 of 4 paid</bk-chip>
    </bk-bar>
    <bk-item-group label="Deliveries today" divided>
      ${deliveries.map((d) => html`<bk-item icon="local-shipping" description=${d.route}>${d.id}
        <bk-cluster slot="end" nowrap>
          <bk-text variant="small">${euro.format(d.amount)}</bk-text>
          ${d.state === "paid"
            ? html`<bk-chip size="sm" tone="success">Paid</bk-chip>`
            : html`<bk-chip size="sm" tone="attention">Check rate</bk-chip>`}
        </bk-cluster>
      </bk-item>`)}
    </bk-item-group>
  </bk-stack>
</bk-surface>`;

/** The picture of the supplier flow: the steps of a three-way match. */
const supplierPicture = () => html`<bk-surface layer="raised" padding="5">
  <bk-stack>
    <bk-bar>
      <bk-text variant="h3" level="4">Invoice 7731</bk-text>
      <bk-text slot="end" variant="small" muted>${euro.format(12400)}</bk-text>
    </bk-bar>
    <bk-steps label="Three-way match of invoice 7731">
      ${matchSteps.map((s) => html`<bk-steps-item state=${s.state} heading=${s.name} description=${s.text}></bk-steps-item>`)}
    </bk-steps>
  </bk-stack>
</bk-surface>`;

/** The picture of the marketplace flow: the payouts of a week by currency. */
const marketplacePicture = () => html`<bk-surface layer="raised" padding="5">
  <bk-stack>
    <bk-bar>
      <bk-text variant="h3" level="4">Payouts this week</bk-text>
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
const flowRow = (f: (typeof flows)[number]) => html`<bk-grid ratio="1:1" min="320px" align="center">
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
  <bk-page-hero class="reading" data-bk-scope align="start">
    <bk-text slot="eyebrow" variant="eyebrow">Solutions for logistics</bk-text>
    <span slot="heading">Pay carriers on the day the goods arrive, <bk-text variant="inherit" muted>not 60 days later.</bk-text></span>
    Example Settle connects the shipment, the invoice and the proof of delivery. When all three agree, the platform pays
    the carrier. Your team checks only the exceptions.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Talk to sales</bk-button>
    <bk-button slot="actions" size="lg" href="#flows">See the flows</bk-button>
  </bk-page-hero>

  <bk-page-section class="reading" data-bk-scope layout="split" heading="Freight invoices wait for weeks"
      description="Before a payment goes out, finance needs three documents from three teams.">
    <bk-text slot="eyebrow" variant="eyebrow">The problem</bk-text>
    <bk-grid fit min="14rem">
      ${problems.map((p, i) => html`<bk-feature heading=${p.name}>
        <bk-text slot="media" variant="h2" muted>${String(i + 1).padStart(2, "0")}</bk-text>${p.text}</bk-feature>`)}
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
      description="Example Haulage moved all its carrier payments to Example Settle in one quarter.">
    <bk-text slot="eyebrow" variant="eyebrow">Customer story</bk-text>
    <bk-link slot="actions" href="#">Read the story</bk-link>
    <bk-stack>
      <bk-stat size="xl" order="value-first" value="0.94" value-format='{"style":"percent"}'
        label="of carrier invoices are paid on the day of the delivery."></bk-stat>
      <bk-divider></bk-divider>
      <bk-text variant="h3">“Our carriers called about their payments every day. Now the money is there before the truck is back at the depot.”</bk-text>
      <bk-cluster>
        <bk-avatar name="Alex Rivera" size="md" decorative></bk-avatar>
        <bk-lines>
          <bk-text strong>Alex Rivera</bk-text>
          <bk-text variant="small" muted>Head of finance, Example Haulage</bk-text>
        </bk-lines>
      </bk-cluster>
    </bk-stack>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Built for the finance team"
      description="The controls that finance needs, without a check by hand for each invoice.">
    <bk-grid min="18rem">
      ${features.map((f) => html`<bk-feature heading=${f.name}>
        <bk-icon-tile slot="media" icon=${f.icon} variant="outline" size="lg"></bk-icon-tile>${f.text}</bk-feature>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Resources" description="Guides and reports for the teams that pay carriers and suppliers.">
    <bk-link slot="actions" href="#">See all resources</bk-link>
    <bk-grid min="18rem">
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
