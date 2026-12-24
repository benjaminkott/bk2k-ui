// Sample data for the Acme site. Every name, company and number is invented.
import type { DemoLogo } from "../../demo-logos.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/account-tree.js";
import "../../../icons/set/bolt.js";
import "../../../icons/set/cloud-done.js";
import "../../../icons/set/dns.js";
import "../../../icons/set/history.js";
import "../../../icons/set/key.js";
import "../../../icons/set/monitoring.js";
import "../../../icons/set/tune.js";
import "../../../icons/set/visibility.js";
import "../../../icons/set/webhook.js";
// end of icons

/** An ISO date-time that lies `days` before now, so relative times read the same on every run. */
export const daysAgo = (days: number) => new Date(Date.now() - days * 864e5).toISOString();

export const customers: { name: string; logo: DemoLogo }[] = [
  { name: "Tallpine Labs", logo: "tallpine" },
  { name: "Kite & Anchor", logo: "kite-and-anchor" },
  { name: "Mossgate", logo: "mossgate" },
  { name: "Orbit Nine", logo: "orbit-nine" },
  { name: "Riverbend Co", logo: "riverbend" },
  { name: "Northfield Studio", logo: "northfield" },
];

export const features = [
  { icon: "bolt", name: "Deploys in seconds", text: "Push a branch and Acme builds it, runs the checks and puts it online. A normal change is live in under a minute." },
  { icon: "visibility", name: "A preview for every change", text: "Each pull request gets its own address. Reviewers click through the real thing before it reaches production." },
  { icon: "history", name: "One-click rollback", text: "Every release stays ready. If something breaks, go back to the last good release and look for the cause in peace." },
  { icon: "key", name: "Secrets under control", text: "Keys and tokens are encrypted, scoped to an environment and never show in a log. Rotate them without a redeploy." },
  { icon: "monitoring", name: "Health at a glance", text: "Latency, error rate and traffic sit next to each release, so you see what a change did, not only that it shipped." },
  { icon: "webhook", name: "Fits your tools", text: "Webhooks, a command line and an API for every action. Acme works with the editor, chat and tracker your team has." },
] as const;

export const stats = [
  { label: "Uptime over the last 12 months", value: 0.9998, format: { style: "percent", minimumFractionDigits: 2 } },
  { label: "Teams ship with Acme", value: 12400, format: {} },
  { label: "Median time from push to live", value: 38, unit: "s", format: {} },
  { label: "Deploys every month", value: 2100000, format: { notation: "compact" } },
] as const;

export const steps = [
  { name: "Connect a repository", text: "Sign in and pick the repository. Acme reads the build settings from it." },
  { name: "Push a change", text: "Every push starts a pipeline: install, test, build." },
  { name: "Review the preview", text: "Share the preview address and collect comments on the page." },
  { name: "Go live", text: "Merge. The release is online." },
];

export const testimonials = [
  { name: "Mina Okafor", role: "Head of Engineering, Tallpine Labs", quote: "We went from one release a week to several a day. Nobody on the team thinks about deploys any more." },
  { name: "Alex Rivera", role: "Staff Engineer, Mossgate", quote: "The preview for every pull request ended our staging queue. Design and product review the real page." },
  { name: "Jonas Lindqvist", role: "Founder, Orbit Nine", quote: "A bad release cost us four minutes, not an afternoon. The rollback paid for the plan on its first day." },
  { name: "Priya Raman", role: "Platform Lead, Riverbend Co", quote: "Secrets per environment closed our last audit finding. The log shows who read which key, and when." },
];

/** The deploys in the small product card of the hero. The people of the product team are not the customers above. */
export const deploys = [
  { who: "Noor Haddad", what: "Add usage export", branch: "main", state: "Live", tone: "success", days: 0.02 },
  { who: "Teo Marques", what: "Faster image cache", branch: "preview/cache", state: "Preview", tone: "info", days: 0.1 },
  { who: "Sam Whitaker", what: "Fix invoice rounding", branch: "main", state: "Live", tone: "success", days: 0.3 },
] as const;

export const requests = [182, 190, 204, 198, 231, 246, 240, 268, 281, 276, 302, 318, 334, 329, 351, 372];

