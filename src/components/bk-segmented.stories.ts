import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-input-text.js";
import "./bk-bar.js";
import "./bk-segmented.js";
import "./bk-status-dot.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; value: string; size: string; required: boolean; disabled: boolean; block: boolean };

const meta = {
  title: "Forms/Segmented",
  component: "bk-segmented",
  subcomponents: { BkSegmentedItem: "bk-segmented-item" },
  args: { label: "Billing period", hint: "", value: "monthly", size: "md", required: false, disabled: false, block: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-segmented name="period" label=${a.label} hint=${a.hint} value=${a.value} size=${a.size}
      ?required=${a.required} ?disabled=${a.disabled} ?block=${a.block}>
    <bk-segmented-item value="monthly">Monthly</bk-segmented-item>
    <bk-segmented-item value="quarterly">Quarterly</bk-segmented-item>
    <bk-segmented-item value="yearly">Yearly</bk-segmented-item>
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
      <bk-segmented-item value="day">Day</bk-segmented-item><bk-segmented-item value="week">Week</bk-segmented-item><bk-segmented-item value="month">Month</bk-segmented-item>
    </bk-segmented>
    <bk-segmented value="day" aria-label="Range (medium)">
      <bk-segmented-item value="day">Day</bk-segmented-item><bk-segmented-item value="week">Week</bk-segmented-item><bk-segmented-item value="month">Month</bk-segmented-item>
    </bk-segmented>
    <bk-segmented size="lg" value="day" aria-label="Range (large)">
      <bk-segmented-item value="day" count="3">Day</bk-segmented-item><bk-segmented-item value="week" count="12">Week</bk-segmented-item><bk-segmented-item value="month">Month</bk-segmented-item>
    </bk-segmented>
  </bk-stack>`,
};

/** `icon` on a segment shows an icon before the label. */
export const WithIcons: Story = {
  name: "With icons",
  render: () => html`<bk-segmented value="list" aria-label="View">
    <bk-segmented-item value="list" icon="menu">List</bk-segmented-item>
    <bk-segmented-item value="grid" icon="image">Grid</bk-segmented-item>
    <bk-segmented-item value="calendar" icon="calendar">Calendar</bk-segmented-item>
  </bk-segmented>`,
};

/** A segment with `icon` and `label` and no text shows the label as its name. */
export const IconOnly: Story = {
  name: "Icon only",
  render: () => html`<bk-cluster>
    <bk-segmented value="light" size="sm" aria-label="Theme">
      <bk-segmented-item value="light" icon="light-mode" label="Light"></bk-segmented-item>
      <bk-segmented-item value="dark" icon="dark-mode" label="Dark"></bk-segmented-item>
      <bk-segmented-item value="system" icon="settings" label="System"></bk-segmented-item>
    </bk-segmented>
    <bk-segmented value="light" aria-label="Theme (medium)">
      <bk-segmented-item value="light" icon="light-mode" label="Light"></bk-segmented-item>
      <bk-segmented-item value="dark" icon="dark-mode" label="Dark"></bk-segmented-item>
      <bk-segmented-item value="system" icon="settings" label="System"></bk-segmented-item>
    </bk-segmented>
  </bk-cluster>`,
};

/** The icons for an editor of films, slides or posters: the alignment of a text, and the formats of the picture (`ratio-16-9`, `ratio-4-3`, `ratio-1-1`, `ratio-4-5`, `ratio-9-16`). */
export const AlignmentAndFormats: Story = {
  name: "Alignment and formats",
  render: () => html`<bk-stack align="start">
    <bk-segmented value="center" aria-label="Alignment">
      <bk-segmented-item value="left" icon="format-align-left" label="Left"></bk-segmented-item>
      <bk-segmented-item value="center" icon="format-align-center" label="Centre"></bk-segmented-item>
      <bk-segmented-item value="right" icon="format-align-right" label="Right"></bk-segmented-item>
    </bk-segmented>
    <bk-segmented value="16/9" aria-label="Format">
      <bk-segmented-item value="16/9" icon="ratio-16-9">16:9</bk-segmented-item>
      <bk-segmented-item value="4/3" icon="ratio-4-3">4:3</bk-segmented-item>
      <bk-segmented-item value="1" icon="ratio-1-1">1:1</bk-segmented-item>
      <bk-segmented-item value="4/5" icon="ratio-4-5">4:5</bk-segmented-item>
      <bk-segmented-item value="9/16" icon="ratio-9-16">9:16</bk-segmented-item>
    </bk-segmented>
    <bk-button variant="secondary" icon="format-text">Add text</bk-button>
  </bk-stack>`,
};

/** `block` makes the track fill the row. */
export const Block: Story = { args: { block: true } };

/** With `block`, segments that do not fit in one row stand in equal columns. The widest label gives the number of columns. */
export const BlockInANarrowContainer: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-segmented block value="square" label="Format">
    ${["Portrait", "Square", "Landscape", "Wide", "Story", "Banner"].map((name) => html`<bk-segmented-item value=${name.toLowerCase()} icon="image">${name}</bk-segmented-item>`)}
  </bk-segmented>`,
};

/** `count` adds a badge after the label. */
export const Counts: Story = {
  render: () => html`<bk-segmented value="open" aria-label="Issues">
    <bk-segmented-item value="open" count="12">Open</bk-segmented-item>
    <bk-segmented-item value="review" count="3">In review</bk-segmented-item>
    <bk-segmented-item value="closed" count="148">Closed</bk-segmented-item>
  </bk-segmented>`,
};

/**
 * `nowrap`: one row in every width, for a filter on a phone. The row scrolls sideways and fades out where it hides segments. The selected
 * segment scrolls into view. Where all segments fit, nothing changes.
 */
export const Nowrap: Story = {
  render: () => html`<bk-stack align="start">
    ${["sm", "lg"].map((w) => html`<div class="demo-container demo-fw-${w}">
      <bk-segmented nowrap value="busy" aria-label="Filter by status">
        <bk-segmented-item value="all" count="14">All</bk-segmented-item>
        <bk-segmented-item value="you" count="1"><bk-status-dot slot="start" tone="attention"></bk-status-dot>Needs you</bk-segmented-item>
        <bk-segmented-item value="busy" count="10"><bk-status-dot slot="start" tone="info"></bk-status-dot>Working</bk-segmented-item>
        <bk-segmented-item value="done" count="3"><bk-status-dot slot="start" tone="success"></bk-status-dot>Done</bk-segmented-item>
      </bk-segmented>
    </div>`)}</bk-stack>`,
};

/** `collapse` on segments: in a narrow size container they fold to their icon or status dot and count (drag the corner of the dashed box); the label stays the name and the tooltip. */
export const Collapse: Story = {
  render: () => html`<bk-stack align="start"><div class="demo-container demo-container-resize">
    <bk-segmented value="all" aria-label="Filter by status" size="sm">
      <bk-segmented-item value="all" count="6">All</bk-segmented-item>
      <bk-segmented-item value="you" count="2" collapse><bk-status-dot slot="start" tone="attention"></bk-status-dot>Needs you</bk-segmented-item>
      <bk-segmented-item value="busy" count="2" collapse><bk-status-dot slot="start" tone="info"></bk-status-dot>Working</bk-segmented-item>
      <bk-segmented-item value="done" count="2" collapse><bk-status-dot slot="start" tone="success"></bk-status-dot>Done</bk-segmented-item>
    </bk-segmented>
  </div>
  <div class="demo-container demo-fw-md">
    <bk-segmented value="all" aria-label="Filter by status" size="sm">
      <bk-segmented-item value="all" count="6">All</bk-segmented-item>
      <bk-segmented-item value="you" count="2" collapse><bk-status-dot slot="start" tone="attention"></bk-status-dot>Needs you</bk-segmented-item>
      <bk-segmented-item value="done" count="2" collapse><bk-status-dot slot="start" tone="success"></bk-status-dot>Done</bk-segmented-item>
    </bk-segmented>
  </div></bk-stack>`,
};

/** Router-driven: segments with `href` are links in a navigation landmark; the current one gets aria-current="page". */
export const Links: Story = {
  render: () => html`<bk-segmented value="week" label="Calendar view" @click=${(e: Event) => e.preventDefault()}>
    <bk-segmented-item value="day" href="#day">Day</bk-segmented-item>
    <bk-segmented-item value="week" href="#week">Week</bk-segmented-item>
    <bk-segmented-item value="month" href="#month" count="2">Month</bk-segmented-item>
    <bk-segmented-item value="year" href="#year" disabled>Year</bk-segmented-item>
  </bk-segmented>`,
};

/** `wrap`: many segments stand in rows of equal columns, for example in a narrow panel. A wider panel shows them in one row. */
export const Wrap: Story = {
  parameters: { width: "sm" },
  render: () => html`<div><bk-segmented wrap value="ts" size="sm" aria-label="Language">
    <bk-segmented-item value="js">JavaScript</bk-segmented-item><bk-segmented-item value="ts">TypeScript</bk-segmented-item>
    <bk-segmented-item value="py">Python</bk-segmented-item><bk-segmented-item value="go">Go</bk-segmented-item>
    <bk-segmented-item value="rs">Rust</bk-segmented-item><bk-segmented-item value="kt">Kotlin</bk-segmented-item><bk-segmented-item value="sw">Swift</bk-segmented-item>
  </bk-segmented></div>`,
};

/**
 * A scale from 0 to 10, for example "How likely is it that you recommend us?". The segmented control is one radio
 * group with 11 options. A `bk-bar` in the `hint` slot shows the meaning of the two ends; the group reads it as
 * its description. `block` fills the row, and `wrap` breaks the scale into two rows on a narrow screen.
 */
export const Scale: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-segmented name="score" label="How likely is it that you recommend us to a friend?" block wrap required>
    ${Array.from({ length: 11 }, (_, i) => html`<bk-segmented-item value=${String(i)}>${i}</bk-segmented-item>`)}
    <bk-bar slot="hint">
      <span>0: Not at all likely</span>
      <span slot="end">10: Extremely likely</span>
    </bk-bar>
  </bk-segmented>`,
};

/** Hover and pressed on an unselected segment, keyboard focus (the track shows focus-within), a disabled segment, disabled, required, nothing selected. */
export const States: Story = {
  render: () => html`<bk-stack align="start">
    ${[["Default", ""], ["Hover", "hover"], ["Pressed", "active"], ["Focus", "focus"]].map(([name, state]) => html`<bk-segmented data-state=${state || nothing}
        data-state-part=${state === "focus" ? "bk-segmented-item[value=day]" : "bk-segmented-item[value=week]"} value="day" aria-label=${name}>
      <bk-segmented-item value="day">${name}</bk-segmented-item><bk-segmented-item value="week" count="4">Week</bk-segmented-item><bk-segmented-item value="month" disabled>Month</bk-segmented-item>
    </bk-segmented>`)}
    <bk-segmented disabled value="day" aria-label="Disabled">
      <bk-segmented-item value="day">Disabled</bk-segmented-item><bk-segmented-item value="week">Week</bk-segmented-item>
    </bk-segmented>
    <bk-segmented required label="Required" aria-label="Required">
      <bk-segmented-item value="day">Day</bk-segmented-item><bk-segmented-item value="week">Week</bk-segmented-item>
    </bk-segmented>
    <bk-segmented aria-label="Nothing selected">
      <bk-segmented-item value="a">Draft</bk-segmented-item><bk-segmented-item value="b">Review</bk-segmented-item><bk-segmented-item value="c">Published</bk-segmented-item>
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
      <bk-input-text name="title" label="Title" value="Quarterly report"></bk-input-text>
      <bk-segmented name="visibility" label="Visibility" hint="Who can open the link." required block>
        <bk-segmented-item value="private" icon="visibility-off">Private</bk-segmented-item>
        <bk-segmented-item value="team" icon="person">Team</bk-segmented-item>
        <bk-segmented-item value="public" icon="link">Public</bk-segmented-item>
      </bk-segmented>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Save</bk-button>
        <bk-button type="reset" variant="ghost">Reset</bk-button>
      </bk-cluster>
      <output class="demo-code-note"></output>
    </bk-stack>
  </form>`,
};
