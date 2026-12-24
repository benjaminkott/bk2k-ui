import { html } from "lit";
import { comparison, faq, features, plans, prices, proof, reasons, recommended, resources, rows, scene } from "./data.js";
import "../../../components/bk-accordion.js";
import "../../../components/bk-accordion-item.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-carousel.js";
import "../../../components/bk-carousel-controls.js";
import "../../../components/bk-carousel-item.js";
import "../../../components/bk-feature.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-table.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/dashboard.js";
// end of icons

/*
 * The product page is a sequence of bands: a `bk-page-hero` and `bk-page-section` elements, direct
 * children of the app shell. The background changes only where the topic changes.
 */

/**
 * A row of picture and text. The picture comes first in the markup, so on a phone it stands above
 * its text. `bk-grid ratio="1:1"` puts both side by side where each half has room for `min`.
 * Each row is a section of its own: the sections join, so one section space stands between two rows.
 */
const mediaRow = (r: (typeof rows)[number], reversed = false) => html`<bk-grid ratio="1:1" ?reversed=${reversed}>
  <bk-picture ratio="3/2">${scene(r.scene)}</bk-picture>
  <bk-stack>
    <bk-lines>
      <bk-text variant="eyebrow">${r.eyebrow}</bk-text>
      <bk-text variant="h2" level="3">${r.name}</bk-text>
    </bk-lines>
    <bk-text variant="lead" muted>${r.text}</bk-text>
    <bk-link href="#">${r.link}</bk-link>
  </bk-stack>
</bk-grid>`;

export const homePage = () => html`
  <bk-page-hero class="reading" data-bk-scope>
    <span slot="heading">Payroll that runs itself. <bk-text variant="inherit" muted>You check, approve and pay.</bk-text></span>
    Paylark calculates pay, taxes and benefits for the whole team, files the reports and sends each payslip. You keep the final say.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Start free trial</bk-button>
    <bk-button slot="actions" size="lg" href="#">Book a demo</bk-button>
    ${proof.map(([icon, text]) => html`<span slot="proof"><bk-icon name=${icon} size="sm"></bk-icon>${text}</span>`)}
    <bk-picture slot="media" ratio="4/3" loading="eager">${scene("dashboard")}</bk-picture>
  </bk-page-hero>

  <bk-page-section class="reading on-fade" data-bk-scope layout="split" heading="Why teams switch" description="Three reasons from the teams that moved their payroll from spreadsheets.">
    <bk-text slot="eyebrow" variant="eyebrow">Why Paylark</bk-text>
    <bk-link slot="actions" href="#">Read their stories</bk-link>
    <bk-grid>
      ${reasons.map((f) => html`<bk-feature heading=${f.name}>
        <bk-icon-tile slot="media" icon=${f.icon} variant="outline" size="lg"></bk-icon-tile>${f.text}</bk-feature>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken">
    <bk-grid ratio="2:1">
      <bk-picture ratio="16/9">${scene("growth")}</bk-picture>
      <bk-stat size="xl" order="value-first" value="0.72" value-format='{"style":"percent"}'
        label="less time on each pay run, three months after the switch."></bk-stat>
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken" heading="Everything around the pay run" description="The tasks before and after the pay run are in the same place.">
    <bk-grid min="lg">
      ${features.map((f) => html`<bk-feature heading=${f.name}>
        <bk-icon-tile slot="media" icon=${f.icon} variant="outline" size="lg"></bk-icon-tile>
        ${f.text}
        <bk-link slot="actions" href="#">Learn more</bk-link>
      </bk-feature>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Made for teams that grow" description="Start with a team of five. Add people and countries when you need them.">
    ${mediaRow(rows[0])}
  </bk-page-section>
  ${rows.slice(1).map((r, i) => html`<bk-page-section class="reading" data-bk-scope>${mediaRow(r, i % 2 === 0)}</bk-page-section>`)}

  <bk-page-section class="reading" data-bk-scope layer="sunken" heading="Compare the plans" description="The price is per employee and month. Each plan starts with a free trial of 30 days.">
    <bk-button slot="actions" href="#">See all features</bk-button>
    <bk-table label="Plans" surface>
      <table>
        <thead><tr>
          <th scope="col" data-pin="start">Feature</th>
          ${plans.map((p) => html`<th scope="col" data-type="check" ?data-highlight=${p === recommended}>${p}</th>`)}
        </tr></thead>
        <tbody>
          <tr><th scope="row">Price</th>${prices.map((p) => html`<td><bk-text variant="h3">${p}</bk-text></td>`)}</tr>
          ${comparison.map(([name, ...values]) => html`<tr><th scope="row">${name}</th>${values.map((v) => html`<td>${v}</td>`)}</tr>`)}
        </tbody>
      </table>
    </bk-table>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope heading="Resources" description="Guides, templates and reports for the people who run payroll.">
    <bk-carousel-controls slot="actions" for="payroll-resources"></bk-carousel-controls>
    <bk-carousel id="payroll-resources" label="Resources" class="resources">
      ${resources.map((r) => html`<bk-carousel-item>
        <bk-card heading=${r.name} level="3" media-ratio="16/9">
          ${scene(r.scene, "media")}
          <bk-text slot="eyebrow" variant="small" muted>${r.kind}</bk-text>
          <bk-text muted>${r.text}</bk-text>
          <bk-link slot="footer" href="#">Read the ${r.kind.toLowerCase()}</bk-link>
        </bk-card>
      </bk-carousel-item>`)}
    </bk-carousel>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layout="split" heading="Questions" description="The questions that teams ask before they switch.">
    <bk-link slot="actions" href="#">Visit the help centre</bk-link>
    <bk-accordion>
      ${faq.map(([question, answer], i) => html`<bk-accordion-item heading=${question} level="3" ?open=${i === 0}>${answer}</bk-accordion-item>`)}
    </bk-accordion>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken" align="center" heading="Run your next pay run with Paylark"
      description="Start a free trial of 30 days. Import the team from a spreadsheet, and the first run is ready in one afternoon.">
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Start free trial</bk-button>
    <bk-button slot="actions" size="lg" href="#">Book a demo</bk-button>
  </bk-page-section>
`;