/* ---------------------------------------------------------------- pricing */

export const plans = [
  {
    id: "starter", name: "Starter", text: "For a side project or a first product.", monthly: 0, yearly: 0, unit: "free for ever", action: "Start for free",
    includes: ["1 project", "100 deploys a month", "Previews for every pull request", "Community support"],
  },
  {
    id: "team", name: "Team", text: "For a team that ships every day.", monthly: 24, yearly: 19, unit: "per member and month", action: "Start a 14-day trial", popular: true,
    includes: ["Unlimited projects", "Unlimited deploys", "One-click rollback", "Secrets per environment", "Support by email, one working day"],
  },
  {
    id: "scale", name: "Scale", text: "For a company with rules to keep.", monthly: 59, yearly: 49, unit: "per member and month", action: "Talk to sales",
    includes: ["Everything in Team", "Single sign-on and audit log", "Region of your choice", "99.99 % uptime agreement", "A named contact, one hour response"],
  },
] as const;

/** Rows of the comparison: a text, or yes / no. */
export const comparison: { group: string; rows: [string, string | boolean, string | boolean, string | boolean][] }[] = [
  { group: "Build and deploy", rows: [
    ["Projects", "1", "Unlimited", "Unlimited"],
    ["Deploys a month", "100", "Unlimited", "Unlimited"],
    ["Parallel builds", "1", "4", "16"],
    ["Preview environments", true, true, true],
    ["One-click rollback", false, true, true],
  ] },
  { group: "Security", rows: [
    ["Encrypted secrets", true, true, true],
    ["Secrets per environment", false, true, true],
    ["Single sign-on", false, false, true],
    ["Audit log", false, "30 days", "1 year"],
  ] },
  { group: "Support", rows: [
    ["Community forum", true, true, true],
    ["Email support", false, true, true],
    ["Named contact", false, false, true],
  ] },
];

export const faq = [
  ["Can I try Acme before I pay?", "Yes. Starter is free for ever, and Team comes with a 14-day trial. You need no card for either."],
  ["What counts as a member?", "Everyone who can start a deploy. People who only look at previews and leave comments are free on every plan."],
  ["Can I change the plan later?", "At any time. An upgrade starts at once and you pay the difference for the rest of the period. A downgrade starts with the next period."],
  ["Where does my code run?", "In the region you choose when you create the project. On Scale you can keep all data in one region."],
  ["Do you offer a discount for open source?", "Open-source projects and schools get Team for free. Write to us from the contact page and tell us about the project."],
];

/* ---------------------------------------------------------------- docs */

export const chapters = [
  { group: "Get started", items: [["Quickstart", "bolt"], ["Install the CLI", "terminal"], ["Your first deploy", "cloud-done"]] },
  { group: "Concepts", items: [["Pipelines", "account-tree"], ["Environments", "dns"], ["Previews", "visibility"], ["Rollbacks", "history"]] },
  { group: "Reference", items: [["Configuration", "tune"], ["Secrets", "key"], ["Webhooks", "webhook"], ["API", "code"]] },
] as const;


/** The article is HTML, as a CMS or a Markdown parser gives it. */
export const articleIntro = `<h2 id="before-you-start">Before you start</h2>
<p>This guide takes a project from a repository to a public address. It takes about <strong>five minutes</strong>. You need:</p>
<ul>
  <li>an Acme account (the Starter plan is enough),</li>
  <li>a repository with a web project,</li>
  <li>Node.js 22 or later for the command line.</li>
</ul>
<h2 id="install-the-cli">Install the CLI</h2>
<p>The command line is called <code>acme</code>. Install it once on your machine, then sign in. The sign-in opens the browser and stores a token in <code>~/.acme/credentials</code>.</p>`;

export const articleConnect = `<h2 id="connect-a-project">Connect a project</h2>
<p>Run <code>acme init</code> in the folder of the project. It asks three questions and writes the answers to <code>acme.config.json</code>:</p>
<ol>
  <li>the name of the project,</li>
  <li>the command that builds it,</li>
  <li>the folder that holds the result.</li>
</ol>
<blockquote><p>Commit <code>acme.config.json</code>. The pipeline reads it on every push, so the whole team builds the same way.</p></blockquote>
<h2 id="deploy">Deploy</h2>
<p>A deploy from your machine goes to a preview. A push to the main branch goes to production.</p>`;

