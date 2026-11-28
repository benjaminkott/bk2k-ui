import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ref } from "lit/directives/ref.js";
import type { TableSortDetail } from "./bk-table.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-checkbox.js";
import "./bk-button.js";
import "./bk-stack.js";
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

/** `selection="multiple"` adds a checkbox per row and a select-all box; Shift+click takes a range, ↑/↓ move between the checkboxes, the app handles `select`. The table stays a native table: the checkbox is the state of the row. */
export const Selection: Story = {
  render: () => html`<bk-table selection="multiple" hover-rows .selectedKeys=${["/v1/webhooks"]}>
    <table><caption>Choose endpoints to restart</caption>
      <thead><tr><th scope="col">Endpoint</th><th scope="col">Region</th><th scope="col" data-type="number">p95</th></tr></thead>
      <tbody>${endpoints.map(([path, region, p95]) => html`<tr data-key=${path}>
        <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td>
      </tr>`)}</tbody>
    </table>
  </bk-table>`,
};

/** With `selection="single"` one row is chosen at a time and there is no select-all box. */
export const SingleSelection: Story = {
  name: "Single selection",
  render: () => html`<bk-table selection="single" hover-rows>
    <table><caption>Choose one endpoint</caption>${head}<tbody>${endpoints.map(([path, region, p95, status]) => html`<tr data-key=${path}>
      <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td><td><bk-chip size="sm" tone=${tone[status]}>${status}</bk-chip></td>
    </tr>`)}</tbody></table>
  </bk-table>`,
};

/** `th[data-resizable]` gets a drag handle: focus it and press Arrow Left or Right (Shift for larger steps, Home resets), or click it for a menu with Wider, Narrower and Reset width. */
export const ResizableColumns: Story = {
  name: "Resizable columns",
  parameters: { width: "xl" },
  render: () => html`<bk-table>
    <table><caption>Endpoints</caption>
      <thead><tr><th scope="col" data-resizable data-key="path">Endpoint</th><th scope="col" data-resizable data-key="region">Region</th><th scope="col" data-type="number">p95</th><th scope="col">Status</th></tr></thead>
      <tbody>${rows()}</tbody></table>
  </bk-table>`,
};

/** `th[data-pin="start"]` keeps a column at the inline start while the table scrolls sideways. */
export const PinnedColumn: Story = {
  name: "Pinned column",
  parameters: { width: "sm" },
  render: () => html`<bk-table density="compact">
    <table><caption>Requests per region</caption>
      <thead><tr><th scope="col" data-pin="start">Region</th>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => html`<th scope="col" data-type="number">${d}</th>`)}</tr></thead>
      <tbody>${["us-east-1", "eu-central-1", "ap-south-1"].map((r, i) => html`<tr><th scope="row">${r}</th>${[1, 2, 3, 4, 5, 6, 7].map((d) => html`<td data-type="number">${((i + 1) * 1234 * d).toLocaleString("en")}</td>`)}</tr>`)}</tbody>
    </table>
  </bk-table>`,
};

/** `tr[data-expandable]` followed by `tr[data-detail]` gets a disclosure button; the state is `data-expanded`. */
export const ExpandableRows: Story = {
  name: "Expandable rows",
  render: () => html`<bk-table>
    <table><caption>Endpoints with details</caption>${head}
      <tbody>${endpoints.slice(0, 3).map(([path, region, p95, status], i) => html`<tr data-expandable ?data-expanded=${i === 0}>
        <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td><td><bk-chip size="sm" tone=${tone[status]}>${status}</bk-chip></td>
      </tr><tr data-detail><td colspan="4">Last deploy to ${region} finished without errors; p95 stayed at ${p95} ms.</td></tr>`)}</tbody>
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

/** The keyboard focus of the parts the table adds: the sort button, the disclosure button and the resize handle (their styles are light DOM, so Storybook cannot simulate hover). */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-table sortable sort-key="p95" data-state="focus" data-state-part="th button.bk-table-sort">
      <table><caption>Sort button, focus</caption>${sortHead}<tbody>${rows(endpoints.slice(0, 1))}</tbody></table>
    </bk-table>
    <bk-table data-state="focus" data-state-part="button.bk-table-disclosure">
      <table><caption>Disclosure button, focus</caption>${head}<tbody><tr data-expandable><th scope="row">/v1/search</th><td>us-west-2</td><td data-type="number">205 ms</td><td>down</td></tr>
        <tr data-detail><td colspan="4">Details</td></tr></tbody></table>
    </bk-table>
    <bk-table data-state="focus" data-state-part=".bk-table-resize">
      <table><caption>Resize handle, focus</caption>
        <thead><tr><th scope="col" data-resizable>Endpoint</th><th scope="col">Region</th></tr></thead><tbody><tr><td>/v1/search</td><td>us-west-2</td></tr></tbody></table>
    </bk-table>
  </bk-stack>`,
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

/** With `persist-key` the widths of resizable columns stay in the app state and come back on the next visit. */
export const Persisted: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-table persist-key="docs-table-widths">
    <table><caption>Endpoints</caption>
      <thead><tr><th scope="col" data-resizable data-key="path">Endpoint</th><th scope="col" data-resizable data-key="region">Region</th><th scope="col" data-type="number">p95</th><th scope="col">Status</th></tr></thead>
      <tbody>${rows()}</tbody></table>
  </bk-table>`,
};
