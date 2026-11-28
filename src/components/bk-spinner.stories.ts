import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-cluster.js";
import "./bk-spinner.js";
import "./bk-text.js";

type Args = { size?: string; label: string; variant: "ring" | "pulse" };

const meta = {
  title: "Feedback/Spinner",
  component: "bk-spinner",
  args: { size: "lg", label: "Loading", variant: "ring" },
  argTypes: {
    size: { control: "inline-radio", options: [undefined, "sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["ring", "pulse"] },
  },
  render: (a) => html`<bk-spinner size=${a.size ?? ""} variant=${a.variant} label=${a.label}></bk-spinner>`,
} satisfies Meta<Args>;
export default meta;

/** A spinner shows that something works. */
export const Playground: StoryObj<Args> = {};
/** A spinner beside a text. */
export const InlineWithText: StoryObj<Args> = {
  name: "Inline with text",
  render: () => html`<bk-cluster class="demo-muted"><bk-spinner></bk-spinner> Syncing 12 files…</bk-cluster>`,
};
/** A spinner in the accent colour. */
export const Accent: StoryObj<Args> = { render: () => html`<bk-spinner size="lg" style="--bk-spinner-color: var(--bk-accent-solid)"></bk-spinner>` };
/** A pulse line for something alive that works: an agent, a running job. */
export const Pulse: StoryObj<Args> = {
  render: () => html`<bk-cluster><bk-spinner variant="pulse" size="lg" label="Working"></bk-spinner>
    <bk-text tone="info"><bk-spinner slot="start" variant="pulse"></bk-spinner>Running tests · 12 s</bk-text></bk-cluster>`,
};
