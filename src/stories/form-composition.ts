import { html } from "lit";
import "../components/bk-button.js";
import "../components/bk-card.js";
import "../components/bk-fieldset.js";
import "../components/bk-grid.js";
import "../components/bk-input-date.js";
import "../components/bk-input-text.js";
import "../components/bk-page-header.js";
import "../components/bk-select.js";
import "../components/bk-stack.js";
import "../components/bk-switch.js";

/** A complete form using only content, functional attributes, slots and structural grouping. */
export const formComposition = () => html`<form @submit=${(e: SubmitEvent) => e.preventDefault()}>
  <bk-stack>
    <bk-page-header heading="Edit project" description="Update the content and choose who can see it.">
      <bk-button slot="actions" type="reset">Discard changes</bk-button>
      <bk-button slot="actions" type="submit">Save project</bk-button>
    </bk-page-header>
    <bk-grid>
      <bk-stack>
        <bk-card>
          <h2 slot="header">Content</h2>
          <bk-stack>
            <bk-grid>
              <bk-input-text name="name" label="Public project name for invitations" value="Field notes" required
                hint="This name appears in invitations and in the project directory."></bk-input-text>
              <bk-input-text name="reference" label="Reference" value="FN-2026"></bk-input-text>
            </bk-grid>
            <bk-input-text name="summary" label="Summary" multiline value="Shared notes from the field." hint="Describe what your team is working on."></bk-input-text>
          </bk-stack>
        </bk-card>
        <bk-card>
          <h2 slot="header">Contact</h2>
          <bk-fieldset legend="Project enquiries" hint="Choose where messages about this project go.">
            <bk-grid>
              <bk-input-text name="email" label="Email address" type="email" value="team@example.com" required
                hint="Use an address that the whole team can access."></bk-input-text>
              <bk-select name="language" label="Language for project enquiries" value="en">
                <option value="en">English</option><option value="de">German</option>
              </bk-select>
            </bk-grid>
          </bk-fieldset>
        </bk-card>
      </bk-stack>
      <bk-stack>
        <bk-card>
          <h2 slot="header">Access</h2>
          <bk-stack>
            <bk-switch name="visible" checked description="People with the link can read the published project.">Visible to visitors</bk-switch>
            <bk-fieldset legend="Schedule" hint="Empty dates keep the project visible without a time limit.">
              <bk-grid>
                <bk-input-date name="start" label="Publish from" value="2026-04-01"></bk-input-date>
                <bk-input-date name="end" label="Last day the project is visible" value="2026-04-19"></bk-input-date>
              </bk-grid>
            </bk-fieldset>
          </bk-stack>
        </bk-card>
      </bk-stack>
    </bk-grid>
  </bk-stack>
</form>`;
