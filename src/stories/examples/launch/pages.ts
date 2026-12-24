import { html, nothing } from "lit";
import { config, configPoints, customers, features, proof, services, stats, terminal, testimonial, traffic } from "./data.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chart-line.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-code.js";
import "../../../components/bk-feature.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-logo-wall.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-stat-group.js";
import "../../../components/bk-table.js";
import "../../../components/bk-testimonial.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/book-2.js";
import "../../../icons/set/cloud-done.js";
import "../../../icons/set/terminal.js";
// end of icons

/*
 * The landing page is a sequence of bands: a `bk-page-hero` and `bk-page-section` elements, direct
 * children of the app shell. Everything stands in the centre, except the code band: code reads from the start.
 * The proof band centres its numbers and its quote: a centred section centres a `bk-stat` and a `bk-testimonial` too.
 * The background changes only where the topic changes: the product, the features, the code, the proof, the action.
 */

const requestSeries = [{ key: "requests", label: "Requests per minute" }];

/**
 * The preview of the product in the hero: a small dashboard made of library parts. It is a scope with
 * the ramp of the app (`.preview` in bk.css), so it reads as an app screen in the page. In the `media` slot
 * of a centred hero the card takes the full content width below the actions.
 */
const preview = html`<bk-card slot="media" class="preview" data-bk-scope variant="elevated" heading="storefront · production" level="2">
  <bk-icon-tile slot="start" icon="cloud-done" tone="success"></bk-icon-tile>
  <bk-chip slot="actions" size="sm" tone="success" dot>All services live</bk-chip>
  <bk-stack>
    <bk-stat-group divided min="xs">
      <bk-stat label="Requests per minute" value="5300" .delta=${0.18} delta-format='{"style":"percent"}' delta-label="since 08:00"></bk-stat>
      <bk-stat label="Error rate" value="0.0004" value-format='{"style":"percent","maximumFractionDigits":2}' .delta=${-0.0002}
        delta-format='{"style":"percent","maximumFractionDigits":2}' inverted></bk-stat>
      <bk-stat label="Deploys today" value="14"></bk-stat>
    </bk-stat-group>
    <bk-chart-line heading="Requests" description="Requests per minute, last 12 hours" level="3" x="hour" variant="area"
      .data=${traffic} .series=${requestSeries}></bk-chart-line>
    <bk-table label="Services">
      <table>
        <thead><tr>
          <th scope="col">Service</th><th scope="col">Region</th>
          <th scope="col" data-type="number">p95 latency</th><th scope="col">State</th>
        </tr></thead>
        <tbody>
          ${services.map((s) => html`<tr>
            <th scope="row"><bk-text mono>${s.name}</bk-text></th>
            <td><bk-text overflow="nowrap">${s.region}</bk-text></td>
            <td data-type="number">${s.p95 ? `${s.p95} ms` : "–"}</td>
            <td><bk-chip size="sm" tone=${s.tone} dot>${s.state}</bk-chip></td>
          </tr>`)}
        </tbody>
      </table>
    </bk-table>
  </bk-stack>
</bk-card>`;

export const launchPage = () => html`
  <bk-page-hero class="reading on-grid" data-bk-scope align="center">
    <span slot="heading">Ship the whole stack from one push. <bk-text variant="inherit" muted>Builds, previews and production on one platform.</bk-text></span>
    Driftdeck builds every commit, gives each change a preview and runs your services in 18 regions. Your team writes code. The platform does the rest.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Start for free</bk-button>
    <bk-button slot="actions" size="lg" href="#" icon="book-2">Read the docs</bk-button>
    ${proof.map(([icon, text]) => html`<span slot="proof"><bk-icon name=${icon} size="sm"></bk-icon>${text}</span>`)}
    ${preview}
  </bk-page-hero>

  <bk-page-section class="reading" data-bk-scope size="sm" align="center">
    <bk-stack>
      <bk-text variant="small" muted>More than 9,000 teams run their services on Driftdeck.</bk-text>
      <bk-logo-wall>
        ${customers.map((name) => html`<bk-brand><bk-icon slot="start" name=${`demo-${name.toLowerCase()}-accent`}></bk-icon>${name}</bk-brand>`)}
      </bk-logo-wall>
    </bk-stack>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken" align="center" heading="Everything between a push and production"
      description="One platform for the whole way. Keep your tools: Driftdeck takes the steps that nobody wants to own.">
    <bk-grid variant="divided" cols="3" min="lg">
      ${features.map((f) => html`<bk-feature heading=${f.name}>
        <bk-icon-tile slot="media" icon=${f.icon} variant="outline" size="lg"></bk-icon-tile>${f.text}
      </bk-feature>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope>
    <bk-grid ratio="1:1" min="lg" align="center">
      <bk-stack>
        <bk-lines>
          <bk-text variant="eyebrow">Configuration as code</bk-text>
          <bk-text variant="h2" level="2">The platform in one file, next to your code</bk-text>
        </bk-lines>
        <bk-text variant="lead" muted>Describe the services, the routes and the previews in example.yaml. A change of the platform goes through the same review as a change of the code.</bk-text>
        <bk-item-group label="What the file gives you">
          ${configPoints.map(([icon, text]) => html`<bk-item><bk-icon slot="start" name=${icon} tone="success"></bk-icon>${text}</bk-item>`)}
        </bk-item-group>
        <bk-link href="#">Read the reference of example.yaml</bk-link>
      </bk-stack>
      <bk-stack>
        <bk-code language="yaml" heading="example.yaml" line-numbers copyable>${config}</bk-code>
        <bk-code variant="terminal" wrap>${terminal}</bk-code>
      </bk-stack>
    </bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layer="sunken" align="center" heading="Built for the day it matters"
      description="The numbers of the platform in the last twelve months, and the words of a team that moved.">
    <bk-stat-group divided min="sm">
        ${stats.map((s) => html`<bk-stat size="lg" order="value-first" label=${s.label} .value=${s.value}
          notation=${"notation" in s ? s.notation : nothing} .valueFormat=${"format" in s ? (s.format as Intl.NumberFormatOptions) : undefined}></bk-stat>`)}
    </bk-stat-group>
  </bk-page-section>
  <bk-page-section class="reading" data-bk-scope layer="sunken" align="center">
    <bk-testimonial size="lg" name=${testimonial.name} byline=${testimonial.byline}>
      ${testimonial.quote}
      <bk-avatar slot="avatar" name=${testimonial.name} decorative></bk-avatar>
    </bk-testimonial>
  </bk-page-section>

  <bk-page-section class="reading on-glow" data-bk-scope align="center" heading="Ship your next change on Driftdeck"
      description="Connect a repository and see the first preview in five minutes. Teams of five use it for free.">
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Start for free</bk-button>
    <bk-button slot="actions" size="lg" href="#">Talk to an engineer</bk-button>
  </bk-page-section>
`;
