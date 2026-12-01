import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ref } from "lit/directives/ref.js";
import "../index.js";
import "../components/bk-shell-app.js";
import { normalizeColor } from "../components/bk-color-panel.js";
import type { TableSortDetail } from "../components/bk-table.js";
import { looks, type Look, type LookName } from "../looks.js";
import { palettes, paletteFromColors, paletteTokens, type BaseColors, type PaletteName } from "../palettes.js";
import { defaultBaseColors } from "../tokens.js";
import { activity, people, projects } from "./examples/data.js";

/*
 * Theme builder: every knob of tokens.ts on a control panel, a full app page as the live preview,
 * and the CSS of the look. The state is one map of custom properties (like a look): a property
 * that is not in the map has its default. `update()` sets the map on the preview scope and
 * renders the panel and the CSS again.
 */

type Values = Record<string, string>;

interface RangeKnob { kind: "range"; prop: string; label: string; min: number; max: number; step: number; def: number; unit?: string; hint?: string }
interface SwitchKnob { kind: "switch"; prop: string; label: string; hint?: string }
interface SelectKnob { kind: "select"; prop: string; label: string; options: [string, string][] }
type Knob = RangeKnob | SwitchKnob | SelectKnob;

const range = (prop: string, label: string, min: number, max: number, step: number, def: number, hint?: string, unit?: string): RangeKnob =>
  ({ kind: "range", prop, label, min, max, step, def, hint, unit });
const toggle = (prop: string, label: string, hint?: string): SwitchKnob => ({ kind: "switch", prop, label, hint });
const choice = (prop: string, label: string, options: [string, string][]): SelectKnob => ({ kind: "select", prop, label, options });

const RADII: [string, string][] = [
  ["0", "Square"], ["var(--bk-radius-xs)", "xs"], ["var(--bk-radius-sm)", "sm"], ["var(--bk-radius-md)", "md"],
  ["var(--bk-radius-lg)", "lg"], ["var(--bk-radius-xl)", "xl"], ["var(--bk-radius-full)", "Full (pill)"],
];
const WEIGHTS: [string, string][] = [
  ["var(--bk-weight-regular)", "Regular (400)"], ["var(--bk-weight-medium)", "Medium (500)"], ["var(--bk-weight-semibold)", "Semibold (600)"], ["700", "Bold (700)"],
];
const TYPE_STEPS: [string, string][] = [
  ["var(--bk-text-2xs)", "2xs (11px)"], ["var(--bk-text-xs)", "xs (12px)"], ["var(--bk-text-sm)", "sm (13px)"], ["var(--bk-text-md)", "md (14px)"],
];
const TEXT_COLOURS: [string, string][] = [
  ["var(--bk-text)", "Text"], ["var(--bk-text-muted)", "Muted"], ["var(--bk-text-faint)", "Faint"], ["var(--bk-accent-text)", "Accent"],
];
const TRACKING: [string, string][] = [["normal", "Normal"], ["0.02em", "0.02em"], ["0.04em", "0.04em"], ["0.06em", "0.06em"], ["0.08em", "0.08em"]];
const SPACES: [string, string][] = [3, 4, 5, 6, 8].map((n) => [`var(--bk-space-${n})`, `space-${n} (${n * 4}px)`]);
/** Font stacks Storybook loads (.storybook/preview.ts), plus the system font. */
const FONTS: [string, string][] = [
  ['"Inter Variable", "Inter", system-ui, sans-serif', "Inter"],
  ['"IBM Plex Sans", system-ui, sans-serif', "IBM Plex Sans"],
  ['"Source Serif 4 Variable", Georgia, serif', "Source Serif 4"],
  ['system-ui, -apple-system, "Segoe UI", sans-serif', "System UI"],
  ['Georgia, "Times New Roman", serif', "Georgia"],
];
const STYLES: [string, string][] = [["normal", "Upright"], ["italic", "Italic"]];
const CASES: [string, string][] = [["none", "As written"], ["uppercase", "Uppercase"]];

