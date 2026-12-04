import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render, type TemplateResult } from "lit";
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
import "../../components/bk-icon-tile.js";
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
import "../../components/bk-page-header.js";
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
        component: `The work of an agent around the conversation. The conversation stories show one session as a card: the title, the project and the status in the header, the conversation in the body, the composer in the footer.

- A run is **running**, **stopped**, **failed** or **done**. Each state shows in the reply itself and in the status chip of the session, not in a banner above the page.
- A session that waits for the user has the tone \`attention\`. It comes first in the list.
- The agent shows its plan before it starts. While it works, the plan shows the progress.
- The composer shows what the agent reads and may do: the attached files, the permission mode, the context used and the model.
- The agent changes files only as a proposal. The user keeps or undoes each file, or all at once.
- The settings (tools, memory, connections, schedules) are cards of one shape: a heading, one sentence that says what the card controls, and the rows.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/* ---------------------------------------------------------------- the session */

type Status = "new" | "attention" | "running" | "stopped" | "failed" | "budget" | "done";
const STATUS: Record<Status, { text: string; tone: "neutral" | "attention" | "info" | "warning" | "danger" | "success" }> = {
  new: { text: "New", tone: "neutral" },
  attention: { text: "Waits for you", tone: "attention" },
  running: { text: "Running", tone: "info" },
  stopped: { text: "Stopped", tone: "neutral" },
  failed: { text: "Failed", tone: "danger" },
  budget: { text: "Budget used up", tone: "warning" },
  done: { text: "Done", tone: "success" },
};

const modelMenu = html`<bk-menu slot="end" placement="top-end">
  <bk-button slot="trigger" variant="ghost" size="sm" icon-end="chevron-down">Balanced</bk-button>
  <bk-menu-label>Model</bk-menu-label>
  <bk-menu-item type="radio" name="model" value="fast" description="Short tasks, low cost">Fast</bk-menu-item>
  <bk-menu-item type="radio" name="model" value="balanced" description="Most tasks" checked>Balanced</bk-menu-item>
  <bk-menu-item type="radio" name="model" value="thorough" description="Large changes, high cost">Thorough</bk-menu-item>
</bk-menu>`;

const MODES = [
  { value: "ask", icon: "lock", label: "Asks before changes", description: "Every change to a file waits for you" },
  { value: "edit", icon: "lock-open", label: "Edits on its own", description: "Files change at once, commands wait" },
  { value: "plan", icon: "visibility", label: "Plans only", description: "Reads and plans, changes nothing" },
];

const modeItems = (mode: string, choose?: (e: Event) => void) => html`<bk-menu-label>Changes</bk-menu-label>
  ${MODES.map((m) => html`<bk-menu-item type="radio" name="mode" value=${m.value} icon=${m.icon} description=${m.description} ?checked=${m.value === mode} @click=${choose}>${m.label}</bk-menu-item>`)}`;

const modeMenu = (mode = "ask", choose?: (e: Event) => void) => {
  const m = MODES.find((x) => x.value === mode)!;
  return html`<bk-menu slot="start" placement="top-start">
    <bk-button slot="trigger" variant="ghost" size="sm" icon=${m.icon} icon-end="chevron-down">${m.label}</bk-button>
    ${modeItems(mode, choose)}
  </bk-menu>`;
};

interface ComposerOptions {
  busy?: boolean;
  placeholder?: string;
  context?: number;
  mode?: string;
  choose?: (e: Event) => void;
  header?: TemplateResult;
  above?: TemplateResult;
}

/** The composer of a session: attach and the permission mode at the start, the context and the model at the end. */
const composer = (o: ComposerOptions = {}) => html`<bk-composer slot="footer" label="Message to the Assistant" ?busy=${o.busy}
    placeholder=${o.placeholder ?? (o.busy ? "Add to the running turn…" : "Reply…")}>
  ${o.above ?? nothing}
  ${o.header ?? nothing}
  <bk-button slot="start" variant="ghost" size="sm" icon="attach-file" label="Attach files"></bk-button>
  ${modeMenu(o.mode, o.choose)}
  <bk-meter slot="end" variant="ring" value=${o.context ?? 24} max="100" low="70" high="90" optimum="0" label="Context used" show-value></bk-meter>
  ${modelMenu}
