import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-button.js";
import "./bk-code.js";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";
import "./bk-popover.js";
import "./bk-progress.js";
import "./bk-text.js";
import "./bk-toast.js";
import "./bk-tasks.js";
import "./bk-tasks-item.js";
import { photos } from "../stories/photos.js";

type Args = { state: string; heading: string; description: string; open: boolean; divided: boolean; label: string };

const esc = "\u001b";
const install = `added 812 packages in 41s
${esc}[32m✓${esc}[0m 0 vulnerabilities`;
const migrate = `${esc}[2m$ php bin/migrate --no-interaction${esc}[0m
${esc}[32m✓${esc}[0m 2026_11_01_add_index_to_orders
${esc}[32m✓${esc}[0m 2026_11_08_rename_column_state
→ 2026_11_12_split_table_customers …`;

const bar = (name: string, value?: number) => html`<bk-progress slot="progress" size="sm" label=${name} hide-label value=${value ?? nothing}></bk-progress>`;
const act = (label: string, icon: string) => html`<bk-button slot="actions" size="sm" variant="soft" label=${label} icon=${icon}></bk-button>`;
const picture = (src: string) => html`<img slot="start" src=${src} alt="">`;

/** The jobs of an export queue: each one has a thumbnail, a bar or a place in the queue and its own buttons. */
const jobs = (label: string) => html`<bk-tasks label=${label} divided>
  <bk-tasks-item state="running" heading="Harbour picture">
    ${picture(photos.boats.src)}<span slot="end">40 %</span>${bar("Harbour picture", 40)}${act("Cancel Harbour picture", "close")}
  </bk-tasks-item>
  <bk-tasks-item state="running" heading="Contact sheet" description="Loading the model">
    ${picture(photos.walk.src)}${bar("Contact sheet")}${act("Cancel Contact sheet", "close")}
  </bk-tasks-item>
  <bk-tasks-item state="pending" heading="Poster for the spring catalogue" description="2nd in the queue">
    ${picture(photos.ceramics.src)}${act("Cancel Poster for the spring catalogue", "close")}
  </bk-tasks-item>
  <bk-tasks-item state="error" heading="Video export">
    ${picture(photos.sauna.src)}<bk-text slot="description" variant="small" tone="danger">The disk is full. Free some space, then try again.</bk-text>
    <bk-button slot="actions" size="sm" variant="soft" icon="refresh">Retry</bk-button>${act("Dismiss Video export", "close")}
  </bk-tasks-item>
  <bk-tasks-item state="done" heading="Product photos" description="12 files · 2 minutes ago" href="#product-photos">
    ${picture(photos.breakfast.src)}<span slot="end">1:06</span>
    <bk-button slot="actions" size="sm" variant="soft" icon="download">Download</bk-button>
  </bk-tasks-item>
</bk-tasks>`;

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

/**
 * A list of running jobs, for example picture renders or exports. A thumbnail goes in `start`, a `bk-progress` in `progress`
 * (without `value` while the length is unknown) and the buttons in `actions`. A queued job is `pending` and its `description`
 * has the place in the queue. A failed job has its reason in the description and "Retry". With `href` the row is a link.
 * A row with a bar or buttons announces each change of its state, not the values of the bar.
 */
export const Jobs: Story = {
  render: () => jobs("Exports"),
};

/** On a phone, a long title wraps. One small button stays at the end of the row. More buttons move below the text. */
export const LongTitles: Story = {
  parameters: { stage: "phone" },
  render: () => html`<bk-tasks label="Exports" divided>
    <bk-tasks-item state="running" heading="Winter catalogue, all 240 pages with the price list for every region">
      ${picture(photos.coast.src)}<span slot="end">12 %</span>${bar("Winter catalogue", 12)}${act("Cancel Winter catalogue", "close")}
    </bk-tasks-item>
    <bk-tasks-item state="error" heading="product-photos-final-second-round-2026-corrected.zip" href="#photos">
      <bk-text slot="description" variant="small" tone="danger">The server did not answer. Try again in a few minutes.</bk-text>
      <span slot="end">0:14</span>
      <bk-button slot="actions" size="sm" variant="soft" icon="refresh">Retry</bk-button>
      <bk-button slot="actions" size="sm" variant="soft" icon="description">Show log</bk-button>
      ${act("Dismiss the archive", "close")}
      <bk-code variant="plain" tone="danger">504 Gateway Timeout</bk-code>
    </bk-tasks-item>
  </bk-tasks>`,
};