/** The knobs per section of the panel. */
const SECTIONS: { heading: string; knobs: Knob[] }[] = [
  { heading: "Shape", knobs: [
    range("--bk-radius-scale", "Radius scale", 0, 2, 0.05, 1.4, "Every radius step (0 = square)."),
    choice("--bk-radius-control", "Control corners", RADII),
    choice("--bk-radius-chip", "Chip corners", RADII),
    choice("--bk-radius-container", "Container corners", RADII),
    choice("--bk-radius-row", "Row corners", RADII),
  ] },
  { heading: "Spacing", knobs: [
    range("--bk-space-scale", "Space scale", 0.7, 1.5, 0.05, 1, "Every space step."),
    range("--bk-control-scale", "Control scale", 0.8, 1.3, 0.01, 1, "Height of controls and rows."),
    choice("--bk-padding-container", "Card padding", SPACES),
    range("--bk-motion", "Motion", 0, 2, 0.1, 1, "Length of transitions (0 = none)."),
  ] },
  { heading: "Lines & depth", knobs: [
    range("--bk-line-strength", "Line strength", 0.3, 2, 0.1, 1),
    toggle("--bk-line-translucent", "Translucent lines", "Ink lines that show on any surface."),
    range("--bk-shadow-strength", "Shadow strength", 0, 2.5, 0.1, 1.5, "0 = flat."),
    range("--bk-control-shadow-strength", "Control shadow", 0, 2, 0.1, 1, "Buttons, fields, checkboxes only."),
    range("--bk-surface-lift", "Surface lift (dark)", 0, 0.12, 0.005, 0.06, "How much lighter each layer gets in dark."),
    range("--bk-bg-light", "Page lightness (light)", 0.9, 1, 0.001, 0.985),
    range("--bk-bg-dark", "Page lightness (dark)", 0.08, 0.3, 0.01, 0.15),
  ] },
  { heading: "Type & labels", knobs: [
    range("--bk-text-scale", "Text scale", 0.85, 1.25, 0.05, 1, "Every type step, icons and controls."),
    choice("--bk-font", "Font", FONTS),
    choice("--bk-weight-body", "Body weight", WEIGHTS),
    choice("--bk-font-display", "Display font", FONTS),
    choice("--bk-weight-display", "Display weight", [...WEIGHTS, ["800", "Extra bold (800)"]]),
    choice("--bk-style-display", "Display style", STYLES),
    choice("--bk-transform-display", "Display case", CASES),
    choice("--bk-font-heading", "Heading font", FONTS),
    choice("--bk-weight-heading", "Heading weight", [...WEIGHTS, ["800", "Extra bold (800)"]]),
    choice("--bk-style-heading", "Heading style", STYLES),
    choice("--bk-transform-heading", "Heading case", CASES),
    choice("--bk-font-label", "Label font", FONTS),
    choice("--bk-control-weight", "Control text weight", WEIGHTS),
    choice("--bk-label-transform", "Label case", [["none", "As written"], ["uppercase", "Uppercase"]]),
    choice("--bk-label-tracking", "Label tracking", TRACKING),
    choice("--bk-label-weight", "Label weight", WEIGHTS),
    choice("--bk-label-size", "Label size", TYPE_STEPS),
    choice("--bk-label-color", "Label colour", TEXT_COLOURS),
    choice("--bk-group-label-transform", "Group label case", [["none", "As written"], ["uppercase", "Uppercase"]]),
    choice("--bk-group-label-tracking", "Group label tracking", TRACKING),
    choice("--bk-group-label-weight", "Group label weight", WEIGHTS),
    choice("--bk-group-label-size", "Group label size", TYPE_STEPS),
    choice("--bk-group-label-color", "Group label colour", TEXT_COLOURS),
  ] },
  { heading: "Selection & focus", knobs: [
    range("--bk-current-tint", "Current item tint", 0, 1, 0.05, 0, "Current nav item and checked segment: 0 = neutral, 1 = accent."),
    range("--bk-field-fill", "Field fill", 0, 1, 0.05, 0, "Field background: 0 = surface, 1 = page colour."),
  ] },
  { heading: "Colour effects", knobs: [
    range("--bk-tint", "Soft tint", 0, 1, 0.05, 0, "0 = translucent, 1 = light and vivid."),
    range("--bk-canvas-chroma", "Canvas colour", 0, 1, 0.05, 0.35, "How much colour the canvas gives the light page and its surfaces: 0 = grey, 1 = the full canvas."),
    toggle("--bk-accent-light", "Light accent fills", "Dark text on light accent fills (light theme)."),
    toggle("--bk-gradient", "Gradient fills", "Accent fills run from the accent to the second accent."),
    range("--bk-gradient-angle", "Gradient angle", 0, 360, 5, 120, undefined, "deg"),
    range("--bk-glow-strength", "Glow", 0, 1.5, 0.05, 0, "Coloured glow under solid buttons."),
  ] },
];

