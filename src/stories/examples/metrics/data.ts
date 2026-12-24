// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/compare.js";
import "../../../icons/set/error.js";
import "../../../icons/set/external.js";
import "../../../icons/set/forum.js";
import "../../../icons/set/group.js";
import "../../../icons/set/link.js";
import "../../../icons/set/mail.js";
import "../../../icons/set/payments.js";
import "../../../icons/set/schedule.js";
import "../../../icons/set/search.js";
import "../../../icons/set/trending-down.js";
import "../../../icons/set/trending-up.js";
import "../../../icons/set/tune.js";
// end of icons
// Sample data for the Metrics example. All names and numbers are invented.

/** Deterministic pseudo-random numbers, so the screenshots stay stable. */
export function seeded(seed: number) {
  let x = seed;
  return () => (x = (x * 9301 + 49297) % 233280) / 233280;
}

const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);

/* ---------------------------------------------------------------- period */

/** The period of every screen: 30 days. */
export const period = { start: "2026-10-23", end: "2026-11-21", days: 30 };
export const site = "example.com";
export const sites = ["example.com", "docs.example.com", "status.example.com"];

const day = (i: number) => new Date(2026, 9, 23 + i);

/** A daily series with a trend, noise and a dip at the weekend. */
function daily(start: number, drift: number, noise: number, seed: number) {
  const next = seeded(seed);
  let v = start;
  return Array.from({ length: period.days }, (_, i) => {
    v = Math.max(0, v + drift + (next() - 0.5) * noise);
    const weekend = [0, 6].includes(day(i).getDay());
    return Math.round(v * (weekend ? 0.74 : 1));
  });
}

const visitors = daily(11_600, 110, 1_500, 7);
const previous = daily(10_700, 40, 1_400, 13);

/** Visitors per day, this period and the one before. */
export const traffic = visitors.map((v, i) => ({ date: day(i), visitors: v, previous: previous[i] }));
export const trafficSeries = [{ key: "visitors", label: "Current" }, { key: "previous", label: "Previous", color: "var(--bk-chart-other)" }];
export const visitorGoal = 14_000;

/* ---------------------------------------------------------------- KPIs */

const total = sum(visitors);
/** The mean of each 7 days: a trend without the dip of the weekend. */
const smooth = (list: number[]) => list.slice(6).map((_, i) => Math.round(sum(list.slice(i, i + 7)) / 7));
const percent = { style: "percent", maximumFractionDigits: 1 } as const;
const points = { maximumFractionDigits: 1 } as const;

export interface Kpi {
  label: string;
  value: number;
  unit?: string;
  valueFormat?: Intl.NumberFormatOptions;
  delta: number;
  deltaFormat: Intl.NumberFormatOptions;
  deltaLabel: string;
  inverted?: boolean;
  trend: number[];
}

export const kpis: Kpi[] = [
  { label: "Visitors", value: total, delta: total / sum(previous) - 1, deltaFormat: percent, deltaLabel: "vs prior period", trend: smooth(visitors) },
  { label: "Page views", value: Math.round(total * 3.14), valueFormat: { notation: "compact", maximumFractionDigits: 2 }, delta: 0.051, deltaFormat: percent, deltaLabel: "vs prior period", trend: smooth(daily(36_000, 260, 5_200, 29)) },
  { label: "Sign-ups", value: 2650, delta: 0.123, deltaFormat: percent, deltaLabel: "vs prior period", trend: smooth(daily(74, 1.1, 22, 41)) },
  { label: "Conversion rate", value: 3.4, unit: "%", delta: 0.3, deltaFormat: points, deltaLabel: "pts", trend: [3.0, 3.1, 3.0, 3.2, 3.1, 3.3, 3.2, 3.3, 3.5, 3.4, 3.4] },
  { label: "Bounce rate", value: 41.8, unit: "%", delta: -2.1, deltaFormat: points, deltaLabel: "pts", inverted: true, trend: [44.2, 43.9, 44.0, 43.1, 43.4, 42.6, 42.9, 42.2, 42.0, 41.6, 41.8] },
  { label: "Load time, p75", value: 1.9, unit: "s", delta: 0.2, deltaFormat: { style: "unit", unit: "second", unitDisplay: "narrow", maximumFractionDigits: 1 }, deltaLabel: "slower", inverted: true, trend: [1.6, 1.7, 1.6, 1.7, 1.7, 1.8, 1.7, 1.8, 1.9, 1.8, 1.9] },
];

/* ---------------------------------------------------------------- shares */

