import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import type { BkStat } from "../../../components/bk-stat.js";
import { comparison, customers, daysAgo, deploys, faq, features, plans, releases, requests, stats, steps, testimonials } from "./data.js";
import { demoLogo } from "../../demo-logos/mark.js";
import "../../../components/bk-accordion.js";
import "../../../components/bk-accordion-item.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-avatar-group.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-carousel.js";
import "../../../components/bk-carousel-item.js";
import "../../../components/bk-chart-sparkline.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-divider.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-input-file.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-link.js";
import "../../../components/bk-logo.js";
import "../../../components/bk-page-cta.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-pagination.js";
import "../../../components/bk-prose.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-stat-group.js";
import "../../../components/bk-steps.js";
import "../../../components/bk-steps-item.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-table.js";
import "../../../components/bk-testimonial.js";
import "../../../components/bk-text.js";
import "../../../components/bk-time-relative.js";
import "../../../components/bk-timeline.js";
import "../../../components/bk-timeline-item.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/book-2.js";
import "../../../icons/set/build.js";
import "../../../icons/set/chat.js";
import "../../../icons/set/check.js";
import "../../../icons/set/cloud-done.js";
import "../../../icons/set/copy.js";
import "../../../icons/set/forum.js";
import "../../../icons/set/history.js";
import "../../../icons/set/mail.js";
import "../../../icons/set/monitor-heart.js";
import "../../../icons/set/payments.js";
import "../../../icons/set/remove.js";
import "../../../icons/set/send.js";
import "../../../icons/set/shield.js";
// end of icons

/*
 * Every page is a sequence of bands: `bk-page-hero` and `bk-page-section` elements, direct children of the
 * app shell. Each band runs from edge to edge and holds its content in its width.
 */



/** A form of the demo does not send: it says what a real one does. */
const submit = (message: string) => (e: SubmitEvent) => {
  e.preventDefault();
  toast(message, { tone: "success" });
};

/**
 * The call to action at the end of a page: plain text and buttons, no box. With `band` it stands in the one colour
 * band of the site (the home page).
 */
const callToAction = (heading: unknown, text: string, primary: string, secondary: string, band = false) => html`<bk-page-section
    band=${band ? "accent" : nothing} variant=${band ? "soft" : nothing}>
  <bk-page-cta variant="plain">
    <span slot="heading">${heading}</span>
    ${text}
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">${primary}</bk-button>
    <bk-button slot="actions" size="lg" href="#">${secondary}</bk-button>
  </bk-page-cta>
</bk-page-section>`;

/* ---------------------------------------------------------------- home */

