import { html, nothing, render } from "lit";
import { ref } from "lit/directives/ref.js";
import { toast } from "../../../components/bk-toast-group.js";
import type { BkDrawer } from "../../../components/bk-drawer.js";
import type { TableSortDetail } from "../../../components/bk-table.js";
import { owners, pageHistory, pages, sections, site, statuses, type PageRow, type Section, type Status } from "./data.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chart-bar.js";
import "../../../components/bk-chart-sparkline.js";
import "../../../components/bk-checkbox.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-combobox.js";
import "../../../components/bk-divider.js";
import "../../../components/bk-drawer.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-filter-bar.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-link.js";
import "../../../components/bk-number.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-pagination.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-table.js";
import "../../../components/bk-text.js";
import "../../../components/bk-timeline.js";
import "../../../components/bk-timeline-item.js";
import "../../../components/bk-toolbar.js";
import "../../../components/bk-visually-hidden.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/close.js";
import "../../../icons/set/download.js";
import "../../../icons/set/external.js";
import "../../../icons/set/notifications.js";
import "../../../icons/set/search.js";
import "../../../icons/set/search-off.js";
// end of icons

const sectionName = Object.fromEntries(sections) as Record<Section, string>;

const PAGE_SIZE = 10;
type SortKey = "path" | "section" | "owner" | "views" | "visitors" | "bounce" | "status";

/** What the user chose on the report: the filters, the order, the page and the rows. */
interface Report {
  query: string;
  sections: Section[];
  status: "all" | Status;
  owner: string;
  sortKey: SortKey;
  sortDir: "asc" | "desc";
  page: number;
  selected: Set<string>;
  detail: PageRow;
}

const matches = (s: Report) => {
  const query = s.query.trim().toLowerCase();
  return pages.filter((p) => (!s.sections.length || s.sections.includes(p.section)) && (s.status === "all" || p.status === s.status)
    && (!s.owner || p.owner === s.owner) && (!query || p.path.includes(query) || p.title.toLowerCase().includes(query)));
};

const sorted = (rows: PageRow[], key: SortKey, dir: "asc" | "desc") =>
  [...rows].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (dir === "desc" ? -1 : 1));

/* ---------------------------------------------------------------- filters */

type Change = (patch: Partial<Report>) => void;

const filters = (s: Report, change: Change) => html`<bk-bar>
  <bk-input-text class="mx-search" type="search" clearable icon="search" placeholder="Search pages…" aria-label="Search pages" .value=${s.query}
    @input=${(e: Event) => change({ query: (e.target as HTMLInputElement).value })}></bk-input-text>
  <bk-select class="mx-filter-wide" multiple placeholder="All sections" aria-label="Section" .values=${s.sections}
      @change=${(e: Event) => change({ sections: (e.target as HTMLElement & { values: Section[] }).values })}>
    ${sections.map(([value, label]) => html`<option value=${value}>${label}</option>`)}
  </bk-select>
  <bk-select class="mx-filter" aria-label="Status" .value=${s.status} @change=${(e: Event) => change({ status: (e.target as HTMLSelectElement).value as Report["status"] })}>
    <option value="all">Any status</option>
    ${Object.entries(statuses).map(([value, [label]]) => html`<option value=${value}>${label}</option>`)}
  </bk-select>
  <bk-combobox class="mx-filter-wide" clearable placeholder="Any owner" aria-label="Owner" .value=${s.owner}
      @change=${(e: Event) => change({ owner: (e.target as HTMLInputElement).value })}>
    ${owners.map((o) => html`<option value=${o}>${o}</option>`)}
  </bk-combobox>
</bk-bar>`;

/** The filters in use: a filter bar with a chip for each, and Clear all. The key of a chip names its filter. */
const chips = (s: Report, change: Change) => {
  const items = [
    ...s.sections.map((v) => ({ key: `section:${v}`, label: `Section: ${sectionName[v]}` })),
    ...(s.status !== "all" ? [{ key: "status", label: `Status: ${statuses[s.status][0]}` }] : []),
    ...(s.owner ? [{ key: "owner", label: `Owner: ${s.owner}` }] : []),
    ...(s.query.trim() ? [{ key: "query", label: `Search: ${s.query.trim()}` }] : []),
  ];
  const remove = (e: CustomEvent<{ key: string }>) => {
    const [key, value] = e.detail.key.split(":");
    if (key === "section") change({ sections: s.sections.filter((x) => x !== value) });
    else if (key === "status") change({ status: "all" });
    else if (key === "owner") change({ owner: "" });
    else change({ query: "" });
  };
  return html`<bk-filter-bar label="Filters in use" .items=${items} ?hidden=${!items.length} @remove=${remove} @clear=${() => change(noFilters)}></bk-filter-bar>`;
};

