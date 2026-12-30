import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render } from "lit";
import { ref } from "lit/directives/ref.js";
import type { BkTable, TableFilterDetail, TableReorderDetail, TableSortDetail } from "./bk-table.js";
import "./bk-alert.js";
import "./bk-card.js";
import "./bk-empty-state.js";
import "./bk-input-number.js";
import "./bk-input-text.js";
import "./bk-listbox.js";
import "./bk-chip.js";
import "./bk-checkbox.js";
import "./bk-button.js";
import "./bk-button-copy.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-lines.js";
import "./bk-grid.js";
import "./bk-visually-hidden.js";
import "./bk-table.js";

type Args = { variant: string; stickyHeader: boolean; sortable: boolean; sortKey: string; sortDir: string; hoverRows?: boolean; flush?: boolean; label?: string; skeletonRows?: number };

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

type Invoice = { id: string; customer: string; date: string; status: keyof typeof invoiceTone; lines: readonly (readonly [string, number, number])[] };
const invoiceTone = { paid: "success", open: "attention", overdue: "danger" } as const;
const invoices: Invoice[] = [
  { id: "INV-1042", customer: "Fernbrook Nursery", date: "2026-03-04", status: "paid", lines: [["Seed trays", 12, 4.5], ["Potting soil, 40 l", 6, 11.9]] },
  { id: "INV-1043", customer: "Alex Rivera", date: "2026-03-11", status: "open", lines: [["Pruning shears", 2, 24]] },
  { id: "INV-1044", customer: "Harbour Café", date: "2026-03-19", status: "overdue", lines: [["Herb planters", 8, 18.5], ["Drip irrigation kit", 1, 64], ["Delivery", 1, 9.9]] },
  { id: "INV-1051", customer: "Sam Okafor", date: "2026-04-02", status: "paid", lines: [["Watering can", 1, 15.9], ["Garden gloves", 3, 7.5]] },
  { id: "INV-1052", customer: "Fernbrook Nursery", date: "2026-04-15", status: "open", lines: [["Raised bed, cedar", 2, 129]] },
];
const money = (n: number) => n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const totalOf = (inv: Invoice) => inv.lines.reduce((sum, [, qty, price]) => sum + qty * price, 0);
const invoiceHead = html`<thead><tr><th scope="col">Invoice</th><th scope="col">Customer</th><th scope="col">Date</th><th scope="col">Status</th><th scope="col" data-type="number">Amount</th></tr></thead>`;
/** The row of an invoice and its detail row: the lines of the invoice in a table of their own. */
const invoiceRows = (inv: Invoice, open: boolean) => html`<tr data-key=${inv.id} data-expandable ?data-expanded=${open}>
    <th scope="row">${inv.id}</th><td>${inv.customer}</td><td>${inv.date}</td>
    <td><bk-chip size="sm" tone=${invoiceTone[inv.status]}>${inv.status}</bk-chip></td><td data-type="number">${money(totalOf(inv))}</td>
  </tr>
  <tr data-detail><td>${invoiceLines(inv)}</td></tr>`;
const invoiceLines = (inv: Invoice) => html`<bk-table flush><table><caption>Lines of ${inv.id}</caption>
  <thead><tr><th scope="col">Item</th><th scope="col" data-type="number">Quantity</th><th scope="col" data-type="number">Price</th><th scope="col" data-type="number">Amount</th></tr></thead>
  <tbody>${inv.lines.map(([item, qty, price]) => html`<tr><th scope="row">${item}</th><td data-type="number">${qty}</td><td data-type="number">${money(price)}</td><td data-type="number">${money(qty * price)}</td></tr>`)}</tbody>
</table></bk-table>`;
const months = [["2026-03", "March 2026"], ["2026-04", "April 2026"]] as const;
/** The invoices in one group per month, each with its subtotal; the total of all groups is in the footer. */
const groupedInvoices = (responsive: string) => html`<bk-table responsive=${responsive || nothing}>
  <table><caption>Invoices by month</caption>
    <thead><tr><th scope="col">Invoice</th><th scope="col">Customer</th><th scope="col">Status</th><th scope="col" data-type="number">Amount</th></tr></thead>
    ${months.map(([key, name], i) => {
      const list = invoices.filter((inv) => inv.date.startsWith(key));
      return html`<tbody data-key=${key} data-expandable ?data-expanded=${i === 0}>
        <tr><th scope="rowgroup" colspan="4">${name}</th></tr>
        ${list.map((inv) => html`<tr data-key=${inv.id}><th scope="row">${inv.id}</th><td>${inv.customer}</td>
          <td><bk-chip size="sm" tone=${invoiceTone[inv.status]}>${inv.status}</bk-chip></td><td data-type="number">${money(totalOf(inv))}</td></tr>`)}
        <tr data-subtotal><th scope="row" colspan="3">Subtotal ${name}</th><td data-type="number">${money(list.reduce((sum, inv) => sum + totalOf(inv), 0))}</td></tr>
      </tbody>`;
    })}
    <tfoot><tr><th scope="row" colspan="3">Total</th><td data-type="number">${money(invoices.reduce((sum, inv) => sum + totalOf(inv), 0))}</td></tr></tfoot>
  </table>
</bk-table>`;

