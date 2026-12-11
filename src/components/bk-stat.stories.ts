import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-stat.js";
import "./bk-stat-group.js";
import "./bk-chart-sparkline.js";
import "./bk-meter.js";
import "./bk-grid.js";
import "./bk-icon-tile.js";
import "./bk-card.js";

type Args = { label: string; value: string; unit: string; delta?: number; deltaLabel: string; inverted: boolean; note: string; size: string; notation: string; variant: string; order: string; tone: string };

const kpis = [["Models", 242118], ["Creators", 18342], ["Downloads", 408775], ["Boosts", 2832], ["Comments", 9120]] as const;

const meta = {
  title: "Display/Stat",
  component: "bk-stat",
  subcomponents: { BkStatGroup: "bk-stat-group" },
  args: { label: "Monthly active users", value: "12940", unit: "", delta: 0.084, deltaLabel: "vs September", inverted: false, note: "", size: "md", notation: "standard", variant: "default", order: "label-first", tone: "" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg", "xl"] },
    notation: { control: "inline-radio", options: ["standard", "compact"] },
    variant: { control: "inline-radio", options: ["default", "chip"] },
    order: { control: "inline-radio", options: ["label-first", "value-first", "delta-first"] },
    tone: { control: "select", options: ["", "accent", "info", "success", "warning", "danger", "attention"] },
  },
  parameters: { width: "xs" },
  render: (a) => html`<div>
    <bk-stat label=${a.label} value=${a.value} unit=${ifDefined(a.unit || undefined)} delta=${ifDefined(a.delta)} delta-format='{"style":"percent"}'
      delta-label=${ifDefined(a.deltaLabel || undefined)} ?inverted=${a.inverted} note=${ifDefined(a.note || undefined)} size=${a.size}
      notation=${a.notation} variant=${a.variant} order=${a.order} tone=${ifDefined(a.tone || undefined)}></bk-stat>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One figure with its name, change and note. */
export const Playground: Story = {};

/** A KPI row: value, delta against a named period, and a sparkline in the `chart` slot. */
export const KpiRow: Story = {
  name: "KPI row",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid>
    <bk-stat label="Monthly active users" value="12940" delta="0.084" delta-format='{"style":"percent"}' delta-label="vs September">
      <bk-chart-sparkline slot="chart" label="Monthly active users" .values=${[10200, 10480, 10900, 11050, 11320, 11800, 11760, 12100, 12350, 12500, 12710, 12940]}></bk-chart-sparkline></bk-stat>
    <bk-stat label="Revenue" value="48210" value-format='{"style":"currency","currency":"EUR","notation":"compact","maximumFractionDigits":1}'
      delta="-0.021" delta-format='{"style":"percent"}' delta-label="vs September">
      <bk-chart-sparkline slot="chart" label="Revenue per month" .values=${[42, 44, 47, 45, 49, 51, 50, 52, 49, 50, 49.2, 48.2]}></bk-chart-sparkline></bk-stat>
    <bk-stat label="p95 latency" value="182" unit="ms" delta="-24" delta-label="vs last week" inverted note="Lower is better"></bk-stat>
    <bk-stat label="Storage" value="888" unit="GB" note="of 1 TB">
      <bk-meter slot="chart" label="Storage used" value="88.8" max="100" low="70" high="90" optimum="0"></bk-meter></bk-stat>
  </bk-grid>`,
};

/** The hero figure: the one number a view leads with. */
export const Hero: Story = {
  parameters: { width: "md" },
  render: () => html`<div>
    <bk-stat size="lg" label="Downloads this month" value="1284310" delta="0.126" delta-format='{"style":"percent"}' delta-label="vs October"></bk-stat>
  </div>`,
};

/** `size="xl"`: the highlight figure of a marketing page. A huge value beside a picture, with one sentence under it in the lead register. */
export const Highlight: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid ratio="2:1" align="center">
    <div class="demo-placeholder">Picture</div>
    <bk-stat size="xl" order="value-first" value="0.39" value-format='{"style":"percent"}' label="fewer support tickets in the first month after the switch."></bk-stat>
  </bk-grid>`,
};

/** Numbers show in full; `notation="compact"` shortens them, `variant="chip"` puts the change on a pill. */
export const NotationAndChip: Story = {
  name: "Notation and chip",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid>
    <bk-stat label="Models" value="242118"></bk-stat>
    <bk-stat label="Models" value="242118" notation="compact"></bk-stat>
    <bk-stat label="Downloads" value="408775" delta="1240" delta-label="24 h" variant="chip"></bk-stat>
    <bk-stat label="Boosts" value="2832" delta="-3" delta-label="24 h" variant="chip"></bk-stat>
  </bk-grid>`,
};

