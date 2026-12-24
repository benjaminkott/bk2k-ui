// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/bolt.js";
import "../../../icons/set/credit-card.js";
import "../../../icons/set/history.js";
import "../../../icons/set/key.js";
import "../../../icons/set/language.js";
import "../../../icons/set/monitoring.js";
import "../../../icons/set/visibility.js";
// end of icons
/*
 * The content of the Launch example: the landing page of a developer platform that does not exist.
 * The people and the companies are invented. The product preview is made of library parts, not a picture.
 */

export const navigation = ["Product", "Docs", "Pricing", "Customers", "Changelog"];

export const proof = [
  ["check", "Free for teams of five"],
  ["credit-card", "No credit card"],
  ["schedule", "Live in five minutes"],
] as const;

/** The services of the project in the product preview. */
export const services = [
  { name: "api", region: "eu-west", state: "Live", tone: "success", p95: 42 },
  { name: "web", region: "eu-west", state: "Live", tone: "success", p95: 61 },
  { name: "worker", region: "us-east", state: "Building", tone: "info", p95: 0 },
  { name: "search", region: "ap-south", state: "Preview", tone: "attention", p95: 88 },
] as const;

/** Requests per minute of the last twelve hours, in the chart of the preview. */
export const traffic = [1.8, 1.6, 1.5, 1.7, 2.2, 2.9, 3.6, 4.1, 4.4, 4.2, 4.8, 5.3].map((k, i) => ({ hour: `${String(8 + i).padStart(2, "0")}:00`, requests: Math.round(k * 1000) }));

/** The customers on the logo wall: invented marks from the other examples. */
export const customers = ["Thimbleoak", "Acme", "Metrics", "Commons", "Paylark"] as const;

/** The platform in six cells. */
export const features = [
  { icon: "bolt", name: "Deploy on every push", text: "Driftdeck builds each commit, runs the checks and puts the change online in less than a minute." },
  { icon: "visibility", name: "A preview for each change", text: "Each pull request gets its own address, with its own database branch and its own secrets." },
  { icon: "history", name: "Roll back in one step", text: "Every release stays ready. Go back to the last good release while you look for the cause." },
  { icon: "language", name: "Run in 18 regions", text: "Put each service near its users. The platform moves the traffic when a region fails." },
  { icon: "key", name: "Secrets per environment", text: "The platform encrypts every key and never writes it to a log. The audit log shows each read." },
  { icon: "monitoring", name: "Metrics beside each release", text: "Latency, errors and traffic stand next to the release that changed them." },
];

/** The configuration file of a project, in the code band. */
export const config = `# example.yaml
project: storefront
region: eu-west

services:
  api:
    build: ./api
    scale: { min: 2, max: 12 }
    health: /healthz
  web:
    build: ./web
    routes: ["/*"]

previews:
  pull_requests: true
  database: branch`;

/** The output of a deploy, in the code band. */
export const terminal = `$ example deploy
Building api … done in 18 s
Building web … done in 24 s
Running 412 checks … passed
Live at https://storefront.example.com`;

/** The points beside the code. */
export const configPoints = [
  ["check", "One file for builds, routes, scaling and previews"],
  ["check", "Review a change of the platform like a change of the code"],
  ["check", "The same file for every environment"],
] as const;

export const stats = [
  { value: 2_400_000_000, label: "requests each day", notation: "compact" },
  { value: 0.9999, label: "uptime in the last 12 months", format: { style: "percent", maximumFractionDigits: 2 } },
  { value: 42, label: "seconds from a push to production, on average" },
  { value: 18, label: "regions on four continents" },
] as const;

export const testimonial = {
  name: "Alex Rivera",
  byline: "Head of Platform, Tallpine Labs",
  quote: "We moved 40 services in one quarter. Our engineers now ship several times a day, and nobody waits for a deploy window.",
};

export const footerLinks = [
  { label: "Product", links: ["Deploys", "Previews", "Regions", "Secrets", "Metrics"] },
  { label: "Developers", links: ["Docs", "Command line", "API reference", "Status"] },
  { label: "Company", links: ["About", "Customers", "Careers", "Contact"] },
];
