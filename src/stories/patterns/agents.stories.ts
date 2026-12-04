import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render } from "lit";
import { lineDiff, type CodeDiffFile } from "../../components/bk-code-diff.js";
import type { BkComposer } from "../../components/bk-composer.js";
import { toast } from "../../components/bk-toast-group.js";
import "../../components/bk-alert.js";
import "../../components/bk-attachment.js";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chip.js";
import "../../components/bk-cluster.js";
import "../../components/bk-code-diff.js";
import "../../components/bk-code.js";
import "../../components/bk-composer.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-icon.js";
import "../../components/bk-item-group.js";
import "../../components/bk-item.js";
import "../../components/bk-lines.js";
import "../../components/bk-link.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-menu-label.js";
import "../../components/bk-menu-list.js";
import "../../components/bk-menu.js";
import "../../components/bk-message-approval.js";
import "../../components/bk-message-branches.js";
import "../../components/bk-message-feedback.js";
import "../../components/bk-message-list.js";
import "../../components/bk-message-tool.js";
import "../../components/bk-message.js";
import "../../components/bk-meter.js";
import "../../components/bk-panel.js";
import "../../components/bk-preview.js";
import "../../components/bk-select.js";
import "../../components/bk-split.js";
import "../../components/bk-stack.js";
import "../../components/bk-status-dot.js";
import "../../components/bk-surface.js";
import "../../components/bk-switch.js";
import "../../components/bk-table.js";
import "../../components/bk-tasks-item.js";
import "../../components/bk-tasks.js";
import "../../components/bk-text.js";
import "../../components/bk-toast.js";

