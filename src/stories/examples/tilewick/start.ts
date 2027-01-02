import { html } from "lit";
import { logo } from "./stage.js";
import { APPS } from "./data.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-card.js";
import "../../../components/bk-checkbox.js";
import "../../../components/bk-checkbox-group.js";
import "../../../components/bk-fieldset.js";
import "../../../components/bk-form-steps.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-input-time-zone.js";
import "../../../components/bk-radio.js";
import "../../../components/bk-radio-group.js";
import "../../../components/bk-shell-centered.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-steps.js";
import "../../../components/bk-steps-item.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/apps.js";
import "../../../icons/set/wifi.js";
// end of icons

/** The first start. The screen has a network of its own, and this page opens there: it needs a Wi-Fi, a name and a password. */
export const startPage = (go: (to: string) => void) => html`<bk-shell-centered class="tilewick" data-bk-scope>
  <bk-brand slot="header"><bk-icon slot="start" name="demo-tilewick-accent"></bk-icon>Tilewick</bk-brand>
  <bk-card heading="Set up your screen" description="It takes about two minutes"><bk-form-steps submit-label="Finish">
    <bk-steps slot="progress" label="Progress" orientation="horizontal" variant="guide" narrow="line">
      <bk-steps-item heading="Wi-Fi"></bk-steps-item><bk-steps-item heading="Screen"></bk-steps-item><bk-steps-item heading="Apps"></bk-steps-item>
    </bk-steps>
    <form @submit=${(e: Event) => { e.preventDefault(); go("#/apps"); }}>
      <bk-fieldset data-step legend="Which Wi-Fi does the screen use?"><bk-stack>
        <bk-radio-group name="wifi" label="Network" variant="card" value="Harbour Office" required>
          <bk-radio value="Harbour Office" description="Strong signal, WPA3">Harbour Office</bk-radio>
          <bk-radio value="Pier Meeting Room" description="Good signal, WPA3">Pier Meeting Room</bk-radio>
          <bk-radio value="Courtyard 12" description="Fair signal, WPA3">Courtyard 12</bk-radio>
        </bk-radio-group>
        <bk-input-text name="wifi-password" type="password" label="Password of the Wi-Fi" minlength="8" required></bk-input-text>
      </bk-stack></bk-fieldset>
      <bk-fieldset data-step legend="What is the name of the screen?"><bk-stack>
        <bk-input-text name="name" label="Name" value="Desk" required></bk-input-text>
        <bk-input-time-zone name="zone" label="Time zone" locale="en" value="Europe/Berlin"></bk-input-time-zone>
        <bk-input-text name="password" type="password" label="Password for this page" hint="Use at least 8 characters." minlength="8" autocomplete="new-password" required></bk-input-text>
      </bk-stack></bk-fieldset>
      <bk-fieldset data-step legend="What does the screen show first?">
        <bk-checkbox-group name="apps" label="Apps" hint="You find more apps in the store." variant="card">
          ${APPS.slice(0, 4).map((a, i) => html`<bk-checkbox value=${a.id} ?checked=${i < 2}>${logo(a.id, "sm")}${a.name}</bk-checkbox>`)}
        </bk-checkbox-group>
      </bk-fieldset>
    </form>
  </bk-form-steps></bk-card>
</bk-shell-centered>`;
