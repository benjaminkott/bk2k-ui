import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "../components/bk-page-section.js";
import "../components/bk-grid.js";
import "../components/bk-stack.js";
import "../components/bk-lines.js";
import "../components/bk-cluster.js";
import "../components/bk-bar.js";
import "../components/bk-card.js";
import "../components/bk-surface.js";
import "../components/bk-panel.js";
import "../components/bk-button.js";
import "../components/bk-text.js";

/** The same content crosses each container boundary, without local alignment or spacing fixes. */
const content = () => html`<bk-stack data-composition-content>
  <bk-lines>
    <bk-text variant="h3" level="3">Benachrichtigungen für das gesamte Projektteam</bk-text>
    <bk-text>Alle Beteiligten erhalten eine Zusammenfassung der Änderungen und können ihre Einstellungen jederzeit anpassen.</bk-text>
  </bk-lines>
  <bk-cluster>
    <bk-button>Vorschau öffnen</bk-button>
    <bk-button>Änderungen überprüfen</bk-button>
  </bk-cluster>
  <bk-bar>
    <bk-text>Die Einstellungen gelten für alle Mitglieder.</bk-text>
    <bk-button slot="end">Details anzeigen</bk-button>
  </bk-bar>
  <bk-lines align="center" data-composition-explicit>
    <bk-text>Wöchentlich</bk-text><bk-text>Jeden Montag</bk-text>
  </bk-lines>
</bk-stack>`;

export const containerComposition = (centered = false, headings = false) => html`<bk-page-section
    lang="de" align=${ifDefined(centered ? "center" : undefined)}
    heading="Gemeinsame Einstellungen für die Projektzusammenarbeit"
    description="Dieselben Inhalte auf der Seite und in unterschiedlichen Containern.">
  <bk-grid>
    <bk-lines data-composition-page>
      <bk-text variant="eyebrow">Direkt auf der Seite</bk-text>${content()}
    </bk-lines>
    <bk-lines>
      <bk-text variant="eyebrow">In einer Card</bk-text>
      <bk-card heading=${ifDefined(headings ? "Projekteinstellungen" : undefined)}>${content()}</bk-card>
    </bk-lines>
    <bk-lines>
      <bk-text variant="eyebrow">In einer Surface</bk-text>
      <bk-surface>${content()}</bk-surface>
    </bk-lines>
    <bk-lines>
      <bk-text variant="eyebrow">In einem Panel</bk-text>
      <bk-panel heading=${ifDefined(headings ? "Projekteinstellungen" : undefined)}>${content()}</bk-panel>
    </bk-lines>
  </bk-grid>
</bk-page-section>`;
