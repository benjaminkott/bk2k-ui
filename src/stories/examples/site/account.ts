import { html } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { plans, testimonials } from "./data.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-checkbox.js";
import "../../../components/bk-divider.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-link.js";
import "../../../components/bk-radio.js";
import "../../../components/bk-radio-group.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-testimonial.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/bolt.js";
import "../../../icons/set/book-2.js";
import "../../../icons/set/history.js";
import "../../../icons/set/home.js";
import "../../../icons/set/key.js";
import "../../../icons/set/mail.js";
import "../../../icons/set/search-off.js";
import "../../../icons/set/visibility.js";
// end of icons

/* Pages with one thing to do. They stand in the centred shell, not in the frame of the site. */

const price = (monthly: number) => (monthly ? `$${monthly} a month` : "Free");

export const signUpForm = () => html`<form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Account created. Check your inbox to confirm the address.", { tone: "success" }); }}>
  <bk-card heading="Create your account" description="Team is free for 14 days. You need no card." level="1">
    <bk-stack>
      <bk-input-text name="name" label="Full name" required autocomplete="name"></bk-input-text>
      <bk-input-text name="email" type="email" label="Work email" icon="mail" required autocomplete="email" placeholder="you@example.com"
        hint="We send a link to confirm this address."></bk-input-text>
      <bk-input-text name="password" type="password" label="Password" required minlength="12" autocomplete="new-password"
        hint="At least 12 characters. A sentence works well."></bk-input-text>
      <bk-radio-group name="plan" label="Plan" variant="card" value="team" hint="You can change the plan at any time.">
        ${plans.map((p) => html`<bk-radio value=${p.id} description=${p.text}>${p.name}
          <bk-text slot="end" variant="small" muted overflow="nowrap">${price(p.monthly)}</bk-text></bk-radio>`)}
      </bk-radio-group>
      <bk-checkbox name="terms" required description="The terms and the privacy policy are linked below.">I accept the terms and the privacy policy</bk-checkbox>
      <bk-button type="submit" variant="solid" tone="accent" size="lg" block>Create account</bk-button>
      <bk-divider>or</bk-divider>
      <bk-button block icon="key" href="#">Continue with single sign-on</bk-button>
    </bk-stack>
    <bk-bar slot="footer">
      <bk-text variant="small" muted>Do you have an account?</bk-text>
      <bk-link slot="end" href="#">Sign in</bk-link>
    </bk-bar>
  </bk-card>
</form>`;

/** Beside the form on wide screens: why to sign up. The page works without it. */
export const signUpMedia = () => {
  const t = testimonials[0];
  return html`<bk-stack slot="media">
    <bk-text variant="h1" level="2">Your first preview is five minutes away.</bk-text>
    <bk-item-group label="What you get">
      <bk-item icon="bolt" description="Install, test and build on every push.">A pipeline that needs no setup</bk-item>
      <bk-item icon="visibility" description="Its own address, ready to share.">A preview for every pull request</bk-item>
      <bk-item icon="history" description="Every release stays ready.">A way back with one click</bk-item>
    </bk-item-group>
    <bk-testimonial name=${t.name} byline=${t.role}>
      ${t.quote}<bk-avatar slot="avatar" name=${t.name} decorative></bk-avatar>
    </bk-testimonial>
  </bk-stack>`;
};

/** The error page: an empty state on the page background. The code of the error stands in the text. */
export const notFound = () => html`<bk-empty-state size="lg" icon="search-off" heading="This page is not here" level="1">
  Error 404. The link is old, or the page has moved. Check the address, or start again from the home page.
  <bk-button slot="actions" variant="solid" tone="accent" href="#" icon="home">Go home</bk-button>
  <bk-button slot="actions" href="#" icon="book-2">Open the docs</bk-button>
</bk-empty-state>`;