const meta = {
  title: "Display/Table",
  component: "bk-table",
  args: { variant: "line", stickyHeader: false, sortable: true, sortKey: "p95", sortDir: "desc" },
  argTypes: {
    // Only on a first load: the Loading story shows it.
    skeletonRows: { control: false },
    variant: { control: "inline-radio", options: ["line", "striped", "grid"] },
   
    sortKey: { control: "inline-radio", options: ["path", "region", "p95"] },
    sortDir: { control: "inline-radio", options: ["asc", "desc"] },
    hoverRows: { control: false }, flush: { control: false },
    label: { control: false },
  },
  render: (a) => html`<bk-table variant=${a.variant} ?sticky-header=${a.stickyHeader}
    ?sortable=${a.sortable} sort-key=${a.sortKey} sort-dir=${a.sortDir}>
    <table><caption>Endpoint latency, last 24 hours</caption>${sortHead}<tbody>${rows(a.sortable ? sorted(a.sortKey, a.sortDir) : endpoints)}</tbody>
      <tfoot><tr><th scope="row">Median</th><td></td><td data-type="number">71 ms</td><td></td></tr></tfoot>
    </table>
  </bk-table>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `variant="striped"` tints every second row. */
export const Striped: Story = { args: { variant: "striped" } };

/** `variant="grid"` draws a line between the columns too. */
export const Grid: Story = { args: { variant: "grid"} };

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
  render: () => html`<bk-table>
    <table><caption>Requests per region</caption>
      <thead><tr><th scope="col" data-pin="start">Region</th>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => html`<th scope="col" data-type="number">${d}</th>`)}</tr></thead>
      <tbody>${["us-east-1", "eu-central-1", "ap-south-1"].map((r, i) => html`<tr><th scope="row">${r}</th>${[1, 2, 3, 4, 5, 6, 7].map((d) => html`<td data-type="number">${((i + 1) * 1234 * d).toLocaleString("en")}</td>`)}</tr>`)}</tbody>
    </table>
  </bk-table>`,
};

/** `tr[data-expandable]` followed by `tr[data-detail]` gets a disclosure button; the state is `data-expanded`. A click on the free area of the row opens it too. The detail row spans all columns, also the checkbox column. */
export const ExpandableRows: Story = {
  name: "Expandable rows",
  parameters: { width: "xl" },
  render: () => html`<bk-table selection="multiple">
    <table><caption>Invoices</caption>${invoiceHead}
      <tbody>${invoices.map((inv, i) => invoiceRows(inv, i === 0))}</tbody>
    </table>
  </bk-table>`,
};

/** `expandAll()` and `collapseAll()` open and close every row; the app puts them on its own buttons. Each row fires `toggle` (listen with `capture: true`). */
export const ExpandAll: Story = {
  name: "Expand all",
  parameters: { width: "xl" },
  render: () => {
    const all = (e: Event, open: boolean) => {
      const table = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-table")!;
      open ? table.expandAll() : table.collapseAll();
    };
    return html`<bk-stack>
      <bk-cluster>
        <bk-button size="sm" variant="outline" @click=${(e: Event) => all(e, true)}>Expand all</bk-button>
        <bk-button size="sm" variant="outline" @click=${(e: Event) => all(e, false)}>Collapse all</bk-button>
      </bk-cluster>
      <bk-table hover-rows>
        <table><caption>Invoices</caption>${invoiceHead}<tbody>${invoices.map((inv) => invoiceRows(inv, false))}</tbody></table>
      </bk-table>
    </bk-stack>`;
  },
};

/**
 * Row groups: one `tbody` per group, its first row has a `th scope="rowgroup"`. `tr[data-subtotal]` is the subtotal of
 * the group, the `tfoot` the total; the app computes both. `tbody[data-expandable]` opens and closes the group.
 */
export const RowGroups: Story = {
  name: "Row groups",
  parameters: { width: "xl" },
  render: () => groupedInvoices(""),
};

/** In card mode the head row of a group is a heading above the cards of the group. The subtotal is a card too. */
export const RowGroupsOnAPhone: Story = {
  name: "Row groups on a phone",
  parameters: { stage: "phone" },
  render: () => groupedInvoices("cards"),
};

export const StickyHeader: Story = {
  name: "Sticky header",
  render: () => html`<bk-table sticky-header class="demo-max-h-xs">
    <table><caption>All endpoints</caption>${head}<tbody>${rows([...endpoints, ...endpoints, ...endpoints])}</tbody></table>
  </bk-table>`,
};

/**
 * A wide table scrolls sideways inside the element and becomes a focusable region. The cells fade out on the side
 * that hides columns. The fade disappears at the end of the scroll.
 */
export const Wide: Story = {
  parameters: { width: "md" },
  render: () => html`<div>
    <bk-table>
      <table><caption>Requests per region</caption>
        <thead><tr><th scope="col">Region</th>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => html`<th scope="col" data-type="number">${d}</th>`)}</tr></thead>
        <tbody>${["us-east-1", "eu-central-1", "ap-south-1"].map((r, i) => html`<tr><th scope="row">${r}</th>${[1, 2, 3, 4, 5, 6, 7].map((d) => html`<td data-type="number">${((i + 1) * 1234 * d).toLocaleString("en")}</td>`)}</tr>`)}</tbody>
      </table>
    </bk-table>
  </div>`,
};

/**
 * `data-overflow="ellipsis"` keeps a long text (a user agent, a URL) on one line with an ellipsis, at most
 * `--bk-table-ellipsis-width` wide. The cell has the font of the row, so each row has the same height. `title` gives
 * the whole text to the pointer. A card (`responsive="cards"`) shows the whole text.
 */
export const LongText: Story = {
  name: "Long text",
  render: () => html`<bk-table>
    <table><caption>User agents</caption>
      <thead><tr><th scope="col">User agent</th><th scope="col">Last path</th><th scope="col" data-type="number">Sessions</th></tr></thead>
      <tbody>${[
        ["agent-cli/2.1.340 (sdk-ts, agent-sdk/0.3.310, client-app/backoffice/0.3.0)", "/v1/records/search?owner=alex-rivera&state=open&page=4", 161],
        ["fetchtool/8.18.0", "/v1/health", 8],
        ["Tallyway/5.0 (desktop; x86_64) Render/537.36 (layout engine) Viewer/140.0 Shell/537.36", "/v1/records/42/history", 1],
      ].map(([agent, path, n]) => html`<tr>
        <td data-overflow="ellipsis" title=${agent}>${agent}</td>
        <td data-overflow="ellipsis" title=${path}>${path}</td>
        <td data-type="number">${n}</td>
      </tr>`)}</tbody>
    </table>
  </bk-table>`,
};

/**
 * `data-overflow="nowrap"` keeps a short value on one line: a time, a relative time. The column grows for it, and the
 * long note wraps. A cell with `data-type="number"` keeps its unit on its line without the attribute.
 */
export const ShortValues: Story = {
  name: "Short values",
  parameters: { width: "md" },
  render: () => html`<bk-table>
    <table><caption>Requests</caption>
      <thead><tr><th scope="col">Time</th><th scope="col">Last seen</th><th scope="col">Note</th><th scope="col" data-type="number">Duration</th></tr></thead>
      <tbody>${[
        ["14:02:11", "3 seconds ago", "The record was saved after a retry because the first answer of the storage service did not arrive in time.", "1 240 ms"],
        ["14:01:58", "16 seconds ago", "Saved.", "38 ms"],
      ].map(([time, seen, note, ms]) => html`<tr>
        <td data-overflow="nowrap">${time}</td><td data-overflow="nowrap">${seen}</td><td>${note}</td><td data-type="number">${ms}</td>
      </tr>`)}</tbody>
    </table>
  </bk-table>`,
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

/**
 * A link with `data-row-link` makes its whole row a link: a click anywhere in the row follows it, and a middle click
 * or Ctrl + click opens it in a new tab. The copy button keeps its own click. The keyboard reaches each row through its link.
 */
export const RowLinks: Story = {
  name: "Row links",
  render: () => html`<bk-table hover-rows>
    <table><caption>Endpoints</caption>
      <thead><tr><th scope="col">Endpoint</th><th scope="col">Region</th><th scope="col" data-type="number">p95</th><th scope="col">Status</th><th scope="col"><bk-visually-hidden>Actions</bk-visually-hidden></th></tr></thead>
      <tbody>${endpoints.map(([path, region, p95, status]) => html`<tr>
        <th scope="row"><a data-row-link href=${`#endpoint${path}`}><code>${path}</code></a></th><td>${region}</td><td data-type="number">${p95} ms</td>
        <td><bk-chip size="sm" tone=${tone[status]}>${status}</bk-chip></td>
        <td><bk-button-copy value=${path} label="Copy endpoint"></bk-button-copy></td>
      </tr>`)}</tbody>
    </table>
  </bk-table>`,
};

/**
 * `th[data-filter]` gets a filter button; its popover shows the field with `slot="filter-<key>"`. Apply fires
 * `filter`, the app filters its rows (here: by status and region), and the active filters stay visible as chips.
 */
export const Filters: Story = {
  parameters: { width: "xl" },
  render: () => {
    const fill = (tbody: Element | undefined, filters: Record<string, unknown> = {}) => {
      if (!tbody) return;
      const status = (filters.status as string[] | undefined) ?? [];
      const region = String(filters.region ?? "").toLowerCase();
      render(rows(endpoints.filter(([, r, , s]) => (!status.length || status.includes(s)) && r.includes(region))), tbody as HTMLElement);
    };
    return html`<bk-table hover-rows @filter=${(e: CustomEvent<TableFilterDetail>) => fill((e.currentTarget as HTMLElement).querySelector("tbody")!, e.detail.filters)}>
      <table><caption>Endpoints</caption>
        <thead><tr><th scope="col">Endpoint</th><th scope="col" data-filter="region">Region</th><th scope="col" data-type="number">p95</th><th scope="col" data-filter="status">Status</th></tr></thead>
        <tbody ${ref((el) => fill(el))}></tbody></table>
      <bk-listbox slot="filter-status" label="Status" multiple><option value="healthy">Healthy</option><option value="degraded">Degraded</option><option value="down">Down</option></bk-listbox>
      <bk-input-text slot="filter-region" label="Region contains"></bk-input-text>
      <bk-empty-state slot="empty" icon="search-off" heading="No endpoints match">Change or clear the filters.</bk-empty-state>
    </bk-table>`;
  },
};

/** `column-menu` gives every header a menu: sort, pin, move (`data-reorderable`), hide (`data-hideable`) and a list of the columns to show. */
export const ColumnMenu: Story = {
  name: "Column menu",
  parameters: { width: "xl" },
  render: () => html`<bk-table column-menu sortable sort-key="path">
    <table><caption>Endpoints</caption>
      <thead><tr><th scope="col" data-sort="path" data-key="path">Endpoint</th><th scope="col" data-key="region" data-sort="region" data-hideable data-reorderable>Region</th>
        <th scope="col" data-type="number" data-key="p95" data-hideable data-reorderable>p95</th><th scope="col" data-key="status" data-hideable data-reorderable>Status</th></tr></thead>
      <tbody>${rows()}</tbody></table>
  </bk-table>`,
};

/** `busy` on a first load: skeleton rows under the header, `aria-busy` and one loading announcement. */
export const Loading: Story = {
  render: () => html`<bk-table busy skeleton-rows="4">
    <table><caption>Endpoints</caption>${head}<tbody></tbody></table>
  </bk-table>`,
};

/** A child with `slot="empty"` shows under the header while the body has no rows. */
export const Empty: Story = {
  render: () => html`<bk-table>
    <table><caption>Deployments</caption>${head}<tbody></tbody></table>
    <bk-empty-state slot="empty" icon="inbox" heading="No deployments yet">Deploy a service to see it here.
      <bk-button slot="actions" variant="solid">Deploy</bk-button></bk-empty-state>
  </bk-table>`,
};

/** A child with `slot="error"` takes the place of the rows (an alert); the retry button is the app's. */
export const ErrorState: Story = {
  name: "Error",
  render: () => html`<bk-table>
    <table><caption>Endpoints</caption>${head}<tbody>${rows()}</tbody></table>
    <bk-alert slot="error" tone="danger" heading="The endpoints could not be loaded">The server did not answer.
      <bk-button slot="actions" size="sm" icon="refresh">Try again</bk-button></bk-alert>
  </bk-table>`,
};

/** `sticky-footer` keeps the totals row in view, `th[data-pin="end"]` keeps the actions column at the inline end. */
export const StickyFooterAndEndPin: Story = {
  name: "Sticky footer and end pin",
  parameters: { width: "sm" },
  render: () => html`<bk-table sticky-header sticky-footer class="demo-max-h-xs">
    <table><caption>Invoice lines</caption>
      <thead><tr><th scope="col" data-pin="start">Item</th>${["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => html`<th scope="col" data-type="number">${d}</th>`)}<th scope="col" data-pin="end"><bk-visually-hidden>Actions</bk-visually-hidden></th></tr></thead>
      <tbody>${Array.from({ length: 12 }, (_, i) => html`<tr><th scope="row">Line\u00a0${i + 1}</th>${[1, 2, 3, 4, 5].map((d) => html`<td data-type="number">${(i + 1) * d * 10}.00</td>`)}
        <td data-pin="end"><bk-button variant="ghost" size="sm" icon="more-vert" label=${`Actions for line ${i + 1}`}></bk-button></td></tr>`)}</tbody>
      <tfoot><tr><th scope="row">Total</th>${[1, 2, 3, 4, 5].map((d) => html`<td data-type="number">${78 * d * 10}.00</td>`)}<td></td></tr></tfoot>
    </table>
  </bk-table>`,
};

/** `responsive="cards"`: below `--bk-table-cards-below` every row is a card of label and value pairs; the sort buttons stay above the cards. `th[data-card="hidden"]` leaves the column "Region" out of the cards; the table shows it. */
export const Cards: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-table responsive="cards" sortable sort-key="p95" sort-dir="desc" selection="multiple">
    <table><caption>Endpoints</caption>
      <thead><tr><th scope="col" data-sort="path">Endpoint</th><th scope="col" data-sort="region" data-card="hidden">Region</th>
        <th scope="col" data-type="number" data-sort="p95" data-sort-dir="desc">p95</th><th scope="col">Status</th></tr></thead>
      <tbody>${endpoints.map(([path, region, p95, status]) => html`<tr data-key=${path}>
      <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td><td><bk-chip size="sm" tone=${tone[status]}>${status}</bk-chip></td>
    </tr>`)}</tbody></table>
  </bk-table>`,
};

/**
 * `th[data-card="meta"]` puts a short value in the head of the card, next to the title. Here these are the position
 * with the disclosure button, and the change. The other values follow under the head, with their labels.
 */
export const CardHead: Story = {
  name: "Card head",
  parameters: { width: "xs" },
  render: () => html`<bk-table responsive="cards">
    <table><caption>Endpoints by p95</caption>
      <thead><tr><th scope="col" data-card="meta">#</th><th scope="col">Endpoint</th><th scope="col">Region</th>
        <th scope="col" data-type="number">p95</th><th scope="col" data-type="number" data-card="meta">Change</th></tr></thead>
      <tbody>${endpoints.slice(0, 3).map(([path, region, p95], i) => html`<tr data-expandable ?data-expanded=${i === 0}>
        <td data-type="number">${i + 1}</td><th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td><td data-type="number">${i % 2 ? "−" : "+"}${i + 2}</td>
      </tr><tr data-detail><td colspan="5">Last deploy to ${region} finished without errors.</td></tr>`)}</tbody>
    </table>
  </bk-table>`,
};

/**
 * `navigation="cell"` makes the table a grid with one Tab stop: the arrow keys move between the cells. Enter or F2 on a
 * `td[data-editable]` opens a field, Enter saves (the `edit` event), Esc cancels.
 */
export const CellNavigation: Story = {
  name: "Cell navigation",
  render: () => {
    const prices: Record<string, string> = { "/v1/deployments": "49.00", "/v1/webhooks": "12.50", "/v1/search": "7.90" };
    const fill = (tbody: Element | null | undefined) => tbody && render(Object.entries(prices).map(([path, price]) => html`<tr data-key=${path}>
      <th scope="row"><code>${path}</code></th><td data-editable data-field="number" data-type="number">${price}</td><td data-editable>Alex Rivera</td></tr>`), tbody as HTMLElement);
    return html`<bk-table navigation="cell" @edit=${(e: CustomEvent<{ key: string; value: string; column: string }>) => {
      if (e.detail.column === "price") prices[e.detail.key] = Number(e.detail.value).toFixed(2);
      fill((e.currentTarget as HTMLElement).querySelector("tbody"));
    }}>
      <table><caption>Prices per request</caption>
        <thead><tr><th scope="col">Endpoint</th><th scope="col" data-key="price" data-type="number">Price</th><th scope="col" data-key="owner">Owner</th></tr></thead>
        <tbody ${ref((el) => fill(el))}></tbody></table>
    </bk-table>`;
  },
};

/**
 * `navigation="field"` for a table whose cells are fields: Enter goes to the same column of the next row, Shift+Enter to the previous
 * one, as in a spreadsheet. Tab goes through all fields.
 */
export const FieldNavigation: Story = {
  name: "Field navigation",
  render: () => html`<bk-table navigation="field" surface>
    <table><caption>Labels to print</caption>
      <thead><tr><th scope="col">Box</th><th scope="col">Text</th><th scope="col">Second line</th><th scope="col">Copies</th></tr></thead>
      <tbody>${[["Salt", "Coarse"], ["Sugar", ""], ["Flour", "Type 550"], ["Rice", ""]].map(([text, line], i) => html`<tr>
        <th scope="row">${i + 1}</th>
        <td><bk-input-text size="sm" aria-label=${`Text of label ${i + 1}`} value=${text}></bk-input-text></td>
        <td><bk-input-text size="sm" aria-label=${`Second line of label ${i + 1}`} value=${line}></bk-input-text></td>
        <td><bk-input-number size="sm" aria-label=${`Copies of label ${i + 1}`} min="0" max="99" value="1"></bk-input-number></td></tr>`)}</tbody></table>
  </bk-table>`,
};

/** `reorderable` adds a handle to every row: Space lifts, ↑/↓ move, Space drops; drag it, or click it for a menu. The app moves the row in `reorder`. */
export const ReorderRows: Story = {
  name: "Reorder rows",
  render: () => {
    const list = [...endpoints];
    const fill = (tbody: Element | null | undefined) => tbody && render(list.map(([path, region, p95]) => html`<tr data-key=${path}>
      <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td></tr>`), tbody as HTMLElement);
    return html`<bk-table reorderable @reorder=${(e: CustomEvent<TableReorderDetail>) => {
      const [item] = list.splice(e.detail.from, 1);
      list.splice(e.detail.to, 0, item);
      fill((e.currentTarget as HTMLElement).querySelector("tbody"));
    }}>
      <table><caption>Failover order</caption>
        <thead><tr><th scope="col">Endpoint</th><th scope="col">Region</th><th scope="col" data-type="number">p95</th></tr></thead>
        <tbody ${ref((el) => fill(el))}></tbody></table>
    </bk-table>`;
  },
};

/** `toCSV()` returns the rows as CSV (RFC 4180, raw numbers from `data-value`); Ctrl+C copies the selected rows for a spreadsheet. */
export const CopyAndExport: Story = {
  name: "Copy and export",
  render: () => {
    let table: BkTable | undefined;
    const download = () => {
      if (!table) return;
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([table.toCSV()], { type: "text/csv" })), download: "endpoints.csv" });
      a.click();
      URL.revokeObjectURL(a.href);
    };
    return html`<bk-stack>
      <bk-table selection="multiple" ${ref((el) => (table = el as BkTable))} .selectedKeys=${["/v1/webhooks", "/v1/search"]}>
        <table><caption>Endpoints</caption>
          <thead><tr><th scope="col">Endpoint</th><th scope="col">Region</th><th scope="col" data-type="number">p95</th></tr></thead>
          <tbody>${endpoints.map(([path, region, p95]) => html`<tr data-key=${path}><th scope="row"><code>${path}</code></th><td>${region}</td>
            <td data-type="number" data-value=${p95}>${p95} ms</td></tr>`)}</tbody></table>
      </bk-table>
      <bk-cluster><bk-button icon="download" @click=${download}>Export CSV</bk-button></bk-cluster>
    </bk-stack>`;
  },
};

/** `virtual` renders only the rows in view from `rows` and `renderRow`; here 10 000 rows, with a sticky header and cell navigation. */
export const VirtualRows: Story = {
  name: "Virtual rows",
  render: () => {
    const items = Array.from({ length: 10000 }, (_, i) => ({ id: `e${i}`, path: `/v1/events/${i + 1}`, region: endpoints[i % 5][1], p95: 40 + ((i * 37) % 180) }));
    return html`<bk-table virtual sticky-header navigation="cell" class="demo-max-h-xs" .rows=${items}
      .renderRow=${(r: (typeof items)[number]) => html`<tr data-key=${r.id}><th scope="row"><code>${r.path}</code></th><td>${r.region}</td><td data-type="number">${r.p95} ms</td></tr>`}>
      <table><caption>Event log</caption>
        <thead><tr><th scope="col">Event</th><th scope="col">Region</th><th scope="col" data-type="number">p95</th></tr></thead>
        <tbody></tbody></table>
    </bk-table>`;
  },
};

/** With `virtual`, `rowKey` and `renderDetail` the table renders the detail row of each open row; it measures the detail rows, so the rows after them keep their place. */
export const VirtualDetailRows: Story = {
  name: "Virtual detail rows",
  render: () => {
    const items = Array.from({ length: 5000 }, (_, i) => ({ id: `e${i}`, path: `/v1/events/${i + 1}`, region: endpoints[i % 5][1], p95: 40 + ((i * 37) % 180) }));
    type Item = (typeof items)[number];
    return html`<bk-table virtual sticky-header class="demo-max-h-xs" .rows=${items} .rowKey=${(r: Item) => r.id}
      .renderRow=${(r: Item) => html`<tr data-key=${r.id} data-expandable><th scope="row"><code>${r.path}</code></th><td>${r.region}</td><td data-type="number">${r.p95} ms</td></tr>`}
      .renderDetail=${(r: Item) => html`<bk-lines><span>Received in ${r.region}.</span><span>The p95 of the last hour was ${r.p95} ms.</span></bk-lines>`}>
      <table><caption>Event log</caption>
        <thead><tr><th scope="col">Event</th><th scope="col">Region</th><th scope="col" data-type="number">p95</th></tr></thead>
        <tbody></tbody></table>
    </bk-table>`;
  },
};

/** `tr[data-group]` rows open and close the rows of a higher `data-level` below them; the table becomes a treegrid (←/→ close and open). */
export const GroupedRows: Story = {
  name: "Grouped rows",
  render: () => html`<bk-table>
    <table><caption>Requests by month</caption>
      <thead><tr><th scope="col">Month</th><th scope="col">Region</th><th scope="col" data-type="number">Requests</th></tr></thead>
      <tbody>
        <tr data-group data-key="march" data-expanded><th scope="row">March</th><td></td><td data-type="number">2,400</td></tr>
        <tr data-level="1"><td>/v1/deployments</td><td>us-east-1</td><td data-type="number">1,500</td></tr>
        <tr data-level="1"><td>/v1/webhooks</td><td>eu-central-1</td><td data-type="number">900</td></tr>
        <tr data-group data-key="april"><th scope="row">April</th><td></td><td data-type="number">3,100</td></tr>
        <tr data-level="1"><td>/v1/deployments</td><td>us-east-1</td><td data-type="number">2,000</td></tr>
        <tr data-level="1"><td>/v1/search</td><td>us-west-2</td><td data-type="number">1,100</td></tr>
      </tbody></table>
  </bk-table>`,
};

/** `data-level` nests rows of the same columns: folders and files. */
export const TreeRows: Story = {
  name: "Tree rows",
  render: () => html`<bk-table>
    <table><caption>Files</caption>
      <thead><tr><th scope="col">Name</th><th scope="col" data-type="number">Size</th></tr></thead>
      <tbody>
        <tr data-key="src" data-expanded><td>src</td><td data-type="number">48 kB</td></tr>
        <tr data-key="components" data-level="1" data-expanded><td>components</td><td data-type="number">40 kB</td></tr>
        <tr data-level="2"><td>button.ts</td><td data-type="number">12 kB</td></tr>
        <tr data-level="2"><td>table.ts</td><td data-type="number">28 kB</td></tr>
        <tr data-level="1"><td>index.ts</td><td data-type="number">8 kB</td></tr>
        <tr><td>package.json</td><td data-type="number">2 kB</td></tr>
      </tbody></table>
  </bk-table>`,
};

/** With `flush` the text of the first and last column lines up with the heading of the card. Hover and selected tints still span the full row. */
export const Flush: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-card heading="Endpoints">
    <bk-table flush hover-rows><table>${head}<tbody>${rows()}</tbody></table></bk-table>
  </bk-card>`,
};

