import { unsafeHTML } from "lit/directives/unsafe-html.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/bar-chart.js";
import "../../../icons/set/bolt.js";
import "../../../icons/set/calendar.js";
import "../../../icons/set/credit-card.js";
import "../../../icons/set/group.js";
import "../../../icons/set/lock.js";
import "../../../icons/set/receipt.js";
import "../../../icons/set/savings.js";
import "../../../icons/set/shield.js";
import "../../../icons/set/task-alt.js";
// end of icons

/*
 * The content of the Marketing example: the product page of a payroll service that does not exist.
 * The pictures are inline SVGs in the colours of the theme and the palette. The example needs no files.
 */

export type Scene = "dashboard" | "payslip" | "calendar" | "growth" | "globe" | "phone" | "shield" | "guide";

/** The colours of a picture: derived tokens, so the picture follows the theme and the palette. */
const wall = "var(--bk-accent-soft)";
const paper = "var(--bk-layer-raised-bg)";
const line = "var(--bk-line)";
const ink = "var(--bk-text-muted)";
const accent = "var(--bk-accent-solid)";
const second = "var(--bk-accent-2-solid)";

/** A rounded bar of text in a picture. */
const bar = (x: number, y: number, w: number, fill = ink, o = 0.35) => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="${fill}" opacity="${o}"/>`;

/** A sheet of paper: a raised panel with a hairline. */
const sheet = (x: number, y: number, w: number, h: number, r = 12) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${paper}" stroke="${line}" stroke-width="1.5"/>`;