export const articleConfig = `<h2 id="configuration">Configuration</h2>
<p>These are the settings most projects change. The <a href="#">configuration reference</a> lists all of them.</p>
<table>
  <thead><tr><th>Setting</th><th>Default</th><th>What it does</th></tr></thead>
  <tbody>
    <tr><td><code>build.command</code></td><td><code>npm run build</code></td><td>Builds the project.</td></tr>
    <tr><td><code>build.output</code></td><td><code>dist</code></td><td>The folder Acme puts online.</td></tr>
    <tr><td><code>region</code></td><td><code>eu-central</code></td><td>Where the project runs.</td></tr>
    <tr><td><code>previews</code></td><td><code>true</code></td><td>A preview for every pull request.</td></tr>
  </tbody>
</table>
<p>The file that <code>acme init</code> wrote for this guide:</p>`;

export const articleNext = `<h2 id="next-steps">Next steps</h2>
<p>The project is online. Now give it a domain, add the secrets it needs and invite the team.</p>`;

export const snippets = {
  npm: "npm install --global @acme/cli\nacme login",
  pnpm: "pnpm add --global @acme/cli\nacme login",
  deploy: `$ acme deploy
  Building        npm run build
  Uploading       214 files, 3.8 MB
  Checking        health check passed
✓ Preview ready   https://quickstart-7f3a.preview.example.com`,
  config: `{
  "name": "quickstart",
  "build": { "command": "npm run build", "output": "dist" },
  "region": "eu-central",
  "previews": true
}`,
};

/* ---------------------------------------------------------------- changelog */

export const releases = [
  {
    version: "4.2", name: "Previews with comments", days: 3, tags: [["Feature", "accent"], ["Previews", "neutral"]],
    text: "Reviewers leave comments right on a preview. Each comment keeps the place on the page and the size of the window it was made in.",
    changes: ["Comments on previews, with mentions and email notices", "A preview shows which commit it was built from", "Fixed: a preview could show an old build for a few seconds"],
    people: ["Noor Haddad", "Teo Marques", "Sam Whitaker", "Ravi Anand"],
  },
  {
    version: "4.1", name: "Secrets per environment", days: 17, tags: [["Feature", "accent"], ["Security", "warning"]],
    text: "A secret now belongs to one environment. Production keys stay out of previews, and a change needs no redeploy.",
    changes: ["Scope a secret to production, preview or development", "Rotate a secret without a new build", "The audit log lists who read which secret"],
    people: ["Ines Calder", "Ravi Anand"],
  },
  {
    version: "4.0", name: "A faster build cache", days: 46, tags: [["Performance", "success"]],
    text: "The cache now works per step. A change to one package rebuilds that package and nothing else. The median build is 41 % shorter.",
    changes: ["Step cache for install, test and build", "Parallel builds on the Team and Scale plans", "The command line shows what came from the cache"],
    people: ["Teo Marques", "Sam Whitaker", "Noor Haddad", "Ines Calder", "Ravi Anand"],
  },
  {
    version: "3.9", name: "Fixes and small things", days: 73, tags: [["Fix", "neutral"]],
    text: "A release of repairs: nine fixes that came from your reports. Thank you for them.",
    changes: ["Fixed: webhooks were sent twice after a rollback", "Fixed: wrong time zone in the deploy list", "Shorter log lines on narrow screens"],
    people: ["Sam Whitaker"],
  },
] as const;

/* ---------------------------------------------------------------- footer */

export const footerLinks = [
  { label: "Product", links: ["Features", "Pricing", "Changelog", "Status"] },
  { label: "Developers", links: ["Documentation", "API reference", "Command line", "Examples"] },
  { label: "Company", links: ["About", "Customers", "Careers", "Contact"] },
  { label: "Legal", links: ["Privacy", "Terms", "Security", "Imprint"] },
];
