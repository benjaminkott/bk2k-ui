import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toaster.js";
import type { BkStat } from "../../../components/bk-stat.js";
import { comparison, customers, daysAgo, deploys, faq, features, plans, releases, requests, stats, steps, testimonials } from "./data.js";
import "../../../index.js";

/*
 * Every page is a sequence of bands: `bk-hero` and `bk-section` elements, direct children of the
 * app shell. Each band runs from edge to edge and holds its content in its width.
 */

/** The glow behind a hero or a call to action: the soft tints of the two accents. */
const glow = "radial-gradient(ellipse 55% 80% at 85% 0%, var(--bk-accent-2-soft), transparent 70%), radial-gradient(ellipse 50% 70% at 5% 0%, var(--bk-accent-soft), transparent 70%)";

/** The head of a band: eyebrow, heading and lead. */
const head = (eyebrow: string, heading: string, lead?: string, level = 2) => html`<bk-lines class="demo-site-head">
  <bk-text variant="eyebrow" tone="accent">${eyebrow}</bk-text>
  <bk-text variant=${level === 1 ? "h1" : "h2"} level=${level}>${heading}</bk-text>
  ${lead ? html`<bk-text variant="lead" muted>${lead}</bk-text>` : nothing}
</bk-lines>`;

/** A form of the demo does not send: it says what a real one does. */
const submit = (message: string) => (e: SubmitEvent) => {
  e.preventDefault();
  toast(message, { tone: "success" });
};

const callToAction = (heading: unknown, text: string, primary: string, secondary: string) => html`<bk-section>
  <bk-cta style="--bk-cta-bg: ${glow}, var(--bk-layer-raised-bg)">
    <span slot="heading">${heading}</span>
    ${text}
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">${primary}</bk-button>
    <bk-button slot="actions" size="lg" href="#">${secondary}</bk-button>
  </bk-cta>
</bk-section>`;

/* ---------------------------------------------------------------- home */

/** The media of the hero: a small "product" made of library parts, not a picture. */
const product = html`<bk-card slot="media" variant="elevated" heading="acme-web · production" level="2">
  <bk-icon-tile slot="start" icon="cloud-done" tone="success"></bk-icon-tile>
  <bk-chip slot="actions" size="sm" tone="success" dot>Healthy</bk-chip>
  <bk-stack>
    <bk-stat label="Requests per second" value="372" variant="chip" .delta=${0.12} delta-format='{"style":"percent"}' delta-label="in the last hour">
      <bk-sparkline slot="chart" label="Requests per second, last 16 minutes" .values=${requests}></bk-sparkline>
    </bk-stat>
    <bk-divider></bk-divider>
    <bk-item-group label="Latest deploys" density="compact">
      ${deploys.map((d) => html`<bk-item truncate>
        <bk-avatar slot="start" name=${d.who} size="sm" decorative></bk-avatar>
        ${d.what}
        <span slot="description">${d.who} · ${d.branch} · <bk-relative-time datetime=${daysAgo(d.days)}></bk-relative-time></span>
        <bk-chip slot="end" size="sm" tone=${d.tone}>${d.state}</bk-chip>
      </bk-item>`)}
    </bk-item-group>
  </bk-stack>
  <bk-bar slot="footer">
    <bk-text variant="small" muted>Release 482 · 3 deploys today</bk-text>
    <bk-button slot="end" size="sm" icon="history" @click=${() => toast("Rolled back to release 481", { tone: "success" })}>Roll back</bk-button>
  </bk-bar>
</bk-card>`;

/**
 * `steps`: the steps of "how it works" stand in a row, or below each other where the screen is narrow.
 * `bk-steps` does not change its orientation by itself.
 */
