import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render } from "lit";
import { lineDiff, type CodeDiffFile } from "../../components/bk-code-diff.js";
import "../../components/bk-alert.js";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chip.js";
import "../../components/bk-code-diff.js";
import "../../components/bk-composer.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-lines.js";
import "../../components/bk-message.js";
import "../../components/bk-message-branches.js";
import "../../components/bk-message-feedback.js";
import "../../components/bk-message-list.js";
import "../../components/bk-stack.js";
import "../../components/bk-status-dot.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Agents",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `The work of an agent around the conversation: the states of a run, the list of sessions, and the review of the changes.

- A run is **running**, **stopped**, **failed** or **done**. Each state shows in the reply itself, not in a banner above the page.
- A session that waits for the user has the tone \`attention\`. It comes first in the list.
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
