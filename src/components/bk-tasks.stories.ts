import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-code.js";
import "./bk-tasks.js";
import "./bk-tasks-item.js";

type Args = { state: string; heading: string; description: string; open: boolean; divided: boolean; label: string };

const esc = "\u001b";
const install = `added 812 packages in 41s
${esc}[32m✓${esc}[0m 0 vulnerabilities`;
const migrate = `${esc}[2m$ php bin/migrate --no-interaction${esc}[0m
${esc}[32m✓${esc}[0m 2026_11_01_add_index_to_orders
${esc}[32m✓${esc}[0m 2026_11_08_rename_column_state
→ 2026_11_12_split_table_customers …`;

const meta = {
  title: "Display/Tasks",
  component: "bk-tasks",
  subcomponents: { BkTasksItem: "bk-tasks-item" },
  parameters: { width: "md" },
  args: { state: "running", heading: "Run migrations", description: "2 of 3 migrations applied", open: true, divided: false, label: "Deploy to staging" },
  argTypes: {
    state: { control: "select", options: ["pending", "running", "waiting", "done", "error", "skipped", "cancelled"] },
    label: { control: false },
  },
  render: (a) => html`<bk-tasks label="Deploy to staging" ?divided=${a.divided}>
    <bk-tasks-item state="done" heading="Install packages"><span slot="end">0:42</span>
      <bk-code variant="plain" line-numbers ansi>${install}</bk-code>
    </bk-tasks-item>
    <bk-tasks-item state=${a.state} heading=${a.heading} description=${a.description} .open=${a.open}><span slot="end">0:08</span>
      <bk-code variant="plain" line-numbers ansi>${migrate}</bk-code>
    </bk-tasks-item>
    <bk-tasks-item heading="Warm up caches"></bk-tasks-item>
  </bk-tasks>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/**
 * The history of the jobs of an app: `divided` puts a hairline between the runs. The open run shows its steps, a
 * `bk-tasks` in its content. The symbols, the times and the chevrons of both lists line up.
 */
export const History: Story = {
  render: () => html`<bk-tasks label="Jobs" divided>
    <bk-tasks-item state="running" heading="Deploy to staging" description="Started 2 minutes ago" level="3" open>
      <span slot="end">2:00</span>
      <bk-tasks label="Deploy to staging">
        <bk-tasks-item state="done" heading="Install packages"><span slot="end">0:42</span>
          <bk-code variant="plain" line-numbers ansi>${install}</bk-code>
        </bk-tasks-item>
        <bk-tasks-item state="done" heading="Build assets"><span slot="end">1:10</span></bk-tasks-item>
        <bk-tasks-item state="running" heading="Run migrations" open><span slot="end">0:08</span>
          <bk-code variant="plain" line-numbers ansi live>${migrate}</bk-code>
        </bk-tasks-item>
        <bk-tasks-item heading="Warm up caches"></bk-tasks-item>
      </bk-tasks>
    </bk-tasks-item>
    <bk-tasks-item state="error" heading="Import customers" description="Failed · yesterday" level="3"><span slot="end">0:14</span>
      <bk-code variant="plain" line-numbers ansi tone="danger">${esc}[31m✗${esc}[0m row 214: e-mail is empty</bk-code>
    </bk-tasks-item>
    <bk-tasks-item state="waiting" heading="Release the catalogue" description="Waits for your review · 2 days ago" level="3"><span slot="end">1:06</span>
      <bk-code variant="plain">3 pictures changed. Compare them with the last release.</bk-code>
    </bk-tasks-item>
    <bk-tasks-item state="done" heading="Deploy to staging" description="3 days ago" level="3"><span slot="end">3:41</span>
      <bk-code variant="plain">Deployed release 2.4</bk-code>
    </bk-tasks-item>
  </bk-tasks>`,
};

/** Each state has its own symbol; screen readers hear the state after the title. Then the interaction states of a row that opens. */
export const States: Story = {
  render: () => html`<bk-tasks label="States">
    ${["pending", "running", "waiting", "done", "error", "skipped", "cancelled"].map((s) => html`<bk-tasks-item state=${s} heading=${s}></bk-tasks-item>`)}
    <bk-tasks-item state="done" heading="Open" open><span slot="end">0:42</span><bk-code variant="plain">ok</bk-code></bk-tasks-item>
    <bk-tasks-item state="done" heading="Hover" data-state="hover" data-state-part="button.row"><span slot="end">0:42</span><bk-code variant="plain">ok</bk-code></bk-tasks-item>
    <bk-tasks-item state="done" heading="Pressed" data-state="active" data-state-part="button.row"><span slot="end">0:42</span><bk-code variant="plain">ok</bk-code></bk-tasks-item>
    <bk-tasks-item state="done" heading="Focus" data-state="focus" data-state-part="button.row"><span slot="end">0:42</span><bk-code variant="plain">ok</bk-code></bk-tasks-item>
  </bk-tasks>`,
};

/** The state words follow the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-tasks label="Aufgaben" lang="de">
    <bk-tasks-item state="done" heading="Pakete installieren"><span slot="end">0:42</span></bk-tasks-item>
    <bk-tasks-item state="running" heading="Datenbank migrieren"><span slot="end">0:08</span></bk-tasks-item>
    <bk-tasks-item heading="Caches aufwärmen"></bk-tasks-item>
  </bk-tasks>`,
};
