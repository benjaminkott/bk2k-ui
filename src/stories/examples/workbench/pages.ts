import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import type { BkSplitGrid } from "../../../components/bk-split-grid.js";
import { messages, paneComposer } from "./conversation.js";
import { costByProject, minutesAgo, statusIcon, statusText, statusTone, suggestions, tasks, today, usageByDay, usageRows, type Task, type TaskStatus } from "./data.js";
import "../../../index.js";

export { conversation } from "./conversation.js";

const newTask = () => void toast("A new task starts here");
const byId = (id: string) => tasks.find((t) => t.id === id)!;

/* ---------------------------------------------------------------- side by side */

/** The layouts of the segmented control: the app sets `areas` or `cols` on the split grid. */
const layouts: Record<string, { areas?: string; cols: number }> = {
  focus: { areas: "a b, a c", cols: 0 },
  columns: { cols: 3 },
  rows: { cols: 1 },
};

function setLayout(e: Event) {
  const control = e.currentTarget as HTMLElement & { value: string };
  const grid = control.closest("bk-pane")!.querySelector("bk-split-grid") as BkSplitGrid;
  const layout = layouts[control.value];
  grid.areas = layout.areas;
  grid.cols = layout.cols;
}

function toggleZoom(e: Event) {
  const pane = (e.currentTarget as HTMLElement).closest("bk-surface")!;
  const on = !pane.hasAttribute("data-zoomed");
  pane.parentElement!.querySelectorAll("[data-zoomed]").forEach((t) => t.removeAttribute("data-zoomed"));
  pane.toggleAttribute("data-zoomed", on);
}

/** What each of the three conversations shows last. */
const logs: Record<string, () => unknown> = {
  rounding: messages,
  "search-index": () => html`
    <bk-message from="user" author="You" time=${today(14, 20)}>Rebuild the search index with the two new facets.</bk-message>
    <bk-message author="Assistant" time=${today(14, 21)}>The new index holds 61 % of the products. I check the facets while the rest loads.
      <bk-progress value="61" max="100" label="Products in the new index"></bk-progress>
      <bk-disclosure size="sm" label="Loading the products"><bk-spinner slot="end" variant="pulse" label="Running"></bk-spinner>
        <bk-code variant="terminal">$ make search-index FACETS=brand,material</bk-code></bk-disclosure>
    </bk-message>`,
  "sign-in-test": () => html`
    <bk-message from="user" author="You" time=${today(12, 31)}>The sign-in test fails about once in ten runs. Make it stable.</bk-message>
    <bk-message author="Assistant" time=${today(12, 38)}>The test waited for a fixed time. It now waits for the session request. 50 runs in a row pass.
      <bk-disclosure size="sm" label="Changed 3 files, ran the test 50 times"><bk-code>tests/sign-in.spec.ts
tests/helpers/session.ts
tests/config.ts</bk-code></bk-disclosure>
    </bk-message>`,
};

/** One pane: a layered surface with a small head (a compact panel), the log and a composer. */
const pane = (t: Task, selected = false) => html`<bk-surface layered padding="0" class="demo-wb-pane" ?selected=${selected}
    aria-current=${selected ? "true" : nothing}>
  <bk-panel class="demo-grow" heading=${t.title} description="${t.project} · ${statusText[t.status]}" level="2"
      tone=${t.status === "attention" ? "attention" : nothing}>
    <bk-button variant="ghost" slot="actions" size="sm" icon="open-in-full" label="Fill the view with ${t.title}" @click=${toggleZoom}></bk-button>
    <bk-message-list class="demo-grow demo-wb-log" label="Conversation: ${t.title}">${logs[t.id]()}</bk-message-list>
    ${paneComposer(t)}
  </bk-panel>
</bk-surface>`;

/** Three conversations side by side: the one that waits for the user is the wide column, the other two share the rest. */
export const sideBySidePage = () => html`<bk-pane label="Side by side">
  <bk-page-header slot="header" heading="Side by side" description="Three conversations in view. Choose a layout, drag the line between the columns.">
    <bk-segmented slot="actions" size="sm" value="focus" aria-label="Layout" @change=${setLayout}>
      <bk-segmented-item value="focus" icon="view-sidebar" label="One wide, two small"></bk-segmented-item>
      <bk-segmented-item value="columns" icon="view-column" label="Columns"></bk-segmented-item>
      <bk-segmented-item value="rows" icon="view-agenda" label="Rows"></bk-segmented-item>
    </bk-segmented>
    <bk-button slot="actions" size="sm" icon="add">Add a conversation</bk-button>
  </bk-page-header>
  <bk-split-grid class="demo-grow" min="280" areas="a b, a c" default-sizes="3 2" stack-below="640" label="Conversations" persist-key="workbench-side-by-side">
    ${pane(byId("rounding"), true)}${pane(byId("search-index"))}${pane(byId("sign-in-test"))}
  </bk-split-grid>
</bk-pane>`;

