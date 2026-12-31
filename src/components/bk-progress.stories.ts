import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { ref } from "lit/directives/ref.js";
import "./bk-cluster.js";
import "./bk-progress.js";
import "./bk-stack.js";

type Args = { value?: number; max: number; label: string; showValue: boolean; hideLabel: boolean; tone: string; size: string; variant: string; extra: string; unit: string; eta?: boolean; segments?: number; running?: boolean };

const meta = {
  title: "Feedback/Progress",
  component: "bk-progress",
  args: { value: 62, max: 100, label: "Uploading 3 files", showValue: true, hideLabel: false, tone: "accent", size: "md", variant: "bar", extra: "About 20 seconds left", unit: "", running: false },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    tone: { control: "inline-radio", options: ["accent", "neutral", "info", "success", "warning", "danger", "attention"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["bar", "ring"] },
    unit: { control: "select", options: ["", "megabyte", "second", "kilometer"] },
    segments: { control: { type: "number", min: 2, max: 12 } },
    // The time left needs a value that moves: the story TimeLeft shows it.
    eta: { control: false },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-progress value=${ifDefined(a.value)} max=${a.max} label=${a.label}
    ?running=${a.running} ?show-value=${a.showValue} ?hide-label=${a.hideLabel} tone=${a.tone} size=${a.size} variant=${a.variant} unit=${ifDefined(a.unit || undefined)} segments=${ifDefined(a.segments)}>${a.extra}</bk-progress>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A progress bar; change its value with the control. */
export const Playground: Story = {};

/** `variant="ring"`: a circle for tight places, determinate or indeterminate, in three sizes. */
export const Variants: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-progress variant="ring" value="62" label="Uploading" show-value>3 of 5 files</bk-progress>
    <bk-progress variant="ring" label="Preparing export"></bk-progress>
    <bk-progress variant="ring" value="100" tone="success" label="Done" show-value></bk-progress>
  </bk-stack>`,
};

/** One bar for each tone. */
export const Tones: Story = {
  render: () => html`<bk-stack>
    <bk-progress value="35" label="Storage" show-value></bk-progress>
    <bk-progress value="40" tone="neutral" label="Indexing" show-value></bk-progress>
    <bk-progress value="55" tone="info" label="Syncing" show-value></bk-progress>
    <bk-progress value="100" tone="success" label="Backup complete" show-value></bk-progress>
    <bk-progress value="82" tone="warning" label="Monthly quota" show-value></bk-progress>
    <bk-progress value="97" tone="danger" label="Disk" show-value size="lg"></bk-progress>
  </bk-stack>`,
};

/** Bar and ring come in `sm`, `md` and `lg`. */
export const Sizes: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    ${["sm", "md", "lg"].map((size) => html`<bk-progress size=${size} value="45" label=${`Bar ${size}`} show-value></bk-progress>
      <bk-progress variant="ring" size=${size} value="45" label=${`Ring ${size}`} show-value></bk-progress>`)}
  </bk-stack>`,
};

/** Without a value the bar shows work of unknown length. */
export const Indeterminate: Story = { args: { value: undefined, label: "Preparing export", showValue: false, extra: "" } };

/**
 * `unit`: the value reads as an amount in that unit, "42 of 120 MB", shown and announced. A count of things
 * that are not a unit (files) is the app's plural message in the default slot.
 */
export const Amount: Story = {
  render: () => html`<bk-stack>
    <bk-progress label="Export" value="42" max="120" unit="megabyte" show-value>Packing the attachments.</bk-progress>
    <bk-progress label="Backup window" value="25" max="40" unit="minute" show-value tone="neutral"></bk-progress>
    <bk-progress label="Import" value="12" max="40" show-value>12 of 40 files</bk-progress>
  </bk-stack>`,
};

/**
 * `segments`: the bar in parts of the same width, for a task with a known number of steps. The value fills the parts
 * from the start: the second bar is at 1.4 of 3 parts.
 */
export const Segments: Story = {
  render: () => html`<bk-stack>
    <bk-progress label="Import" value="5" max="8" segments="8" show-value>5 of 8 files</bk-progress>
    <bk-progress label="Generating" value="1.4" max="3" segments="3" size="lg">Part 2 of 3</bk-progress>
    <bk-progress label="Setup" value="1" max="4" segments="4" tone="neutral" size="sm">Step 2 of 4</bk-progress>
  </bk-stack>`,
};

/**
 * `eta`: the bar estimates the time left from the speed so far. The story moves the bar by 2 % every half second, so
 * about 25 seconds in all.
 */
export const TimeLeft: Story = {
  render: () => {
    // The bar moves while it is on the page; the timer ends when the story leaves.
    const move = (el?: Element) => {
      const bar = el as (HTMLElement & { value: number; moving?: boolean }) | undefined;
      if (!bar || bar.moving) return;
      bar.moving = true;
      const timer = setInterval(() => {
        if (!bar.isConnected) clearInterval(timer);
        else bar.value = bar.value >= 100 ? 0 : bar.value + 2;
      }, 500);
    };
    return html`<bk-progress ${ref(move)} label="Upload" value="0" show-value eta></bk-progress>`;
  },
};

/** `parts`: each part of the job is as wide as its work and has the colour of its state. The stripes show what a failed part did not do. */
export const Parts: Story = {
  render: () => html`<bk-progress label="Rendering the film" show-value running .parts=${[
    { size: 48, value: 48, state: "done" as const }, { size: 90, value: 31, state: "failed" as const }, { size: 150, value: 96, state: "running" as const },
    { size: 60, value: 0, state: "waiting" as const }, { size: 120, value: 0, state: "waiting" as const },
  ]}>1 of 5 scenes · 1 failed</bk-progress>`,
};

/** A ring for a task that did not start: `waiting`, with the place in the queue in the slot `center`. */
export const Waiting: Story = {
  render: () => html`<bk-cluster>
    <bk-progress variant="ring" size="lg" running show-value value="64" label="Harbour">Rendering</bk-progress>
    <bk-progress variant="ring" size="lg" waiting label="Dunes"><span slot="center">1</span>Next</bk-progress>
    <bk-progress variant="ring" size="lg" waiting label="Cups"><span slot="center">2</span>In the queue</bk-progress>
  </bk-cluster>`,
};

/**
 * `running`: the task reports its value every two seconds, sometimes later. The bar moves evenly between the values, and a band shows
 * the work while the value stays the same. The last bar waits: it has no band.
 */
export const Running: Story = {
  render: () => {
    const move = (el?: Element) => {
      const box = el as (HTMLElement & { moving?: boolean }) | undefined;
      if (!box || box.moving) return;
      box.moving = true;
      let turn = 0;
      const timer = setInterval(() => {
        if (!box.isConnected) return clearInterval(timer);
        // Every fifth report brings no news.
        if (++turn % 5) for (const bar of box.querySelectorAll<HTMLElement & { value: number; max: number }>("bk-progress[running]")) bar.value = bar.value >= bar.max ? 0 : Math.min(bar.max, bar.value + bar.max / 25);
      }, 2000);
    };
    return html`<bk-stack ${ref(move)}>
      <bk-progress label="Rendering the film" value="312" max="1300" running show-value>Scene 4 of 13</bk-progress>
      <bk-progress label="Import" value="1.4" max="4" segments="4" running>Part 2 of 4</bk-progress>
      <bk-progress label="Starting" value="0" running size="sm"></bk-progress>
      <bk-progress variant="ring" label="Scene 4" value="40" running show-value></bk-progress>
      <bk-progress label="Scene 5" value="0" tone="neutral" size="sm">Waits for scene 4</bk-progress>
    </bk-stack>`;
  },
};

/** `hide-label`: the label names the bar for screen readers but does not show. The text around the bar says what it is. */
export const HiddenLabel: Story = {
  name: "Hidden label",
  render: () => html`<bk-stack>
    <span class="demo-text">A lighthouse at dusk, oil painting</span>
    <bk-progress value="64" size="sm" label="Progress of A lighthouse at dusk" hide-label></bk-progress>
  </bk-stack>`,
};
