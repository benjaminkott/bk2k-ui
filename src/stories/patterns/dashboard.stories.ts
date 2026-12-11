import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ref } from "lit/directives/ref.js";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chart-bar-list.js";
import "../../components/bk-chart-line.js";
import "../../components/bk-filter-bar.js";
import "../../components/bk-grid.js";
import "../../components/bk-input-date-range.js";
import type { BkInputDateRange } from "../../components/bk-input-date-range.js";
import type { BkFilterBar, FilterBarRemoveDetail } from "../../components/bk-filter-bar.js";
import "../../components/bk-sortable.js";
import "../../components/bk-stack.js";
import "../../components/bk-stat.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Dashboard",
  parameters: {
    width: "2xl",
    docs: {
      description: {
        component: `A dashboard is cards in a grid. Each card shows all of its content, and the page scrolls. The cards of one row are equally high.

- **Layout.** \`bk-grid\` places the cards, as many columns as fit at \`min\`.
- **Arrange.** To let the user change the order, put the cards in \`<bk-sortable orientation="grid">\` instead. A handle in each card header moves it: drag it, press Space, the arrow keys and Space, or click it for a menu of moves. The app handles \`reorder\` and keeps the order (in its data and, if it wants, in its settings).
- **Filter.** One date range and a filter bar drive every chart of the page.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const WIDGETS = [
  { id: "revenue", label: "Revenue", value: 48210, delta: 0.062, format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } },
  { id: "visits", label: "Visits", value: 182400, delta: 0.084 },
  { id: "orders", label: "Orders", value: 1284, delta: -0.021 },
  { id: "tickets", label: "Open tickets", value: 37, delta: -0.12, inverted: true },
  { id: "errors", label: "Errors", value: 12, delta: 0.5, inverted: true },
  { id: "signups", label: "Sign-ups", value: 642, delta: 0.031 },
];

/** The cards in a sortable grid: move a card by its handle (drag, keyboard, or a click for the menu). The story sets `uncontrolled` (static markup); an app handles `reorder` and renders its new order. */
export const MovableCards: StoryObj = {
  name: "Movable cards",
  render: () => html`<bk-sortable uncontrolled orientation="grid" label="Dashboard" style="--bk-sortable-min: 16rem">
    ${WIDGETS.map((w) => html`<bk-card data-sortable-label=${w.label}>
      <bk-bar>
        <bk-stat label=${w.label} value=${w.value} delta=${w.delta} ?inverted=${!!w.inverted} delta-label="vs. last month"
          .valueFormat=${w.format} .deltaFormat=${{ style: "percent", maximumFractionDigits: 1 }}></bk-stat>
        <bk-button slot="end" variant="ghost" size="sm" data-sortable-handle icon="drag-indicator" label="Move ${w.label}"></bk-button>
      </bk-bar>
    </bk-card>`)}
  </bk-sortable>`,
};

const CHANNELS = [{ key: "web", label: "Web" }, { key: "app", label: "App" }, { key: "api", label: "API" }];
const DAYS = 60;
/** Deterministic daily visits per channel, so the story looks the same on every run. */
const VISITS = Array.from({ length: DAYS }, (_, i) => ({
  date: new Date(2026, 8, 1 + i),
  web: Math.round(12_000 + i * 60 + Math.sin(i / 3) * 1_200),
  app: Math.round(8_000 + i * 90 + Math.cos(i / 4) * 900),
  api: Math.round(3_000 + i * 15 + Math.sin(i / 2) * 400),
}));
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** One date range and a filter bar drive every chart of the page: the app keeps the state and draws again on `change`, `remove` and `clear`. */
export const DashboardWithFilters: StoryObj = {
  name: "Dashboard with filters",
  render: () => {
    let host: HTMLElement | undefined;
    let range: [string, string] = [iso(VISITS[0].date), iso(VISITS[DAYS - 1].date)];
    let narrowed = ["web", "app"];
    const draw = () => host && render(page(), host);
    const page = () => {
      const shown = CHANNELS.filter((c) => !narrowed.length || narrowed.includes(c.key));
      const rows = VISITS.filter((r) => iso(r.date) >= range[0] && iso(r.date) <= range[1]);
      const totals = shown.map((c) => ({ label: c.label, value: rows.reduce((a, r) => a + r[c.key as "web"], 0) }));
      return html`<bk-stack>
        <bk-bar>
          <bk-input-date-range label="Period" start-value=${range[0]} end-value=${range[1]} locale="en-GB"
            @change=${(e: Event) => { const el = e.currentTarget as BkInputDateRange; if (el.startValue && el.endValue) { range = [el.startValue, el.endValue]; draw(); } }}></bk-input-date-range>
        </bk-bar>
        <bk-filter-bar .items=${narrowed.map((k) => ({ key: k, label: `Channel: ${CHANNELS.find((c) => c.key === k)!.label}` }))}
          @remove=${(e: CustomEvent<FilterBarRemoveDetail>) => { narrowed = narrowed.filter((k) => k !== e.detail.key); draw(); }}
          @clear=${(e: Event) => { narrowed = []; (e.currentTarget as BkFilterBar).items = []; draw(); }}></bk-filter-bar>
        <bk-grid>
          <bk-card>
            <bk-chart-line heading="Visits per day" description="Channels in the filter" level="2" x="date" x-label="Date" show-summary .data=${rows} .series=${shown}></bk-chart-line>
          </bk-card>
          <bk-card>
            <bk-chart-bar-list label="Visits per channel" share show-summary .data=${totals}></bk-chart-bar-list>
          </bk-card>
        </bk-grid>
      </bk-stack>`;
    };
    return html`<div ${ref((el) => { host = el as HTMLElement | undefined; draw(); })}></div>`;
  },
};