const desktop = Math.round(total * 0.582), tablet = Math.round(total * 0.067);
export const devices = [{ label: "Desktop", value: desktop }, { label: "Mobile", value: total - desktop - tablet }, { label: "Tablet", value: tablet }];
const returning = Math.round(total * 0.37);
export const loyalty = [{ label: "New", value: total - returning }, { label: "Returning", value: returning }];
const europe = Math.round(total * 0.44), america = Math.round(total * 0.31), asia = Math.round(total * 0.17);
export const regions = [{ label: "Europe", value: europe }, { label: "North America", value: america }, { label: "Asia Pacific", value: asia }, { label: "Other", value: total - europe - america - asia }];

/** Sign-ups per week and plan. The columns add up to the sign-ups of the period. */
export const signups = [
  { week: "Oct 19", free: 198, team: 58, business: 20 },
  { week: "Oct 26", free: 402, team: 121, business: 44 },
  { week: "Nov 2", free: 418, team: 133, business: 47 },
  { week: "Nov 9", free: 431, team: 142, business: 55 },
  { week: "Nov 16", free: 396, team: 134, business: 51 },
];
export const planSeries = [{ key: "free", label: "Free" }, { key: "team", label: "Team" }, { key: "business", label: "Business" }];

export const topPages = [
  { label: "/", description: "Home", value: 86_420, href: "#" },
  { label: "/pricing", description: "Plans and prices", value: 61_870, href: "#" },
  { label: "/docs/start", description: "Getting started", value: 48_310, href: "#" },
  { label: "/blog/release-notes", description: "Release notes", value: 29_940, href: "#" },
  { label: "/docs/api", description: "API reference", value: 24_180, href: "#" },
  { label: "/signup", description: "Create an account", value: 19_650, href: "#" },
];

export const sources = [
  { label: "Organic search", description: "Search engines", value: 152_300, icon: "search" },
  { label: "Direct", description: "Typed or bookmarked", value: 98_700, icon: "link" },
  { label: "Referral", description: "Links on other sites", value: 61_200, icon: "external" },
  { label: "Email", description: "Newsletter and product mail", value: 38_400, icon: "mail" },
  { label: "Paid", description: "Campaigns", value: 21_900, icon: "payments" },
  { label: "Social", description: "Posts and shares", value: 11_700, icon: "forum" },
];

/** Page loads by load time, in bins of 0.5 s. */
export const loadTimes = [1840, 6210, 9880, 8120, 5290, 3140, 1760, 980, 540, 310, 180, 90]
  .map((count, i) => ({ from: i * 0.5, to: (i + 1) * 0.5, count }));

/* ---------------------------------------------------------------- report */

export const owners = ["Alex Rivera", "Mina Okafor", "Jonas Lindqvist", "Priya Raman", "Sam Whitfield", "Noor Haddad"];
export const sections = [["docs", "Docs"], ["blog", "Blog"], ["product", "Product"], ["marketing", "Marketing"]] as const;
export type Section = (typeof sections)[number][0];
export type Status = "healthy" | "slow" | "errors";
export const statuses = { healthy: ["Healthy", "success"], slow: ["Slow", "warning"], errors: ["Errors", "danger"] } as const;

export interface PageRow {
  path: string;
  title: string;
  section: Section;
  owner: string;
  views: number;
  visitors: number;
  bounce: number;
  /** Load time (p75) in seconds. */
  load: number;
  status: Status;
  trend: number[];
}

const slugs: Record<Section, string[]> = {
  docs: ["start", "install", "api", "api/auth", "api/events", "api/reports", "guides/funnels", "guides/goals", "guides/segments", "guides/alerts", "guides/export",
    "guides/teams", "sdk/web", "sdk/server", "sdk/mobile", "privacy-mode", "sampling", "limits", "webhooks", "sso", "roles", "billing", "migration", "changelog",
    "troubleshooting", "glossary", "consent", "filters", "dashboards", "annotations"],
  blog: ["release-notes", "faster-reports", "how-we-count-visitors", "funnels-explained", "goals-that-work", "a-year-in-numbers", "reading-a-histogram",
    "privacy-by-default", "what-is-a-session", "alerts-without-noise", "team-dashboards", "sampling-or-not", "from-clicks-to-revenue", "the-bounce-rate-myth",
    "weekly-digest", "better-load-times", "cohorts-for-beginners", "open-roadmap"],
  product: ["features", "features/funnels", "features/alerts", "features/reports", "features/segments", "integrations", "security", "compare", "customers",
    "tour", "roadmap", "status", "mobile", "exports"],
  marketing: ["", "pricing", "signup", "contact", "about", "careers", "partners", "newsletter", "webinars", "legal/terms"],
};
const prefix: Record<Section, string> = { docs: "/docs/", blog: "/blog/", product: "/product/", marketing: "/" };
const titled = (slug: string) => {
  const words = (slug.split("/").pop() || "home").replace(/-/g, " ");
  return words[0].toUpperCase() + words.slice(1);
};

