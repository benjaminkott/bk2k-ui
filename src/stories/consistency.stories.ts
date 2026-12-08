import type { StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../components/bk-stack.js";
import "../components/bk-lines.js";
import "../components/bk-grid.js";
import "../components/bk-bar.js";
import "../components/bk-card.js";
import "../components/bk-button.js";
import "../components/bk-input-text.js";
import "../components/bk-table.js";
import "../components/bk-panel.js";
import { containerComposition } from "./container-composition.js";
import { formComposition } from "./form-composition.js";
import { pageComposition } from "./page-composition.js";
import { SIZES, controlRow } from "./consistency.js";

/**
 * Components side by side, as they are composed in an app. Every control of one size has the same
 * height (`--bk-control-sm|md|lg`) and sits on one line. Every control with a frame has the border
 * of a field (`--bk-line-strong`). An icon button among labelled buttons takes their variant.
 * Light and dark stand next to each other, because differences show most in dark.
 * consistency.test.ts checks the heights, the text line, the icon sizes and the borders.
 */
export default { title: "Foundations/Consistency" };

const themed = (theme: "light" | "dark") => html`<div data-theme=${theme} class="demo-theme-stage">
  <bk-stack>${SIZES.map(controlRow)}</bk-stack>
</div>`;

/** Fields, segmented control, buttons and icon buttons at sm, md and lg. */
export const ControlRows: StoryObj = {
  name: "Control rows",
  render: () => html`<bk-stack>${themed("light")}${themed("dark")}</bk-stack>`,
};

/** Only elements, content and slots: no layout properties, token overrides or helper classes. */
export const Composition: StoryObj = {
  parameters: { width: "2xl" },
  render: () => html`<bk-stack>
    <bk-bar>
      <h2>Project settings</h2>
      <bk-button slot="end">View activity</bk-button>
    </bk-bar>
    <bk-grid>
      <bk-card heading="Project details">
        <bk-stack>
          <bk-lines>
            <p>Keep the project name and the contact address up to date.</p>
            <p>Changes apply to everyone in the project.</p>
          </bk-lines>
          <bk-grid>
            <bk-input-text label="Project name" value="Field notes"></bk-input-text>
            <bk-input-text label="Contact address" value="team@example.com"></bk-input-text>
          </bk-grid>
        </bk-stack>
        <bk-bar slot="footer">
          <span>Your changes are visible to the team.</span>
          <bk-button slot="end">Save changes</bk-button>
        </bk-bar>
      </bk-card>
      <bk-card heading="Before you publish your project for the rest of the team">
        <bk-lines>
          <p>Check that the contact address belongs to your team.</p>
          <p>You can update these details later.</p>
        </bk-lines>
        <bk-lines slot="footer">
          <p>Need help?</p>
          <p>Contact the project administrator.</p>
        </bk-lines>
      </bk-card>
    </bk-grid>
  </bk-stack>`,
};


/** A layout wrapper passes the card's content inset to the table. No flush or padding property. */
export const TableComposition: StoryObj = {
  name: "Table composition",
  parameters: { width: "lg" },
  render: () => html`<bk-card heading="Project access">
    <bk-stack>
      <bk-lines>
        <p>These people can edit the project.</p>
        <p>Changes to access apply immediately.</p>
      </bk-lines>
      <bk-table label="Project members">
        <table>
          <thead><tr><th scope="col">Name</th><th scope="col">Access</th></tr></thead>
          <tbody>
            <tr><th scope="row">Alex Rivera</th><td>Owner</td></tr>
            <tr><th scope="row">Sam Meyer</th><td>Editor</td></tr>
            <tr><th scope="row">Robin Fischer</th><td>Editor</td></tr>
          </tbody>
        </table>
      </bk-table>
    </bk-stack>
    <bk-bar slot="footer">
      <span>3 people have access.</span>
      <bk-button slot="end">Invite member</bk-button>
    </bk-bar>
  </bk-card>`,
};

/** Native paragraphs and semantic blocks share footer edges and spacing without local resets. */
export const FooterComposition: StoryObj = {
  name: "Footer composition",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid>
    <bk-card heading="Release notes">
      <bk-lines><p>Review the proposed changes.</p><p>Feedback stays with the document.</p></bk-lines>
      <p slot="footer">The changes have not been published yet. Everyone on the project can still leave feedback.</p>
      <bk-button slot="footer">Preview</bk-button><bk-button slot="footer">Publish changes</bk-button>
    </bk-card>
    <bk-panel heading="Project review">
      <bk-lines><p>Check the latest version.</p><p>The project team can follow the decisions.</p></bk-lines>
      <section slot="footer" aria-label="Review status">
        <bk-lines><p>Two documents are ready.</p><p>Comments remain open until publishing.</p></bk-lines>
      </section>
      <bk-button slot="footer">View comments</bk-button><bk-button slot="footer">Finish review</bk-button>
    </bk-panel>
  </bk-grid>`,
};


/** Main content and supporting settings; field labels and messages align without visual properties. */
export const FormComposition: StoryObj = {
  name: "Form composition",
  parameters: { width: "2xl" },
  render: formComposition,
};

/** The ordinary app rhythm, with no spacing overrides. */
export const PageComposition: StoryObj = {
  name: "Page composition",
  parameters: { layout: "fullscreen" },
  render: () => pageComposition(),
};

/** One token changes the page relationships while fields and text keep their own rhythm. */
export const ReadingComposition: StoryObj = {
  name: "Reading composition",
  parameters: { layout: "fullscreen" },
  render: () => pageComposition(true),
};

/** The same long German content on the page, in a card, a surface and a panel. */
export const ContainerComposition: StoryObj = {
  name: "Container composition",
  render: () => containerComposition(),
};

/** The introduction centres; each container starts its own alignment. */
export const CenteredContainerComposition: StoryObj = {
  name: "Centered container composition",
  render: () => containerComposition(true),
};

/** Card and panel header regions add their own layout above otherwise identical content. */
export const ContainerCompositionWithHeadings: StoryObj = {
  name: "Container composition with headings",
  render: () => containerComposition(true, true),
};