</bk-composer>`;

/** One session as a card: the title, the project and branch, the status, the conversation and the composer. */
const session = (status: Status, body: unknown, footer: unknown = composer({ busy: status === "running" })) => html`<bk-card heading="Order total rounding" level="2">
  <bk-text slot="eyebrow" variant="small" muted>storefront · <bk-text variant="inherit" mono>fix/total-rounding</bk-text></bk-text>
  <bk-chip slot="actions" size="sm" tone=${STATUS[status].tone} dot>${STATUS[status].text}</bk-chip>
  ${body}
  ${footer}
</bk-card>`;

const log = (...messages: unknown[]) => html`<bk-message-list label="Conversation">${messages}</bk-message-list>`;

const ASK = html`<bk-message from="user" author="You">The order total is one cent off for some carts with a discount code. Find the cause.</bk-message>`;
const PARTIAL = html`<p>The cart rounds each line and then the sum. The invoices round only the sum, so the two can differ by one cent.</p>`;

/* ---------------------------------------------------------------- the start and the run */

const SUGGESTIONS = ["Find the cause of a failing test", "Update the dependencies", "Write release notes for the last version"];

/**
 * Start: an empty session. The empty state says what the agent can do. Its actions are prompt suggestions: one
 * fills the composer; the user changes the text and sends it.
 */
export const Start: Story = {
  render: () => {
    const fill = (e: Event) => {
      const field = (e.currentTarget as HTMLElement).closest("bk-card")!.querySelector<BkComposer>("bk-composer")!;
      field.value = (e.currentTarget as HTMLElement).dataset.prompt!;
      field.focus();
    };
    return session("new", html`<bk-empty-state icon="forum" heading="What do you want to change?">
      The Assistant makes a plan, works in a branch of your project and asks before it changes a file.
      ${SUGGESTIONS.map((p) => html`<bk-button slot="actions" size="sm" data-prompt=${p} @click=${fill}>${p}</bk-button>`)}
    </bk-empty-state>`, composer({ placeholder: "Describe the change…" }));
  },
};

/**
 * Running: the reply streams (`status="streaming"`). The composer is `busy`: its stop button ends the run.
 * The user can still send a message; it goes into the running turn.
 */
export const Running: Story = {
  render: () => session("running", log(ASK, html`<bk-message author="Assistant" status="streaming">${PARTIAL}</bk-message>`)),
};

/**
 * Stopped: the user stopped the run. The partial reply stays. The status line says who stopped it, and one action
 * continues the run.
 */
export const Stopped: Story = {
  render: () => session("stopped", log(ASK, html`<bk-message author="Assistant">
    ${PARTIAL}
    <bk-text slot="status" variant="small" muted>Stopped by you</bk-text>
    <bk-button slot="actions" data-reveal="false" size="sm" variant="ghost" icon="play-arrow">Continue</bk-button>
  </bk-message>`)),
};

/**
 * Failed: the run stopped with an error. A `bk-alert` in the reply says what went wrong and what the user can do.
 * The partial reply stays above it.
 */
export const Failed: Story = {
  render: () => session("failed", log(ASK, html`<bk-message author="Assistant">
    ${PARTIAL}
    <bk-alert tone="danger" heading="The run stopped">
      The model did not answer within 60 seconds. Try again, or choose a faster model.
      <bk-button slot="actions" size="sm" icon="replay">Try again</bk-button>
    </bk-alert>
  </bk-message>`)),
};

/**
 * Done, after "Try again": the earlier answers stay as versions (`bk-message-branches`). The rating applies to the
 * version that shows.
 */
export const Regenerated: Story = {
  render: () => session("done", log(ASK, html`<bk-message author="Assistant">
    <p>The cart rounds each line, the invoices round the sum. I changed the cart to round the sum once, as the invoices do.</p>
    <bk-message-branches slot="actions" index="2" count="2"></bk-message-branches>
    <bk-button slot="actions" size="sm" variant="ghost" icon="replay" label="Try again"></bk-button>
    <bk-message-feedback slot="actions"></bk-message-feedback>
  </bk-message>`)),
};

/**
 * Budget: the cost of a reply stands in the `meta` slot of the message. When the budget runs out, the run stops
 * with a `bk-alert` in the tone `warning` in the reply. It says what happened and offers to raise the limit.
 */
export const Budget: Story = {
  render: () => session("budget", log(ASK, html`<bk-message author="Assistant">
    <span slot="meta">$0.42 · 18k tokens</span>
    ${PARTIAL}
    <bk-alert tone="warning" heading="The budget of this week is used up">
      The run stopped at $125.00. The budget starts again on Monday.
      <bk-button slot="actions" size="sm">Raise the limit</bk-button>
    </bk-alert>
  </bk-message>`)),
};

/* ---------------------------------------------------------------- the plan and the work */

const STEPS = ["Change the cart to round the sum once", "Add a test for three items at 0.335", "Run the checkout tests", "Open a pull request"];

/**
 * Plan: before it changes anything, the agent proposes a plan. The user starts it or asks for a different one.
 * The steps are `pending` until the run starts.
 */
export const Plan: Story = {
  render: () => session("attention", log(ASK, html`<bk-message author="Assistant">
    <p>The cart rounds each line, the invoices round the sum. I suggest this plan:</p>
    <bk-message-approval heading="Start this plan?" allow-label="Start" deny-label="Change the plan">
      <bk-tasks label="Plan">${STEPS.map((s) => html`<bk-tasks-item state="pending" heading=${s}></bk-tasks-item>`)}</bk-tasks>
    </bk-message-approval>
  </bk-message>`)),
};

/**
 * Plan in progress: the same list shows the state of each step. The running step stands open with its output.
 */
export const PlanInProgress: Story = {
  name: "Plan in progress",
  render: () => session("running", log(ASK, html`<bk-message author="Assistant">
    <p>I work through the plan:</p>
    <bk-tasks label="Plan">
      <bk-tasks-item state="done" heading=${STEPS[0]}><bk-text slot="end" variant="small" muted tabular>0:12</bk-text></bk-tasks-item>
      <bk-tasks-item state="done" heading=${STEPS[1]}><bk-text slot="end" variant="small" muted tabular>0:08</bk-text></bk-tasks-item>
      <bk-tasks-item state="running" heading=${STEPS[2]} open>
        <bk-text slot="end" variant="small" muted tabular>0:42</bk-text>
        <bk-code variant="plain" live>✓ cart.test.ts (12)
