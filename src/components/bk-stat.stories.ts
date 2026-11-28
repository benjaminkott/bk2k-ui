import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-stat.js";
import "./bk-sparkline.js";
import "./bk-meter.js";
import "./bk-grid.js";
import "./bk-icon-tile.js";
import "./bk-card.js";

type Args = { label: string; value: string; unit: string; delta?: number; deltaLabel: string; inverted: boolean; note: string; size: string; notation: string; variant: string; order: string; tone: string };

const meta = {
  title: "Display/Stat",
  component: "bk-stat",
  args: { label: "Monthly active users", value: "12940", unit: "", delta: 0.084, deltaLabel: "vs September", inverted: false, note: "", size: "md", notation: "standard", variant: "default", order: "label-first", tone: "" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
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

export const Playground: Story = {};

/** A KPI row: value, delta against a named period, and a sparkline in the `chart` slot. */
export const KpiRow: Story = {
  name: "KPI row",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="200px">
    <bk-stat label="Monthly active users" value="12940" delta="0.084" delta-format='{"style":"percent"}' delta-label="vs September">
      <bk-sparkline slot="chart" label="Monthly active users" .values=${[10200, 10480, 10900, 11050, 11320, 11800, 11760, 12100, 12350, 12500, 12710, 12940]}></bk-sparkline></bk-stat>
    <bk-stat label="Revenue" value="48210" value-format='{"style":"currency","currency":"EUR","notation":"compact","maximumFractionDigits":1}'
      delta="-0.021" delta-format='{"style":"percent"}' delta-label="vs September">
      <bk-sparkline slot="chart" label="Revenue per month" .values=${[42, 44, 47, 45, 49, 51, 50, 52, 49, 50, 49.2, 48.2]}></bk-sparkline></bk-stat>
    <bk-stat label="p95 latency" value="182" unit="ms" delta="-24" delta-label="vs last week" inverted note="Lower is better"></bk-stat>
    <bk-stat label="Storage" value="888" unit="GB" note="of 1 TB">
      <bk-meter slot="chart" label="Storage used" value="88.8" max="100" low="70" high="90" optimum="0"></bk-meter></bk-stat>
  </bk-grid>`,
};

/** The hero figure: the one number a view leads with (≥ 48px, same sans, proportional figures). */
export const Hero: Story = {
  parameters: { width: "md" },
  render: () => html`<div>
    <bk-stat size="lg" label="Downloads this month" value="1284310" delta="0.126" delta-format='{"style":"percent"}' delta-label="vs October"></bk-stat>
  </div>`,
};

/**
 * Numbers in full by default (an insights tool shows 242,118, not 242.1K); `notation="compact"`
 * shortens from 10,000. `variant="chip"` puts the change on a soft tone pill for dense tiles.
 */
export const NotationAndChip: Story = {
  name: "Notation and chip",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="200px">
    <bk-stat label="Models" value="242118"></bk-stat>
    <bk-stat label="Models" value="242118" notation="compact"></bk-stat>
    <bk-stat label="Downloads" value="408775" delta="1240" delta-label="24 h" variant="chip"></bk-stat>
    <bk-stat label="Boosts" value="2832" delta="-3" delta-label="24 h" variant="chip"></bk-stat>
  </bk-grid>`,
};

/**
 * `order="value-first"` puts the figure above its name, `delta-first` the change on top; `tone`
 * colours a value that needs attention. The `start` slot takes a visual before
 * the figures, such as an icon tile. Stat tiles of an inventory app, each in a card.
 */
export const StartAndOrder: Story = {
  name: "Start slot and order",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="200px">
    <bk-card padding="sm"><bk-stat size="sm" order="value-first" label="Spools" value="48"><bk-icon-tile slot="start" icon="archive" tone="accent"></bk-icon-tile></bk-stat></bk-card>
    <bk-card padding="sm"><bk-stat size="sm" order="value-first" tone="warning" label="Low stock" value="3"><bk-icon-tile slot="start" icon="warning" tone="warning"></bk-icon-tile></bk-stat></bk-card>
    <bk-card padding="sm"><bk-stat size="sm" order="delta-first" label="Downloads" value="1840" delta="0.12" delta-format='{"style":"percent"}'></bk-stat></bk-card>
    <bk-card padding="sm"><bk-stat size="sm" label="Label first" value="1.2" unit="kg"><bk-icon-tile slot="start" icon="label" tone="info"></bk-icon-tile></bk-stat></bk-card>
  </bk-grid>`,
};

/** Sizes and directions: up good, down bad, down good (`inverted`), no change. */
export const States: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-grid min="180px">
    <bk-stat size="sm" label="Signups" value="1284" delta="112" delta-label="vs yesterday"></bk-stat>
    <bk-stat size="sm" label="Churned" value="42" delta="9" delta-label="vs yesterday" inverted></bk-stat>
    <bk-stat size="sm" label="Error rate" value="0.4" unit="%" delta="-0.3" delta-label="vs yesterday" inverted></bk-stat>
    <bk-stat size="sm" label="Open tickets" value="17" delta="0" delta-label="vs yesterday"></bk-stat>
  </bk-grid>`,
};

/** German: numbers, percent and the screen-reader direction word follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-stat label="Monatlich aktive Nutzer" value="12940" notation="compact" delta="0.084" delta-format='{"style":"percent"}' delta-label="ggü. September"></bk-stat>
  </div>`,
};
