import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-progress.js";
import "./bk-stack.js";

type Args = { value?: number; max: number; label: string; showValue: boolean; hideLabel: boolean; tone: string; size: string; extra: string };

const meta = {
  title: "Feedback/Progress",
  component: "bk-progress",
  args: { value: 62, max: 100, label: "Uploading 3 files", showValue: true, hideLabel: false, tone: "accent", size: "md", extra: "About 20 seconds left" },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    tone: { control: "inline-radio", options: ["accent", "neutral", "info", "success", "warning", "danger", "attention"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-progress value=${ifDefined(a.value)} max=${a.max} label=${a.label}
    ?show-value=${a.showValue} ?hide-label=${a.hideLabel} tone=${a.tone} size=${a.size}>${a.extra}</bk-progress>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A progress bar; change its value with the control. */
export const Playground: Story = {};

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

/** Without a value the bar shows work of unknown length. */
export const Indeterminate: Story = { args: { value: undefined, label: "Preparing export", showValue: false, extra: "" } };

/** `hide-label`: the label names the bar for screen readers but does not show. The text around the bar says what it is. */
export const HiddenLabel: Story = {
  name: "Hidden label",
  render: () => html`<bk-stack>
    <span class="demo-text">A lighthouse at dusk, oil painting</span>
    <bk-progress value="64" size="sm" label="Progress of A lighthouse at dusk" hide-label></bk-progress>
  </bk-stack>`,
};
