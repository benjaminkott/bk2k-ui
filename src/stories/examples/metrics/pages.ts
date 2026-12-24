import { html, nothing, render } from "lit";
import { ref } from "lit/directives/ref.js";
import { toast } from "../../../components/bk-toast-group.js";
import {
  cohortColors, cohortNames, cohorts, deviceNames, devices, engagement, fired, funnel, funnelDevices, funnelStats, goals, kpis, loadTimes, loyalty,
  onboarding, period, planNames, planRetention, planSeries, planVisitors, recipients, regionPlans, regions, retention, retentionStats, segmentStats,
  signups, site, sources, thresholds, topPages, trafficBy, trafficSeries, visitorGoal, winback, type Interval, type Threshold,
} from "./data.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chart-bar.js";
import "../../../components/bk-chart-bar-list.js";
import "../../../components/bk-chart-histogram.js";
import "../../../components/bk-chart-legend.js";
import "../../../components/bk-chart-line.js";
import "../../../components/bk-chart-mark.js";
import "../../../components/bk-chart-sparkline.js";
import "../../../components/bk-chart-stacked-bar.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-divider.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-input-date-range.js";
import "../../../components/bk-input-number.js";
import "../../../components/bk-input-slider.js";
import "../../../components/bk-input-slider-range.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-meter.js";
import "../../../components/bk-number.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-progress.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-select.js";
import "../../../components/bk-skeleton.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-stat-group.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-tabs.js";
import "../../../components/bk-tabs-item.js";
import "../../../components/bk-tabs-panel.js";
import "../../../components/bk-text.js";
import "../../../components/bk-timeline.js";
import "../../../components/bk-timeline-item.js";
import "../../../components/bk-visually-hidden.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/download.js";
// end of icons

const number = new Intl.NumberFormat("en");
const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);

/* ---------------------------------------------------------------- overview */

const presets = [["Last 7 days", "2026-11-15"], ["Last 30 days", period.start], ["Last 90 days", "2026-08-24"]];

/** Period, interval and export: the actions of the page header. */
const overviewActions = (interval: Interval, onInterval?: (value: Interval) => void) => html`
  <bk-input-date-range slot="actions" class="mx-period" aria-label="Period" start-value=${period.start} end-value=${period.end} max=${period.end} ?disabled=${!onInterval}>
    ${presets.map(([label, start]) => html`<bk-button slot="presets" variant="ghost" size="sm" data-start=${start} data-end=${period.end}>${label}</bk-button>`)}
  </bk-input-date-range>
  <bk-segmented slot="actions" aria-label="Interval" value=${interval} ?disabled=${!onInterval}
      @change=${(e: Event) => onInterval?.((e.target as HTMLElement & { value: Interval }).value)}>
    <bk-segmented-item value="day">Day</bk-segmented-item><bk-segmented-item value="week">Week</bk-segmented-item><bk-segmented-item value="month">Month</bk-segmented-item>
  </bk-segmented>
  <bk-button slot="actions" icon="download" ?disabled=${!onInterval} @click=${() => toast("The export is on its way to your inbox.", { tone: "success" })}>Export</bk-button>`;

const overviewHeader = (interval: Interval, onInterval?: (value: Interval) => void) => html`
  <bk-page-header heading="Overview" description="All traffic of ${site}, compared with the 30 days before.">${overviewActions(interval, onInterval)}</bk-page-header>`;

/** The KPI strip: one card, a stat for each number with its change and its trend. */
const kpiStrip = () => html`<bk-card>
  <bk-stat-group divided min="xs">
    ${kpis.map((k) => html`<bk-stat label=${k.label} .value=${k.value} unit=${k.unit ?? nothing} .valueFormat=${k.valueFormat}
        .delta=${k.delta} .deltaFormat=${k.deltaFormat} delta-label=${k.deltaLabel} ?inverted=${!!k.inverted}>
      <bk-chart-sparkline slot="chart" label="${k.label}, last 30 days" .values=${k.trend}></bk-chart-sparkline>
    </bk-stat>`)}
  </bk-stat-group>
</bk-card>`;

const intervalText: Record<Interval, string> = { day: "Per day", week: "Average of a day, per week", month: "Average of a day, per month" };

