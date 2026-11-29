import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ref } from "lit/directives/ref.js";
import { ifDefined } from "lit/directives/if-defined.js";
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
import "../../components/bk-stack.js";
import "../../components/bk-surface.js";
import "../../components/bk-text.js";
import "../../components/bk-tiles.js";
import type { BkTiles, TilesReorderDetail } from "../../components/bk-tiles.js";

const meta = {
  title: "Patterns/Dashboard",
  parameters: {
    width: "2xl",
    docs: {
      description: {
        component: `A dashboard the user arranges. \`bk-tiles\` does the layout, the handle of each tile does the work:

- **Move.** Drag the handle, or focus it and press Space, the arrow keys and Space. The app handles \`reorder\` and keeps the order.
- **Resize.** \`data-tiles-span\` sets how many columns a tile spans. Focus the handle and press Shift+Right or Shift+Left. A click on the handle opens a menu with the same steps, so no drag is needed.
- **Keep.** \`persist-key\` and an \`id\` on each tile keep the spans. \`reset()\` goes back to the default layout.
- A live region announces every move and every new span.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const WIDGETS = [
  { id: "revenue", name: "Revenue", span: 2 },
  { id: "visits", name: "Visits" },
  { id: "orders", name: "Orders" },
  { id: "support", name: "Support", span: 2 },
  { id: "errors", name: "Errors" },
];

function move(e: CustomEvent<TilesReorderDetail>) {
  const el = e.currentTarget as BkTiles;
  const list = el.tiles;
  const [item] = list.splice(e.detail.from, 1);
  list.splice(e.detail.to, 0, item);
  el.append(...list);
}

/** Move a widget by keyboard: Space on the handle, the arrow keys, Space. Shift+Left and Shift+Right change the span. "Reset layout" restores the defaults. */
export const MovableWidgets: StoryObj = {
  name: "Movable widgets",
  render: () => html`<bk-stack>
    <bk-bar>
      <bk-text muted>Focus a handle: Space moves, Shift + arrows change the width.</bk-text>
      <bk-button slot="end" variant="outline" @click=${(e: Event) => ((e.target as HTMLElement).closest("bk-stack")!.querySelector("bk-tiles") as BkTiles).reset()}>Reset layout</bk-button>
    </bk-bar>
    <div class="demo-tiles-frame">
      <bk-tiles min="200" cols="3" persist-key="bk-dashboard-demo" @reorder=${move}>
        ${WIDGETS.map((w) => html`<bk-surface layered padding="0" class="demo-tile" id=${w.id} data-tiles-span=${ifDefined(w.span ? String(w.span) : undefined)} data-tiles-label=${w.name}>
          <bk-bar class="demo-tile-head">
            <bk-button variant="ghost" data-tiles-handle icon="drag-indicator" label="Move ${w.name}"></bk-button><strong>${w.name}</strong>
          </bk-bar>
          <bk-text class="demo-pad" muted>Widget ${w.name}</bk-text>
        </bk-surface>`)}
      </bk-tiles>
    </div>
  </bk-stack>`,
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
        <bk-grid min="20rem">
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