const noFilters: Partial<Report> = { query: "", sections: [], status: "all", owner: "" };

/* ---------------------------------------------------------------- table */

const tableOf = (s: Report, rows: PageRow[], change: Change, open: (row: PageRow) => void) => {
  const all = rows.length > 0 && rows.every((r) => s.selected.has(r.path));
  const some = rows.some((r) => s.selected.has(r.path));
  const select = (paths: string[], on: boolean) => {
    const selected = new Set(s.selected);
    for (const p of paths) on ? selected.add(p) : selected.delete(p);
    change({ selected });
  };
  return html`<bk-table sortable hover-rows label="Pages" sort-key=${s.sortKey} sort-dir=${s.sortDir}
      @sort=${(e: CustomEvent<TableSortDetail>) => change({ sortKey: e.detail.key as SortKey, sortDir: e.detail.dir, page: 1 })}>
    <table>
      <thead><tr>
        <th scope="col"><bk-checkbox aria-label="Select all rows of this page" .checked=${all} .indeterminate=${some && !all}
          @change=${(e: Event) => select(rows.map((r) => r.path), (e.target as HTMLInputElement).checked)}></bk-checkbox></th>
        <th scope="col" data-sort="path">Page</th>
        <th scope="col" data-sort="section">Section</th>
        <th scope="col" data-sort="owner">Owner</th>
        <th scope="col" data-type="number" data-sort="views" data-sort-dir="desc">Views</th>
        <th scope="col" data-type="number" data-sort="visitors" data-sort-dir="desc">Visitors</th>
        <th scope="col" data-type="number" data-sort="bounce">Bounce rate</th>
        <th scope="col">Last 14 days</th>
        <th scope="col" data-sort="status">Status</th>
        <th scope="col"><bk-visually-hidden>Details</bk-visually-hidden></th>
      </tr></thead>
      <tbody>${rows.map((r) => html`<tr data-selected=${s.selected.has(r.path) ? "" : nothing}>
        <td><bk-checkbox aria-label="Select ${r.path}" .checked=${s.selected.has(r.path)}
          @change=${(e: Event) => select([r.path], (e.target as HTMLInputElement).checked)}></bk-checkbox></td>
        <th scope="row"><bk-text variant="inherit" mono overflow="nowrap">${r.path}</bk-text></th>
        <td>${sectionName[r.section]}</td>
        <td><bk-cluster nowrap><bk-avatar name=${r.owner} size="xs" decorative></bk-avatar><bk-text variant="inherit" overflow="ellipsis">${r.owner}</bk-text></bk-cluster></td>
        <td data-type="number"><bk-number value=${r.views}></bk-number></td>
        <td data-type="number"><bk-number value=${r.visitors}></bk-number></td>
        <td data-type="number"><bk-number value=${r.bounce} percent digits="1"></bk-number></td>
        <td><bk-chart-sparkline label="Views of ${r.path}, last 14 days" .values=${r.trend} class="row-trend"></bk-chart-sparkline></td>
        <td><bk-chip size="sm" tone=${statuses[r.status][1]} dot>${statuses[r.status][0]}</bk-chip></td>
        <td><bk-button size="sm" variant="ghost" label="Details of ${r.path}" @click=${() => open(r)}>Details</bk-button></td>
      </tr>`)}</tbody>
    </table>
  </bk-table>`;
};

/** Under the table: the actions of the chosen rows at the start, the pages at the end. */
const footer = (s: Report, total: number, change: Change) => html`<bk-bar slot="footer">
  ${s.selected.size
    ? html`<bk-cluster>
        <bk-text variant="small" muted>${s.selected.size} chosen</bk-text>
        <bk-toolbar label="Chosen rows">
          <bk-button size="sm" icon="download" @click=${() => toast(`${s.selected.size} rows exported`, { tone: "success" })}>Export</bk-button>
          <bk-button size="sm" icon="notifications" @click=${() => toast("Alert created for the chosen pages")}>Create alert</bk-button>
          <bk-button variant="ghost" size="sm" icon="close" label="Clear the choice" @click=${() => change({ selected: new Set() })}></bk-button>
        </bk-toolbar>
      </bk-cluster>`
    : html`<bk-text variant="small" muted>Choose rows to export them or to create an alert.</bk-text>`}
  <bk-pagination slot="end" show-summary label="Pages of the report" .page=${s.page} total=${total} page-size=${PAGE_SIZE}
    @change=${(e: Event) => change({ page: (e.target as HTMLElement & { page: number }).page })}></bk-pagination>
</bk-bar>`;