const meta = {
  title: "Patterns/Agents",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `The work of an agent around the conversation: the start, the states of a run, the plan, the subagents, the context, the permissions, the memory, the list of sessions, the notifications, the scheduled runs, the review of the changes, and the result beside the chat.

- A run is **running**, **stopped**, **failed** or **done**. Each state shows in the reply itself, not in a banner above the page.
- A session that waits for the user has the tone \`attention\`. It comes first in the list.
- The agent shows its plan before it starts. While it works, the plan shows the progress.
- The composer shows what the agent reads: the attached files, the context used and the model.
- The agent changes files only as a proposal. The user keeps or undoes each file, or all at once.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

const ASK = html`<bk-message from="user" author="You">Find out why the order total is one cent off.</bk-message>`;
const PARTIAL = html`<p>The cart rounds each line and then the sum. The invoices round only the sum, so the two can differ by one cent.</p>`;

/**
 * Start: an empty conversation. The empty state says what the agent can do. Its actions are prompt suggestions: one fills the
 * composer; the user changes the text and sends it.
 */
export const Start: Story = {
  render: () => {
    const fill = (e: Event) => {
      const composer = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector<BkComposer>("bk-composer")!;
      composer.value = (e.currentTarget as HTMLElement).dataset.prompt!;
      composer.focus();
    };
    return html`<bk-stack>
      <bk-empty-state icon="forum" heading="What do you want to change?">
        The Assistant makes a plan, works in a branch of your project and asks before it changes a file.
        ${["Find the cause of a failing test", "Update the dependencies", "Write release notes for the last version"].map((p) => html`<bk-button slot="actions" size="sm" data-prompt=${p} @click=${fill}>${p}</bk-button>`)}
      </bk-empty-state>
      <bk-composer label="Message to the Assistant" placeholder="Describe the change…"></bk-composer>
    </bk-stack>`;
  },
};

/**
 * Running: the reply streams (`status="streaming"`). The composer is `busy`: its stop button ends the run.
 * The user can still send a message; it goes into the running turn.
 */
export const Running: Story = {
  render: () => html`<bk-stack>
    <bk-message-list label="Conversation">
      ${ASK}
      <bk-message author="Assistant" status="streaming">${PARTIAL}</bk-message>
    </bk-message-list>
    <bk-composer busy label="Message to the Assistant" placeholder="Add to the running turn…"></bk-composer>
  </bk-stack>`,
};

/**
 * Stopped: the user stopped the run. The partial reply stays. The status line says who stopped it, and
 * one action continues the run.
 */
export const Stopped: Story = {
  render: () => html`<bk-message-list label="Conversation">
    ${ASK}
    <bk-message author="Assistant">
      ${PARTIAL}
      <bk-text slot="status" variant="small" muted>Stopped by you</bk-text>
      <bk-button slot="actions" data-reveal="false" size="sm" variant="ghost" icon="play-arrow">Continue</bk-button>
    </bk-message>
  </bk-message-list>`,
};

/**
 * Failed: the run stopped with an error. A `bk-alert` in the reply says what went wrong and what the user
 * can do. The partial reply stays above it.
 */
export const Failed: Story = {
  render: () => html`<bk-message-list label="Conversation">
    ${ASK}
    <bk-message author="Assistant">
      ${PARTIAL}
      <bk-alert tone="danger" heading="The run stopped">
        The model did not answer within 60 seconds. Try again, or choose a faster model.
        <bk-button slot="actions" size="sm" icon="replay">Try again</bk-button>
      </bk-alert>
    </bk-message>
  </bk-message-list>`,
};

/**
 * Done, after "Try again": the earlier answers stay as versions (`bk-message-branches`). The rating
 * applies to the version that shows.
 */
export const Regenerated: Story = {
  render: () => html`<bk-message-list label="Conversation">
    ${ASK}
    <bk-message author="Assistant">
      <p>The cart rounds each line, the invoices round the sum. I changed the cart to round the sum, as the invoices do.</p>
      <bk-message-branches slot="actions" index="2" count="2"></bk-message-branches>
      <bk-button slot="actions" size="sm" variant="ghost" icon="replay" label="Try again"></bk-button>
      <bk-message-feedback slot="actions"></bk-message-feedback>
    </bk-message>
  </bk-message-list>`,
};

/**
 * Plan: before it changes anything, the agent proposes a plan. The user starts it or asks for a different one.
 * The steps are `pending` until the run starts.
 */
export const Plan: Story = {
  render: () => html`<bk-message author="Assistant">
    <p>The cart rounds each line, the invoices round the sum. I suggest this plan:</p>
    <bk-message-approval heading="Start this plan?" allow-label="Start" deny-label="Change the plan">
      <bk-tasks label="Plan">
        <bk-tasks-item state="pending" heading="Change the cart to round the sum once"></bk-tasks-item>
        <bk-tasks-item state="pending" heading="Add a test for three items at 0.335"></bk-tasks-item>
        <bk-tasks-item state="pending" heading="Run the checkout tests"></bk-tasks-item>
      </bk-tasks>
    </bk-message-approval>
  </bk-message>`,
};

/**
 * Plan in progress: the same list shows the state of each step. The running step stands open with its output.
 * A step that waits for the user has the state `waiting`.
 */
export const PlanInProgress: Story = {
  name: "Plan in progress",
  render: () => html`<bk-message author="Assistant">
    <bk-tasks label="Plan">
      <bk-tasks-item state="done" heading="Change the cart to round the sum once"><bk-text slot="end" variant="small" muted tabular>0:12</bk-text></bk-tasks-item>
      <bk-tasks-item state="done" heading="Add a test for three items at 0.335"><bk-text slot="end" variant="small" muted tabular>0:08</bk-text></bk-tasks-item>
      <bk-tasks-item state="running" heading="Run the checkout tests" open>
        <bk-text slot="end" variant="small" muted tabular>0:42</bk-text>
        <bk-code variant="plain" live>✓ cart.test.ts (12)
✓ total.test.ts (3)
… checkout.test.ts</bk-code>
      </bk-tasks-item>
      <bk-tasks-item state="pending" heading="Open a pull request"></bk-tasks-item>
    </bk-tasks>
  </bk-message>`,
};

/**
 * Subagents: the agent hands parts of the work to subagents. Each subagent is a framed tool call with its own
 * icon. It opens to its steps and its report. The main reply goes on when the reports are there.
 */
export const Subagents: Story = {
  render: () => html`<bk-message author="Assistant">
    <p>I let three subagents look at the parts of the checkout at the same time.</p>
    <bk-stack>
      <bk-message-tool framed name="Read the cart module" state="done" input-label="Steps" output-label="Report">
        <bk-icon slot="icon" name="smart-toy"></bk-icon>
        <bk-text slot="end" variant="small" muted tabular>0:34</bk-text>
        <bk-text slot="output">The cart rounds each line in total.ts, line 14.</bk-text>
      </bk-message-tool>
      <bk-message-tool framed name="Read the invoice module" state="done" input-label="Steps" output-label="Report">
        <bk-icon slot="icon" name="smart-toy"></bk-icon>
        <bk-text slot="end" variant="small" muted tabular>0:41</bk-text>
        <bk-text slot="output">The invoices round only the sum.</bk-text>
      </bk-message-tool>
      <bk-message-tool framed name="Search the orders for differences" state="running">
        <bk-icon slot="icon" name="smart-toy"></bk-icon>
        <bk-text slot="end" variant="small" muted tabular>1:12</bk-text>
      </bk-message-tool>
    </bk-stack>
  </bk-message>`,
};

const modelMenu = html`<bk-menu slot="end" placement="top-end">
  <bk-button slot="trigger" variant="ghost" size="sm" icon-end="chevron-down">Balanced</bk-button>
  <bk-menu-label>Model</bk-menu-label>
  <bk-menu-item type="radio" name="model" value="fast" description="Short tasks, low cost">Fast</bk-menu-item>
  <bk-menu-item type="radio" name="model" value="balanced" description="Most tasks" checked>Balanced</bk-menu-item>
  <bk-menu-item type="radio" name="model" value="thorough" description="Large changes, high cost">Thorough</bk-menu-item>
</bk-menu>`;

/**
 * Context: the composer shows what the agent reads. The attached files stand in `header`. At the end of the
 * toolbar, a ring meter shows the part of the context that the conversation uses, and a menu chooses the model.
 */
export const Context: Story = {
  render: () => html`<bk-composer label="Message to the Assistant" placeholder="Reply…">
    <bk-cluster slot="header">
      <bk-attachment name="orders-week-46.csv"></bk-attachment>
      <bk-attachment name="total.ts"></bk-attachment>
    </bk-cluster>
    <bk-button slot="start" variant="ghost" size="sm" icon="attach-file" label="Attach files"></bk-button>
    <bk-meter slot="end" variant="ring" value="42" max="100" low="70" high="90" optimum="0" label="Context used" show-value></bk-meter>
    ${modelMenu}
  </bk-composer>`,
};

/**
 * Context almost full: the meter changes its tone by itself (`low`, `high`). A strip in `above` says what
 * happens next and offers one action.
 */
export const ContextAlmostFull: Story = {
  name: "Context almost full",
  render: () => html`<bk-composer label="Message to the Assistant" placeholder="Reply…">
    <bk-bar slot="above">
      <bk-text variant="small">The context is almost full. Summarize the conversation to continue in it.</bk-text>
      <bk-button slot="end" size="sm" variant="ghost" icon="compress">Summarize</bk-button>
    </bk-bar>
    <bk-button slot="start" variant="ghost" size="sm" icon="attach-file" label="Attach files"></bk-button>
    <bk-meter slot="end" variant="ring" value="93" max="100" low="70" high="90" optimum="0" label="Context used" show-value></bk-meter>
    ${modelMenu}
  </bk-composer>`,
};

const MODES = [
  { value: "ask", icon: "lock", label: "Asks before changes", description: "Every change to a file waits for you" },
  { value: "edit", icon: "lock-open", label: "Edits on its own", description: "Files change at once, commands wait" },
  { value: "plan", icon: "visibility", label: "Plans only", description: "Reads and plans, changes nothing" },
];

const modeItems = (mode: string, choose: (e: Event) => void) => html`<bk-menu-label>Changes</bk-menu-label>
  ${MODES.map((m) => html`<bk-menu-item type="radio" name="mode" value=${m.value} icon=${m.icon} description=${m.description} ?checked=${m.value === mode} @click=${choose}>${m.label}</bk-menu-item>`)}`;

/**
 * Permission mode: a menu at the start of the composer sets what the agent may do without asking. The button
 * shows the mode in effect, with its icon. Each item says what the mode means. The story shows the content of
 * the menu inline too: a choice there changes the button.
 */
export const PermissionMode: Story = {
  name: "Permission mode",
  render: () => {
    const root = document.createElement("div");
    let mode = "ask";
    const choose = (e: Event) => { mode = (e.currentTarget as HTMLElement).getAttribute("value")!; draw(); };
    const draw = () => {
      const m = MODES.find((x) => x.value === mode)!;
      render(html`<bk-stack>
        <bk-composer label="Message to the Assistant" placeholder="Reply…">
          <bk-menu slot="start" placement="top-start">
            <bk-button slot="trigger" variant="ghost" size="sm" icon=${m.icon} icon-end="chevron-down">${m.label}</bk-button>
            ${modeItems(mode, choose)}
          </bk-menu>
          ${modelMenu}
        </bk-composer>
        <bk-surface layer="overlay" padding="1" class="demo-w-md">
          <bk-menu-list label="Permission mode">${modeItems(mode, choose)}</bk-menu-list>
        </bk-surface>
      </bk-stack>`, root);
    };
    draw();
    return root;
  },
};

const TOOLS = [
  ["Read files", "Reads the files of the project", "description", "allow"],
  ["Edit files", "Changes, adds and deletes files", "edit-note", "ask"],
  ["Run commands", "Runs commands in a terminal", "terminal", "ask"],
  ["Open web pages", "Loads pages from the internet", "language", "deny"],
];

/**
 * Tool permissions, in the settings: a card with one row for each tool. The icon and the description say what
 * the tool does; a select at the end sets the permission. "Ask" makes the agent wait for an approval in the
 * conversation.
 */
export const ToolPermissions: Story = {
  name: "Tool permissions",
  parameters: { width: "md" },
  render: () => html`<bk-card heading="Tool permissions" level="2">
    <bk-stack>
      <bk-text variant="small" muted>What the Assistant may do without asking you.</bk-text>
      <bk-item-group divided label="Tools">
        ${TOOLS.map(([tool, what, icon, value]) => html`<bk-item icon=${icon} description=${what}>
          ${tool}
          <bk-select slot="end" size="sm" value=${value} aria-label="Permission for ${tool}">
            <option value="allow" data-icon="check-circle" data-description="Runs without asking">Allow</option>
            <option value="ask" data-icon="front-hand" data-description="Waits for your approval">Ask</option>
            <option value="deny" data-icon="block" data-description="Never runs">Deny</option>
          </bk-select>
        </bk-item>`)}
      </bk-item-group>
    </bk-stack>
  </bk-card>`,
};

/**
 * Memory, in the conversation: the agent saves a fact for later sessions. A system message says what it saved.
 * The user finds the fact again in the memory list and can remove it there.
 */
export const MemorySaved: Story = {
  name: "Memory saved",
  render: () => html`<bk-message-list label="Conversation">
    <bk-message from="user" author="You">Always round money only once, on the sum.</bk-message>
    <bk-message author="Assistant">Understood. I use this rule in this project from now on.</bk-message>
    <bk-message from="system"><bk-icon name="neurology"></bk-icon> Saved to memory: round money once, on the sum</bk-message>
  </bk-message-list>`,
};

const MEMORY = [
  ["Round money once, on the sum", "From the session Order total rounding"],
  ["Run the checkout tests before a pull request", "From the session Flaky sign-in test"],
  ["Write release notes in British English", "Added by you"],
];

/**
 * Memory, in the settings: one row for each fact, with its source. A menu at the end of the row edits or
 * removes the fact.
 */
export const MemoryList: Story = {
  name: "Memory list",
  parameters: { width: "md" },
  render: () => html`<bk-item-group divided heading="Memory" level="2">
    ${MEMORY.map(([fact, source]) => html`<bk-item description=${source}>
      ${fact}
      <bk-menu slot="end" placement="bottom-end">
        <bk-button slot="trigger" variant="ghost" size="sm" icon="more-horiz" label="Actions for ${fact}"></bk-button>
        <bk-menu-item icon="edit">Edit</bk-menu-item>
        <bk-menu-item icon="delete">Remove</bk-menu-item>
      </bk-menu>
    </bk-item>`)}
  </bk-item-group>`,
};

type Status = "attention" | "running" | "failed" | "done";
const STATUS: Record<Status, { text: string; tone: "attention" | "info" | "danger" | "success" }> = {
  attention: { text: "Waits for you", tone: "attention" },
  running: { text: "Running", tone: "info" },
  failed: { text: "Failed", tone: "danger" },
  done: { text: "Done", tone: "success" },
};
const SESSIONS: { title: string; note: string; status: Status; when: string }[] = [
  { title: "Order total rounding", note: "storefront · Asks to run the migration", status: "attention", when: "2 min" },
  { title: "Import of the price list", note: "backoffice · Asks which column holds the currency", status: "attention", when: "8 min" },
  { title: "Search index rebuild", note: "storefront · Step 3 of 5", status: "running", when: "now" },
  { title: "Release notes 4.2", note: "docs-site · The model did not answer", status: "failed", when: "20 min" },
  { title: "Flaky sign-in test", note: "backoffice · 2 files changed", status: "done", when: "1 h" },
  { title: "Dependency updates", note: "storefront · 14 packages updated", status: "done", when: "3 h" },
];

/**
 * Sessions: one row for each session, the sessions that wait for the user first. The status dot gives the
 * state, the description gives the next step. Do not add `unread` to these rows: its dot stands next to the status dot.
 */
export const Sessions: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-item-group divided label="Sessions">
    ${SESSIONS.map((s) => html`<bk-item href="#" description=${s.note}>
      <bk-status-dot slot="start" tone=${STATUS[s.status].tone} ?pulse=${s.status === "attention"} label=${STATUS[s.status].text}></bk-status-dot>
      ${s.title}
      <bk-text slot="end" variant="small" muted tabular>${s.when}</bk-text>
    </bk-item>`)}
  </bk-item-group>`,
};

