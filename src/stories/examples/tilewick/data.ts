import { html, type TemplateResult } from "lit";
import "../../../components/bk-chart-sparkline.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-meter.js";
import "../../../components/bk-stat.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/calendar.js";
import "../../../icons/set/description.js";
import "../../../icons/set/warning.js";
// end of icons

/** An installed app: what it does now, whether the screen shows it, its memory in kB, and its tile. */
export interface App {
  id: string; name: string; icon: string; now: string; shown: boolean; version: string; memory: number; access: string;
  /** A state that needs the user: the tone, a word for it, and what happened. */
  state?: ["warning" | "danger", string, string];
  sources: [name: string, address: string][];
  tile: () => TemplateResult;
}

export const APPS: App[] = [
  { id: "paylark", name: "Paylark", icon: "demo-paylark", now: "The next pay run is on 28 May", shown: true, version: "1.4", memory: 42, access: "Network",
    sources: [["Head office", "192.0.2.10"], ["Branch north", "192.0.2.24"]],
    tile: () => html`<bk-stat label="Next pay run" value="16" unit="days" note="Thursday, 28 May">
      <bk-meter slot="chart" aria-label="Time that is over" tone="accent" max="100" value="48"></bk-meter></bk-stat>` },
  { id: "tallyway", name: "Tallyway", icon: "demo-tallyway", now: "12 invoices are open, 2 are late", shown: true, version: "1.1", memory: 58, access: "Network",
    sources: [["Invoices", "192.0.2.31"], ["Payments", "192.0.2.32"]],
    tile: () => html`<bk-stat label="Open invoices" value="12" note="2 are late">
      <bk-chart-sparkline slot="chart" decorative .values=${[18, 17, 19, 16, 15, 17, 14, 13, 14, 12, 13, 12]}></bk-chart-sparkline></bk-stat>` },
  { id: "noonpetal", name: "Noonpetal", icon: "demo-noonpetal", now: "The sign-in is no longer valid", shown: true, version: "2.0", memory: 64, access: "Network",
    state: ["danger", "Error", "Noonpetal refused the sign-in. Enter the password again."],
    sources: [["Team calendar", "192.0.2.42"], ["Rooms", "192.0.2.41"]],
    tile: () => html`<bk-item-group label="Today" divided>
      <bk-item icon="calendar" description="09:30, room 2">Planning</bk-item>
      <bk-item icon="calendar" description="14:00, room 1">Design review</bk-item></bk-item-group>` },
  { id: "inkwhistle", name: "Inkwhistle", icon: "demo-inkwhistle", now: "148 documents, 3 are new", shown: false, version: "1.8", memory: 18, access: "Network",
    sources: [["Shared folder", "files.example.com/shared"], ["Scans", "files.example.com/scans"]],
    tile: () => html`<bk-item-group label="New documents" divided>
      <bk-item icon="description" description="Today, 10:12">Offer for the workshop</bk-item>
      <bk-item icon="description" description="Yesterday">Floor plan</bk-item></bk-item-group>` },
  { id: "bramblecart", name: "Bramblecart", icon: "demo-bramblecart", now: "No value for 10 minutes", shown: true, version: "1.3", memory: 24, access: "Network",
    state: ["warning", "Waiting", "Bramblecart has sent no value for 10 minutes. The screen shows the last one."],
    sources: [["Shop", "192.0.2.50"], ["Stock", "192.0.2.51"]],
    tile: () => html`<bk-stat label="Orders today" value="37" note="10 minutes ago">
      <bk-chart-sparkline slot="chart" variant="bar" decorative .values=${[2, 4, 3, 6, 5, 8, 4, 3, 2]}></bk-chart-sparkline></bk-stat>` },
];