/* ---------------------------------------------------------------- details drawer */

const details = (r: PageRow) => html`<bk-stack>
  <bk-cluster>
    <bk-chip tone=${statuses[r.status][1]} dot>${statuses[r.status][0]}</bk-chip>
    <bk-chip>${sectionName[r.section]}</bk-chip>
  </bk-cluster>
  <bk-facts min="2xs">
    <bk-facts-item label="Title">${r.title}</bk-facts-item>
    <bk-facts-item label="Owner">${r.owner}</bk-facts-item>
    <bk-facts-item label="Views"><bk-number value=${r.views}></bk-number></bk-facts-item>
    <bk-facts-item label="Visitors"><bk-number value=${r.visitors}></bk-number></bk-facts-item>
    <bk-facts-item label="Bounce rate"><bk-number value=${r.bounce} percent digits="1"></bk-number></bk-facts-item>
    <bk-facts-item label="Load time, p75"><bk-number value=${r.load} digits="1"></bk-number> s</bk-facts-item>
    <bk-facts-item label="Address" wide><bk-link href="#">https://${site}${r.path}</bk-link></bk-facts-item>
  </bk-facts>
  <bk-divider></bk-divider>
  <bk-chart-bar heading="Views" description="Last 14 days" level="3" variant="minimal" x="day" x-label="Day" class="chart-sm"
    .data=${r.trend.map((views, i) => ({ day: String(8 + i), views }))} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
  <bk-divider></bk-divider>
  <bk-text strong level="3">History</bk-text>
  <bk-timeline label="History">
    ${pageHistory.map((h, i) => html`<bk-timeline-item heading=${h.heading} description=${h.description} time=${h.time} tone=${h.tone} ?current=${i === 0}></bk-timeline-item>`)}
  </bk-timeline>
</bk-stack>`;

/* ---------------------------------------------------------------- page */

const report = (s: Report, change: Change, open: (row: PageRow) => void) => {
  const found = matches(s);
  const rows = sorted(found, s.sortKey, s.sortDir).slice((s.page - 1) * PAGE_SIZE, s.page * PAGE_SIZE);
  return html`
    <bk-page-header heading="Pages" description="Every page of ${site} with its traffic from October 23 to November 21.">
      <bk-chip slot="badges"><bk-number value=${found.length}></bk-number></bk-chip>
      <bk-button slot="actions" icon="download">Export</bk-button>
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">Save as report</bk-button>
    </bk-page-header>
    <bk-stack>${filters(s, change)}${chips(s, change)}</bk-stack>
    <bk-card>
      ${found.length
        ? html`${tableOf(s, rows, change, open)}${footer(s, found.length, change)}`
        : html`<bk-empty-state icon="search-off" heading="No page matches these filters" level="2">
            Remove a filter or search for another word. The report covers <bk-number value=${pages.length}></bk-number> pages.
            <bk-button slot="actions" variant="solid" tone="accent" @click=${() => change(noFilters)}>Clear the filters</bk-button>
            <bk-button slot="actions">Change the period</bk-button>
          </bk-empty-state>`}
    </bk-card>
    <bk-drawer placement="end" size="md" heading=${s.detail.path} description="Details of the page">
      ${details(s.detail)}
      <bk-button slot="footer" data-close value="close">Close</bk-button>
      <bk-button slot="footer" variant="solid" tone="accent" icon-end="external" href="#">Open the page</bk-button>
    </bk-drawer>`;
};

/**
 * The report of all pages. The page keeps what the user chose and draws itself again after each
 * change: the app owns the rows, the table only shows them. `empty` starts with filters that
 * match no page.
 */
export function reportPage(empty = false) {
  const state: Report = {
    query: empty ? "checkout" : "", sections: empty ? ["docs"] : ["docs", "blog"], status: empty ? "errors" : "all", owner: "",
    sortKey: "views", sortDir: "desc", page: 1, selected: new Set(empty ? [] : ["/docs/install", "/docs/api"]), detail: pages[0],
  };
  let host: HTMLElement | undefined;
  const change: Change = (patch) => {
    // A new filter starts at the first page.
    Object.assign(state, "page" in patch || "selected" in patch || "detail" in patch ? {} : { page: 1 }, patch);
    draw();
  };
  const open = (row: PageRow) => {
    change({ detail: row });
    host?.querySelector<BkDrawer>("bk-drawer")?.show();
  };
  const draw = () => host && render(report(state, change, open), host);
  return html`<bk-stack ${ref((el) => { host = el as HTMLElement | undefined; draw(); })}></bk-stack>`;
}