✓ total.test.ts (3)
… checkout.test.ts</bk-code>
      </bk-tasks-item>
      <bk-tasks-item state="pending" heading=${STEPS[3]}></bk-tasks-item>
    </bk-tasks>
  </bk-message>`)),
};

/**
 * Subagents: the agent hands parts of the work to subagents. Each subagent is a framed tool call with its own icon.
 * It opens to its report. The main reply goes on when the reports are there.
 */
export const Subagents: Story = {
  render: () => session("running", log(ASK, html`<bk-message author="Assistant">
    <p>Three subagents look at the parts of the checkout at the same time.</p>
    <bk-stack>
      <bk-message-tool framed name="Read the cart module" state="done" output-label="Report">
        <bk-icon slot="icon" name="smart-toy"></bk-icon>
        <bk-text slot="end" variant="small" muted tabular>0:34</bk-text>
        <bk-text slot="output">The cart rounds each line in total.ts, line 14.</bk-text>
      </bk-message-tool>
      <bk-message-tool framed name="Read the invoice module" state="done" output-label="Report">
        <bk-icon slot="icon" name="smart-toy"></bk-icon>
        <bk-text slot="end" variant="small" muted tabular>0:41</bk-text>
        <bk-text slot="output">The invoices round only the sum.</bk-text>
      </bk-message-tool>
      <bk-message-tool framed name="Search the orders for differences" state="running">
        <bk-icon slot="icon" name="smart-toy"></bk-icon>
        <bk-text slot="end" variant="small" muted tabular>1:12</bk-text>
      </bk-message-tool>
    </bk-stack>
  </bk-message>`)),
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
    const draw = () => render(session(open() ? "attention" : "done", log(ASK, html`<bk-message author="Assistant">
      <p>I changed the cart to round the sum once. Check the changes before I run the tests.</p>
      <bk-stack>
        ${CHANGES.map((f, i) => html`<bk-lines>
          <bk-code-diff .files=${[f]} ?collapsed=${!!decisions[i]}></bk-code-diff>
          <bk-bar>
            ${decisions[i]
              ? html`<bk-chip size="sm" tone=${decisions[i] === "keep" ? "success" : "neutral"} icon=${decisions[i] === "keep" ? "check" : "replay"}>${decisions[i] === "keep" ? "Kept" : "Undone"}</bk-chip>
                <bk-button slot="end" size="sm" variant="ghost" @click=${() => decide(i, undefined)}>Change the decision</bk-button>`
              : html`<bk-button slot="end" size="sm" variant="ghost" icon="replay" label="Undo ${f.path}" @click=${() => decide(i, "undo")}>Undo</bk-button>
                <bk-button slot="end" size="sm" icon="check" label="Keep ${f.path}" @click=${() => decide(i, "keep")}>Keep</bk-button>`}
          </bk-bar>
        </bk-lines>`)}
        <bk-bar>
          <bk-text variant="small" muted tabular>${open() ? `${open()} of ${CHANGES.length} files to check` : "All files checked"}</bk-text>
          ${open()
            ? html`<bk-button slot="end" size="sm" @click=${() => decide("all", "undo")}>Undo all</bk-button>
              <bk-button slot="end" size="sm" variant="solid" tone="accent" @click=${() => decide("all", "keep")}>Keep all</bk-button>`
            : nothing}
        </bk-bar>
      </bk-stack>
    </bk-message>`)), root);
    draw();
    return root;
  },
};

/* ---------------------------------------------------------------- the composer */

/**
 * Context: the composer shows what the agent reads. The attached files stand in `header`. At the end of the
 * toolbar, a ring meter shows the part of the context that the conversation uses, and a menu chooses the model.
 */
export const Context: Story = {
  render: () => session("done", log(ASK, html`<bk-message author="Assistant">${PARTIAL}</bk-message>`), composer({
    context: 42,
    header: html`<bk-cluster slot="header">
      <bk-attachment name="orders-week-46.csv"></bk-attachment>
      <bk-attachment name="total.ts"></bk-attachment>
    </bk-cluster>`,
  })),
};

/**
 * Context almost full: the meter changes its tone by itself (`low`, `high`). A strip in `above` says what happens
 * next and offers one action.
 */
export const ContextAlmostFull: Story = {
  name: "Context almost full",
  render: () => session("done", log(ASK, html`<bk-message author="Assistant">${PARTIAL}</bk-message>`), composer({
    context: 93,
    above: html`<bk-bar slot="above">
      <bk-text variant="small">The context is almost full. Summarize the conversation to continue in it.</bk-text>
      <bk-button slot="end" size="sm" variant="ghost" icon="compress">Summarize</bk-button>
    </bk-bar>`,
  })),
};

/**
 * Permission mode: a menu at the start of the composer sets what the agent may do without asking. The button shows
 * the mode in effect, with its icon. Each item says what the mode means. The story shows the content of the menu
 * under the session too: a choice there changes the button.
 */
export const PermissionMode: Story = {
  name: "Permission mode",
  render: () => {
    const root = document.createElement("div");
    let mode = "ask";
    const choose = (e: Event) => { mode = (e.currentTarget as HTMLElement).getAttribute("value")!; draw(); };
    const draw = () => render(html`<bk-stack>
      ${session("done", log(ASK, html`<bk-message author="Assistant">${PARTIAL}</bk-message>`), composer({ mode, choose }))}
      <bk-surface layer="overlay" padding="1" class="demo-w-md">
        <bk-menu-list label="Permission mode">${modeItems(mode, choose)}</bk-menu-list>
      </bk-surface>
    </bk-stack>`, root);
    draw();
    return root;
  },
};

/**
 * Memory, in the conversation: the agent saves a fact for later sessions. A system message says what it saved.
 * The user finds the fact again in the memory settings and can remove it there.
 */
export const MemorySaved: Story = {
  name: "Memory saved",
  render: () => session("done", log(
    html`<bk-message from="user" author="You">Always round money only once, on the sum.</bk-message>`,
    html`<bk-message author="Assistant">Understood. I use this rule in this project from now on.</bk-message>`,
    html`<bk-message from="system"><bk-icon name="neurology"></bk-icon> Saved to memory: round money once, on the sum</bk-message>`,
  )),
};

/* ---------------------------------------------------------------- around the sessions */

const SESSIONS: { title: string; note: string; status: Status; when: string }[] = [
  { title: "Order total rounding", note: "storefront · Asks to run the migration", status: "attention", when: "2 min" },
  { title: "Import of the price list", note: "backoffice · Asks which column holds the currency", status: "attention", when: "8 min" },
  { title: "Search index rebuild", note: "storefront · Step 3 of 5", status: "running", when: "now" },
  { title: "Release notes 4.2", note: "docs-site · The model did not answer", status: "failed", when: "20 min" },
  { title: "Flaky sign-in test", note: "backoffice · 2 files changed", status: "done", when: "1 h" },
  { title: "Dependency updates", note: "storefront · 14 packages updated", status: "done", when: "3 h" },
];

/**
 * Sessions: one row for each session, the sessions that wait for the user first. The status dot gives the state, the
 * description gives the next step. Do not add `unread` to these rows: its dot stands next to the status dot.
 */
export const Sessions: Story = {
  render: () => html`<bk-card heading="Sessions" level="2">
    <bk-button slot="actions" size="sm" icon="add">New session</bk-button>
    <bk-item-group label="Sessions">
      ${SESSIONS.map((s) => html`<bk-item href="#" description=${s.note}>
        <bk-status-dot slot="start" tone=${STATUS[s.status].tone} ?pulse=${s.status === "attention"} label=${STATUS[s.status].text}></bk-status-dot>
        ${s.title}
        <bk-text slot="end" variant="small" muted tabular>${s.when}</bk-text>
      </bk-item>`)}
    </bk-item-group>
  </bk-card>`,
};

/**
 * Session header: the page header of one session, above its conversation. The status is a chip next to the
 * heading; the meta row gives the project, the branch and the model. The actions are Stop while the session runs,
 * Copy link and a menu for the rest.
 */
export const SessionHeader: Story = {
  name: "Session header",
  render: () => html`<bk-stack>
    <bk-page-header heading="Order total rounding" level="1">
      <bk-chip slot="badges" size="sm" tone="info" dot>Running</bk-chip>
      <span slot="meta">storefront</span>
      <bk-text slot="meta" variant="inherit" mono>fix/total-rounding</bk-text>
      <span slot="meta">Balanced</span>
      <bk-button slot="actions" size="sm" icon="stop-circle">Stop</bk-button>
      <bk-button slot="actions" size="sm" variant="ghost" icon="link" label="Copy link"></bk-button>
      <bk-menu slot="actions" placement="bottom-end">
        <bk-button slot="trigger" size="sm" variant="ghost" icon="more-horiz" label="More actions"></bk-button>
        <bk-menu-item icon="download">Export the conversation</bk-menu-item>
        <bk-menu-item icon="archive">Archive</bk-menu-item>
        <bk-menu-item icon="delete" tone="danger">Delete</bk-menu-item>
      </bk-menu>
    </bk-page-header>
    ${log(ASK, html`<bk-message author="Assistant" status="streaming">${PARTIAL}</bk-message>`)}
  </bk-stack>`,
};

/**
 * Notification: a session waits for the user while the user is on another page. A toast in the tone `attention`
 * names the session and what it asks, and its action opens the session. The story shows the toast inline; the
 * button shows it as the app does.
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

const PAGE = "<body style='font: 16px system-ui; margin: 0; padding: 2rem'><h1>Order 1043</h1><p>Total: 1.01 €</p></body>";

/**
 * Result beside the chat: what the agent builds shows in a panel next to the conversation. The user resizes the two
 * panels; the composer stays in the footer of the conversation.
 */
export const ResultBesideTheChat: Story = {
  name: "Result beside the chat",
  parameters: { width: "xl" },
  render: () => html`<bk-card padding="none">
    <bk-split class="demo-frame demo-frame-lg" sizes="50 50">
        <bk-panel heading="Order total rounding" description="storefront" data-min="280">
          <bk-chip slot="actions" size="sm" tone="success" dot>Done</bk-chip>
          ${log(
            html`<bk-message from="user" author="You">Show the invoice of order 1043 with the new rounding.</bk-message>`,
            html`<bk-message author="Assistant">The preview shows the invoice. The total is now 1.01 €.</bk-message>`,
          )}
          <bk-composer slot="footer" label="Message to the Assistant" placeholder="Reply…"></bk-composer>
        </bk-panel>
        <bk-panel heading="Preview" description="invoice-1043.html" data-min="280">
          <bk-button slot="actions" variant="ghost" size="sm" icon="external" label="Open the preview" href="https://example.com/invoice-1043" target="_blank"></bk-button>
          <bk-preview srcdoc=${PAGE} viewport="480" label="The invoice of order 1043"></bk-preview>
        </bk-panel>
    </bk-split>
  </bk-card>`,
};

/* ---------------------------------------------------------------- the settings */

/** A card of the settings: a heading, one sentence that says what it controls, and its rows. */
const settings = (heading: string, lead: string, body: unknown, action: unknown = nothing) => html`<bk-card heading=${heading} level="2">
  ${action}
  <bk-stack>
    <bk-text variant="small" muted>${lead}</bk-text>
    ${body}
  </bk-stack>