/* ---------------------------------------------------------------- overview */

/** A task as a card: where it belongs and its status on top, the last reply cut to two lines, the plan as a meter. */
const taskCard = (t: Task) => html`<bk-card href="#" heading=${t.title} tone=${t.status === "attention" ? "attention" : nothing}>
  <bk-bar slot="eyebrow">
    <bk-text variant="small" mono muted overflow="ellipsis">${t.project} · ${t.branch}</bk-text>
    <bk-chip slot="end" size="sm" tone=${statusTone[t.status]} dot>${statusText[t.status]}</bk-chip>
  </bk-bar>
  <bk-badge slot="start">
    <bk-logo name=${t.project} class="project-mark" decorative></bk-logo>
    <bk-icon slot="badge" name=${statusIcon[t.status]} size="sm" tone=${statusTone[t.status]}></bk-icon>
  </bk-badge>
  <bk-stack>
    <bk-lines>
      <bk-text variant="eyebrow" faint>Last reply · <bk-time-relative datetime=${minutesAgo(t.ago)}></bk-time-relative></bk-text>
      <bk-text overflow="lines" lines="2">${t.last}</bk-text>
    </bk-lines>
    <bk-meter size="sm" value=${t.done} max=${t.steps} tone=${t.status === "done" ? "success" : "accent"} label="Plan" value-text="${t.done} of ${t.steps} steps" show-value></bk-meter>
  </bk-stack>
  <bk-bar slot="footer">
    <bk-cluster nowrap><bk-avatar name=${t.owner} size="xs" decorative></bk-avatar><bk-text variant="small" muted overflow="ellipsis">${t.owner}</bk-text></bk-cluster>
    <bk-text slot="end" variant="small" muted>${t.model}</bk-text>
  </bk-bar>
</bk-card>`;

const group = (status: TaskStatus) => {
  const list = tasks.filter((t) => t.status === status);
  return html`<bk-stack>
    <bk-bar>
      <bk-text variant="h3" level="2">${statusText[status]}</bk-text>
      <bk-text slot="end" variant="small" muted>${list.length} ${list.length === 1 ? "task" : "tasks"}</bk-text>
    </bk-bar>
    <bk-grid min="300px">${list.map(taskCard)}</bk-grid>
  </bk-stack>`;
};

const count = (status: TaskStatus) => tasks.filter((t) => t.status === status).length;

const firstRun = () => html`<bk-page-section>
  <bk-stack>
    <bk-page-header heading="Tasks" description="A task is a conversation with the Assistant about one change in one project."></bk-page-header>
    <bk-empty-state icon="forum" heading="Start your first task" variant="dashed">
      Describe what you need. The Assistant makes a plan, works in a branch of your project and asks before it changes a file.
      <bk-button slot="actions" variant="solid" tone="accent" icon="add" @click=${newTask}>New task</bk-button>
      <bk-button slot="actions" icon="extension">Connect a project</bk-button>
    </bk-empty-state>
    <bk-stack>
      <bk-text variant="h3" level="2">Or start with one of these</bk-text>
      <bk-grid min="240px">
        ${suggestions.map((s) => html`<bk-card href="#" heading=${s.heading}>
          <bk-icon-tile slot="start" icon=${s.icon}></bk-icon-tile>
          <bk-icon slot="actions" name="arrow-forward" data-reveal></bk-icon>
          <bk-text variant="small" muted>${s.text}</bk-text>
        </bk-card>`)}
      </bk-grid>
    </bk-stack>
  </bk-stack>
</bk-page-section>`;