const COLOURS: [string, string][] = [
  ["--bk-accent", "Accent"], ["--bk-neutral", "Neutral"], ["--bk-success", "Success"],
  ["--bk-warning", "Warning"], ["--bk-danger", "Danger"], ["--bk-info", "Info"],
];
/** Optional base colours: unset, they follow another colour. */
const OPTIONAL_COLOURS: [string, string, string][] = [
  ["--bk-accent-2", "Second accent", "Same as accent"],
  ["--bk-accent-3", "Third accent", "Same as second accent"],
  ["--bk-canvas", "Canvas (light page)", "From the neutral"],
  ["--bk-ink", "Ink (text, dark page)", "From the neutral"],
];
/** The properties a palette sets: the builder clears them before it applies a palette. */
const PALETTE_PROPS = ["accent", "accent-2", "accent-3", "neutral", "success", "warning", "danger", "info", "attention", "canvas", "ink", "accent-light", "bg-light", "bg-dark"].map((n) => `--bk-${n}`);
const COLOUR_DEFAULTS: Values = Object.fromEntries(Object.entries(defaultBaseColors).map(([k, v]) => [`--bk-${k}`, v]));

/* ------------------------------------------------------------------------------------ preview */

const statusTone = { published: "success", draft: "neutral", review: "warning", archived: "info" } as const;
type Row = (typeof projects)[number];
const sortRows = (key: string, dir: string) => {
  const get = (r: Row) => (key === "artifacts" ? r.artifacts : key === "owner" ? r.owner : r.name);
  return [...projects].sort((a, b) => (get(a) < get(b) ? -1 : get(a) > get(b) ? 1 : 0) * (dir === "desc" ? -1 : 1));
};

const stats = [
  { label: "Active projects", value: 24, delta: 3, values: [12, 14, 13, 17, 18, 21, 24] },
  { label: "Views this week", value: 8412, delta: 0.12, format: { style: "percent" }, values: [980, 1240, 1130, 1420, 1610, 720, 1312] },
  { label: "Open comments", value: 37, delta: -8, inverted: true, values: [52, 48, 51, 44, 41, 39, 37] },
  { label: "Revenue", value: 12840, money: true, delta: 0.08, format: { style: "percent" }, values: [8, 9, 9.5, 10, 11.2, 12, 12.8] },
];

const chips = (["neutral", "accent", "info", "success", "warning", "danger", "attention"] as const);

let dialog: (HTMLElement & { show(): void; close(): void }) | undefined;