const visitorsCard = (interval: Interval) => html`<bk-card>
  <bk-chart-line class="chart-lg" heading="Visitors" description=${intervalText[interval]} level="2" x="date" x-label=${interval === "day" ? "Date" : interval === "week" ? "Week of" : "Month"}
    .data=${trafficBy(interval)} .series=${trafficSeries}><bk-chart-mark value=${visitorGoal} label="Goal"></bk-chart-mark></bk-chart-line>
</bk-card>`;

/** One whole and its parts: a bar, and a legend that carries the numbers. */
const shareOf = (label: string, parts: { label: string; value: number }[]) => html`<bk-stack>
  <bk-text variant="small" muted>${label}</bk-text>
  <bk-chart-stacked-bar bare aria-label=${label} .data=${parts}></bk-chart-stacked-bar>
  <bk-chart-legend label=${label} .items=${parts.map((p) => ({ label: p.label, value: number.format(p.value) }))}></bk-chart-legend>
</bk-stack>`;

const audienceCard = () => html`<bk-card heading="Audience" level="2">
  <bk-stack>
    ${shareOf("Visitors by device", devices)}
    <bk-divider></bk-divider>
    ${shareOf("New and returning visitors", loyalty)}
    <bk-divider></bk-divider>
    ${shareOf("Visitors by region", regions)}
  </bk-stack>
</bk-card>`;

const signupsCard = () => html`<bk-card>
  <bk-chart-bar heading="Sign-ups by plan" description="Per week" level="2" x="week" x-label="Week of" mode="stacked" labels series-labels="none"
    .data=${signups} .series=${planSeries}></bk-chart-bar>
</bk-card>`;

const loadTimeCard = () => html`<bk-card>
  <bk-chart-histogram heading="Load time" description="Page loads by seconds until the page is ready" level="2" count-label="Page loads" range-label="Seconds"
    show-summary summary="Most page loads are ready in 1 to 2 seconds. 18 % take longer than 2.5 seconds." .bins=${loadTimes}></bk-chart-histogram>
</bk-card>`;

const topPagesCard = () => html`<bk-card heading="Top pages" level="2">
  <bk-button slot="actions" size="sm" variant="ghost" icon-end="arrow-forward" href="#">All pages</bk-button>
  <bk-chart-bar-list label="Top pages" share label-header="Page" share-header="Share" value-header="Views" .data=${topPages}></bk-chart-bar-list>
</bk-card>`;

const sourcesCard = () => html`<bk-card heading="Sources" level="2">
  <bk-button slot="actions" size="sm" variant="ghost" icon-end="arrow-forward" href="#">All sources</bk-button>
  <bk-chart-bar-list label="Sources" share label-header="Source" share-header="Share" value-header="Visitors" .data=${sources}></bk-chart-bar-list>
</bk-card>`;

const overview = (interval: Interval, onInterval: (value: Interval) => void) => html`
  ${overviewHeader(interval, onInterval)}
  ${kpiStrip()}
  <bk-grid ratio="2:1" min="lg">${visitorsCard(interval)}${audienceCard()}</bk-grid>
  <bk-grid ratio="1:1" min="lg">${signupsCard()}${loadTimeCard()}</bk-grid>
  <bk-grid ratio="1:1" min="xl">${topPagesCard()}${sourcesCard()}</bk-grid>`;

/**
 * The overview. The interval control redraws the page: the visitors chart follows it. A narrow
 * screen starts with weeks: 30 days are too many points for a small chart.
 */
export function overviewPage(interval: Interval = "day") {
  let host: HTMLElement | undefined;
  const draw = () => host && render(overview(interval, (value) => { interval = value; draw(); }), host);
  return html`<bk-stack ${ref((el) => { host = el as HTMLElement | undefined; draw(); })}></bk-stack>`;
}

/* ---------------------------------------------------------------- overview while the data loads */

