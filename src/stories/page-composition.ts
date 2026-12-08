import { html } from "lit";
import "../components/bk-page-hero.js";
import "../components/bk-page-section.js";
import "../components/bk-grid.js";
import "../components/bk-stack.js";
import "../components/bk-lines.js";
import "../components/bk-card.js";
import "../components/bk-surface.js";
import "../components/bk-text.js";
import "../components/bk-input-text.js";
import "../components/bk-button.js";

/** One scope supplies the page rhythm; fields and text retain their semantic spacing. */
const content = () => html`
  <bk-page-hero heading="Keep the whole project in view">
    Review changes and prepare the next release together.
    <bk-button slot="actions">Open project</bk-button>
  </bk-page-hero>
  <bk-page-section heading="Prepare the next release" description="Two parts of the same workflow.">
    <bk-grid data-page-grid>
      <bk-card heading="Project details">
        <bk-stack>
          <bk-lines><bk-text>Check the contact details.</bk-text><bk-text muted>Updates apply to the whole team.</bk-text></bk-lines>
          <bk-grid data-page-fields>
            <bk-input-text label="Project name" value="Field notes"></bk-input-text>
            <bk-input-text label="Contact address" value="team@example.com"></bk-input-text>
          </bk-grid>
        </bk-stack>
        <bk-button slot="footer">Save details</bk-button>
      </bk-card>
      <bk-card heading="Review the changes before publishing">
        <bk-lines><bk-text>Read the proposed changes.</bk-text><bk-text muted>Collect feedback before publishing the next version.</bk-text></bk-lines>
        <bk-button slot="footer">Open review</bk-button>
      </bk-card>
    </bk-grid>
  </bk-page-section>
  <bk-page-section heading="Keep the context beside the work">
    <bk-grid ratio="1:1" data-page-media>
      <bk-surface><bk-text>The current release and its review notes stay together.</bk-text></bk-surface>
      <bk-lines><bk-text>Everyone can follow the decisions.</bk-text><bk-text muted>The layout stacks when the content needs more room.</bk-text></bk-lines>
    </bk-grid>
  </bk-page-section>
`;

export const pageComposition = (reading = false) => reading
  ? html`<div data-bk-scope style="--bk-page-space: var(--bk-space-4)">${content()}</div>`
  : html`<div data-bk-scope>${content()}</div>`;