export const homePage = (opts: { steps?: "horizontal" | "vertical" } = {}) => html`
  <bk-hero align="start" style="--bk-hero-bg: ${glow}">
    <bk-chip slot="eyebrow" tone="accent"><bk-status-dot slot="start" tone="accent"></bk-status-dot>New: comments on previews</bk-chip>
    <span slot="heading">Ship every change with <bk-text variant="inherit" gradient>confidence</bk-text>.</span>
    Acme builds, tests and deploys your project on every push. Each change gets a preview, and each release can go back with one click.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Get started for free</bk-button>
    <bk-button slot="actions" size="lg" href="#" icon="book-2">Read the docs</bk-button>
    ${product}
  </bk-hero>

  <bk-section layer="sunken" style="--bk-section-padding-block: var(--bk-space-8)">
    <bk-stack>
      <bk-text variant="small" muted>More than 12,000 teams ship with Acme, from the first product to the public company.</bk-text>
      <bk-grid min="150px" fit>
        ${customers.map((name) => html`<bk-cluster nowrap><bk-logo name=${name} size="lg" decorative></bk-logo><bk-text strong muted nowrap>${name}</bk-text></bk-cluster>`)}
      </bk-grid>
    </bk-stack>
  </bk-section>

  <bk-section>
    <div class="demo-site-band">
      ${head("Features", "Everything between a push and production.", "One pipeline for the whole way. You keep the tools you have; Acme takes the steps nobody wants to own.")}
      <bk-grid min="320px">
        ${features.map((f) => html`<bk-card heading=${f.name} level="3">
          <bk-icon-tile slot="start" icon=${f.icon} tone=${f.tone}></bk-icon-tile>
          <bk-text muted>${f.text}</bk-text>
        </bk-card>`)}
      </bk-grid>
    </div>
  </bk-section>

  <bk-section layer="sunken">
    <div class="demo-site-band">
      ${head("In numbers", "Built for the day it matters.")}
      <bk-stat-group divided min="200px">
        ${stats.map((s) => html`<bk-stat order="value-first" label=${s.label} .value=${s.value} unit=${"unit" in s ? s.unit : nothing}
          .valueFormat=${s.format as Intl.NumberFormatOptions}></bk-stat>`)}
      </bk-stat-group>
    </div>
  </bk-section>

  <bk-section>
    <div class="demo-site-band">
      ${head("How it works", "Online in four steps.", "No build servers to set up and no scripts to keep alive.")}
      <bk-steps label="How it works" orientation=${opts.steps ?? "horizontal"} style="--bk-step-title-pending-fg: var(--bk-text)">
        ${steps.map((s) => html`<bk-step heading=${s.name} description=${s.text} level="3"></bk-step>`)}
      </bk-steps>
    </div>
  </bk-section>

  <bk-section layer="sunken">
    <div class="demo-site-band">
      ${head("Customers", "Teams that stopped thinking about deploys.")}
      <bk-grid min="260px">
        ${testimonials.map((t) => html`<bk-card>
          <bk-text>“${t.quote}”</bk-text>
          <bk-stack slot="footer">
            <bk-item description=${t.role}><bk-avatar slot="start" name=${t.name} decorative></bk-avatar>${t.name}</bk-item>
          </bk-stack>
        </bk-card>`)}
      </bk-grid>
    </div>
  </bk-section>

  ${callToAction(html`Ready to <bk-text variant="inherit" gradient>ship</bk-text>?`,
    "Connect a repository and see the first preview in a few minutes. Starter is free for ever.", "Get started for free", "Talk to sales")}
`;

/* ---------------------------------------------------------------- pricing */

const usd: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumFractionDigits: 0 };

/** Monthly or yearly: the prices are properties of the stats, so the choice sets them. */
const setPeriod = (e: Event) => {
  const control = e.target as HTMLElement & { value: "monthly" | "yearly" };
  for (const price of control.closest("bk-app-shell")!.querySelectorAll<BkStat>("bk-stat[data-monthly]")) price.value = Number(price.dataset[control.value]);
};

const planCard = (p: (typeof plans)[number]) => {
  const popular = "popular" in p;
  return html`<bk-card heading=${p.name} level="2" tone=${popular ? "accent" : nothing} ?selected=${popular}>
    ${popular ? html`<bk-chip slot="actions" size="sm" tone="accent" variant="solid">Popular</bk-chip>` : nothing}
    <bk-stack>
      <bk-text muted>${p.text}</bk-text>
      <bk-stat order="value-first" label=${p.unit} .value=${p.yearly} .valueFormat=${usd} data-monthly=${p.monthly} data-yearly=${p.yearly}></bk-stat>
      <bk-button block variant=${popular ? "solid" : "outline"} tone=${popular ? "accent" : "neutral"} href="#">${p.action}</bk-button>
      <bk-divider></bk-divider>
      <bk-item-group label="Included in ${p.name}" density="compact">
        ${p.includes.map((line) => html`<bk-item><bk-icon slot="start" name="check" tone="success"></bk-icon>${line}</bk-item>`)}
      </bk-item-group>
    </bk-stack>
  </bk-card>`;
};