/** A line of text while it loads: its width (a percentage) is a class in bk.css. */
const line = (width: number, size?: "sm" | "lg") => html`<bk-skeleton size=${size ?? nothing} class="w-${width}"></bk-skeleton>`;
const chartSkeleton = (tall = false) => html`<bk-card>
  <bk-stack>
    <bk-lines>${line(30)}${line(45, "sm")}</bk-lines>
    ${tall ? line(25, "sm") : nothing}
    <bk-skeleton variant="block" class="h-chart ${tall ? "chart-lg" : ""}"></bk-skeleton>
  </bk-stack>
</bk-card>`;
const shareSkeleton = () => html`<bk-stack>${line(50, "sm")}<bk-skeleton variant="block" class="h-segment"></bk-skeleton>${line(80, "sm")}</bk-stack>`;
const listSkeleton = () => html`<bk-card>
  <bk-stack>
    ${line(25)}
    ${[62, 48, 55, 40, 44, 36].map((w) => html`<bk-bar><bk-lines>${line(w)}${line(w - 18, "sm")}</bk-lines><bk-skeleton slot="end" class="w-figure"></bk-skeleton></bk-bar>`)}
  </bk-stack>
</bk-card>`;

/** The overview before the numbers are there: skeletons in the shapes of the real content. */
export const overviewLoadingPage = () => html`<bk-stack aria-busy="true">
  ${overviewHeader("day")}
  <bk-visually-hidden role="status">Loading the overview…</bk-visually-hidden>
  <bk-card>
    <bk-stat-group divided min="xs">
      ${kpis.map(() => html`<bk-lines>${line(60, "sm")}${line(50, "lg")}${line(75, "sm")}<bk-skeleton variant="block" class="h-spark"></bk-skeleton></bk-lines>`)}
    </bk-stat-group>
  </bk-card>
  <bk-grid ratio="2:1" min="lg">
    ${chartSkeleton(true)}
    <bk-card><bk-stack>${line(35)}${shareSkeleton()}<bk-divider></bk-divider>${shareSkeleton()}<bk-divider></bk-divider>${shareSkeleton()}</bk-stack></bk-card>
  </bk-grid>
  <bk-grid ratio="1:1" min="lg">${chartSkeleton()}${chartSkeleton()}</bk-grid>
  <bk-grid ratio="1:1" min="xl">${listSkeleton()}${listSkeleton()}</bk-grid>
</bk-stack>`;

/* ---------------------------------------------------------------- funnels, segments, retention */

export type FunnelView = "funnel" | "segments" | "retention";

const unitPercent = { style: "unit", unit: "percent" } as const;

interface Bars {
  heading: string;
  /** What a bar counts: the description of the chart and the name of its series. */
  measure: string;
  x: string;
  xLabel: string;
  key: string;
  data: Record<string, unknown>[];
  format?: Intl.NumberFormatOptions;
  stats: { label: string; value: number; unit?: string }[];
}

/** Ranked horizontal bars with the numbers that sum them up. The chart brings its heading. */
const barsCard = (b: Bars) => html`<bk-card>
  <bk-stack>
    <bk-chart-bar heading=${b.heading} description=${b.measure} level="2" orientation="horizontal" labels x=${b.x} x-label=${b.xLabel}
      .valueFormat=${b.format} .data=${b.data} .series=${[{ key: b.key, label: b.measure }]}></bk-chart-bar>
    <bk-divider></bk-divider>
    <bk-stat-group min="2xs">${b.stats.map((s) => html`<bk-stat size="sm" label=${s.label} .value=${s.value} unit=${s.unit ?? nothing}></bk-stat>`)}</bk-stat-group>
  </bk-stack>
</bk-card>`;

interface Gauge { label: string; value: number; note: string; low?: number; high?: number }

/** A value in a range for each row. `low` and `high` pick the tone: at or above `high` is good. */
const metersCard = (heading: string, description: string, rows: Gauge[]) => html`<bk-card heading=${heading} description=${description} level="2">
  <bk-stack>
    ${rows.map((r) => html`<bk-meter label=${r.label} value=${r.value} max="100" low=${r.low ?? 25} high=${r.high ?? 45} optimum="100" show-value>${r.note}</bk-meter>`)}
  </bk-stack>
</bk-card>`;

const progressCard = (heading: string, description: string, rows: { label: string; value: number; max?: number; note?: string }[]) => html`<bk-card heading=${heading} description=${description} level="2">
  <bk-stack>
    ${rows.map((r) => html`<bk-progress label=${r.label} value=${r.value} max=${r.max ?? 100} show-value>${r.note ?? nothing}</bk-progress>`)}
  </bk-stack>
</bk-card>`;