/** Shows the job of the row in the dialog of the list. */
function showJob(e: Event) {
  const item = e.currentTarget as HTMLElement & { heading: string; description: string };
  const dialog = item.closest("bk-stack")!.querySelector<BkDialog>("bk-dialog")!;
  dialog.heading = item.heading;
  dialog.querySelector("bk-text")!.textContent = item.description;
  dialog.open = true;
}

/**
 * With `clickable` a row is a button that fires `open`: here the app shows the job in a `bk-dialog`. The buttons in `actions`
 * do not fire it. A list in which no row has content has no column for chevrons.
 */
export const Clickable: Story = {
  render: () => html`<bk-stack>
    <bk-tasks label="Exports" divided>
      <bk-tasks-item clickable state="done" heading="Product photos" description="12 files · 2 minutes ago" @open=${showJob}>
        ${picture(photos.breakfast.src)}<span slot="end">1:06</span>${act("Download Product photos", "download")}
      </bk-tasks-item>
      <bk-tasks-item clickable state="error" heading="Video export" description="The disk is full." @open=${showJob}></bk-tasks-item>
    </bk-tasks>
    <bk-dialog><bk-text></bk-text></bk-dialog>
  </bk-stack>`,
};

/**
 * `overflow="ellipsis"` keeps the title and the description on one line each, so a job row stays low in a narrow panel. The
 * pointer on a row with a cut text shows the full text.
 */
export const Ellipsis: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-tasks label="Exports" divided>
    <bk-tasks-item clickable overflow="ellipsis" state="error" heading="Poster for the spring catalogue">
      ${picture(photos.ceramics.src)}<bk-text slot="description" variant="small" tone="danger">The disk is full. Free some space, then try again.</bk-text>
      <bk-button slot="actions" size="sm" variant="soft" icon="refresh">Retry</bk-button>${act("Dismiss the poster", "close")}
    </bk-tasks-item>
    <bk-tasks-item overflow="ellipsis" state="running" heading="Winter catalogue, all 240 pages with the price list" description="Loading the model for the first page of the catalogue">
      ${picture(photos.coast.src)}${bar("Winter catalogue", 12)}${act("Pause Winter catalogue", "pause")}${act("Cancel Winter catalogue", "close")}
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
    <bk-tasks-item state="done" heading="Link hover" href="#report" data-state="hover" data-state-part="a.row"><span slot="end">0:42</span></bk-tasks-item>
    <bk-tasks-item state="done" heading="Link focus" href="#report" data-state="focus" data-state-part="a.row"><span slot="end">0:42</span></bk-tasks-item>
    <bk-tasks-item state="done" heading="Link and log" href="#report" data-state="focus" data-state-part="button.toggle"><span slot="end">0:42</span><bk-code variant="plain">ok</bk-code></bk-tasks-item>
  </bk-tasks>`,
};

/** The list in a `bk-popover`: the queue of an app behind a button in its header. */
export const InAPopover: Story = {
  render: () => html`<bk-popover label="Exports">
    <bk-button slot="trigger" icon="download">Exports</bk-button>
    <div class="demo-fw-sm">${jobs("Exports in the popover")}</div>
  </bk-popover>`,
};

/** The list in a `bk-toast`: put it in a `bk-toast-group` of the app. Here the toast shows inline. */
export const InAToast: Story = {
  render: () => html`<bk-toast heading="1 export runs">
    <bk-tasks label="Running export">
      <bk-tasks-item state="running" heading="Harbour picture">
        ${picture(photos.boats.src)}<span slot="end">40 %</span>${bar("Harbour picture", 40)}${act("Cancel Harbour picture", "close")}
      </bk-tasks-item>
    </bk-tasks>
  </bk-toast>`,
};

/** The state words follow the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-tasks label="Aufgaben" lang="de">
    <bk-tasks-item state="done" heading="Pakete installieren"><span slot="end">0:42</span></bk-tasks-item>
    <bk-tasks-item state="running" heading="Datenbank migrieren"><span slot="end">0:08</span></bk-tasks-item>
    <bk-tasks-item heading="Caches aufwärmen"></bk-tasks-item>
  </bk-tasks>`,
};
