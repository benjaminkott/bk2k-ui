import { html } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { plans, testimonials } from "./data.js";
import "../../../index.js";

/* Pages with one thing to do. They stand in the centred shell, not in the frame of the site. */

const price = (monthly: number) => (monthly ? `$${monthly} a month` : "Free");

export const signUpForm = () => html`<bk-stack>
  <form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Account created. Check your inbox to confirm the address.", { tone: "success" }); }}>
    <bk-card heading="Create your account" level="1">
      <bk-stack>
        <bk-text muted>Team is free for 14 days. You need no card.</bk-text>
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
    </bk-card>
  </form>
  <bk-text variant="small" muted class="demo-center">Do you have an account? <bk-link href="#">Sign in</bk-link></bk-text>
</bk-stack>`;

/** Beside the form on wide screens: why to sign up. The page works without it. */
export const signUpMedia = () => {
  const t = testimonials[0];
  return html`<div slot="media" class="demo-site-media">
    <bk-stack>
      <bk-text variant="h1" level="2">Your first preview is <bk-text variant="inherit" gradient>five minutes</bk-text> away.</bk-text>
      <bk-item-group label="What you get">
        <bk-item icon="bolt" description="Install, test and build on every push.">A pipeline that needs no setup</bk-item>
        <bk-item icon="visibility" description="Its own address, ready to share.">A preview for every pull request</bk-item>
        <bk-item icon="history" description="Every release stays ready.">A way back with one click</bk-item>
      </bk-item-group>
      <bk-card>
        <bk-text>“${t.quote}”</bk-text>
        <bk-stack slot="footer">
          <bk-item description=${t.role}><bk-avatar slot="start" name=${t.name} decorative></bk-avatar>${t.name}</bk-item>
        </bk-stack>
      </bk-card>
    </bk-stack>
  </div>`;
};

export const notFound = () => html`<bk-empty-state heading="This page is not here" level="1">
  <bk-text slot="icon" variant="display" gradient>404</bk-text>
  The link is old, or the page has moved. Check the address, or start again from the home page.
  <bk-button slot="actions" variant="solid" tone="accent" href="#" icon="home">Go home</bk-button>
  <bk-button slot="actions" href="#" icon="book-2">Open the docs</bk-button>
</bk-empty-state>`;
