import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ref } from "lit/directives/ref.js";
import type { TableSortDetail } from "./bk-table.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-checkbox.js";
import "./bk-button.js";
import "./bk-table.js";

type Args = { variant: string; density: string; stickyHeader: boolean; sortable: boolean; sortKey: string; sortDir: string; hoverRows?: boolean; label?: string };

const endpoints = [
  ["/v1/deployments", "us-east-1", 48, "healthy"],
  ["/v1/webhooks", "eu-central-1", 71, "healthy"],
  ["/v1/keys/rotate", "ap-south-1", 63, "degraded"],
  ["/v1/artifacts", "eu-west-1", 112, "healthy"],
  ["/v1/search", "us-west-2", 205, "down"],
] as const;
const tone = { healthy: "success", degraded: "warning", down: "danger" } as const;

const rows = (list: readonly (readonly [string, string, number, keyof typeof tone])[] = endpoints) => list.map(([path, region, p95, status]) => html`<tr>
  <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td>
  <td><bk-chip size="sm" tone=${tone[status]}>${status}</bk-chip></td>
</tr>`);

const head = html`<thead><tr><th scope="col">Endpoint</th><th scope="col">Region</th><th scope="col" data-type="number">p95</th><th scope="col">Status</th></tr></thead>`;
/** The same head with sort keys: with `sortable` the cells become sort buttons. */
const sortHead = html`<thead><tr><th scope="col" data-sort="path">Endpoint</th><th scope="col" data-sort="region">Region</th>
  <th scope="col" data-type="number" data-sort="p95" data-sort-dir="desc">p95</th><th scope="col">Status</th></tr></thead>`;
const column = { path: 0, region: 1, p95: 2 } as const;
const sorted = (key: string, dir: string) => {
  const i = column[key as keyof typeof column];
  if (i === undefined) return endpoints;
  return [...endpoints].sort((a, b) => (a[i] < b[i] ? -1 : a[i] > b[i] ? 1 : 0) * (dir === "desc" ? -1 : 1));
};

const meta = {
  title: "Display/Table",
  component: "bk-table",
  args: { variant: "line", density: "default", stickyHeader: false, sortable: true, sortKey: "p95", sortDir: "desc" },
  argTypes: {
    variant: { control: "inline-radio", options: ["line", "striped", "grid"] },
    density: { control: "inline-radio", options: ["compact", "default", "comfortable"] },
    sortKey: { control: "inline-radio", options: ["path", "region", "p95"] },
    sortDir: { control: "inline-radio", options: ["asc", "desc"] },
    hoverRows: { control: false },
    label: { control: false },
  },
  render: (a) => html`<bk-table variant=${a.variant} density=${a.density} ?sticky-header=${a.stickyHeader}
    ?sortable=${a.sortable} sort-key=${a.sortKey} sort-dir=${a.sortDir}>
    <table><caption>Endpoint latency, last 24 hours</caption>${sortHead}<tbody>${rows(a.sortable ? sorted(a.sortKey, a.sortDir) : endpoints)}</tbody>
      <tfoot><tr><th scope="row">Median</th><td></td><td data-type="number">71 ms</td><td></td></tr></tfoot>
    </table>
  </bk-table>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const Striped: Story = { args: { variant: "striped" } };

export const Grid: Story = { args: { variant: "grid", density: "compact" } };

/** `aria-selected="true"` on rows, with a checkbox column to choose them. */
export const Selection: Story = {
  render: () => html`<bk-table @change=${(e: Event) => {
      const box = e.target as HTMLInputElement & HTMLElement;
      box.closest("tr")?.setAttribute("aria-selected", String(box.checked));
    }}>
    <table><caption>Choose endpoints to restart</caption>
      <thead><tr><th scope="col"><span class="demo-sr-only">Selected</span></th><th scope="col">Endpoint</th><th scope="col">Region</th><th scope="col" data-type="number">p95</th></tr></thead>
      <tbody>${endpoints.map(([path, region, p95], i) => html`<tr aria-selected=${i === 1 ? "true" : "false"}>
        <td><bk-checkbox aria-label=${`Select ${path}`} ?checked=${i === 1}></bk-checkbox></td>
        <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td>
      </tr>`)}</tbody>
    </table>
  </bk-table>`,
};

/** With a height, `sticky-header` keeps the header row in view while the rows scroll. */
export const StickyHeader: Story = {
  name: "Sticky header",
  render: () => html`<bk-table sticky-header class="demo-max-h-xs">
    <table><caption>All endpoints</caption>${head}<tbody>${rows([...endpoints, ...endpoints, ...endpoints])}</tbody></table>
  </bk-table>`,
};

/** A wide table scrolls sideways inside the element and becomes a focusable region. */
export const Wide: Story = {
  parameters: { width: "md" },
  render: () => html`<div>
    <bk-table density="compact">
      <table><caption>Requests per region</caption>
        <thead><tr><th scope="col">Region</th>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => html`<th scope="col" data-type="number">${d}</th>`)}</tr></thead>
        <tbody>${["us-east-1", "eu-central-1", "ap-south-1"].map((r, i) => html`<tr><th scope="row">${r}</th>${[1, 2, 3, 4, 5, 6, 7].map((d) => html`<td data-type="number">${((i + 1) * 1234 * d).toLocaleString("en")}</td>`)}</tr>`)}</tbody>
      </table>
    </bk-table>
  </div>`,
};

/**
 * `sortable` turns header cells with `data-sort` into sort buttons. The table fires `sort`; the app
 * sorts its rows and renders them again (here: into the `tbody`). A new column starts with its
 * `data-sort-dir` (p95: descending).
 */
export const Sortable: Story = {
  render: () => {
    const fill = (tbody: Element | undefined, key = "path", dir = "asc") => tbody && render(rows(sorted(key, dir)), tbody as HTMLElement);
    return html`<bk-table sortable sort-key="path" sort-dir="asc" hover-rows
      @sort=${(e: CustomEvent<TableSortDetail>) => fill((e.currentTarget as HTMLElement).querySelector("tbody")!, e.detail.key, e.detail.dir)}>
      <table><caption>Endpoint latency, last 24 hours</caption>${sortHead}<tbody ${ref((el) => fill(el))}></tbody></table>
    </bk-table>`;
  },
};

/** `hover-rows` marks the row under the pointer, for rows that open or select something. */
export const HoverRows: Story = {
  name: "Hover rows",
  render: () => html`<bk-table hover-rows>
    <table><caption>Endpoints</caption>${head}<tbody>${rows()}</tbody></table>
  </bk-table>`,
};

/** In a container: the card gives the frame, the table the rows. */
export const InACard: Story = {
  name: "In a card",
  parameters: { width: "xl" },
  render: () => html`<bk-card heading="Endpoints">
    <bk-button variant="ghost" slot="actions" icon="refresh" label="Refresh"></bk-button>
    <bk-table><table>${head}<tbody>${rows()}</tbody></table></bk-table>
  </bk-card>`,
};