</bk-card>`;

const TOOLS = [
  ["Read files", "Reads the files of the project", "description", "allow"],
  ["Edit files", "Changes, adds and deletes files", "edit-note", "ask"],
  ["Run commands", "Runs commands in a terminal", "terminal", "ask"],
  ["Open web pages", "Loads pages from the internet", "language", "deny"],
];

/**
 * Tool permissions: one row for each tool. The icon and the description say what the tool does; a select at the end
 * sets the permission. "Ask" makes the agent wait for an approval in the conversation.
 */
export const ToolPermissions: Story = {
  name: "Tool permissions",
  render: () => settings("Tool permissions", "What the Assistant may do without asking you.", html`<bk-item-group divided label="Tools">
    ${TOOLS.map(([tool, what, icon, value]) => html`<bk-item description=${what}>
      <bk-icon-tile slot="start" icon=${icon}></bk-icon-tile>
      ${tool}
      <bk-select slot="end" size="sm" value=${value} aria-label="Permission for ${tool}">
        <option value="allow" data-icon="check-circle" data-description="Runs without asking">Allow</option>
        <option value="ask" data-icon="front-hand" data-description="Waits for your approval">Ask</option>
        <option value="deny" data-icon="block" data-description="Never runs">Deny</option>
      </bk-select>
    </bk-item>`)}
  </bk-item-group>`),
};

const MEMORY = [
  ["Round money once, on the sum", "From the session Order total rounding"],
  ["Run the checkout tests before a pull request", "From the session Flaky sign-in test"],
  ["Write release notes in British English", "Added by you"],
];

/**
 * Memory: one row for each fact, with its source. A menu at the end of the row edits or removes the fact.
 */
export const MemoryList: Story = {
  name: "Memory list",
  render: () => settings("Memory", "What the Assistant keeps for later sessions in this project.", html`<bk-item-group divided label="Memory">
    ${MEMORY.map(([fact, source]) => html`<bk-item description=${source}>
      <bk-icon-tile slot="start" icon="neurology"></bk-icon-tile>
      ${fact}
      <bk-menu slot="end" placement="bottom-end">
        <bk-button slot="trigger" variant="ghost" size="sm" icon="more-horiz" label="Actions for ${fact}"></bk-button>
        <bk-menu-item icon="edit">Edit</bk-menu-item>
        <bk-menu-item icon="delete" tone="danger">Remove</bk-menu-item>
      </bk-menu>
    </bk-item>`)}
  </bk-item-group>`, html`<bk-button slot="actions" size="sm" icon="add">Add</bk-button>`),
};

const CONNECTIONS: { name: string; what: string; icon: string; state: "on" | "expired" | "off" }[] = [
  { name: "Code repository", what: "Reads and pushes branches", icon: "code", state: "on" },
  { name: "Issue tracker", what: "Reads and updates issues", icon: "task-alt", state: "on" },
  { name: "Team chat", what: "Posts the result of a run", icon: "chat", state: "expired" },
  { name: "Cloud storage", what: "Reads attached documents", icon: "cloud", state: "off" },
];

/**
 * Connections: the services that the agent can use, one row for each. A connected service shows a chip and a menu;
 * an expired sign-in shows a chip in the tone `attention` and the button that fixes it; a service that is not
 * connected shows Connect.
 */
export const Connections: Story = {
  render: () => settings("Connections", "The services that the Assistant can use.", html`<bk-item-group divided label="Connections">
    ${CONNECTIONS.map((c) => html`<bk-item description=${c.what}>
      <bk-icon-tile slot="start" icon=${c.icon}></bk-icon-tile>
      ${c.name}
      ${c.state === "on" ? html`<bk-chip slot="end" size="sm" tone="success" dot>Connected</bk-chip>
        <bk-menu slot="end" placement="bottom-end">
          <bk-button slot="trigger" size="sm" variant="ghost" icon="more-horiz" label="Actions for ${c.name}"></bk-button>
          <bk-menu-item icon="settings">Settings</bk-menu-item>
          <bk-menu-item icon="delete" tone="danger">Disconnect</bk-menu-item>
        </bk-menu>` : nothing}
      ${c.state === "expired" ? html`<bk-chip slot="end" size="sm" tone="attention" dot>Sign-in expired</bk-chip>
        <bk-button slot="end" size="sm">Sign in</bk-button>` : nothing}
      ${c.state === "off" ? html`<bk-button slot="end" size="sm" icon="add">Connect</bk-button>` : nothing}
    </bk-item>`)}
  </bk-item-group>`),
};

const SCHEDULES: { task: string; project: string; schedule: string; next: string; last?: "done" | "failed"; on: boolean }[] = [
  { task: "Dependency updates", project: "storefront", schedule: "Mondays at 07:00", next: "Mon 07:00", last: "done", on: true },
  { task: "Nightly test report", project: "backoffice", schedule: "Daily at 02:00", next: "Tomorrow 02:00", last: "failed", on: true },
  { task: "Release notes draft", project: "docs-site", schedule: "1st of the month", next: "Paused", on: false },
];

/**
 * Scheduled runs: a table with one row for each schedule. The task links to its runs, its project stands under it.
 * The last run shows as a chip with a tone; a schedule that has not run yet shows a dash. The switch pauses a
 * schedule without deleting it; a paused schedule shows "Paused" as its next run.
 */
export const ScheduledRuns: Story = {
  name: "Scheduled runs",
  render: () => settings("Scheduled runs", "Runs that start by themselves at a set time.", html`<bk-table flush label="Scheduled runs">
    <table>
      <thead><tr>
        <th scope="col">Task</th>
        <th scope="col">Schedule</th>
        <th scope="col">Next run</th>
        <th scope="col">Last run</th>
        <th scope="col">Active</th>
      </tr></thead>
      <tbody>${SCHEDULES.map((r) => html`<tr>
        <td><bk-lines><bk-link href="#">${r.task}</bk-link><bk-text variant="small" muted>${r.project}</bk-text></bk-lines></td>
        <td>${r.schedule}</td>
        <td>${r.on ? r.next : html`<bk-text variant="inherit" muted>${r.next}</bk-text>`}</td>
        <td>${r.last
          ? html`<bk-chip size="sm" dot tone=${r.last === "done" ? "success" : "danger"}>${r.last === "done" ? "Done" : "Failed"}</bk-chip>`
          : html`<bk-text variant="inherit" muted>–</bk-text>`}</td>
        <td><bk-switch size="sm" ?checked=${r.on} aria-label="Run ${r.task} on schedule"></bk-switch></td>
      </tr>`)}</tbody>
    </table>
  </bk-table>`, html`<bk-button slot="actions" size="sm" icon="add">New schedule</bk-button>`),
};
