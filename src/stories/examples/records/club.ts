import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { clubQuestions, memberships } from "./data.js";
import "../../../components/bk-accordion.js";
import "../../../components/bk-accordion-item.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-checkbox.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-radio.js";
import "../../../components/bk-radio-group.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/check.js";
// end of icons

/*
 * The club of the label: the three memberships as cards on the orange, the questions, and the form to join. The
 * recommended membership is a cream card; the others are frames of the page (class "frame").
 */

const join = (e: SubmitEvent) => {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  if (!form.checkValidity()) return;
  const plan = memberships.find((m) => m.value === new FormData(form).get("membership"));
  toast(`Welcome to the club. Your membership: ${plan?.name}.`, { tone: "success" });
};

const membership = (m: (typeof memberships)[number]) => {
  const recommended = "recommended" in m;
  return html`<bk-card class=${recommended ? "sleeve" : "frame"} data-theme=${recommended ? "light" : nothing} variant=${recommended ? nothing : "outlined"} heading=${m.name} level="2">
    ${recommended ? html`<bk-chip slot="actions" size="sm" tone="accent" variant="solid">Most chosen</bk-chip>` : nothing}
    <bk-stack>
      <bk-lines>
        <bk-text variant="display">${m.price}</bk-text>
        <bk-text variant="small">${m.unit}</bk-text>
      </bk-lines>
      <bk-text>${m.text}</bk-text>
      <bk-item-group label="Included in ${m.name}">
        ${m.includes.map((line) => html`<bk-item><bk-icon slot="start" name="check"></bk-icon>${line}</bk-item>`)}
      </bk-item-group>
    </bk-stack>
    <bk-button slot="footer" block size="lg" variant=${recommended ? "solid" : "outline"} tone=${recommended ? "accent" : nothing} href="#join">Choose ${m.name}</bk-button>
  </bk-card>`;
};

export const clubPage = () => html`
  <bk-page-hero class="reading" data-bk-scope align="start">
    <span slot="heading">Club Records</span>
    New pressings, early access and mixes from our favourite selectors. One record a month, at your door, before anyone else.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#join">Join the club</bk-button>
    <span slot="proof"><bk-icon name="check" size="sm"></bk-icon>Pause at any time</span>
    <span slot="proof"><bk-icon name="check" size="sm"></bk-icon>Free shipping in the EU</span>
  </bk-page-hero>

  <bk-page-section class="reading" data-bk-scope heading="Memberships">
    <bk-grid>${memberships.map(membership)}</bk-grid>
  </bk-page-section>

  <bk-page-section class="reading" data-bk-scope layout="split" heading="Questions" description="The answers to what members ask most. Write to us for anything else.">
    <bk-accordion>
      ${clubQuestions.map(([q, a], i) => html`<bk-accordion-item heading=${q} level="3" ?open=${i === 0}>${a}</bk-accordion-item>`)}
    </bk-accordion>
  </bk-page-section>

  <bk-page-section id="join" class="reading" data-bk-scope width="narrow" heading="Join the club">
    <bk-card class="sleeve" data-theme="light" heading="Your membership" level="3">
      <form novalidate @submit=${join}>
        <bk-stack>
          <bk-radio-group name="membership" label="Membership" value="collector" required>
            ${memberships.map((m) => html`<bk-radio value=${m.value} description="${m.price} ${m.unit}">${m.name}</bk-radio>`)}
          </bk-radio-group>
          <bk-input-text name="name" label="Name" autocomplete="name" required></bk-input-text>
          <bk-input-text name="email" type="email" label="Email" autocomplete="email" required></bk-input-text>
          <bk-checkbox name="terms" required>I accept the terms of the club</bk-checkbox>
          <bk-cluster><bk-button type="submit" variant="solid" tone="accent" size="lg">Join the club</bk-button></bk-cluster>
        </bk-stack>
      </form>
    </bk-card>
  </bk-page-section>
`;
