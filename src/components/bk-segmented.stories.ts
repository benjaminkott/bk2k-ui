import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-input.js";
import "./bk-segmented.js";
import "./bk-status-dot.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; value: string; size: string; required: boolean; disabled: boolean; block: boolean };

const meta = {
  title: "Forms/Segmented",
  component: "bk-segmented",
  subcomponents: { BkSegment: "bk-segment" },
  args: { label: "Billing period", hint: "", value: "monthly", size: "md", required: false, disabled: false, block: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-segmented name="period" label=${a.label} hint=${a.hint} value=${a.value} size=${a.size}
      ?required=${a.required} ?disabled=${a.disabled} ?block=${a.block}>
    <bk-segment value="monthly">Monthly</bk-segment>
    <bk-segment value="quarterly">Quarterly</bk-segment>
    <bk-segment value="yearly">Yearly</bk-segment>
  </bk-segmented>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A row of choices with a control for each property. */
export const Playground: Story = {};

/** `size` sets the height of the track and the segments. */
export const Sizes: Story = {
  render: () => html`<bk-stack align="start">
    <bk-segmented size="sm" value="day" aria-label="Range (small)">
      <bk-segment value="day">Day</bk-segment><bk-segment value="week">Week</bk-segment><bk-segment value="month">Month</bk-segment>
    </bk-segmented>
    <bk-segmented value="day" aria-label="Range (medium)">
      <bk-segment value="day">Day</bk-segment><bk-segment value="week">Week</bk-segment><bk-segment value="month">Month</bk-segment>
    </bk-segmented>
    <bk-segmented size="lg" value="day" aria-label="Range (large)">
      <bk-segment value="day" count="3">Day</bk-segment><bk-segment value="week" count="12">Week</bk-segment><bk-segment value="month">Month</bk-segment>
    </bk-segmented>
  </bk-stack>`,
};

/** `icon` on a segment shows an icon before the label. */
export const WithIcons: Story = {
  name: "With icons",
  render: () => html`<bk-segmented value="list" aria-label="View">
    <bk-segment value="list" icon="menu">List</bk-segment>
    <bk-segment value="grid" icon="image">Grid</bk-segment>
    <bk-segment value="calendar" icon="calendar">Calendar</bk-segment>
  </bk-segmented>`,
};

/** A segment with `icon` and `label` and no text shows the label as its name. */
export const IconOnly: Story = {
  name: "Icon only",
  render: () => html`<bk-cluster>
    <bk-segmented value="light" size="sm" aria-label="Theme">
      <bk-segment value="light" icon="light-mode" label="Light"></bk-segment>
      <bk-segment value="dark" icon="dark-mode" label="Dark"></bk-segment>
      <bk-segment value="system" icon="settings" label="System"></bk-segment>
    </bk-segmented>
    <bk-segmented value="light" aria-label="Theme (medium)">
      <bk-segment value="light" icon="light-mode" label="Light"></bk-segment>
      <bk-segment value="dark" icon="dark-mode" label="Dark"></bk-segment>
      <bk-segment value="system" icon="settings" label="System"></bk-segment>
    </bk-segmented>
  </bk-cluster>`,
};

/** `block` makes the track fill the row. */
export const Block: Story = { args: { block: true } };

/** `count` adds a badge after the label. */
export const Counts: Story = {
  render: () => html`<bk-segmented value="open" aria-label="Issues">
    <bk-segment value="open" count="12">Open</bk-segment>
    <bk-segment value="review" count="3">In review</bk-segment>
    <bk-segment value="closed" count="148">Closed</bk-segment>
  </bk-segmented>`,
};

/** `collapse` on segments: in a narrow size container they fold to their icon or status dot and count (drag the corner of the dashed box); the label stays the name and the tooltip. */
export const Collapse: Story = {
  render: () => html`<bk-stack align="start"><div class="demo-container demo-container-resize">
    <bk-segmented value="all" aria-label="Filter by status" size="sm">
      <bk-segment value="all" count="6">All</bk-segment>
      <bk-segment value="you" count="2" collapse><bk-status-dot slot="start" tone="attention"></bk-status-dot>Needs you</bk-segment>
      <bk-segment value="busy" count="2" collapse><bk-status-dot slot="start" tone="info"></bk-status-dot>Working</bk-segment>
      <bk-segment value="done" count="2" collapse><bk-status-dot slot="start" tone="success"></bk-status-dot>Done</bk-segment>
    </bk-segmented>
  </div>
  <div class="demo-container demo-fw-md">
    <bk-segmented value="all" aria-label="Filter by status" size="sm">
      <bk-segment value="all" count="6">All</bk-segment>
      <bk-segment value="you" count="2" collapse><bk-status-dot slot="start" tone="attention"></bk-status-dot>Needs you</bk-segment>
      <bk-segment value="done" count="2" collapse><bk-status-dot slot="start" tone="success"></bk-status-dot>Done</bk-segment>
    </bk-segmented>
  </div></bk-stack>`,
};

/** Router-driven: segments with `href` are links in a navigation landmark; the current one gets aria-current="page". */
export const Links: Story = {
  render: () => html`<bk-segmented value="week" label="Calendar view" @click=${(e: Event) => e.preventDefault()}>
    <bk-segment value="day" href="#day">Day</bk-segment>
    <bk-segment value="week" href="#week">Week</bk-segment>
    <bk-segment value="month" href="#month" count="2">Month</bk-segment>
    <bk-segment value="year" href="#year" disabled>Year</bk-segment>
  </bk-segmented>`,
};

/** `wrap`: many segments break into rows that share the width, e.g. in a narrow panel. */
export const Wrap: Story = {
  parameters: { width: "sm" },
  render: () => html`<div><bk-segmented wrap value="ts" size="sm" aria-label="Language">
    <bk-segment value="js">JavaScript</bk-segment><bk-segment value="ts">TypeScript</bk-segment>
    <bk-segment value="py">Python</bk-segment><bk-segment value="go">Go</bk-segment>
    <bk-segment value="rs">Rust</bk-segment><bk-segment value="kt">Kotlin</bk-segment><bk-segment value="sw">Swift</bk-segment>
  </bk-segmented></div>`,
};

/** Hover and pressed on an unselected segment, keyboard focus (the track shows focus-within), a disabled segment, disabled, required, nothing selected. */
export const States: Story = {
  render: () => html`<bk-stack align="start">
    ${[["Default", ""], ["Hover", "hover"], ["Pressed", "active"], ["Focus", "focus"]].map(([name, state]) => html`<bk-segmented data-state=${state || nothing}
        data-state-part=${state === "focus" ? "bk-segment[value=day]" : "bk-segment[value=week]"} value="day" aria-label=${name}>
      <bk-segment value="day">${name}</bk-segment><bk-segment value="week" count="4">Week</bk-segment><bk-segment value="month" disabled>Month</bk-segment>
    </bk-segmented>`)}
    <bk-segmented disabled value="day" aria-label="Disabled">
      <bk-segment value="day">Disabled</bk-segment><bk-segment value="week">Week</bk-segment>
    </bk-segmented>
    <bk-segmented required label="Required" aria-label="Required">
      <bk-segment value="day">Day</bk-segment><bk-segment value="week">Week</bk-segment>
    </bk-segmented>
    <bk-segmented aria-label="Nothing selected">
      <bk-segment value="a">Draft</bk-segment><bk-segment value="b">Review</bk-segment><bk-segment value="c">Published</bk-segment>
    </bk-segmented>
  </bk-stack>`,
};

/** In a form: submits the chosen value. */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "sm" },
  render: () => html`<form @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      const out = (e.target as HTMLFormElement).querySelector("output")!;
      out.textContent = JSON.stringify(Object.fromEntries(new FormData(e.target as HTMLFormElement)));
    }}>
    <bk-stack>
      <bk-input name="title" label="Title" value="Quarterly report"></bk-input>
      <bk-segmented name="visibility" label="Visibility" hint="Who can open the link." required block>
        <bk-segment value="private" icon="visibility-off">Private</bk-segment>
        <bk-segment value="team" icon="person">Team</bk-segment>
        <bk-segment value="public" icon="link">Public</bk-segment>
      </bk-segmented>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Save</bk-button>
        <bk-button type="reset" variant="ghost">Reset</bk-button>
      </bk-cluster>
      <output class="demo-code-note"></output>
    </bk-stack>
  </form>`,
};