/** Rows of thin bars that share one legend. */
const mixCard = (heading: string, description: string, names: string[], rows: { label: string; parts: number[] }[], colors?: string[]) => html`<bk-card heading=${heading} description=${description} level="2">
  <bk-stack>
    <bk-chart-legend .items=${names.map((label, i) => ({ label, color: colors?.[i] }))}></bk-chart-legend>
    ${rows.map((r) => html`<bk-lines>
      <bk-bar><bk-text variant="small">${r.label}</bk-text><bk-text slot="end" variant="small" muted tabular><bk-number value=${sum(r.parts)}></bk-number></bk-text></bk-bar>
      <bk-chart-stacked-bar variant="thin" bare aria-label="${heading}: ${r.label}" .data=${r.parts.map((value, i) => ({ label: names[i], value, color: colors?.[i] }))}></bk-chart-stacked-bar>
    </bk-lines>`)}
  </bk-stack>
</bk-card>`;

// From one step of the funnel to the next: the share that goes on, against its target.
const stepTargets = [35, 40, 70, 60];
const stepRates: Gauge[] = funnel.slice(1).map((s, i) => {
  const rate = Math.round((s.people / funnel[i].people) * 1000) / 10;
  return { label: `${funnel[i].step} → ${s.step.toLowerCase()}`, value: rate, note: `Target ${stepTargets[i]}%`, low: stepTargets[i] * 0.8, high: stepTargets[i] };
});

const funnelView = () => html`<bk-grid min="xl">
  ${barsCard({ heading: "Sign-up funnel", measure: "People", x: "step", xLabel: "Step", key: "people", data: funnel, stats: funnelStats })}
  ${metersCard("Step conversion", "The share of people who go on to the next step.", stepRates)}
  ${mixCard("Devices by step", "Where the people of a step come from.", deviceNames, funnelDevices)}
  ${progressCard("Goals", "November, 21 of 30 days.", goals)}
</bk-grid>`;

const segmentsView = () => html`<bk-grid min="xl">
  ${barsCard({ heading: "Visitors by plan", measure: "Visitors", x: "plan", xLabel: "Plan", key: "visitors", data: planVisitors, stats: segmentStats })}
  ${mixCard("Plans by region", "Active accounts and their plans.", planNames, regionPlans)}
  ${metersCard("Engagement by plan", "The share of accounts that come back in a week.", engagement)}
  ${progressCard("Onboarding", "The share of new accounts that did each step.", onboarding)}
</bk-grid>`;

const retentionView = () => html`<bk-grid min="xl">
  ${barsCard({ heading: "Retention after sign-up", measure: "Active accounts", x: "week", xLabel: "Time", key: "share", data: retention, format: unitPercent, stats: retentionStats })}
  ${mixCard("Cohorts today", "The accounts of each sign-up month.", cohortNames, cohorts, cohortColors)}
  ${metersCard("Week 4 by plan", "The share of accounts that are active after four weeks.", planRetention.map((r, i) => ({ ...r, low: [25, 40, 60][i] * 0.8, high: [25, 40, 60][i] })))}
  ${progressCard("Win-back campaign", "Accounts without a visit for 30 days.", winback)}
</bk-grid>`;

export const funnelsPage = (view: FunnelView = "funnel") => html`<bk-stack>
  <bk-page-header heading="Funnels and segments" description="How people move from the first visit to an active account, and who stays.">
    <bk-select slot="actions" class="mx-filter-wide" aria-label="Funnel" value="signup">
      <option value="signup">Sign-up funnel</option><option value="upgrade">Upgrade funnel</option><option value="invite">Invite funnel</option>
    </bk-select>
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New funnel</bk-button>
  </bk-page-header>
  <bk-tabs value=${view} label="Views">
    <bk-tabs-item value="funnel">Funnel</bk-tabs-item>
    <bk-tabs-item value="segments">Segments</bk-tabs-item>
    <bk-tabs-item value="retention">Retention</bk-tabs-item>
    <bk-tabs-panel value="funnel">${funnelView()}</bk-tabs-panel>
    <bk-tabs-panel value="segments">${segmentsView()}</bk-tabs-panel>
    <bk-tabs-panel value="retention">${retentionView()}</bk-tabs-panel>
  </bk-tabs>
</bk-stack>`;