/** `surface` gives the table a surface of its own: one element, no `bk-card` around it. In card mode the surface falls away. */
export const Surface: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-stack>
    <bk-table surface sticky-header sortable sort-key="p95" sort-dir="desc" hover-rows responsive="cards">
      <table>${sortHead}<tbody>${endpoints.map(([path, region, p95, status]) => html`<tr data-key=${path}>
        <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td><td><bk-chip size="sm" tone=${tone[status]}>${status}</bk-chip></td>
      </tr>`)}</tbody></table>
    </bk-table>
  </bk-stack>`,
};

/** On a phone the surface falls away: the sort bar stands above free row cards. */
export const SurfaceOnAPhone: Story = {
  name: "Surface on a phone",
  parameters: { stage: "phone" },
  render: () => html`<bk-table surface sortable sort-key="p95" sort-dir="desc" responsive="cards">
    <table>${sortHead}<tbody>${endpoints.map(([path, region, p95, status]) => html`<tr data-key=${path}>
      <th scope="row"><code>${path}</code></th><td>${region}</td><td data-type="number">${p95} ms</td><td><bk-chip size="sm" tone=${tone[status]}>${status}</bk-chip></td>
    </tr>`)}</tbody></table>
  </bk-table>`,
};

const plans = ["Starter", "Team", "Business"];
const features: [string, string, string, string][] = [
  ["Projects", "3", "Unlimited", "Unlimited"],
  ["Members", "Up to 2", "Up to 10", "Unlimited"],
  ["Custom domain", "no", "yes", "yes"],
  ["Version history", "yes", "yes", "yes"],
  ["Shared templates", "no", "yes", "yes"],
  ["Single sign-on", "no", "no", "yes"],
  ["Audit log", "no", "no", "yes"],
  ["Priority support", "no", "yes", "yes"],
];
const comparison = () => html`<bk-table label="Plans">
  <table><caption>Compare the plans</caption>
    <thead><tr><th scope="col" data-pin="start">Feature</th>${plans.map((p) => html`<th scope="col" data-type="check" ?data-highlight=${p === "Team"}>${p}</th>`)}</tr></thead>
    <tbody>
      <tr><th scope="row">Price per month</th><td>$0</td><td>$12</td><td>$29</td></tr>
      ${features.map(([name, ...values]) => html`<tr><th scope="row">${name}</th>${values.map((v) => html`<td>${v}</td>`)}</tr>`)}
    </tbody>
  </table>
