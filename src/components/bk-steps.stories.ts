import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-stack.js";
import "./bk-steps.js";
import "./bk-steps-item.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-icon.js";
import "./bk-time-relative.js";
import "./bk-surface.js";
import "./bk-code.js";

type Args = { orientation: string; variant: string; current: number; failed: boolean; label?: string };

const phases = ["Download packages", "Unpack the archive", "Run composer install", "Set up the database", "Warm up caches"];
const state = (i: number, current: number, failed: boolean) =>
  i < current ? "done" : i === current ? (failed ? "error" : "current") : "pending";

const meta = {
  title: "Navigation/Steps",
  component: "bk-steps",
  subcomponents: { BkStepsItem: "bk-steps-item" },
  parameters: { width: "md" },
  args: { orientation: "vertical", variant: "default", current: 2, failed: false },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    variant: { control: "inline-radio", options: ["default", "guide"] },
    current: { control: { type: "range", min: 0, max: phases.length, step: 1 }, description: "Demo: index of the current step (all done at the end)." },
    failed: { description: "Demo: the current step failed." },
    label: { control: false },
  },
  render: (a) => html`<bk-steps label="Boot" orientation=${a.orientation} variant=${a.variant}>
    ${phases.map((p, i) => html`<bk-steps-item state=${state(i, a.current, a.failed)} heading=${p}></bk-steps-item>`)}
  </bk-steps>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The steps of a process; set the current step with the control. */
export const Playground: Story = {};

/**
 * `variant="guide"`: the user does the steps, and nothing runs. The current step shows its number in the accent colour. A done
 * step that the user can open says "completed, can be changed" to a screen reader.
 */
export const Guide: Story = {
  render: () => html`<bk-steps label="Your order" variant="guide">
    <bk-steps-item state="done" heading="Size" description="Large" selectable></bk-steps-item>
    <bk-steps-item state="done" heading="Colour" description="Dark blue" selectable></bk-steps-item>
    <bk-steps-item state="current" heading="Engraving"></bk-steps-item>
    <bk-steps-item heading="Delivery"></bk-steps-item>
  </bk-steps>`,
};

/** A checklist, the plan of an agent in a card. */
export const Compact: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-steps label="Plan">
    <bk-steps-item state="done" heading="Read the failing test"></bk-steps-item>
    <bk-steps-item state="done" heading="Find where the mock answers too early"></bk-steps-item>
    <bk-steps-item state="current" heading="Move the assertion after the save"></bk-steps-item>
    <bk-steps-item heading="Run the whole suite"></bk-steps-item>
  </bk-steps>`,
};

/**
 * Tokens shape the list without new options: a highlighted row for the current step
 * (--bk-steps-item-current-row-bg with row padding on every row), the bare spinner (transparent
 * --bk-steps-item-current-bg and --bk-steps-item-current-border), quiet titles of done steps
 * (--bk-steps-item-done-title-fg) and no line (--bk-steps-item-line-width: 0).
 */
export const HighlightedRow: Story = {
  name: "Highlighted row",
  render: () => html`<bk-steps label="Boot" style="--bk-steps-item-current-row-bg: var(--bk-info-soft); --bk-steps-item-row-padding-block: var(--bk-space-1-5); --bk-steps-item-row-padding-inline: var(--bk-space-2); --bk-steps-item-spacing: 0px; --bk-steps-item-line-width: 0px; --bk-steps-item-current-bg: transparent; --bk-steps-item-current-border: transparent; --bk-steps-item-current-fg: var(--bk-info-text); --bk-steps-item-done-title-fg: var(--bk-text-muted)">
    ${phases.map((p, i) => html`<bk-steps-item state=${state(i, 2, false)} heading=${p}></bk-steps-item>`)}
  </bk-steps>`,
};

/** Phases of a boot with the time of the running phase in `end`. */
export const Progress: Story = {
  render: () => {
    const started = new Date(Date.now() - 4200).toISOString();
    return html`<bk-steps label="Boot">
      ${phases.map((p, i) => html`<bk-steps-item state=${state(i, 2, false)} heading=${p}>
        ${i < 2 ? html`<span slot="end">${(i + 1) * 1.4}s</span>` : nothing}
        ${i === 2 ? html`<bk-time-relative slot="end" format="duration" datetime=${started}></bk-time-relative>` : nothing}
      </bk-steps-item>`)}
    </bk-steps>`;
  },
};