const preview = (sort: { key: string; dir: string }, onSort: (d: TableSortDetail) => void) => html`<bk-shell-app>
  <bk-brand slot="header" href="#"><bk-icon-tile slot="start" icon="bolt" tone="accent" variant="solid" size="sm"></bk-icon-tile>Acme</bk-brand>
  <bk-nav slot="nav" orientation="horizontal" label="Sections">
    <bk-nav-item href="#" current>Workspace</bk-nav-item>
    <bk-nav-item href="#">Reports</bk-nav-item>
    <bk-nav-item href="#">Billing</bk-nav-item>
  </bk-nav>
  <bk-cluster slot="header-end" nowrap>
    <bk-input-text type="search" size="sm" placeholder="Search…" aria-label="Search" class="demo-fw-2xs demo-tb-search">
      <bk-kbd slot="end" keys="Mod+K"></bk-kbd>
    </bk-input-text>
    <bk-button variant="ghost" icon="notifications" label="Notifications" size="sm"></bk-button>
    <bk-button variant="ghost" icon="help" label="Help" size="sm"></bk-button>
    <bk-avatar name="Alex Rivera" size="sm" status="online"></bk-avatar>
  </bk-cluster>
  <bk-nav slot="sidebar" label="Main">
    <bk-nav-item href="#" icon="dashboard" current>Overview</bk-nav-item>
    <bk-nav-item href="#" icon="folder" count="6">Projects</bk-nav-item>
    <bk-nav-item href="#" icon="inbox" count="12">Inbox</bk-nav-item>
    <bk-nav-item href="#" icon="calendar">Calendar</bk-nav-item>
    <bk-nav-group label="Workspace">
      <bk-nav-item href="#" icon="group">Members</bk-nav-item>
      <bk-nav-item href="#" icon="bar-chart">Usage</bk-nav-item>
      <bk-nav-item href="#" icon="label" count="4">Tags</bk-nav-item>
    </bk-nav-group>
    <bk-nav-group label="Account">
      <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
      <bk-nav-item href="#" icon="lock" disabled>Security</bk-nav-item>
    </bk-nav-group>
  </bk-nav>

  <bk-stack>
    <bk-page-header eyebrow="Workspace" description="Everything your team ships, in one place.">
      <bk-breadcrumbs slot="breadcrumbs"><a href="#">Acme</a><span>Overview</span></bk-breadcrumbs>
      <bk-text slot="heading" variant="page" level="1">Good morning, <bk-text variant="inherit" gradient>Alex</bk-text></bk-text>
      <bk-chip slot="badges" tone="accent" size="sm">Pro</bk-chip>
      <bk-button slot="actions" variant="outline" icon="download">Export</bk-button>
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">New project</bk-button>
    </bk-page-header>
    <bk-tabs value="overview" label="Views">
      <bk-tabs-item value="overview" icon="dashboard">Overview</bk-tabs-item>
      <bk-tabs-item value="activity" icon="schedule" count="8">Activity</bk-tabs-item>
      <bk-tabs-item value="people" icon="group">People</bk-tabs-item>
      <bk-tabs-item value="settings" icon="settings">Settings</bk-tabs-item>
    </bk-tabs>

    <bk-card>
      <bk-stat-group divided>
        ${stats.map((s) => html`<bk-stat label=${s.label} .value=${s.value} .delta=${s.delta} variant="chip"
          .valueFormat=${"money" in s ? { style: "currency", currency: "EUR", maximumFractionDigits: 0 } : undefined}
          .deltaFormat=${s.format} ?inverted=${!!s.inverted} delta-label="vs. last week">
          <bk-chart-sparkline slot="chart" .values=${s.values} label="${s.label}, last 7 days"></bk-chart-sparkline>
        </bk-stat>`)}
      </bk-stat-group>
    </bk-card>

    <bk-card heading="Projects" level="2">
      <bk-segmented slot="actions" size="sm" value="all" aria-label="Filter projects">
        <bk-segmented-item value="all">All</bk-segmented-item><bk-segmented-item value="mine">Mine</bk-segmented-item><bk-segmented-item value="shared">Shared</bk-segmented-item>
      </bk-segmented>
      <bk-button slot="actions" size="sm" variant="ghost" icon="filter">Filter</bk-button>
      <bk-table flush hover-rows sortable sort-key=${sort.key} sort-dir=${sort.dir} @sort=${(e: CustomEvent<TableSortDetail>) => onSort(e.detail)}>
        <table>
          <caption class="demo-sr-only">Projects</caption>
          <thead><tr>
            <th scope="col" data-sort="name">Project</th><th scope="col" data-sort="owner">Owner</th><th scope="col">Status</th>
            <th scope="col" data-type="number" data-sort="artifacts">Artifacts</th><th scope="col">Updated</th>
          </tr></thead>
          <tbody>${sortRows(sort.key, sort.dir).map((p) => html`<tr>
            <th scope="row"><div>${p.name}</div><div class="demo-caption">${p.desc}</div></th>
            <td><bk-cluster nowrap><bk-avatar name=${p.owner} size="xs" decorative></bk-avatar><span class="demo-nowrap">${p.owner}</span></bk-cluster></td>
            <td><bk-chip size="sm" tone=${statusTone[p.status]} dot>${p.status}</bk-chip></td>
            <td data-type="number">${p.artifacts}</td>
            <td class="demo-muted demo-nowrap">${p.updated}</td>
          </tr>`)}</tbody>
        </table>
      </bk-table>
      <bk-pagination slot="footer" total="64" page-size="6" page="2" show-summary></bk-pagination>
    </bk-card>

    <div class="demo-ex-halves">
      <form @submit=${(e: SubmitEvent) => e.preventDefault()}>
        <bk-card heading="Project settings" level="2">
          <bk-stack>
            <bk-grid min="12rem">
              <bk-input-text label="Name" value="Design review" required></bk-input-text>
              <bk-input-text label="Slug" value="design-review" hint="Part of the link."></bk-input-text>
              <bk-select label="Visibility" value="team">
                <option value="private">Private</option><option value="team">Team</option><option value="public">Public</option>
              </bk-select>
              <bk-input-number label="Seats" value="12" min="1" max="100"></bk-input-number>
            </bk-grid>
            <bk-input-slider label="Monthly budget" value="400" min="0" max="1000" step="50" show-value
              .formatOptions=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}></bk-input-slider>
            <bk-radio-group label="Plan" value="team" variant="card" orientation="horizontal">
              <bk-radio value="free" description="3 projects">Free</bk-radio>
              <bk-radio value="team" description="Unlimited">Team</bk-radio>
              <bk-radio value="enterprise" description="SSO, audit log">Enterprise</bk-radio>
            </bk-radio-group>
            <bk-grid min="12rem">
              <bk-stack>
                <bk-checkbox checked>Email on comments</bk-checkbox>
                <bk-checkbox>Weekly digest</bk-checkbox>
                <bk-checkbox indeterminate>All notifications</bk-checkbox>
              </bk-stack>
              <bk-stack>
                <bk-switch checked>Allow comments</bk-switch>
                <bk-switch>Public link</bk-switch>
                <bk-switch disabled>Archive (owner only)</bk-switch>
              </bk-stack>
            </bk-grid>
            <bk-input-file label="Cover image" hint="PNG or JPG, up to 5 MB." accept="image/*"></bk-input-file>
          </bk-stack>
          <bk-button slot="footer" type="reset" variant="ghost">Cancel</bk-button>
          <bk-button slot="footer" type="submit" variant="solid" tone="accent">Save</bk-button>
        </bk-card>
      </form>

      <bk-stack>
        <bk-alert tone="info" heading="New: shared components">All apps now use the same buttons, dialogs and forms.</bk-alert>
        <bk-alert tone="success" heading="Published">Design review is live for 4 people.</bk-alert>
        <bk-alert tone="warning" heading="Trial ends in 3 days">Add a payment method to keep your projects.
          <bk-button slot="actions" size="sm">Add payment</bk-button></bk-alert>
        <bk-alert tone="danger" heading="Build failed" dismissible>The export of Q3 report stopped at step 2.</bk-alert>
        <bk-card heading="Usage" level="2">
          <bk-stack>
            <bk-progress label="Upload of moodboard.png" value="64" show-value tone="accent"></bk-progress>
            <bk-meter label="Storage" value="62" max="100" show-value value-text="6.2 of 10 GB"></bk-meter>
            <bk-meter label="Seats" value="11" max="12" high="10" show-value value-text="11 of 12"></bk-meter>
          </bk-stack>
        </bk-card>
        <bk-card heading="Onboarding" level="2">
          <bk-steps label="Onboarding">
            <bk-steps-item state="done" heading="Create workspace" description="Done yesterday"></bk-steps-item>
            <bk-steps-item state="done" heading="Invite the team" description="4 of 6 joined"></bk-steps-item>
            <bk-steps-item state="current" heading="Connect a domain"></bk-steps-item>
            <bk-steps-item state="pending" heading="Publish"></bk-steps-item>
          </bk-steps>
        </bk-card>
      </bk-stack>
    </div>

    <div class="demo-ex-halves">
      <bk-card heading="Activity" level="2">
        <bk-timeline label="Recent activity">
          ${activity.map((a, i) => html`<bk-timeline-item ?current=${i === 0}>
            <bk-avatar slot="marker" name=${a.who} size="xs" decorative></bk-avatar>
            <span slot="heading">${a.who} <span class="demo-muted">${a.what}</span> ${a.target}</span>
            <span slot="description">${a.when}</span>
          </bk-timeline-item>`)}
        </bk-timeline>
        <bk-button slot="footer" variant="ghost" size="sm" icon-end="arrow-forward">All activity</bk-button>
      </bk-card>
      <bk-card heading="Labels" level="2">
        <bk-stack>
          ${(["soft", "solid", "outline"] as const).map((v) => html`<bk-cluster>
            ${chips.map((t) => html`<bk-chip tone=${t} variant=${v} size="sm">${t}</bk-chip>`)}</bk-cluster>`)}
          <bk-segmented label="Range" value="week">
            <bk-segmented-item value="day">Day</bk-segmented-item><bk-segmented-item value="week">Week</bk-segmented-item><bk-segmented-item value="month">Month</bk-segmented-item><bk-segmented-item value="year">Year</bk-segmented-item>
          </bk-segmented>
          <bk-cluster>
            <bk-button variant="solid" tone="accent">Solid</bk-button>
            <bk-button variant="soft" tone="accent">Soft</bk-button>
            <bk-button variant="outline">Outline</bk-button>
            <bk-button variant="ghost">Ghost</bk-button>
            <bk-button variant="solid" tone="danger" icon="delete">Delete</bk-button>
          </bk-cluster>
          <bk-avatar-group max="5">${people.map((n) => html`<bk-avatar name=${n} size="sm"></bk-avatar>`)}</bk-avatar-group>
          <bk-cluster>${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => html`<bk-chip hue=${n} size="sm">Label ${n}</bk-chip>`)}</bk-cluster>
        </bk-stack>
      </bk-card>
    </div>

    <div class="demo-ex-halves">
      <bk-card heading="Invoices" level="2">
        <bk-empty-state icon="inbox" heading="No invoices yet" level="3" variant="dashed">Invoices show here after the first payment.
          <bk-button slot="actions" icon="add">Add payment method</bk-button>
        </bk-empty-state>
      </bk-card>
      <bk-card heading="Install" level="2">
        <bk-stack>
          <bk-code language="bash" copyable>npm install @bk2k/ui</bk-code>
          <bk-code variant="terminal">
            $ make check
            ✓ 412 tests passed
          </bk-code>
          <bk-cluster>
            <bk-button icon="group" @click=${() => dialog?.show()}>Invite people</bk-button>
            <bk-text variant="small" muted>Opens a dialog in the same theme.</bk-text>
          </bk-cluster>
        </bk-stack>
      </bk-card>
    </div>

    ${(["ink", "accent", "accent-2"] as const).map((band) => html`<bk-page-section band=${band} heading=${band === "ink" ? "Ship the next release together" : "A band in a colour of the palette"}
      description="Text, cards and buttons in a band take colours that read on it, in both themes." width="full">
      <bk-button slot="actions" variant="solid" tone="accent">Start a project</bk-button>
      <bk-button slot="actions" variant="outline">Read the guide</bk-button>
    </bk-page-section>`)}

    <bk-dialog heading="Invite people" description="They get an email with a link to the workspace." ${ref((el) => (dialog = el as typeof dialog))}>
      <bk-stack>
        <bk-input-text label="Email" type="email" placeholder="name@example.com"></bk-input-text>
        <bk-select label="Role" value="commenter"><option value="viewer">Viewer</option><option value="commenter">Commenter</option><option value="editor">Editor</option></bk-select>
      </bk-stack>
      <bk-button slot="footer" variant="ghost" @click=${() => dialog?.close()}>Cancel</bk-button>
      <bk-button slot="footer" variant="solid" tone="accent" @click=${() => dialog?.close()}>Send invite</bk-button>
    </bk-dialog>
  </bk-stack>
</bk-shell-app>`;