/** The open tasks as cards, grouped by status. `empty`: the first run, before the first task. */
export const overviewPage = (empty = false) => (empty ? firstRun() : html`
  <bk-page-section>
    <bk-page-header heading="Tasks" description="${tasks.length} tasks in 3 projects. ${count("attention")} wait for you.">
      <bk-button slot="actions" icon="tune">Projects</bk-button>
      <bk-button slot="actions" variant="solid" tone="accent" icon="add" @click=${newTask}>New task</bk-button>
    </bk-page-header>
  </bk-page-section>
  <bk-page-section sticky>
    <bk-bar>
      <bk-segmented size="sm" value="all" aria-label="Status">
        <bk-segmented-item value="all" count=${tasks.length}>All</bk-segmented-item>
        ${(["attention", "running", "done"] as const).map((s) => html`<bk-segmented-item value=${s} count=${count(s)} collapse>
          <bk-status-dot slot="start" tone=${statusTone[s]}></bk-status-dot>${statusText[s]}</bk-segmented-item>`)}
      </bk-segmented>
      <bk-input-text slot="end" class="demo-fw-xs" type="search" size="sm" clearable placeholder="Search tasks" aria-label="Search tasks"></bk-input-text>
      <bk-select slot="end" size="sm" icon="sort" value="recent" aria-label="Sort by" collapse>
        <option value="recent">Last reply</option>
        <option value="project">Project</option>
        <option value="cost">Cost</option>
      </bk-select>
    </bk-bar>
  </bk-page-section>
  <bk-page-section>
    <bk-stack>${(["attention", "running", "done"] as const).map(group)}</bk-stack>
  </bk-page-section>`);

/* ---------------------------------------------------------------- usage */

const usd = '{"style":"currency","currency":"USD"}';
const percent = '{"style":"percent"}';

/** What the work of the week took: figures, tokens per day, cost by project and a row for each task. */
export const usagePage = () => html`
  <bk-page-section>
    <bk-stack>
      <bk-page-header heading="Usage" description="The last seven days, all projects. The budget starts again on Monday.">
        <bk-segmented slot="actions" size="sm" value="week" aria-label="Period">
          <bk-segmented-item value="day">Day</bk-segmented-item>
          <bk-segmented-item value="week">Week</bk-segmented-item>
          <bk-segmented-item value="month">Month</bk-segmented-item>
        </bk-segmented>
        <bk-button slot="actions" size="sm" icon="download">Export</bk-button>
      </bk-page-header>
      <bk-card>
        <bk-stat-group divided min="11rem">
          <bk-stat label="Tasks" value="19" delta="4" delta-label="vs. last week"></bk-stat>
          <bk-stat label="Tokens" value="2771500" notation="compact" delta="0.12" delta-format=${percent} delta-label="vs. last week"></bk-stat>
          <bk-stat label="Cost" value="79.67" value-format=${usd} delta="-0.08" delta-format=${percent} inverted delta-label="vs. last week"></bk-stat>
          <bk-stat label="Budget of this week" value="64" unit="%">
            <bk-meter slot="chart" size="sm" value="64" max="100" low="70" high="90" optimum="0" aria-label="Budget of this week">$79.67 of $125.00</bk-meter>
          </bk-stat>
        </bk-stat-group>
      </bk-card>
      <bk-grid ratio="3:2" min="320px">
        <bk-card>
          <bk-chart-bar heading="Tokens per day" description="Input and output of all tasks" level="2" x="day" mode="stacked"
            .data=${usageByDay} .series=${[{ key: "input", label: "Input" }, { key: "output", label: "Output" }]}></bk-chart-bar>
        </bk-card>
        <bk-card heading="Cost by project" level="2">
          <bk-chart-bar-list label="Cost by project" share value-format=${usd} .data=${costByProject}></bk-chart-bar-list>
        </bk-card>
      </bk-grid>
      <bk-card heading="Tasks" level="2">
        <bk-chip slot="actions" size="sm">${usageRows.length} of 19</bk-chip>
        <bk-table flush hover-rows label="Tasks of the last seven days">
          <table>
            <thead><tr>
              <th scope="col">Task</th><th scope="col">Project</th><th scope="col">Model</th><th scope="col">Status</th>
              <th scope="col" data-type="number">Turns</th><th scope="col" data-type="number">Tokens</th><th scope="col" data-type="number">Cost</th>
            </tr></thead>
            <tbody>
              ${usageRows.map((r) => html`<tr>
                <th scope="row">${r.task}</th><td>${r.project}</td><td>${r.model}</td>
                <td><bk-chip size="sm" tone=${statusTone[r.status]} dot>${statusText[r.status]}</bk-chip></td>
                <td data-type="number">${r.turns}</td><td data-type="number">${r.tokens.toLocaleString("en")}</td>
                <td data-type="number">${r.cost.toLocaleString("en", { style: "currency", currency: "USD" })}</td>
              </tr>`)}
            </tbody>
          </table>
        </bk-table>
        <bk-bar slot="footer">
          <bk-text variant="small" muted>12 more tasks ended earlier.</bk-text>
          <bk-button slot="end" size="sm" variant="ghost" icon-end="arrow-forward">All tasks</bk-button>
        </bk-bar>
      </bk-card>
    </bk-stack>
  </bk-page-section>`;