/** A failed step: the description says why, the chip in `end` what happens next. */
export const Failed: Story = {
  render: () => html`<bk-steps label="Deployment">
    <bk-steps-item state="done" heading="Build"></bk-steps-item>
    <bk-steps-item state="done" heading="Test"></bk-steps-item>
    <bk-steps-item state="error" heading="Deploy to staging" description="The health check timed out after 60 seconds.">
      <bk-chip slot="end" size="sm" tone="danger">Retry in 2 min</bk-chip>
    </bk-steps-item>
    <bk-steps-item heading="Deploy to production"></bk-steps-item>
  </bk-steps>`,
};

const migrations = `\u001b[2m$ php bin/migrate --no-interaction\u001b[0m
\u001b[32m✓\u001b[0m 2026_11_01_add_index_to_orders
\u001b[32m✓\u001b[0m 2026_11_08_rename_column_state
→ 2026_11_12_split_table_customers …`;

/**
 * A job: what a step wrote goes into the `output` slot (a `bk-code live`). The title opens and closes it.
 * The output stands open while the step is not done, so the running and the failed step show theirs.
 * `skipped` and `cancelled` mark steps that did not run to their end.
 */
export const Output: Story = {
  render: () => html`<bk-steps label="Deploy to staging">
    <bk-steps-item state="done" heading="Install packages"><span slot="end">0:42</span>
      <bk-code slot="output" variant="terminal" ansi>added 812 packages in 41s</bk-code>
    </bk-steps-item>
    <bk-steps-item state="current" heading="Run migrations" description="2 of 3 migrations applied"><span slot="end">0:08</span>
      <bk-code slot="output" variant="terminal" live ansi>${migrations}</bk-code>
    </bk-steps-item>
    <bk-steps-item state="skipped" heading="Seed demo data" description="Not on staging"></bk-steps-item>
    <bk-steps-item heading="Warm up caches"></bk-steps-item>
  </bk-steps>`,
};