/* -------------------------------------------------------------------------------------- story */

/** A look with the palette it was made with: the colours first, the form over them. */
const startFrom = (name: LookName): Values => {
  const p: Look = looks[name];
  return { ...(p.palette ? paletteTokens(palettes[p.palette].colors) : {}), ...p.tokens };
};

function builder() {
  const root = document.createElement("div");
  let values: Values = {};
  let look: LookName = "default";
  const resolvedDark = document.documentElement.dataset.theme
    ? document.documentElement.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  let theme: "light" | "dark" = resolvedDark ? "dark" : "light";
  let sort = { key: "name", dir: "asc" };
  let scope: HTMLElement | undefined;
  let applied: string[] = [];

  const set = (prop: string, value: string | undefined) => {
    if (value === undefined) delete values[prop];
    else values[prop] = value;
    update();
  };

  /** Only the properties that differ from the defaults, as a CSS rule. */
  const css = () => {
    const lines = Object.entries(values).map(([p, v]) => `  ${p}: ${v};`);
    return `:root {\n${lines.length ? lines.join("\n") : "  /* the defaults: nothing to set */"}\n}`;
  };

  /** Sets the map on the preview scope and removes what is no longer in it. */
  const apply = () => {
    if (!scope) return;
    for (const p of applied) if (!(p in values)) scope.style.removeProperty(p);
    for (const [p, v] of Object.entries(values)) scope.style.setProperty(p, v);
    applied = Object.keys(values);
  };

  const rangeControl = (k: RangeKnob) => {
    const v = values[k.prop] !== undefined ? parseFloat(values[k.prop]) : k.def;
    return html`<bk-input-slider label=${k.label} hint=${k.hint ?? ""} min=${k.min} max=${k.max} step=${k.step} editable size="sm"
      .value=${v} .formatOptions=${k.unit ? { style: "unit", unit: "degree" } : { maximumFractionDigits: 3 }}
      @input=${(e: Event) => {
        const n = (e.target as HTMLInputElement & { value: number }).value;
        set(k.prop, Number(n) === k.def ? undefined : `${n}${k.unit ?? ""}`);
      }}></bk-input-slider>`;
  };
  const switchControl = (k: SwitchKnob) => html`<bk-switch description=${k.hint ?? ""} .checked=${values[k.prop] === "1"}
    @change=${(e: Event) => set(k.prop, (e.target as HTMLInputElement).checked ? "1" : undefined)}>${k.label}</bk-switch>`;
  const selectControl = (k: SelectKnob) => {
    const v = values[k.prop];
    const options = [["default", "Default"], ...k.options, ...(v && !k.options.some(([o]) => o === v) ? [[v, v]] : [])];
    return html`<bk-select label=${k.label} size="sm" .value=${v ?? "default"}
      .options=${options.map(([value, label]) => ({ value, label }))}
      @change=${(e: Event) => { const n = (e.target as HTMLInputElement).value; set(k.prop, n === "default" ? undefined : n); }}></bk-select>`;
  };
  const control = (k: Knob) => (k.kind === "range" ? rangeControl(k) : k.kind === "switch" ? switchControl(k) : selectControl(k));

  const colourInput = (prop: string, label: string, fallback: string, disabled = false) => html`<bk-input-color size="sm" label=${label}
    .value=${values[prop] ?? fallback} ?disabled=${disabled}
    @input=${(e: Event) => set(prop, (e.target as HTMLInputElement).value)}></bk-input-color>`;
  /** A colour that is unset by default (it follows another token): a switch and a colour input. */
  const optionalColour = (prop: string, label: string, switchLabel: string) => {
    const accent = values["--bk-accent"] ?? COLOUR_DEFAULTS["--bk-accent"];
    const unset = !(prop in values);
    return html`<bk-stack>
      ${colourInput(prop, label, accent, unset)}
      <bk-switch size="sm" .checked=${unset} @change=${(e: Event) => set(prop, (e.target as HTMLInputElement).checked ? undefined : normalizeColor(accent, "hex", false))}>${switchLabel}</bk-switch>
    </bk-stack>`;
  };

  /** A palette (named, or a list of colours) replaces the colours and the knobs of a palette. */
  const setPalette = (colors: Partial<BaseColors>) => {
    for (const p of PALETTE_PROPS) delete values[p];
    for (const [k, v] of Object.entries(colors)) if (v) values[`--bk-${k}`] = v;
    update();
  };
  let pasted = "";
  let pastedDark = "";
  const colourList = (text: string) => text.match(/#[0-9a-f]{3,8}\b|(?:rgb|hsl|oklch|oklab|lab|lch)a?\([^)]*\)/gi) ?? [];
  const applyPasted = () => { const list = colourList(pasted); if (list.length) setPalette(paletteFromColors(list, colourList(pastedDark))); };
  const paletteControls = () => html`<bk-select label="Palette" size="sm" value=""
      .options=${[{ value: "", label: "Choose a palette" }, ...Object.entries(palettes).map(([value, p]) => ({ value, label: p.label }))]}
      @change=${(e: Event) => { const v = (e.target as HTMLInputElement).value as PaletteName; if (v) setPalette(palettes[v].colors); }}></bk-select>
    <bk-input-text label="Colours, light theme" size="sm" placeholder="#780000 #c1121f #fdf0d5 #003049 #669bbc"
      hint="Up to five colours. The lightest is the page, the darkest the text, the others the accents."
      .value=${pasted} @change=${(e: Event) => { pasted = (e.target as HTMLInputElement).value; applyPasted(); }}></bk-input-text>
    <bk-input-text label="Colours, dark theme" size="sm" placeholder="#0b1a26 #edf1f5 #e5383b #8ab8d6 #c1121f"
      hint="Optional. The darkest is the page, the lightest the text, the others the accents. Empty: each colour keeps its role."
      .value=${pastedDark} @change=${(e: Event) => { pastedDark = (e.target as HTMLInputElement).value; applyPasted(); }}></bk-input-text>
    <bk-cluster>${[["var(--bk-canvas, var(--bk-bg))", "Canvas"], ["var(--bk-ink, var(--bk-text))", "Ink"], ["var(--bk-accent)", "Accent"],
      ["var(--bk-accent-2, var(--bk-accent))", "Second accent"], ["var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent)))", "Third accent"]]
      .map(([color, label]) => html`<bk-swatch color=${color} label=${label}></bk-swatch>`)}</bk-cluster>`;

  const section = (heading: string, content: unknown, open = false) =>
    html`<bk-accordion-item heading=${heading} ?open=${open}><bk-stack>${content}</bk-stack></bk-accordion-item>`;

  const view = () => html`<div class="demo-tb">
    <bk-panel class="demo-tb-panel" heading="Theme builder" description="Base colours and knobs, live on a full page">
      <bk-stack>
        <bk-select label="Start from" .value=${look}
          .options=${Object.entries(looks).map(([value, p]) => ({ value, label: p.label }))}
          @change=${(e: Event) => { look = (e.target as HTMLInputElement).value as LookName; values = startFrom(look); update(); }}></bk-select>
        <bk-segmented label="Preview theme" block .value=${theme}
          @change=${(e: Event) => { theme = (e.target as HTMLInputElement).value as "light" | "dark"; update(); }}>
          <bk-segmented-item value="light" icon="light-mode">Light</bk-segmented-item><bk-segmented-item value="dark" icon="dark-mode">Dark</bk-segmented-item>
        </bk-segmented>
        <bk-accordion multiple>
          ${section("Palette", paletteControls(), true)}
          ${section("Colours", html`<bk-grid min="7rem">
              ${COLOURS.map(([p, l]) => colourInput(p, l, COLOUR_DEFAULTS[p]))}
            </bk-grid>
            ${OPTIONAL_COLOURS.map(([p, l, s]) => optionalColour(p, l, s))}`)}
          ${SECTIONS.map((s) => section(s.heading, html`${s.knobs.map(control)}
            ${s.heading === "Selection & focus" ? optionalColour("--bk-focus-color", "Focus colour", "Default (from the accent)") : ""}`))}
        </bk-accordion>
        <bk-stack>
          <bk-text variant="h3" level="2">CSS</bk-text>
          <bk-text variant="small" muted>Only the properties that differ from the defaults. Put them on <code>:root</code>, or on an element with <code>data-bk-scope</code>.</bk-text>
          <bk-code language="css" copyable wrap>${css()}</bk-code>
        </bk-stack>
      </bk-stack>
      <bk-button slot="footer" icon="refresh" @click=${() => { values = {}; look = "default"; update(); }}>Reset to defaults</bk-button>
    </bk-panel>
    <div class="demo-tb-preview" data-bk-scope data-theme=${theme} ${ref((el) => (scope = el as HTMLElement | undefined))}>
      ${preview(sort, (d) => { sort = d; update(); })}
    </div>
  </div>`;

  function update() {
    render(view(), root);
    apply();
  }
  update();
  return root;
}

const meta = {
  title: "Foundations/Theme Builder",
  tags: ["dev", "!autodocs"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: {
      description: {
        component: "Every knob of `tokens.ts` on a control panel, a full app page as the live preview, and the CSS of the look. Start from a look, change colours and knobs, copy the CSS.",
      },
    },
  },
} satisfies Meta;
export default meta;

/** Pick a look, change base colours and knobs, see a full app page follow, copy the CSS. */
export const ThemeBuilder: StoryObj = {
  name: "Theme builder",
  render: () => builder(),
};