/* ---------------------------------------------------------------- alerts and goals */

const thresholdControl = (t: Threshold) => {
  const name = `${t.label}: limit`;
  const format = { style: "unit", unit: "percent" } as const;
  if (t.control === "slider") return html`<bk-input-slider slot="end" class="mx-limit" aria-label=${name} value=${t.value} min=${t.min} max=${t.max} step=${t.step} show-value .formatOptions=${format}></bk-input-slider>`;
  if (t.control === "range") return html`<bk-input-slider-range slot="end" class="mx-limit" aria-label=${name} start-value=${t.value} end-value=${t.end ?? t.max} min=${t.min} max=${t.max} step=${t.step}
    show-value .formatOptions=${format}></bk-input-slider-range>`;
  return html`<bk-input-number slot="end" class="mx-limit-number" aria-label=${name} value=${t.value} min=${t.min} max=${t.max} step=${t.step} suffix=${t.suffix || nothing}
    .formatOptions=${{ useGrouping: true }}></bk-input-number>`;
};

/** A threshold: what it watches, its limit and whether it is on. The limit of a threshold that is off stays editable. */
const thresholdRow = (t: Threshold) => html`<bk-item icon=${t.icon} description=${t.description}>
  ${t.label}${t.fired ? html` <bk-chip size="sm" tone="danger" dot>Fired</bk-chip>` : nothing}
  ${thresholdControl(t)}
  <bk-switch slot="end" aria-label=${t.label} ?checked=${t.on}></bk-switch>
</bk-item>`;

export const alertsPage = () => html`<bk-stack>
  <bk-page-header heading="Alerts and goals" description="Metrics sends a message when a number of ${site} leaves its limits.">
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New alert</bk-button>
  </bk-page-header>
  <bk-alert tone="danger" variant="soft" heading="Load time is above 2.5 s">
    The p75 load time of /docs/api has been 3.1 s since 9:42 AM. Mina Okafor and Jonas Lindqvist got a message.
    <bk-button slot="actions" size="sm">Open the report</bk-button>
    <bk-button slot="actions" size="sm" variant="ghost" @click=${() => toast("The alert is muted for 1 hour.")}>Mute for 1 hour</bk-button>
  </bk-alert>
  <bk-grid ratio="2:1" min="lg">
    <bk-card heading="Thresholds" level="2">
      <bk-chip slot="actions" size="sm">${thresholds.filter((t) => t.on).length} of ${thresholds.length} on</bk-chip>
      <bk-stack>
        <bk-item-group divided heading="Alerts" level="3">${thresholds.filter((t) => t.group === "alert").map(thresholdRow)}</bk-item-group>
        <bk-item-group divided heading="Goals" level="3">${thresholds.filter((t) => t.group === "goal").map(thresholdRow)}</bk-item-group>
      </bk-stack>
      <bk-bar slot="footer">
        <bk-text variant="small" muted>A change counts from the next hour on.</bk-text>
        <bk-button slot="end">Reset</bk-button>
        <bk-button slot="end" variant="solid" tone="accent" @click=${() => toast("Thresholds saved", { tone: "success" })}>Save</bk-button>
      </bk-bar>
    </bk-card>
    <bk-stack>
      <bk-card heading="Who gets a message" level="2">
        <bk-item-group divided label="Who gets a message">
          ${recipients.map((p) => html`<bk-item description=${p.role}>
            <bk-avatar slot="start" name=${p.name} size="sm" decorative></bk-avatar>${p.name}
            <bk-switch slot="end" size="sm" aria-label="Message ${p.name}" ?checked=${p.on}></bk-switch>
          </bk-item>`)}
        </bk-item-group>
      </bk-card>
      <bk-card heading="Fired lately" level="2">
        <bk-timeline label="Fired lately">
          ${fired.map((f, i) => html`<bk-timeline-item heading=${f.heading} description=${f.description} time=${f.time} tone=${f.tone} ?current=${i === 0}></bk-timeline-item>`)}
        </bk-timeline>
      </bk-card>
    </bk-stack>
  </bk-grid>
</bk-stack>`;
