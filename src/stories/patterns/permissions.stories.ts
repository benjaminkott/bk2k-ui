import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import type { ChartTrackerItem } from "../../components/bk-chart-tracker.js";
import "../../components/bk-alert.js";
import "../../components/bk-avatar.js";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chart-tracker.js";
import "../../components/bk-checkbox.js";
import "../../components/bk-chip.js";
import "../../components/bk-cluster.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-input-search.js";
import "../../components/bk-input-text.js";
import "../../components/bk-lines.js";
import "../../components/bk-page-header.js";
import "../../components/bk-pagination.js";
import "../../components/bk-select.js";
import "../../components/bk-stack.js";
import "../../components/bk-status-dot.js";
import "../../components/bk-table.js";
import "../../components/bk-text.js";
import "../../components/bk-time.js";
import "../../components/bk-timeline.js";
import "../../components/bk-timeline-item.js";

const meta = {
  title: "Patterns/Permissions",
  parameters: {
    stage: "full",
    docs: {
      description: {
        component: `Three pages of administration (BUILDING.md, "Roles, audit log and status").

- **Roles and permissions**: a \`bk-table\` with a role in each column and a permission in each row. A \`bk-checkbox\` with an \`aria-label\` that names the role and the permission is in each cell. The first column is \`data-pin="start"\`: it stays while the table scrolls sideways. A role that nobody can change (the owner) has disabled checkboxes.
- **Audit log**: the filters are above a \`bk-table\`. The table shows who did what, to what and when. Filters and search act on the rows, and the empty state tells the user to change them.
- **Status**: a \`bk-alert\` states the overall state. Each service is a row with a \`bk-status-dot\`, the status as text and its uptime as a \`bk-chart-tracker\`. Incidents are a \`bk-timeline\`.
- A status never relies on colour alone: the dot has a label, and the state is also text.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const ROLES = ["Owner", "Admin", "Editor", "Viewer"];
const PERMISSIONS: [string, [string, boolean[]][]][] = [
  ["Content", [["View pages", [true, true, true, true]], ["Edit pages", [true, true, true, false]], ["Publish pages", [true, true, false, false]], ["Delete pages", [true, true, false, false]]]],
  ["People", [["Invite members", [true, true, false, false]], ["Change roles", [true, true, false, false]], ["Remove members", [true, false, false, false]]]],
  ["Billing", [["View invoices", [true, true, false, false]], ["Change the plan", [true, false, false, false]]]],
];

/** A grid of roles and permissions. The owner cannot lose a permission, so its column is disabled. */
export const RolesMatrix: StoryObj = {
  name: "Roles matrix",
  render: () => html`<bk-stack>
    <bk-page-header heading="Roles and permissions" description="Choose what each role can do. A change applies to all members of the role.">
      <bk-button slot="actions" type="reset">Discard</bk-button>
      <bk-button slot="actions" variant="solid" tone="accent">Save changes</bk-button>
    </bk-page-header>
    <bk-table surface label="Permissions by role">
      <table>
        <thead><tr>
          <th scope="col" data-pin="start">Permission</th>
          ${ROLES.map((r) => html`<th scope="col" data-type="number">${r}</th>`)}
        </tr></thead>
        ${PERMISSIONS.map(([group, rows]) => html`<tbody>
          <tr><th scope="rowgroup" colspan="5" data-pin="start"><bk-text variant="eyebrow">${group}</bk-text></th></tr>
          ${rows.map(([name, allowed]) => html`<tr>
            <th scope="row" data-pin="start">${name}</th>
            ${ROLES.map((r, i) => html`<td data-type="number"><bk-checkbox aria-label=${`${r} can ${name.toLowerCase()}`} ?checked=${allowed[i]} ?disabled=${i === 0}></bk-checkbox></td>`)}
          </tr>`)}
        </tbody>`)}
      </table>
    </bk-table>
  </bk-stack>`,
};

interface Entry { time: string; actor: string; action: string; target: string; ip: string }
const ACTIONS: Record<string, "info" | "success" | "warning" | "danger"> = { Signed_in: "info", Created: "success", Changed: "warning", Deleted: "danger" };
const LOG: Entry[] = [
  { time: "2026-12-07T10:42:00Z", actor: "Alex Rivera", action: "Changed", target: "Role of Mia Chen: Editor to Admin", ip: "203.0.113.24" },
  { time: "2026-12-07T09:15:00Z", actor: "Sam Ortega", action: "Created", target: "Page Pricing", ip: "198.51.100.7" },
  { time: "2026-12-06T17:03:00Z", actor: "Mia Chen", action: "Deleted", target: "Page Old landing", ip: "203.0.113.58" },
  { time: "2026-12-06T14:30:00Z", actor: "Jo Winter", action: "Signed_in", target: "Web app", ip: "192.0.2.91" },
  { time: "2026-12-06T11:12:00Z", actor: "Alex Rivera", action: "Changed", target: "Plan: Team to Business", ip: "203.0.113.24" },
  { time: "2026-12-05T16:48:00Z", actor: "Sam Ortega", action: "Signed_in", target: "Web app", ip: "198.51.100.7" },
  { time: "2026-12-05T09:01:00Z", actor: "Jo Winter", action: "Created", target: "API key Reporting", ip: "192.0.2.91" },
];

/** Filter by search and by action. The table shows who, what and when; a filter that excludes everything shows an empty state. */
export const AuditLog: StoryObj = {
  name: "Audit log",
  render: () => {
    const root = document.createElement("div");
    let query = "";
    let action = "";
    const draw = () => {
      const rows = LOG.filter((e) => (!action || e.action === action) && `${e.actor} ${e.target}`.toLowerCase().includes(query));
      render(html`<bk-stack>
        <bk-page-header heading="Audit log" description="Every change to the workspace in the last 90 days.">
          <bk-button slot="actions" icon="download">Export CSV</bk-button>
        </bk-page-header>
        <bk-bar>
          <bk-cluster>
            <bk-input-text type="search" aria-label="Search the log" placeholder="Search by person or target" clearable
              @input=${(e: Event) => { query = (e.target as HTMLInputElement).value.trim().toLowerCase(); draw(); }}></bk-input-text>
            <bk-select aria-label="Action" placeholder="All actions" clearable .value=${action}
              @change=${(e: Event) => { action = (e.target as HTMLInputElement).value; draw(); }}>
              ${Object.keys(ACTIONS).map((a) => html`<option value=${a}>${a.replace("_", " ")}</option>`)}
            </bk-select>
          </bk-cluster>
          <bk-text slot="end" variant="small" muted>${rows.length} of ${LOG.length} entries</bk-text>
        </bk-bar>
        <bk-table surface hover-rows label="Audit log">
          <table>
            <thead><tr><th scope="col">Time</th><th scope="col">Person</th><th scope="col">Action</th><th scope="col">Target</th><th scope="col">IP address</th></tr></thead>
            <tbody>${rows.map((e) => html`<tr>
              <td data-overflow="nowrap"><bk-time datetime=${e.time}></bk-time></td>
              <td><bk-cluster nowrap><bk-avatar name=${e.actor} size="xs" decorative></bk-avatar><bk-text variant="inherit" overflow="ellipsis">${e.actor}</bk-text></bk-cluster></td>
              <td><bk-chip size="sm" tone=${ACTIONS[e.action]}>${e.action.replace("_", " ")}</bk-chip></td>
              <td>${e.target}</td>
              <td><bk-text mono variant="small">${e.ip}</bk-text></td>
            </tr>`)}</tbody>
          </table>
          <bk-empty-state slot="empty" icon="search-off" heading="No entries match">Change the search or the action.</bk-empty-state>
        </bk-table>
        <bk-pagination page="1" total=${LOG.length} page-size="25" show-summary></bk-pagination>
      </bk-stack>`, root);
    };
    draw();
    return root;
  },
};

type Tone = "success" | "warning" | "danger";
const history = (events: Record<number, [ChartTrackerItem["status"], string]>): ChartTrackerItem[] => Array.from({ length: 90 }, (_, i) => {
  const label = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(2026, 8, 9 + i));
  const hit = events[i];
  return hit ? { label, status: hit[0], detail: hit[1] } : { label, status: "success" };
});
const SERVICES: { name: string; state: string; tone: Tone; uptime: string; data: ChartTrackerItem[] }[] = [
  { name: "Web app", state: "Operational", tone: "success", uptime: "99.99%", data: history({ 31: ["warning", "Slow responses"] }) },
  { name: "API", state: "Degraded performance", tone: "warning", uptime: "99.91%", data: history({ 12: ["danger", "Outage, 14 minutes"], 58: ["warning", "Slow responses"], 89: ["warning", "Slow responses"] }) },
  { name: "Email delivery", state: "Operational", tone: "success", uptime: "100%", data: history({}) },
  { name: "File storage", state: "Operational", tone: "success", uptime: "99.97%", data: history({ 44: ["danger", "Outage, 6 minutes"] }) },
];

/** The state of each service, its uptime over 90 days and the incidents. */
export const Status: StoryObj = {
  render: () => html`<bk-stack>
    <bk-page-header heading="System status" description="Updated 2 minutes ago."></bk-page-header>
    <bk-alert tone="warning" heading="One service has a problem">The API answers slowly for some requests. We work on it.</bk-alert>
    <bk-card heading="Services" description="Uptime of the last 90 days" level="2">
      <bk-stack>
        ${SERVICES.map((s) => html`<bk-lines>
          <bk-bar>
            <bk-cluster nowrap><bk-status-dot tone=${s.tone} label=${s.state} ?pulse=${s.tone !== "success"}></bk-status-dot><bk-text strong>${s.name}</bk-text></bk-cluster>
            <bk-text slot="end" variant="small" muted>${s.state} · ${s.uptime} uptime</bk-text>
          </bk-bar>
          <bk-chart-tracker bare start-label="90 days ago" end-label="Today" .data=${s.data}></bk-chart-tracker>
        </bk-lines>`)}
      </bk-stack>
    </bk-card>
    <bk-card heading="Incidents" level="2">
      <bk-timeline label="Incidents">
        <bk-timeline-item tone="warning" heading="Slow responses of the API" time="2026-12-07T09:30:00" description="We found the cause: a database index. A fix goes live in the next hour."></bk-timeline-item>
        <bk-timeline-item tone="success" heading="File storage is back" time="2026-10-22T14:12:00" description="Uploads failed for 6 minutes. The service works again, and no file was lost."></bk-timeline-item>
        <bk-timeline-item tone="danger" heading="API outage" time="2026-09-21T03:20:00" description="The API did not answer for 14 minutes after a failed release. We rolled it back."></bk-timeline-item>
      </bk-timeline>
    </bk-card>
  </bk-stack>`,
};