/** `value-text` and `delta-text` show text that the app has already formatted. The numbers still set the direction and the tone. */
export const ReadyText: Story = {
  name: "Ready text",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid>
    <bk-stat label="Models" value="345867" value-text="345.867" delta="1240" delta-text="+1.240" delta-label="24 h"></bk-stat>
    <bk-stat label="Latency" value="0.42" value-text="0,42" unit="s" delta="-0.08" delta-text="−0,08" delta-label="24 h" inverted></bk-stat>
  </bk-grid>`,
};

/** `order` moves the figure or the change to the top, `tone` colours a value, the `start` slot takes an icon tile. */
export const StartAndOrder: Story = {
  name: "Start slot and order",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="sm" align="start">
    <bk-card padding="sm"><bk-stat size="sm" order="value-first" label="Spools" value="48"><bk-icon-tile slot="start" icon="archive" tone="accent"></bk-icon-tile></bk-stat></bk-card>
    <bk-card padding="sm"><bk-stat size="sm" order="value-first" tone="warning" label="Low stock" value="3"><bk-icon-tile slot="start" icon="warning" tone="warning"></bk-icon-tile></bk-stat></bk-card>
    <bk-card padding="sm"><bk-stat size="sm" order="delta-first" label="Downloads" value="1840" delta="0.12" delta-format='{"style":"percent"}'></bk-stat></bk-card>
    <bk-card padding="sm"><bk-stat size="sm" label="Label first" value="1.2" unit="kg"><bk-icon-tile slot="start" icon="label" tone="info"></bk-icon-tile></bk-stat></bk-card>
  </bk-grid>`,
};

/** `bk-stat-group` puts stats in a row with hairlines between them (`divided`) and wraps them when the row is too narrow. */
export const Group: Story = {
  parameters: { width: "2xl" },
  argTypes: { label: { control: false } },
  render: () => html`<bk-stat-group divided>${kpis.map(([l, v]) => html`<bk-stat label=${l} value=${v}></bk-stat>`)}</bk-stat-group>`,
};

/**
 * In a narrow row the stats wrap, and the rows are balanced. Eight stats with room for six make two rows of
 * four, not a row of six and a row of two. The hairlines follow, also between the rows.
 */
export const GroupWrapping: Story = {
  name: "Group wrapping",
  parameters: { width: "2xl" },
  render: () => html`<bk-card>
    <bk-stat-group divided>${[...kpis, ["Followers", 5120], ["Likes", 61204], ["Shares", 734]].map(([l, v]) => html`<bk-stat label=${l} value=${v} size="sm" delta="12" delta-label="24 h"></bk-stat>`)}</bk-stat-group>
  </bk-card>`,
};

/** Without `divided` the stats share the row with the components gap; `min` sets the narrowest stat. */
export const GroupPlain: Story = {
  name: "Group without lines",
  parameters: { width: "2xl" },
  render: () => html`<bk-stat-group min="xs">${kpis.slice(0, 4).map(([l, v]) => html`<bk-stat label=${l} value=${v} order="value-first"></bk-stat>`)}</bk-stat-group>`,
};

/** Sizes and directions: up good, down bad, down good (`inverted`), no change. */
export const States: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-grid min="xs">
    <bk-stat size="sm" label="Signups" value="1284" delta="112" delta-label="vs yesterday"></bk-stat>
    <bk-stat size="sm" label="Churned" value="42" delta="9" delta-label="vs yesterday" inverted></bk-stat>
    <bk-stat size="sm" label="Error rate" value="0.4" unit="%" delta="-0.3" delta-label="vs yesterday" inverted></bk-stat>
    <bk-stat size="sm" label="Open tickets" value="17" delta="0" delta-label="vs yesterday"></bk-stat>
  </bk-grid>`,
};

/** A KPI strip in a card: hairlines between the stats, none on the outer edges. */
export const InACard: Story = {
  name: "In a card",
  parameters: { width: "2xl" },
  render: () => html`<bk-card>
    <bk-stat-group divided>${kpis.map(([l, v]) => html`<bk-stat label=${l} value=${v}></bk-stat>`)}</bk-stat-group>
  </bk-card>`,
};

/** German: numbers, percent and the screen-reader direction word follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-stat label="Monatlich aktive Nutzer" value="12940" notation="compact" delta="0.084" delta-format='{"style":"percent"}' delta-label="ggü. September"></bk-stat>
  </div>`,
};

/** `--bk-stat-label-transform` and `--bk-stat-label-tracking` set an uppercase label. */
export const Tokens: Story = {
  render: () => html`<bk-stat label="Monthly active users" value="12940" style="--bk-stat-label-transform: uppercase; --bk-stat-label-tracking: var(--bk-tracking-label)"></bk-stat>`,
};