/**
 * Notification: a session waits for the user while the user is on another page. A toast in the tone `attention`
 * names the session and what it asks, and its action opens the session. The story shows the toast inline;
 * the button shows it as the app does.
 */
export const Notification: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-surface layer="overlay" padding="3">
      <bk-toast tone="attention" icon="notifications-active" heading="Order total rounding waits for you" dismissible>
        The Assistant asks to run the migration.
        <bk-button slot="actions" size="sm" variant="ghost">Open</bk-button>
      </bk-toast>
    </bk-surface>
    <bk-bar>
      <bk-button @click=${() => toast("The Assistant asks to run the migration.", {
        tone: "attention", icon: "notifications-active", heading: "Order total rounding waits for you", action: { label: "Open", onClick: () => {} },
      })}>Show the notification</bk-button>
    </bk-bar>
  </bk-stack>`,
};

const SCHEDULES: { task: string; project: string; schedule: string; next: string; last?: "done" | "failed"; on: boolean }[] = [
  { task: "Dependency updates", project: "storefront", schedule: "Mondays at 07:00", next: "Mon 07:00", last: "done", on: true },
  { task: "Nightly test report", project: "backoffice", schedule: "Daily at 02:00", next: "Tomorrow 02:00", last: "failed", on: true },
  { task: "Release notes draft", project: "docs-site", schedule: "1st of the month", next: "Paused", on: false },
];

/**
 * Scheduled runs: a table with one row for each schedule. The task links to its runs. The last run shows as a
 * chip with a tone; a schedule that has not run yet shows a dash. The switch pauses a schedule without deleting
 * it; a paused schedule shows "Paused" as its next run.
 */
export const ScheduledRuns: Story = {
  name: "Scheduled runs",
  parameters: { width: "xl" },
  render: () => html`<bk-stack>
    <bk-bar>
      <bk-text variant="h3" level="2">Scheduled runs</bk-text>
      <bk-button slot="end" size="sm" icon="add">New schedule</bk-button>
    </bk-bar>
    <bk-card padding="none">
      <bk-table label="Scheduled runs">
        <table>
          <thead><tr>
            <th scope="col">Task</th>
            <th scope="col">Project</th>
            <th scope="col">Schedule</th>
            <th scope="col">Next run</th>
            <th scope="col">Last run</th>
            <th scope="col">Active</th>
          </tr></thead>
          <tbody>${SCHEDULES.map((r) => html`<tr>
            <td><bk-link href="#">${r.task}</bk-link></td>
            <td>${r.project}</td>
            <td>${r.schedule}</td>
            <td>${r.on ? r.next : html`<bk-text variant="inherit" muted>${r.next}</bk-text>`}</td>
            <td>${r.last
              ? html`<bk-chip size="sm" dot tone=${r.last === "done" ? "success" : "danger"}>${r.last === "done" ? "Done" : "Failed"}</bk-chip>`
              : html`<bk-text variant="inherit" muted>–</bk-text>`}</td>
            <td><bk-switch size="sm" ?checked=${r.on} aria-label="Run ${r.task} on schedule"></bk-switch></td>
          </tr>`)}</tbody>
        </table>
      </bk-table>
    </bk-card>
  </bk-stack>`,
};

const CHANGES: CodeDiffFile[] = [
  {
    path: "src/cart/total.ts",
    lines: lineDiff(
      "export function total(lines: Line[]) {\n  return lines.reduce((sum, l) => sum + round(l.price * l.qty), 0);\n}\n",
      "export function total(lines: Line[]) {\n  return round(lines.reduce((sum, l) => sum + l.price * l.qty, 0));\n}\n",
    ),
  },
  {
    path: "src/cart/total.test.ts",
    kind: "add",
    lines: lineDiff("", "it(\"rounds the sum once\", () => {\n  expect(total([{ price: 0.335, qty: 3 }])).toBe(1.01);\n});\n"),
  },
  {
    path: "src/cart/round.ts",
    lines: lineDiff("export const round = (n: number) => Math.round(n * 100) / 100;\n", "export const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;\n"),
  },
];

type Decision = "keep" | "undo" | undefined;

/**
 * Change review: the agent proposes changes to files. Each file has its diff and two actions, Undo and Keep.
 * A decided file closes and shows a chip. "Keep all" and "Undo all" decide the files that are still open.
 */
export const ChangeReview: Story = {
  name: "Change review",
  render: () => {
    const root = document.createElement("div");
    const decisions: Decision[] = CHANGES.map(() => undefined);
    const decide = (i: number | "all", d: Decision) => {
      decisions.forEach((v, j) => { if ((i === "all" && !v) || i === j) decisions[j] = d; });
      draw();
    };
    const open = () => decisions.filter((d) => !d).length;
    const draw = () => render(html`<bk-message author="Assistant">
      <p>I changed the cart to round the sum once. Check the changes before I run the tests.</p>
      <bk-card heading="Changes" padding="sm">
        <bk-text slot="actions" variant="small" muted tabular>${open() ? `${open()} of ${CHANGES.length} to check` : "All checked"}</bk-text>
        <bk-stack>
          ${CHANGES.map((f, i) => html`<bk-lines>
            <bk-code-diff .files=${[f]} ?collapsed=${!!decisions[i]}></bk-code-diff>
            <bk-bar>
              ${decisions[i]
                ? html`<bk-chip size="sm" tone=${decisions[i] === "keep" ? "success" : "neutral"} icon=${decisions[i] === "keep" ? "check" : "replay"}>${decisions[i] === "keep" ? "Kept" : "Undone"}</bk-chip>`
                : nothing}
              ${decisions[i]
                ? html`<bk-button slot="end" size="sm" variant="ghost" @click=${() => decide(i, undefined)}>Change the decision</bk-button>`
                : html`<bk-button slot="end" size="sm" variant="ghost" icon="replay" label="Undo ${f.path}" @click=${() => decide(i, "undo")}>Undo</bk-button>
                  <bk-button slot="end" size="sm" icon="check" label="Keep ${f.path}" @click=${() => decide(i, "keep")}>Keep</bk-button>`}
            </bk-bar>
          </bk-lines>`)}
        </bk-stack>
        ${open()
          ? html`<bk-button slot="footer" @click=${() => decide("all", "undo")}>Undo all</bk-button>
            <bk-button slot="footer" variant="solid" tone="accent" @click=${() => decide("all", "keep")}>Keep all</bk-button>`
          : nothing}
      </bk-card>
    </bk-message>`, root);
    draw();
    return root;
  },
};

const PAGE = "<body style='font: 16px system-ui; margin: 0; padding: 2rem'><h1>Order 1043</h1><p>Total: 1.01 €</p></body>";

/**
 * Result beside the chat: what the agent builds shows in a panel next to the conversation. The user resizes
 * the two panels; the composer stays in the footer of the conversation.
 */
export const ResultBesideTheChat: Story = {
  name: "Result beside the chat",
  parameters: { width: "xl" },
  render: () => html`<div class="demo-frame">
    <bk-split sizes="50 50">
      <bk-panel heading="Conversation" data-min="280">
        <bk-message-list label="Conversation">
          <bk-message from="user" author="You">Show the invoice of order 1043 with the new rounding.</bk-message>
          <bk-message author="Assistant">The preview shows the invoice. The total is now 1.01 €.</bk-message>
        </bk-message-list>
        <bk-composer slot="footer" label="Message to the Assistant" placeholder="Reply…"></bk-composer>
      </bk-panel>
      <bk-panel heading="Preview" description="invoice-1043.html" data-min="280">
        <bk-button slot="actions" variant="ghost" size="sm" icon="external" label="Open the preview" href="https://example.com/invoice-1043" target="_blank"></bk-button>
        <bk-preview srcdoc=${PAGE} viewport="480" label="The invoice of order 1043"></bk-preview>
      </bk-panel>
    </bk-split>
  </div>`,
};