/** A cell of the comparison: a text, or a check or a dash with a name for screen readers. */
const cell = (value: string | boolean) => html`<td>${typeof value === "string" ? value
  : value ? html`<bk-icon name="check" tone="success" label="Included"></bk-icon>` : html`<bk-icon name="remove" muted label="Not included"></bk-icon>`}</td>`;

export const pricingPage = () => html`
  <bk-hero heading="One price for every stage." style="--bk-hero-bg: ${glow}">
    <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Pricing</bk-text>
    Start for free. Pay per member when the team grows. Change or cancel the plan at any time.
    <bk-segmented slot="actions" value="yearly" aria-label="Billing period" @change=${setPeriod}>
      <bk-segment value="monthly">Monthly</bk-segment>
      <bk-segment value="yearly">Yearly<bk-chip slot="end" size="sm" tone="success">Save 20 %</bk-chip></bk-segment>
    </bk-segmented>
  </bk-hero>

  <bk-section>
    <bk-grid min="230px" fit>${plans.map(planCard)}</bk-grid>
  </bk-section>

  <bk-section layer="sunken">
    <div class="demo-site-band">
      ${head("Compare", "Every plan in detail.")}
      <bk-card padding="sm">
        <bk-table hover-rows>
          <table>
            <caption>What each plan includes</caption>
            <thead><tr><th scope="col">Feature</th>${plans.map((p) => html`<th scope="col">${p.name}</th>`)}</tr></thead>
            ${comparison.map((part) => html`<tbody>
              <tr><th scope="rowgroup" colspan="4"><bk-text variant="eyebrow">${part.group}</bk-text></th></tr>
              ${part.rows.map(([name, ...values]) => html`<tr><th scope="row">${name}</th>${values.map(cell)}</tr>`)}
            </tbody>`)}
          </table>
        </bk-table>
      </bk-card>
    </div>
  </bk-section>

  <bk-section width="narrow">
    <div class="demo-site-band">
      ${head("Questions", "Asked before every sign-up.")}
      <bk-accordion>
        ${faq.map(([question, answer], i) => html`<bk-accordion-item heading=${question} level="3" ?open=${i === 0}>${answer}</bk-accordion-item>`)}
      </bk-accordion>
    </div>
  </bk-section>

  ${callToAction("Not sure which plan fits?", "Tell us about the team and the project. We answer within one working day, and we do not push.", "Talk to sales", "Start for free")}
`;

/* ---------------------------------------------------------------- changelog */

const release = (r: (typeof releases)[number], latest: boolean) => html`<bk-timeline-item ?current=${latest} tone=${latest ? "accent" : "neutral"}>
  <bk-card heading=${r.name} level="2">
    <bk-bar slot="eyebrow">
      <bk-text variant="small" muted>Version ${r.version} · <bk-relative-time datetime=${daysAgo(r.days)}></bk-relative-time></bk-text>
      <bk-cluster slot="end">${r.tags.map(([tag, tone]) => html`<bk-chip size="sm" tone=${tone}>${tag}</bk-chip>`)}</bk-cluster>
    </bk-bar>
    <bk-prose .html=${`<p>${r.text}</p><ul>${r.changes.map((c) => `<li>${c}</li>`).join("")}</ul>`}></bk-prose>
    <bk-bar slot="footer">
      <bk-avatar-group max="3">${r.people.map((name) => html`<bk-avatar name=${name}></bk-avatar>`)}</bk-avatar-group>
      <bk-text slot="end" variant="small"><bk-link href="#">Read the release notes</bk-link></bk-text>
    </bk-bar>
  </bk-card>
</bk-timeline-item>`;

