import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { announce } from "../../internal/announcer.js";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chip.js";
import "../../components/bk-code.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-stack.js";
import "../../components/bk-status-dot.js";
import "../../components/bk-steps.js";
import "../../components/bk-steps-item.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Jobs",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `Work that runs on a server, shown as it runs: a deployment, an import, the checks of a change.

- **A run** is a \`bk-card\`: its heading names the run, a \`bk-chip\` in \`actions\` says where it stands ("Running · 2 of 4", "Failed", "Done"). The body is a \`bk-steps\`.
- **A step** is a \`bk-steps-item\` with its state and its duration in \`end\`. What it wrote goes into the \`output\` slot as a \`bk-code live\`: the title opens it, and it stands open while the step is not done. The output follows its end while it grows, unless the reader scrolls up.
- **States**: \`done\`, \`current\`, \`pending\`, \`error\`, and \`skipped\` or \`cancelled\` for steps that did not run to their end.
- **Many jobs at once** (checks): one \`bk-steps\` for each workflow under a small heading, the summary in the heading of the card.
- **History in a pane**: each run is a \`bk-steps-item\` on its own, the same row as a step: the marker says the result, \`end\` the duration, the title opens the run. A hairline separates the runs. The run is its \`bk-steps\` in \`output\` (a run of one step: its \`bk-code\`). "Cancel run" stands under the open run, not in the row. One run stands open at a time.
- **History on a page**: past runs are rows of a \`bk-item-group\`; each opens the page of its run. A status dot and the text say the result (the dot is decorative; the text names the result).
- **Announce** a change of the result (\`announce()\`), not each line of output.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const esc = "\u001b";
const migrate = `${esc}[2m$ php bin/migrate --no-interaction${esc}[0m
${esc}[32m✓${esc}[0m 2026_11_01_add_index_to_orders
${esc}[32m✓${esc}[0m 2026_11_08_rename_column_state
→ 2026_11_12_split_table_customers …`;

type Step = { heading: string; state: string; time?: string; description?: string; output?: string; tone?: string };

const step = (s: Step) => html`<bk-steps-item state=${s.state} heading=${s.heading} description=${s.description ?? ""}>
  ${s.time ? html`<span slot="end">${s.time}</span>` : ""}
  ${s.output ? html`<bk-code slot="output" variant="terminal" ansi ?live=${s.state === "current"} tone=${s.tone ?? "neutral"}>${s.output}</bk-code>` : ""}
</bk-steps-item>`;

/**
 * A run that the user watches: the running step shows its output, the chip says where the run stands.
 * "Cancel run" stops it: the app cancels the running step, skips the steps after it and announces the change.
 */
export const Run: StoryObj = {
  render: () => {
    const root = document.createElement("div");
    let cancelled = false;
    const steps = (): Step[] => [
      { heading: "Install packages", state: "done", time: "0:42", output: "added 812 packages in 41s" },
      { heading: "Build assets", state: "done", time: "1:10", output: "vite v7 building for production…\n✓ 214 modules transformed.\n✓ built in 9.81s" },
      { heading: "Run migrations", state: cancelled ? "cancelled" : "current", time: "0:08", description: cancelled ? "Stopped by Alex Rivera" : "2 of 3 migrations applied", output: migrate },
      { heading: "Warm up caches", state: cancelled ? "skipped" : "pending" },
    ];
    const cancel = () => {
      cancelled = true;
      draw();
      announce("Deploy to staging: cancelled");
    };
    const draw = () => render(html`<bk-card heading="Deploy to staging" level="3">
      <bk-chip slot="actions" size="sm" tone=${cancelled ? "neutral" : "info"}>${cancelled ? "Cancelled" : "Running · 2 of 4"}</bk-chip>
      <bk-steps label="Deploy to staging">${steps().map(step)}</bk-steps>
      <bk-button slot="footer" variant="ghost" ?disabled=${cancelled} @click=${cancel}>Cancel run</bk-button>
    </bk-card>`, root);
    draw();
    return root;
  },
};

/** A run that failed: the failed step stands open with its output, the steps after it were skipped. */
export const Failed: StoryObj = {
  render: () => html`<bk-card heading="Import customers" level="3">
    <bk-chip slot="actions" size="sm" tone="danger">Failed</bk-chip>
    <bk-steps label="Import customers">
      ${[
        { heading: "Read the file", state: "done", time: "0:03", output: "customers.csv: 12,480 rows" },
        { heading: "Check the rows", state: "error", time: "0:11", description: "3 rows have no e-mail address.", tone: "danger",
          output: `${esc}[31m✗${esc}[0m row 214: e-mail is empty\n${esc}[31m✗${esc}[0m row 5,031: e-mail is empty\n${esc}[31m✗${esc}[0m row 9,877: e-mail is empty` },
        { heading: "Write the customers", state: "skipped" },
      ].map(step)}
    </bk-steps>
    <bk-button slot="footer">Run again</bk-button>
  </bk-card>`,
};

/** Many jobs at once: the checks of a change, one list for each workflow, the summary in the heading. */
export const Checks: StoryObj = {
  render: () => html`<bk-card heading="Some checks have not completed yet" level="3">
    <bk-chip slot="actions" size="sm" tone="info">3 of 5 done</bk-chip>
    <bk-stack>
      <bk-stack>
        <bk-text variant="small" strong level="4">Build</bk-text>
        <bk-steps label="Build">
          ${[
            { heading: "Lint", state: "done", time: "0:31" },
            { heading: "Typecheck", state: "done", time: "0:48" },
            { heading: "Unit tests", state: "current", time: "2:05", output: `${esc}[32m✓${esc}[0m 2,412 passed\n→ src/components/bk-table.test.ts …` },
          ].map(step)}
        </bk-steps>
      </bk-stack>
      <bk-stack>
        <bk-text variant="small" strong level="4">Release</bk-text>
        <bk-steps label="Release">
          ${[
            { heading: "Visual check", state: "done", time: "4:12" },
            { heading: "Publish preview", state: "pending", description: "Waits for the build" },
          ].map(step)}
        </bk-steps>
      </bk-stack>
    </bk-stack>
  </bk-card>`,
};

/**
 * The jobs of an app in a side pane: each run is a step on its own. The marker says the result, the title opens the
 * run under it. Markers, titles, times and chevrons of the runs and of their steps line up.
 */
export const HistoryInAPane: StoryObj = {
  parameters: { width: "md" },
  render: () => {
    const runs: { heading: string; state: string; when: string; time: string; open?: boolean; steps?: Step[]; output?: string }[] = [
      { heading: "Deploy to staging", state: "current", when: "Started 2 minutes ago", time: "2:00", open: true, steps: [
        { heading: "Install packages", state: "done", time: "0:42", output: "added 812 packages in 41s" },
        { heading: "Build assets", state: "done", time: "1:10" },
        { heading: "Run migrations", state: "current", time: "0:08", description: "2 of 3 migrations applied", output: migrate },
        { heading: "Warm up caches", state: "pending" },
      ] },
      { heading: "Import customers", state: "error", when: "Yesterday", time: "0:14", output: `${esc}[31m✗${esc}[0m row 214: e-mail is empty` },
      { heading: "Deploy to staging", state: "done", when: "2 days ago", time: "3:41", output: "Deployed release 2.4" },
      { heading: "Rebuild the search index", state: "cancelled", when: "3 days ago", time: "0:19", output: "Stopped by Alex Rivera" },
    ];
    return html`<div>${runs.map((r) => html`<bk-steps-item state=${r.state} heading=${r.heading} description=${r.when} level="3" .open=${!!r.open}>
      <span slot="end">${r.time}</span>
      ${r.steps
        ? html`<bk-stack slot="output">
            <bk-steps label=${r.heading}>${r.steps.map(step)}</bk-steps>
            <bk-bar><bk-button slot="end" size="sm" variant="ghost">Cancel run</bk-button></bk-bar>
          </bk-stack>`
        : html`<bk-code slot="output" variant="terminal" ansi tone=${r.state === "error" ? "danger" : "neutral"}>${r.output}</bk-code>`}
    </bk-steps-item>`)}</div>`;
  },
};

/** Past runs on a page: each row opens the page of its run; the status dot and the text say the result. */
export const History: StoryObj = {
  parameters: { width: "md" },
  render: () => html`<bk-item-group heading="Runs">
    ${[
      { title: "Deploy to staging #128", meta: "main · Alex Rivera", tone: "info", label: "Running", time: "2:00" },
      { title: "Deploy to staging #127", meta: "main · Sam Lee", tone: "danger", label: "Failed", time: "1:12" },
      { title: "Deploy to staging #126", meta: "release/2.4 · Alex Rivera", tone: "success", label: "Done", time: "3:41" },
      { title: "Deploy to staging #125", meta: "main · Sam Lee", tone: "neutral", label: "Cancelled", time: "0:19" },
    ].map((r) => html`<bk-item href="#" description=${`${r.label} · ${r.meta}`}>
      <bk-status-dot slot="start" tone=${r.tone} ?pulse=${r.label === "Running"}></bk-status-dot>${r.title}
      <bk-text slot="end" variant="small" muted tabular>${r.time}</bk-text>
    </bk-item>`)}
  </bk-item-group>`,
};