/** Every page of the site, with invented traffic. */
export const pages: PageRow[] = (() => {
  const next = seeded(101);
  return sections.flatMap(([section]) => slugs[section].map((slug, i) => {
    const views = Math.round((section === "marketing" ? 62_000 : section === "docs" ? 38_000 : 21_000) / (1 + i * 0.55) * (0.7 + next() * 0.6));
    const load = +(0.9 + next() * 1.4 + (next() > 0.86 ? 1.3 : 0)).toFixed(1);
    const status: Status = next() > 0.93 ? "errors" : load > 2.5 ? "slow" : "healthy";
    let v = views / period.days;
    const trend = Array.from({ length: 14 }, () => Math.round((v = Math.max(1, v * (0.9 + next() * 0.22)))));
    return {
      path: prefix[section] + slug, title: titled(slug), section, owner: owners[Math.floor(next() * owners.length)],
      views, visitors: Math.round(views * (0.58 + next() * 0.2)), bounce: +(0.24 + next() * 0.42).toFixed(3), load, status, trend,
    };
  }));
})();

/** What happened to a page: the history in the details drawer. */
export const pageHistory = [
  { heading: "Load time is normal again", description: "The alert closed after 42 minutes.", time: "2026-11-20T10:24", tone: "success" },
  { heading: "Alert: slow page loads", description: "p75 was 3.1 s for 15 minutes.", time: "2026-11-20T09:42", tone: "warning" },
  { heading: "New version deployed", description: "Release 4.18 by Jonas Lindqvist.", time: "2026-11-18T16:05", tone: "neutral" },
  { heading: "Title changed", description: "Edited by Mina Okafor.", time: "2026-11-11T11:30", tone: "neutral" },
  { heading: "First seen", description: "The page got its first view.", time: "2026-03-02T08:12", tone: "neutral" },
] as const;

/* ---------------------------------------------------------------- funnel, segments, retention */

export const funnel = [
  { step: "Visited the site", people: 48_200 },
  { step: "Viewed pricing", people: 18_400 },
  { step: "Started sign-up", people: 6_900 },
  { step: "Verified email", people: 4_100 },
  { step: "Activated", people: 2_650 },
];

/** Where the people of a step come from, by device. */
export const funnelDevices = [
  { label: "Viewed pricing", parts: [11_400, 5_900, 1_100] },
  { label: "Started sign-up", parts: [4_700, 1_800, 400] },
  { label: "Verified email", parts: [2_900, 1_000, 200] },
  { label: "Activated", parts: [1_960, 580, 110] },
];
export const deviceNames = ["Desktop", "Mobile", "Tablet"];

export const goals = [
  { label: "Sign-ups this month", value: 2650, max: 3000, note: "2,650 of 3,000" },
  { label: "Activated teams", value: 412, max: 500, note: "412 of 500" },
  { label: "Trial to paid", value: 188, max: 400, note: "188 of 400" },
];

export const planVisitors = [
  { plan: "Free", visitors: 22_840 },
  { plan: "Team", visitors: 11_260 },
  { plan: "Business", visitors: 5_930 },
  { plan: "No account", visitors: 8_170 },
];

/** Plan mix of the active accounts in each region. */
export const regionPlans = [
  { label: "Europe", parts: [1_840, 720, 310] },
  { label: "North America", parts: [1_520, 810, 420] },
  { label: "Asia Pacific", parts: [960, 280, 90] },
  { label: "Latin America", parts: [540, 120, 30] },
];
export const planNames = ["Free", "Team", "Business"];

export const engagement = [
  { label: "Free", value: 21, note: "4,796 of 22,840 accounts" },
  { label: "Team", value: 47, note: "5,292 of 11,260 accounts" },
  { label: "Business", value: 68, note: "4,032 of 5,930 accounts" },
];

export const onboarding = [
  { label: "Installed the snippet", value: 86, note: "2,279 of 2,650 accounts" },
  { label: "Invited a team member", value: 54, note: "1,431 accounts" },
  { label: "Created a first report", value: 39, note: "1,034 accounts" },
];

export const retention = [
  { week: "Week 1", share: 62 },
  { week: "Week 2", share: 48 },
  { week: "Week 4", share: 37 },
  { week: "Week 8", share: 29 },
  { week: "Week 12", share: 24 },
];

/** The accounts of a cohort today. */
export const cohorts = [
  { label: "July", parts: [330, 110, 330] },
  { label: "August", parts: [410, 130, 290] },
  { label: "September", parts: [520, 160, 240] },
  { label: "October", parts: [690, 170, 150] },
  { label: "November", parts: [540, 90, 40] },
];
export const cohortNames = ["Active", "At risk", "Churned"];
/** The parts of a cohort are states: they take the status colours. */
export const cohortColors = ["var(--bk-success-solid)", "var(--bk-warning-solid)", "var(--bk-danger-solid)"];