</bk-table>`;

/**
 * A comparison of plans. `data-type="check"` on the plan columns shows yes and no as a check mark and a dash, with a
 * hidden "Yes" or "No" for a screen reader. Other values ("Unlimited") stay text. `data-highlight` marks the recommended
 * plan from the header to the last row, and `data-pin="start"` keeps the feature names in view.
 */
export const Comparison: Story = {
  parameters: { width: "lg" },
  render: comparison,
};

/** On a phone the table scrolls sideways; the pinned feature column stays at the start. */
export const ComparisonOnAPhone: Story = {
  name: "Comparison on a phone",
  parameters: { stage: "phone" },
  render: comparison,
};

/** The keyboard focus of the parts the table adds: the sort, disclosure (of a row and of a group), filter, column menu and row handle buttons, the resize handle, a grid cell and a tree row (their styles are light DOM, so Storybook cannot simulate hover). */
export const States: Story = {
  render: () => html`<bk-grid cols="2">
    <bk-table data-state="focus" data-state-part="tr[tabindex='0']">
      <table><caption>Tree row, focus</caption>
        <thead><tr><th scope="col">Name</th><th scope="col" data-type="number">Size</th></tr></thead>
        <tbody><tr data-key="src" data-expanded><td>src</td><td data-type="number">48 kB</td></tr><tr data-level="1"><td>index.ts</td><td data-type="number">8 kB</td></tr></tbody></table>
    </bk-table>
    <bk-table navigation="cell" data-state="focus" data-state-part="[tabindex='0']">
      <table><caption>Grid cell, focus</caption>
        <thead><tr><th scope="col">Endpoint</th><th scope="col">Region</th></tr></thead><tbody><tr><th scope="row">/v1/search</th><td>us-west-2</td></tr></tbody></table>
    </bk-table>
    <bk-table sortable sort-key="p95" data-state="focus" data-state-part="th button.bk-table-sort">
      <table><caption>Sort button, focus</caption>${sortHead}<tbody>${rows(endpoints.slice(0, 1))}</tbody></table>
    </bk-table>
    <bk-table data-state="focus" data-state-part="button.bk-table-disclosure">
      <table><caption>Disclosure button, focus</caption>${head}<tbody><tr data-expandable><th scope="row">/v1/search</th><td>us-west-2</td><td data-type="number">205 ms</td><td>down</td></tr>
        <tr data-detail><td colspan="4">Details</td></tr></tbody></table>
    </bk-table>
    <bk-table data-state="focus" data-state-part="th[scope='rowgroup'] > button.bk-table-disclosure">
      <table><caption>Group disclosure button, focus</caption>
        <thead><tr><th scope="col">Invoice</th><th scope="col" data-type="number">Amount</th></tr></thead>
        <tbody data-key="march" data-expandable data-expanded><tr><th scope="rowgroup" colspan="2">March</th></tr><tr><th scope="row">INV-1042</th><td data-type="number">125.40</td></tr>
          <tr data-subtotal><th scope="row">Subtotal</th><td data-type="number">125.40</td></tr></tbody></table>
    </bk-table>
    <bk-table data-state="focus" data-state-part=".bk-table-resize">
      <table><caption>Resize handle, focus</caption>
        <thead><tr><th scope="col" data-resizable>Endpoint</th><th scope="col">Region</th></tr></thead><tbody><tr><td>/v1/search</td><td>us-west-2</td></tr></tbody></table>
    </bk-table>
    <bk-table data-state="focus" data-state-part="th > .bk-table-filter">
      <table><caption>Filter button, focus</caption>
        <thead><tr><th scope="col" data-filter="region">Region</th><th scope="col">Endpoint</th></tr></thead><tbody><tr><td>us-west-2</td><td>/v1/search</td></tr></tbody></table>
    </bk-table>
    <bk-table column-menu data-state="focus" data-state-part="th > .bk-table-menu">
      <table><caption>Column menu button, focus</caption>
        <thead><tr><th scope="col">Endpoint</th><th scope="col">Region</th></tr></thead><tbody><tr><td>/v1/search</td><td>us-west-2</td></tr></tbody></table>
    </bk-table>
    <bk-table reorderable data-state="focus" data-state-part=".bk-table-handle">
      <table><caption>Row handle, focus</caption>
        <thead><tr><th scope="col">Endpoint</th><th scope="col">Region</th></tr></thead><tbody><tr><td>/v1/search</td><td>us-west-2</td></tr></tbody></table>
    </bk-table>
  </bk-grid>`,
};

/** The card supplies the frame and inset. The table aligns automatically, also through layout wrappers. */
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

/** `--bk-table-head-transform` and `--bk-table-head-tracking` set uppercase header cells. */
export const Tokens: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-table style="--bk-table-head-transform: uppercase; --bk-table-head-tracking: var(--bk-tracking-label)">
    <table><caption>Endpoints</caption>${head}<tbody>${rows()}</tbody></table>
  </bk-table>`,
};