export const changelogPage = () => html`
  <bk-hero align="start" heading="Changelog" style="--bk-hero-bg: ${glow}; --bk-hero-width: var(--bk-width-narrow)">
    <bk-text slot="eyebrow" variant="eyebrow" tone="accent">What is new</bk-text>
    Every release of Acme, the newest first. We ship about twice a month.
    <bk-button slot="actions" variant="solid" tone="accent" icon="mail" @click=${() => toast("We send you a mail for every release", { tone: "success" })}>Subscribe</bk-button>
    <bk-button slot="actions" href="#" icon="history">All versions</bk-button>
  </bk-hero>

  <bk-section width="narrow">
    <bk-stack>
      <bk-timeline label="Releases">${releases.map((r, i) => release(r, i === 0))}</bk-timeline>
      <bk-pagination page="1" total="34" page-size="4" show-summary label="Pages of releases"></bk-pagination>
    </bk-stack>
  </bk-section>
`;

/* ---------------------------------------------------------------- contact */

export const contactPage = () => html`
  <bk-hero align="start" heading="Talk to the people who build Acme." style="--bk-hero-bg: ${glow}">
    <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Contact</bk-text>
    A question about a plan, a problem with a deploy or an idea for the product: write to us. A person answers within one working day.
  </bk-hero>

  <bk-section>
    <bk-grid ratio="3:2" min="320px" align="start">
      <form @submit=${submit("Message sent. We answer within one working day.")}>
        <bk-card heading="Send us a message" level="2">
          <bk-stack>
            <bk-fieldset legend="About you">
              <bk-grid min="220px">
                <bk-input name="name" label="Name" required autocomplete="name"></bk-input>
                <bk-input name="email" type="email" label="Work email" required autocomplete="email" hint="We answer to this address."></bk-input>
              </bk-grid>
              <bk-input name="company" label="Company" autocomplete="organization" hint="Optional"></bk-input>
            </bk-fieldset>
            <bk-divider></bk-divider>
            <bk-fieldset legend="Your message">
              <bk-select name="topic" label="Topic" value="sales">
                <option value="sales" data-icon="payments">Plans and prices</option>
                <option value="support" data-icon="build">A problem with a project</option>
                <option value="security" data-icon="shield">Security</option>
                <option value="other" data-icon="chat">Something else</option>
              </bk-select>
              <bk-input name="message" label="Message" multiline rows="5" maxlength="600" counter required
                placeholder="What do you want to do, and what happens now?"></bk-input>
              <bk-file-drop name="files" label="Attachments" hint="Screenshots or logs, up to 10 MB each." accept="image/*,.pdf,.txt,.log" multiple></bk-file-drop>
            </bk-fieldset>
            <bk-switch name="copy" checked hint="You get the message and our answer in one thread.">Send a copy to my address</bk-switch>
          </bk-stack>
          <bk-cluster slot="footer">
            <bk-button type="reset" variant="ghost">Clear</bk-button>
            <bk-button type="submit" variant="solid" tone="accent" icon="send">Send message</bk-button>
          </bk-cluster>
        </bk-card>
      </form>
      <bk-stack>
        <bk-card heading="Reach us directly" level="2">
          <bk-facts min="180px">
            <bk-fact label="Sales"><bk-link href="mailto:sales@example.com">sales@example.com</bk-link></bk-fact>
            <bk-fact label="Support"><bk-link href="mailto:support@example.com">support@example.com</bk-link></bk-fact>
            <bk-fact label="Phone">+1 555 0100</bk-fact>
            <bk-fact label="Hours">Mon to Fri, 9:00 to 18:00</bk-fact>
            <bk-fact label="Office" wide>Acme, Inc. · 100 Example Street · Example City</bk-fact>
            <bk-fact label="Answer time" wide>One working day. One hour on the Scale plan.</bk-fact>
          </bk-facts>
        </bk-card>
        <bk-card heading="Other ways to get help" level="2">
          <bk-item-group label="Other ways to get help" divided>
            <bk-item href="#" icon="book-2" description="Guides and the reference for every setting">Documentation</bk-item>
            <bk-item href="#" icon="forum" description="Ask the people who use Acme every day">Community forum</bk-item>
            <bk-item href="#" icon="monitor-heart" description="Uptime and incidents of the last 90 days">System status
              <bk-chip slot="end" size="sm" tone="success" dot>Normal</bk-chip></bk-item>
          </bk-item-group>
        </bk-card>
      </bk-stack>
    </bk-grid>
  </bk-section>
`;