/** The numbers under the ranked bars of each view. */
export const funnelStats = [{ label: "Overall conversion", value: 5.5, unit: "%" }, { label: "Time to activate", value: 2.4, unit: "days" }, { label: "People lost", value: 45_550 }];
export const segmentStats = [{ label: "With an account", value: 40_030 }, { label: "On a paid plan", value: 35.7, unit: "%" }, { label: "Visits per visitor", value: 3.1 }];
export const retentionStats = [{ label: "Accounts in the cohorts", value: 4_200 }, { label: "Half of them leave after", value: 1.8, unit: "weeks" }, { label: "Active after 12 weeks", value: 24, unit: "%" }];

export const planRetention = [
  { label: "Free", value: 18, note: "Target 25%" },
  { label: "Team", value: 44, note: "Target 40%" },
  { label: "Business", value: 63, note: "Target 60%" },
];

export const winback = [
  { label: "Reminder mail sent", value: 100, note: "1,240 of 1,240 accounts" },
  { label: "Opened", value: 46, note: "570 accounts" },
  { label: "Came back", value: 12, note: "149 accounts" },
];

/* ---------------------------------------------------------------- alerts */

export interface Threshold {
  id: string;
  /** An alert sends a message. A goal shows as a line in the charts. */
  group: "alert" | "goal";
  icon: string;
  label: string;
  description: string;
  control: "number" | "slider" | "range";
  value: number;
  /** End of the range (`control: "range"`). */
  end?: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  on: boolean;
  fired?: boolean;
}

export const thresholds: Threshold[] = [
  { id: "load", group: "alert", icon: "schedule", label: "Load time", description: "The p75 load time of a page is above the limit for 15 minutes.", control: "number", value: 2.5, min: 0.5, max: 10, step: 0.1, suffix: "s", on: true, fired: true },
  { id: "errors", group: "alert", icon: "error", label: "Error rate", description: "The share of page views with a script error is above the limit.", control: "number", value: 2, min: 0, max: 100, step: 0.5, suffix: "%", on: true },
  { id: "drop", group: "alert", icon: "trending-down", label: "Traffic drop", description: "The visitors of an hour fall below this share of the weekly average.", control: "slider", value: 60, min: 0, max: 100, step: 5, suffix: "%", on: true },
  { id: "conversion", group: "alert", icon: "tune", label: "Conversion range", description: "The conversion rate of a day leaves this range.", control: "range", value: 2, end: 6, min: 0, max: 10, step: 0.5, suffix: "%", on: false },
  { id: "visitors", group: "goal", icon: "group", label: "Visitors per day", description: "The goal line of the visitors chart on the overview.", control: "number", value: 14_000, min: 0, max: 100_000, step: 500, suffix: "", on: true },
  { id: "signups", group: "goal", icon: "trending-up", label: "Sign-ups per month", description: "The goal of the month on the funnels page.", control: "number", value: 3_000, min: 0, max: 100_000, step: 100, suffix: "", on: true },
];

export const recipients = [
  { name: "Mina Okafor", role: "Owner of /docs", on: true },
  { name: "Jonas Lindqvist", role: "On call this week", on: true },
  { name: "Priya Raman", role: "Product", on: false },
  { name: "Sam Whitfield", role: "Marketing", on: false },
];

export const fired = [
  { heading: "Slow page loads", description: "/docs/api, p75 is 3.1 s", time: "2026-11-22T09:42", tone: "danger" },
  { heading: "High error rate", description: "/signup, closed after 8 minutes", time: "2026-11-19T14:10", tone: "neutral" },
  { heading: "Traffic drop", description: "example.com, closed after 1 hour", time: "2026-11-14T03:25", tone: "neutral" },
] as const;

/* ---------------------------------------------------------------- intervals */

export type Interval = "day" | "week" | "month";
type TrafficRow = (typeof traffic)[number];

/** The visitors per day, or the average of a day in each week or month. */
export function trafficBy(interval: Interval): { date: Date | string; visitors: number; previous: number }[] {
  if (interval === "day") return traffic;
  const name = new Intl.DateTimeFormat("en", interval === "week" ? { month: "short", day: "numeric" } : { month: "long" });
  const groups = new Map<string, TrafficRow[]>();
  for (const row of traffic) {
    // A week starts on Monday.
    const first = new Date(row.date);
    if (interval === "week") first.setDate(first.getDate() - ((first.getDay() + 6) % 7));
    const key = name.format(first);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  const mean = (rows: TrafficRow[], key: "visitors" | "previous") => Math.round(sum(rows.map((r) => r[key])) / rows.length);
  return [...groups].map(([date, rows]) => ({ date, visitors: mean(rows, "visitors"), previous: mean(rows, "previous") }));
}