/** The media of the hero: a small "product" made of library parts, not a picture. */
const product = html`<bk-card slot="media" variant="elevated" heading="acme-web · production" level="2">
  <bk-icon-tile slot="start" icon="cloud-done" tone="success"></bk-icon-tile>
  <bk-chip slot="actions" size="sm" tone="success" dot>Healthy</bk-chip>
  <bk-stack>
    <bk-stat label="Requests per second" value="372" variant="chip" .delta=${0.12} delta-format='{"style":"percent"}' delta-label="in the last hour">
      <bk-chart-sparkline slot="chart" label="Requests per second, last 16 minutes" .values=${requests}></bk-chart-sparkline>
    </bk-stat>
    <bk-divider></bk-divider>
    <bk-item-group label="Latest deploys">
      ${deploys.map((d) => html`<bk-item overflow="ellipsis">
        <bk-avatar slot="start" name=${d.who} size="sm" decorative></bk-avatar>
        ${d.what}
        <span slot="description">${d.who} · ${d.branch} · <bk-time-relative datetime=${daysAgo(d.days)}></bk-time-relative></span>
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
  <bk-page-hero align="start">
    <span slot="heading">Ship every change with confidence.</span>
    Acme builds, tests and deploys your project on every push. Each change gets a preview, and each release can go back with one click.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Get started for free</bk-button>
    <bk-button slot="actions" size="lg" href="#" icon="book-2">Read the docs</bk-button>
    ${product}
  </bk-page-hero>

  <bk-page-section size="sm">
    <bk-stack>
      <bk-text variant="small" muted>More than 12,000 teams ship with Acme, from the first product to the public company.</bk-text>
      <bk-grid min="xs">
        ${customers.map(({ name, logo }) => html`<bk-cluster nowrap>
          <bk-logo name=${name} src=${demoLogo(logo)} decorative></bk-logo><bk-text strong muted overflow="nowrap">${name}</bk-text>
        </bk-cluster>`)}
      </bk-grid>
    </bk-stack>
  </bk-page-section>

  <bk-page-section layer="sunken" heading="Everything between a push and production."
      description="One pipeline for the whole way. You keep the tools you have; Acme takes the steps nobody wants to own.">
    <bk-grid>
      ${features.map((f) => html`<bk-card heading=${f.name} level="3">
        <bk-icon-tile slot="start" icon=${f.icon}></bk-icon-tile>
        <bk-text muted>${f.text}</bk-text>
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section heading="Built for the day it matters.">
    <bk-stat-group divided min="sm">
      ${stats.map((s) => html`<bk-stat size="lg" order="value-first" label=${s.label} .value=${s.value} unit=${"unit" in s ? s.unit : nothing}
        .valueFormat=${s.format as Intl.NumberFormatOptions}></bk-stat>`)}
    </bk-stat-group>
  </bk-page-section>

  <bk-page-section class="on-dots" heading="Online in four steps."
      description="No build servers to set up and no scripts to keep alive.">
    <bk-steps label="How it works" orientation=${opts.steps ?? "horizontal"} class="how-it-works">
      ${steps.map((s) => html`<bk-steps-item heading=${s.name} description=${s.text} level="3"></bk-steps-item>`)}
    </bk-steps>
  </bk-page-section>

  <bk-page-section layer="sunken" heading="Teams that stopped thinking about deploys.">
    <bk-carousel label="Testimonials" class="testimonials">
      ${testimonials.map((t) => html`<bk-carousel-item><bk-card>
        <bk-testimonial size="sm" name=${t.name} byline=${t.role}>
          ${t.quote}<bk-avatar slot="avatar" name=${t.name} decorative></bk-avatar>
        </bk-testimonial>
      </bk-card></bk-carousel-item>`)}
    </bk-carousel>
  </bk-page-section>

  ${callToAction("Ready to ship?",
    "Connect a repository and see the first preview in a few minutes. Starter is free for ever.", "Get started for free", "Talk to sales", true)}
`;

/* ---------------------------------------------------------------- pricing */

const usd: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumFractionDigits: 0 };

/** Monthly or yearly: the prices are properties of the stats, so the choice sets them. */
const setPeriod = (e: Event) => {
  const control = e.target as HTMLElement & { value: "monthly" | "yearly" };
  for (const price of control.closest("bk-shell-app")!.querySelectorAll<BkStat>("bk-stat[data-monthly]")) price.value = Number(price.dataset[control.value]);
};

const planCard = (p: (typeof plans)[number]) => {
  const popular = "popular" in p;
  return html`<bk-card heading=${p.name} level="2" tone=${popular ? "accent" : nothing} ?selected=${popular}>
    ${popular ? html`<bk-chip slot="actions" size="sm" tone="accent" variant="solid">Popular</bk-chip>` : nothing}
    <bk-stack>
      <bk-text muted>${p.text}</bk-text>
      <bk-stat size="lg" order="value-first" label=${p.unit} .value=${p.yearly} .valueFormat=${usd} data-monthly=${p.monthly} data-yearly=${p.yearly}></bk-stat>
      <bk-button block variant=${popular ? "solid" : "outline"} tone=${popular ? "accent" : "neutral"} href="#">${p.action}</bk-button>
      <bk-divider></bk-divider>
      <bk-item-group label="Included in ${p.name}" class="plan-features">
        ${p.includes.map((line) => html`<bk-item><bk-icon slot="start" name="check" tone="success"></bk-icon>${line}</bk-item>`)}
      </bk-item-group>
    </bk-stack>
  </bk-card>`;
};

/** A cell of the comparison: a text, or a check or a dash with a name for screen readers. */
const cell = (value: string | boolean) => html`<td>${typeof value === "string" ? value
  : value ? html`<bk-icon name="check" tone="success" label="Included"></bk-icon>` : html`<bk-icon name="remove" muted label="Not included"></bk-icon>`}</td>`;

export const pricingPage = () => html`
  <bk-page-hero heading="One price for every stage.">
    Start for free. Pay per member when the team grows. Change or cancel the plan at any time.
    <bk-segmented slot="actions" value="yearly" aria-label="Billing period" @change=${setPeriod}>
      <bk-segmented-item value="monthly">Monthly</bk-segmented-item>
      <bk-segmented-item value="yearly">Yearly<bk-chip slot="end" size="sm" tone="success">Save 20 %</bk-chip></bk-segmented-item>
    </bk-segmented>
  </bk-page-hero>

  <bk-page-section>
    <bk-grid min="md">${plans.map(planCard)}</bk-grid>
  </bk-page-section>

  <bk-page-section layer="sunken" heading="Every plan in detail.">
    <bk-table surface hover-rows>
      <table>
        <caption>What each plan includes</caption>
        <thead><tr><th scope="col">Feature</th>${plans.map((p) => html`<th scope="col">${p.name}</th>`)}</tr></thead>
        ${comparison.map((part) => html`<tbody>
          <tr><th scope="rowgroup" colspan="4"><bk-text variant="eyebrow">${part.group}</bk-text></th></tr>
          ${part.rows.map(([name, ...values]) => html`<tr><th scope="row">${name}</th>${values.map(cell)}</tr>`)}
        </tbody>`)}
      </table>
    </bk-table>
  </bk-page-section>

  <bk-page-section heading="Asked before every sign-up.">
    <bk-accordion>
      ${faq.map(([question, answer], i) => html`<bk-accordion-item heading=${question} level="3" ?open=${i === 0}>${answer}</bk-accordion-item>`)}
    </bk-accordion>
  </bk-page-section>

  ${callToAction("Not sure which plan fits?", "Tell us about the team and the project. We answer within one working day, and we do not push.", "Talk to sales", "Start for free")}
`;

/* ---------------------------------------------------------------- changelog */

const release = (r: (typeof releases)[number], latest: boolean) => html`<bk-timeline-item ?current=${latest} tone=${latest ? "accent" : "neutral"}>
  <bk-card heading=${r.name} level="2">
    <bk-bar slot="eyebrow">
      <bk-text variant="small" muted>Version ${r.version} · <bk-time-relative datetime=${daysAgo(r.days)}></bk-time-relative></bk-text>
      ${r.tags.map(([tag, tone]) => html`<bk-chip slot="end" size="sm" tone=${tone}>${tag}</bk-chip>`)}
    </bk-bar>
    <bk-prose .html=${`<p>${r.text}</p><ul>${r.changes.map((c) => `<li>${c}</li>`).join("")}</ul>`}></bk-prose>
    <bk-bar slot="footer">
      <bk-avatar-group max="3">${r.people.map((name) => html`<bk-avatar name=${name}></bk-avatar>`)}</bk-avatar-group>
      <bk-text slot="end" variant="small"><bk-link href="#">Read the release notes</bk-link></bk-text>
    </bk-bar>
  </bk-card>
</bk-timeline-item>`;

export const changelogPage = () => html`
  <bk-page-hero align="start" heading="Changelog" class="changelog-hero">
    Every release of Acme, the newest first. We ship about twice a month.
    <bk-button slot="actions" variant="solid" tone="accent" icon="mail" @click=${() => toast("We send you a mail for every release", { tone: "success" })}>Subscribe</bk-button>
    <bk-button slot="actions" href="#" icon="history">All versions</bk-button>
  </bk-page-hero>

  <bk-page-section width="narrow">
    <bk-stack>
      <bk-timeline label="Releases">${releases.map((r, i) => release(r, i === 0))}</bk-timeline>
      <bk-pagination page="1" total="34" page-size="4" show-summary label="Pages of releases"></bk-pagination>
    </bk-stack>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- contact */

/** The facts of the company: the media of the contact hero. */
const reachUs = html`<bk-card slot="media" variant="elevated" heading="Reach us directly" level="2">
  <bk-facts min="xs">
    <bk-facts-item label="Sales"><bk-link href="mailto:sales@example.com">sales@example.com</bk-link></bk-facts-item>
    <bk-facts-item label="Support"><bk-link href="mailto:support@example.com">support@example.com</bk-link></bk-facts-item>
    <bk-facts-item label="Phone">+1 555 0100</bk-facts-item>
    <bk-facts-item label="Hours">Mon to Fri, 9:00 to 18:00</bk-facts-item>
    <bk-facts-item label="Office" wide>Acme, Inc. · 100 Linden Street · Wrenfield</bk-facts-item>
    <bk-facts-item label="Answer time" wide>One working day. One hour on the Scale plan.</bk-facts-item>
  </bk-facts>
</bk-card>`;

export const contactPage = () => html`
  <bk-page-hero align="start" heading="Talk to the people who build Acme.">
    A question about a plan, a problem with a deploy or an idea for the product: write to us. A person answers within one working day.
    ${reachUs}
  </bk-page-hero>

  <bk-page-section>
    <bk-grid ratio="3:2" min="lg" align="start">
      <form @submit=${submit("Message sent. We answer within one working day.")}>
        <bk-card heading="Send us a message" level="2">
          <bk-stack>
            <bk-grid min="sm">
              <bk-input-text name="name" label="Name" required autocomplete="name"></bk-input-text>
              <bk-input-text name="email" type="email" label="Work email" required autocomplete="email" hint="We answer to this address."></bk-input-text>
            </bk-grid>
            <bk-input-text name="company" label="Company" autocomplete="organization" hint="Optional"></bk-input-text>
            <bk-select name="topic" label="Topic" value="sales">
              <option value="sales" data-icon="payments">Plans and prices</option>
              <option value="support" data-icon="build">A problem with a project</option>
              <option value="security" data-icon="shield">Security</option>
              <option value="other" data-icon="chat">Something else</option>
            </bk-select>
            <bk-input-text name="message" label="Message" multiline rows="5" maxlength="600" counter required
              placeholder="What do you want to do, and what happens now?"></bk-input-text>
            <bk-input-file name="files" label="Attachments" hint="Screenshots or logs, up to 10 MB each." accept="image/*,.pdf,.txt,.log" multiple></bk-input-file>
            <bk-switch name="copy" checked description="You get the message and our answer in one thread.">Send a copy to my address</bk-switch>
          </bk-stack>
          <bk-button slot="footer" type="reset" variant="ghost">Clear</bk-button>
          <bk-button slot="footer" type="submit" variant="solid" tone="accent" icon="send">Send message</bk-button>
        </bk-card>
      </form>
      <bk-card heading="Other ways to get help" level="2">
        <bk-item-group label="Other ways to get help" divided>
          <bk-item href="#" icon="book-2" description="Guides and the reference for every setting">Documentation</bk-item>
          <bk-item href="#" icon="forum" description="Ask the people who use Acme every day">Community forum</bk-item>
          <bk-item href="#" icon="monitor-heart" description="Uptime and incidents of the last 90 days">System status
            <bk-chip slot="end" size="sm" tone="success" dot>Normal</bk-chip></bk-item>
        </bk-item-group>
      </bk-card>
    </bk-grid>
  </bk-page-section>
`;
