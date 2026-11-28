import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-steps.js";
import "./bk-step.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-icon.js";
import "./bk-relative-time.js";
import "./bk-surface.js";

type Args = { orientation: string; density: string; current: number; failed: boolean; label?: string };

const phases = ["Download packages", "Unpack the archive", "Run composer install", "Set up the database", "Warm up caches"];
const state = (i: number, current: number, failed: boolean) =>
  i < current ? "done" : i === current ? (failed ? "error" : "current") : "pending";

const meta = {
  title: "Navigation/Steps",
  component: "bk-steps",
  subcomponents: { BkStep: "bk-step" },
  parameters: { width: "md" },
  args: { orientation: "vertical", density: "default", current: 2, failed: false },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    density: { control: "inline-radio", options: ["compact", "default", "comfortable"] },
    current: { control: { type: "range", min: 0, max: phases.length, step: 1 }, description: "Demo: index of the current step (all done at the end)." },
    failed: { description: "Demo: the current step failed." },
    label: { control: false },
  },
  render: (a) => html`<bk-steps label="Boot" orientation=${a.orientation} density=${a.density}>
    ${phases.map((p, i) => html`<bk-step state=${state(i, a.current, a.failed)} heading=${p}></bk-step>`)}
  </bk-steps>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The steps of a process; set the current step with the control. */
export const Playground: Story = {};

/** `density="compact"`: a checklist, the plan of an agent in a card. */
export const Compact: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-steps label="Plan" density="compact">
    <bk-step state="done" heading="Read the failing test"></bk-step>
    <bk-step state="done" heading="Find where the mock answers too early"></bk-step>
    <bk-step state="current" heading="Move the assertion after the save"></bk-step>
    <bk-step heading="Run the whole suite"></bk-step>
  </bk-steps>`,
};

/**
 * Tokens shape the list without new options: a highlighted row for the current step
 * (--bk-step-current-row-bg with row padding on every row), the bare spinner (transparent
 * --bk-step-current-bg and --bk-step-current-border), quiet titles of done steps
 * (--bk-step-done-title-fg) and no line (--bk-step-line-width: 0).
 */
export const HighlightedRow: Story = {
  name: "Highlighted row",
  render: () => html`<bk-steps label="Boot" style="--bk-step-current-row-bg: var(--bk-info-soft); --bk-step-row-padding-block: var(--bk-space-1-5); --bk-step-row-padding-inline: var(--bk-space-2); --bk-step-spacing: 0px; --bk-step-line-width: 0px; --bk-step-current-bg: transparent; --bk-step-current-border: transparent; --bk-step-current-fg: var(--bk-info-text); --bk-step-done-title-fg: var(--bk-text-muted)">
    ${phases.map((p, i) => html`<bk-step state=${state(i, 2, false)} heading=${p}></bk-step>`)}
  </bk-steps>`,
};

/** Phases of a boot with the time of the running phase in `end`. */
export const Progress: Story = {
  render: () => {
    const started = new Date(Date.now() - 4200).toISOString();
    return html`<bk-steps label="Boot">
      ${phases.map((p, i) => html`<bk-step state=${state(i, 2, false)} heading=${p}>
        ${i < 2 ? html`<span slot="end">${(i + 1) * 1.4}s</span>` : nothing}
        ${i === 2 ? html`<bk-relative-time slot="end" format="duration" datetime=${started}></bk-relative-time>` : nothing}
      </bk-step>`)}
    </bk-steps>`;
  },
};

/** A failed step: the description says why, the chip in `end` what happens next. */
export const Failed: Story = {
  render: () => html`<bk-steps label="Deployment">
    <bk-step state="done" heading="Build"></bk-step>
    <bk-step state="done" heading="Test"></bk-step>
    <bk-step state="error" heading="Deploy to staging" description="The health check timed out after 60 seconds.">
      <bk-chip slot="end" size="sm" tone="danger">Retry in 2 min</bk-chip>
    </bk-step>
    <bk-step heading="Deploy to production"></bk-step>
  </bk-steps>`,
};

/** `orientation="horizontal"`: a wizard row; the text sits under the markers, and the marker of the last step closes the row. */
export const Horizontal: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-steps label="Checkout" orientation="horizontal">
    <bk-step state="done" heading="Cart"></bk-step>
    <bk-step state="done" heading="Address"></bk-step>
    <bk-step state="current" heading="Payment">
      <bk-icon slot="marker" name="edit"></bk-icon>
    </bk-step>
    <bk-step heading="Review"></bk-step>
  </bk-steps>`,
};

/** A row of steps with descriptions is a row of columns of the same width: each text starts under its marker ("how it works" on a page). */
export const HorizontalWithDescriptions: Story = {
  name: "Horizontal with descriptions",
  parameters: { width: "2xl" },
  render: () => html`<bk-steps label="How it works" orientation="horizontal">
    <bk-step heading="Connect a repository" description="Sign in and pick the repository."></bk-step>
    <bk-step heading="Push a change" description="Every push starts a pipeline: install, test, build."></bk-step>
    <bk-step heading="Review the preview" description="Share the address and collect comments."></bk-step>
    <bk-step heading="Go live" description="Merge. The release is online."></bk-step>
  </bk-steps>`,
};

/** The `marker` slot replaces the symbol, e.g. an icon for the step of a form instead of a spinner. */
export const CustomMarker: Story = {
  name: "Custom marker",
  render: () => html`<bk-steps label="Setup">
    <bk-step state="done" heading="Account"><bk-icon slot="marker" name="person"></bk-icon></bk-step>
    <bk-step state="current" heading="Notifications" description="Choose what we send you"><bk-icon slot="marker" name="notifications"></bk-icon></bk-step>
    <bk-step heading="Invite your team"><bk-icon slot="marker" name="group"></bk-icon></bk-step>
  </bk-steps>`,
};

/** Every state: a check when done, a spinner while running, the number while pending, a cross when it failed. */
export const States: Story = {
  render: () => html`<bk-steps label="States">
    <bk-step state="done" heading="Done" description="A check on the success fill"></bk-step>
    <bk-step state="current" heading="Current" description="A spinner; the step is aria-current"></bk-step>
    <bk-step state="pending" heading="Pending" description="The number of the step"></bk-step>
    <bk-step state="error" heading="Failed" description="A cross on the danger fill"></bk-step>
  </bk-steps>`,
};

/** In a container: the card gives the frame, the steps the content. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card heading="Setting up your workspace">
    <bk-steps label="Setup">
      <bk-step state="done" heading="Create the workspace"></bk-step>
      <bk-step state="current" heading="Import 1,204 documents" description="This takes a few minutes."></bk-step>
      <bk-step heading="Index for search"></bk-step>
    </bk-steps>
    <bk-button slot="footer" variant="ghost">Run in the background</bk-button>
  </bk-card>`,
};