/** The objects of each scene in a box of 400 × 300. */
const scenes: Record<Scene, () => string> = {
  dashboard: () => `${sheet(40, 30, 320, 240)}
    ${[58, 70, 82].map((x) => `<circle cx="${x}" cy="48" r="3.5" fill="${line}"/>`).join("")}
    <rect x="40" y="62" width="320" height="1.5" fill="${line}"/>
    ${bar(54, 80, 40, accent, 1)}${[98, 116, 134, 152].map((y) => bar(54, y, 42)).join("")}
    ${[0, 1, 2].map((i) => `<rect x="${120 + i * 78}" y="78" width="68" height="46" rx="8" fill="none" stroke="${line}" stroke-width="1.5"/>
      ${bar(130 + i * 78, 90, 30)}<rect x="${130 + i * 78}" y="104" width="${36 - i * 6}" height="10" rx="3" fill="${i === 0 ? accent : ink}" opacity="${i === 0 ? 1 : 0.6}"/>`).join("")}
    <rect x="120" y="248" width="224" height="1.5" fill="${line}"/>
    ${[52, 70, 60, 84, 76, 96, 90, 108].map((h, i) => `<rect x="${128 + i * 27}" y="${248 - h}" width="15" height="${h}" rx="3" fill="${i === 7 ? second : accent}" opacity="${i === 7 ? 1 : 0.85}"/>`).join("")}`,
  payslip: () => `${sheet(110, 26, 170, 248, 10)}
    <rect x="128" y="46" width="56" height="12" rx="3" fill="${accent}"/>${bar(128, 68, 90)}
    ${[96, 114, 132, 150, 168].map((y, i) => `${bar(128, y, 70 - (i % 2) * 18)}${bar(222, y, 40)}`).join("")}
    <rect x="128" y="190" width="134" height="1.5" fill="${line}"/>
    <rect x="128" y="204" width="134" height="40" rx="8" fill="${wall}"/>${bar(140, 221, 40, ink, 0.6)}
    <rect x="208" y="216" width="42" height="16" rx="4" fill="${accent}"/>
    <circle cx="300" cy="220" r="30" fill="${second}"/><circle cx="300" cy="220" r="20" fill="none" stroke="${paper}" stroke-width="3" opacity=".7"/>`,
  calendar: () => `${sheet(70, 34, 260, 232)}
    <rect x="70" y="34" width="260" height="40" rx="12" fill="${accent}"/><rect x="70" y="60" width="260" height="14" fill="${accent}"/>
    ${bar(88, 51, 70, paper, 0.9)}
    ${Array.from({ length: 35 }, (_, i) => {
      const x = 86 + (i % 7) * 34, y = 88 + Math.floor(i / 7) * 34;
      const off = [9, 10, 11, 12].includes(i), holiday = i === 24, today = i === 17;
      const fill = off ? accent : holiday ? second : today ? wall : "none";
      return `<rect x="${x}" y="${y}" width="26" height="26" rx="6" fill="${fill}" stroke="${off || holiday ? "none" : line}" stroke-width="1.5" opacity="${off ? 0.85 : 1}"/>`;
    }).join("")}`,
  growth: () => `${sheet(40, 40, 320, 220)}
    ${bar(60, 62, 80, ink, 0.5)}<rect x="60" y="76" width="56" height="14" rx="4" fill="${accent}"/>
    ${[130, 170, 210].map((y) => `<rect x="60" y="${y}" width="280" height="1" fill="${line}"/>`).join("")}
    <path d="M60 236 L110 214 L160 220 L210 188 L260 176 L310 140 L340 128 L340 240 L60 240 Z" fill="${accent}" opacity=".16"/>
    <path d="M60 236 L110 214 L160 220 L210 188 L260 176 L310 140 L340 128" fill="none" stroke="${accent}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="340" cy="128" r="7" fill="${second}"/>`,
  globe: () => `<circle cx="200" cy="150" r="112" fill="${paper}" stroke="${line}" stroke-width="1.5"/>
    ${[40, 80].map((rx) => `<ellipse cx="200" cy="150" rx="${rx}" ry="112" fill="none" stroke="${line}" stroke-width="1.5"/>`).join("")}
    ${[-56, 0, 56].map((d) => `<ellipse cx="200" cy="${150 + d}" rx="${Math.sqrt(112 * 112 - d * d)}" ry="8" fill="none" stroke="${line}" stroke-width="1.5"/>`).join("")}
    ${[[150, 96, accent], [248, 118, second], [176, 186, accent], [262, 200, accent], [118, 160, second]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/><circle cx="${x}" cy="${y}" r="3.5" fill="${paper}"/>`).join("")}`,
  phone: () => `${sheet(140, 18, 120, 264, 22)}
    <rect x="182" y="30" width="36" height="6" rx="3" fill="${line}"/>
    <circle cx="200" cy="74" r="18" fill="${wall}"/><circle cx="200" cy="70" r="7" fill="${accent}"/><path d="M188 86 Q200 74 212 86 Z" fill="${accent}"/>
    ${bar(172, 102, 56, ink, 0.5)}
    ${[124, 162, 200].map((y, i) => `<rect x="154" y="${y}" width="92" height="30" rx="8" fill="none" stroke="${line}" stroke-width="1.5"/>
      <rect x="162" y="${y + 9}" width="12" height="12" rx="3" fill="${i === 0 ? second : accent}"/>${bar(182, y + 12, 50)}`).join("")}
    <rect x="154" y="242" width="92" height="24" rx="12" fill="${accent}"/>`,
  shield: () => `<path d="M200 34 L286 66 V146 C286 206 246 244 200 266 C154 244 114 206 114 146 V66 Z" fill="${paper}" stroke="${line}" stroke-width="1.5"/>
    <path d="M200 62 L262 86 V146 C262 190 234 220 200 238 Z" fill="${wall}"/>
    <path d="M166 150 L192 176 L238 124" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="300" cy="230" r="14" fill="${second}"/>`,
  guide: () => `<g transform="rotate(-6 200 150)">${sheet(116, 40, 150, 210, 8)}</g>${sheet(140, 40, 150, 210, 8)}
    <rect x="156" y="60" width="70" height="40" rx="6" fill="${accent}"/>
    ${[116, 130, 144, 172, 186, 200].map((y, i) => bar(156, y, i % 3 === 2 ? 70 : 118)).join("")}
    <rect x="156" y="222" width="40" height="12" rx="6" fill="${second}"/>`,
};

/**
 * A picture of the product: objects on a soft wall in the accent, as an inline SVG. The colours are
 * derived tokens, so the picture follows the theme and the palette. In a box of another ratio it
 * covers the box like an image with `object-fit: cover`.
 */
export function scene(kind: Scene, slot?: string) {
  const svg = `<svg ${slot ? `slot="${slot}"` : ""} viewBox="0 0 400 300" width="800" height="600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="300" fill="${wall}"/>${scenes[kind]()}
  </svg>`;
  // A presentation attribute cannot read a custom property: the colours become style properties.
  return unsafeHTML(svg.replace(/(fill|stroke)="(var\([^"]*\))"/g, 'style="$1: $2"'));
}

export const navigation = ["Product", "Pricing", "Customers", "Resources", "Company"];

export const proof = [
  ["check", "Free for 30 days"],
  ["credit-card", "No credit card"],
  ["lock", "Data stays in the EU"],
] as const;

/** Why teams switch: three features stacked beside the introduction. */
export const reasons = [
  { icon: "bolt", name: "A pay run in minutes", text: "Hours, overtime and time off come in from the time sheets. You check the totals and approve the run." },
  { icon: "receipt", name: "Taxes filed for you", text: "Paylark calculates the taxes and the contributions, files the reports and pays the offices on time." },
  { icon: "group", name: "One record for each employee", text: "Contracts, bank details and documents stay in one place. A change applies from the next pay run." },
];

/** Everything around the pay run: a row of features. */
export const features = [
  { icon: "calendar", name: "Time off", text: "Employees ask for leave in the app. The approved days go into the next pay run." },
  { icon: "credit-card", name: "Expenses", text: "Photograph a receipt. After the approval, the amount goes out with the pay." },
  { icon: "savings", name: "Benefits", text: "Pensions, health plans and allowances, each with its own rules and limits." },
  { icon: "bar-chart", name: "Reports", text: "The cost of the team per month, per department and per country, ready to export." },
  { icon: "task-alt", name: "Approvals", text: "Each pay run waits for the approval of the people that you name." },
  { icon: "lock", name: "Access control", text: "Each role sees only the data that it needs. Every change goes into the log." },
];

/** The rows of picture and text. */
export const rows: { scene: Scene; eyebrow: string; name: string; text: string; link: string }[] = [
  { scene: "globe", eyebrow: "Global teams", name: "Pay people in more than 40 countries", text: "Each country has its own rules for taxes, holidays and payslips. Paylark knows them and keeps them up to date.", link: "See the countries" },
  { scene: "phone", eyebrow: "Employee app", name: "Payslips and time off in one app", text: "Employees find their payslips, ask for time off and update their bank details. You get fewer questions by mail.", link: "Explore the app" },
  { scene: "shield", eyebrow: "Security", name: "Ready for every audit", text: "Each change has a name and a time. Export the log of a year with one click when the auditors ask for it.", link: "Read about security" },
];

export const plans = ["Starter", "Team", "Business"];
export const recommended = "Team";
export const prices = ["$6", "$9", "$14"];

/** The comparison of the plans: "yes" and "no" show as marks. */
export const comparison: [string, string, string, string][] = [
  ["Employees", "Up to 10", "Up to 250", "Unlimited"],
  ["Pay runs per month", "1", "Unlimited", "Unlimited"],
  ["Tax reports", "yes", "yes", "yes"],
  ["Employee app", "yes", "yes", "yes"],
  ["Time off and expenses", "no", "yes", "yes"],
  ["Several countries", "no", "no", "yes"],
  ["Approval steps", "no", "yes", "yes"],
  ["Audit log", "no", "no", "yes"],
  ["Personal support", "no", "yes", "yes"],
];

export const resources: { scene: Scene; kind: string; name: string; text: string }[] = [
  { scene: "guide", kind: "Guide", name: "Your first pay run", text: "Import the team from a spreadsheet and run the first payroll in one afternoon." },
  { scene: "calendar", kind: "Template", name: "A time off policy", text: "A policy for leave and holidays that you can change and share with the team." },
  { scene: "payslip", kind: "Guide", name: "Read a payslip", text: "What each line of a payslip means, for you and for your employees." },
  { scene: "growth", kind: "Report", name: "The cost of payroll", text: "How much time and money teams of 20 to 200 people spend on each pay run." },
  { scene: "globe", kind: "Guide", name: "Hire in a new country", text: "The steps from the first contract to the first payslip abroad." },
  { scene: "shield", kind: "Checklist", name: "Prepare for an audit", text: "The documents that auditors ask for, and where you find them." },
];

export const faq: [string, string][] = [
  ["How long does the move from another provider take?", "Most teams run their first pay run within two weeks. You import the employees from a spreadsheet, and the team helps you check the first run."],
  ["Can I try Paylark before I pay?", "Yes. The trial runs for 30 days with all the features of the Team plan. You do not need a credit card."],
  ["Who approves a pay run?", "You name the approvers. A pay run goes out only after each of them approves it."],
  ["Where do you keep the data?", "The data stays in data centres in the EU. The service encrypts it at rest and in transit."],
  ["Can I change the plan later?", "Yes. A change applies from the next month, and the price changes with it."],
];

export const footerLinks = [
  { label: "Product", links: ["Payroll", "Time off", "Expenses", "Benefits", "Employee app"] },
  { label: "Resources", links: ["Guides", "Templates", "Reports", "Help centre"] },
  { label: "Company", links: ["About", "Customers", "Careers", "Contact"] },
];