/** `orientation="horizontal"`: a wizard row; the text sits under the markers, and the marker of the last step closes the row. */
export const Horizontal: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-steps label="Checkout" orientation="horizontal">
    <bk-steps-item state="done" heading="Cart"></bk-steps-item>
    <bk-steps-item state="done" heading="Address"></bk-steps-item>
    <bk-steps-item state="current" heading="Payment">
      <bk-icon slot="marker" name="edit"></bk-icon>
    </bk-steps-item>
    <bk-steps-item heading="Review"></bk-steps-item>
  </bk-steps>`,
};

/** A horizontal list in a container narrower than 32rem shows its steps in a column, like `orientation="vertical"`. */
export const HorizontalNarrow: Story = {
  name: "Horizontal in a narrow container",
  parameters: { width: "xs" },
  render: () => html`<bk-steps label="Checkout" orientation="horizontal">
    <bk-steps-item state="done" heading="Cart"></bk-steps-item>
    <bk-steps-item state="current" heading="Payment"></bk-steps-item>
    <bk-steps-item heading="Review"></bk-steps-item>
  </bk-steps>`,
};

/**
 * `narrow="line"`: in a narrow container, the list is one line with the current step ("Step 2 of 4 · Payment"), for a wizard in a dialog on a
 * phone. Where there is room, the same list is a row.
 */
export const NarrowLine: Story = {
  name: "One line in a narrow container",
  parameters: { width: "xl" },
  render: () => html`<bk-stack>${["xs", "xl"].map((w) => html`<div class="demo-w-${w}"><bk-steps label="Checkout" orientation="horizontal" variant="guide" narrow="line">
    <bk-steps-item state="done" heading="Cart"></bk-steps-item>
    <bk-steps-item state="current" heading="Payment"></bk-steps-item>
    <bk-steps-item heading="Address"></bk-steps-item>
    <bk-steps-item heading="Review"></bk-steps-item>
  </bk-steps></div>`)}</bk-stack>`,
};

/** A row of steps with descriptions is a row of columns of the same width: each text starts under its marker ("how it works" on a page). */
export const HorizontalWithDescriptions: Story = {
  name: "Horizontal with descriptions",
  parameters: { width: "2xl" },
  render: () => html`<bk-steps label="How it works" orientation="horizontal">
    <bk-steps-item heading="Connect a repository" description="Sign in and pick the repository."></bk-steps-item>
    <bk-steps-item heading="Push a change" description="Every push starts a pipeline: install, test, build."></bk-steps-item>
    <bk-steps-item heading="Review the preview" description="Share the address and collect comments."></bk-steps-item>
    <bk-steps-item heading="Go live" description="Merge. The release is online."></bk-steps-item>
  </bk-steps>`,
};

/** The `marker` slot replaces the symbol, for example an icon for the step of a form instead of a spinner. */
export const CustomMarker: Story = {
  name: "Custom marker",
  render: () => html`<bk-steps label="Setup">
    <bk-steps-item state="done" heading="Account"><bk-icon slot="marker" name="person"></bk-icon></bk-steps-item>
    <bk-steps-item state="current" heading="Notifications" description="Choose what we send you"><bk-icon slot="marker" name="notifications"></bk-icon></bk-steps-item>
    <bk-steps-item heading="Invite your team"><bk-icon slot="marker" name="group"></bk-icon></bk-steps-item>
  </bk-steps>`,
};

/** A step the user can open: `href` makes a real link, `selectable` a button; both fire a cancelable `select`. `disabled` is a step that waits. */
export const Navigable: Story = {
  render: () => html`<bk-steps label="Checkout" orientation="horizontal"
    @select=${(e: CustomEvent<{ position: number }>) => e.preventDefault()}>
    <bk-steps-item state="done" heading="Account" href="#account"></bk-steps-item>
    <bk-steps-item state="current" heading="Address" selectable></bk-steps-item>
    <bk-steps-item heading="Review" selectable disabled></bk-steps-item>
  </bk-steps>`,
  parameters: { width: "lg" },
};

/** Every state: a check when done, a spinner while running, the number while pending, a cross when it failed. */
export const States: Story = {
  render: () => html`<bk-steps label="States">
    <bk-steps-item state="done" heading="Done" description="A check on the success fill"></bk-steps-item>
    <bk-steps-item state="current" heading="Current" description="A spinner; the step is aria-current"></bk-steps-item>
    <bk-steps-item state="pending" heading="Pending" description="The number of the step"></bk-steps-item>
    <bk-steps-item state="error" heading="Failed" description="A cross on the danger fill"></bk-steps-item>
    <bk-steps-item state="skipped" heading="Skipped" description="A dash; the step did not run"></bk-steps-item>
    <bk-steps-item state="cancelled" heading="Cancelled" description="A stop sign; the run was stopped"></bk-steps-item>
    <bk-steps-item state="done" heading="Output, closed" data-state="hover"><bk-code slot="output">ok</bk-code></bk-steps-item>
    <bk-steps-item state="error" heading="Output, keyboard focus" data-state="focus"><bk-code slot="output" tone="danger">Health check timed out</bk-code></bk-steps-item>
    <bk-steps-item state="done" heading="Link" href="#link" data-state="hover"></bk-steps-item>
    <bk-steps-item state="done" heading="Link, pressed" href="#link" data-state="active"></bk-steps-item>
    <bk-steps-item state="done" heading="Link, keyboard focus" href="#link" data-state="focus"></bk-steps-item>
    <bk-steps-item heading="Waits (disabled)" selectable disabled></bk-steps-item>
  </bk-steps>`,
};

/** In a container: the card gives the frame, the steps the content. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card heading="Setting up your workspace">
    <bk-steps label="Setup">
      <bk-steps-item state="done" heading="Create the workspace"></bk-steps-item>
      <bk-steps-item state="current" heading="Import 1,204 documents" description="This takes a few minutes."></bk-steps-item>
      <bk-steps-item heading="Index for search"></bk-steps-item>
    </bk-steps>
    <bk-button slot="footer" variant="ghost">Run in the background</bk-button>
  </bk-card>`,
};
