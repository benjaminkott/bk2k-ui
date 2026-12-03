import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-status-dot.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { tone: string; pulse: boolean; label: string; variant: string; icon?: string };

const tones = ["neutral", "accent", "success", "warning", "danger", "attention", "info"];

const meta = {
  title: "Display/Status Dot",
  component: "bk-status-dot",
  args: { tone: "success", pulse: false, label: "Online", variant: "solid" },
  argTypes: {
    tone: { control: "inline-radio", options: tones },
    variant: { control: "inline-radio", options: ["solid", "ring"] },
    // A symbol needs a dot of at least --bk-space-3: the Symbols story shows it.
    icon: { control: false },
  },
  render: (a) => html`<bk-status-dot tone=${a.tone} ?pulse=${a.pulse} label=${a.label} variant=${a.variant}></bk-status-dot>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** Every tone. `label` is the accessible name of the dot. */
export const Tones: Story = {
  render: () => html`<bk-cluster>${tones.map((t) => html`<bk-status-dot tone=${t} label=${t}></bk-status-dot>`)}</bk-cluster>`,
};

/** The dot has one size; `--bk-status-dot-size` changes it. */
export const Sizes: Story = {
  render: () => html`<bk-cluster align="center">
    <bk-status-dot tone="accent" label="Small" style="--bk-status-dot-size: var(--bk-space-1-5)"></bk-status-dot>
    <bk-status-dot tone="accent" label="Default"></bk-status-dot>
    <bk-status-dot tone="accent" label="Large" style="--bk-status-dot-size: var(--bk-space-3)"></bk-status-dot>
  </bk-cluster>`,
};

/**
 * `icon` puts a symbol in the dot and `variant="ring"` draws a hollow ring: the states differ by shape, not only by
 * colour. A symbol needs a dot of at least `--bk-space-3`.
 */
export const Symbols: Story = {
  render: () => html`<bk-cluster align="center">
    <bk-status-dot tone="success" icon="check" label="Online" style="--bk-status-dot-size: var(--bk-space-4)"></bk-status-dot>
    <bk-status-dot tone="warning" icon="schedule" label="Away" style="--bk-status-dot-size: var(--bk-space-4)"></bk-status-dot>
    <bk-status-dot tone="danger" icon="remove" label="Busy" style="--bk-status-dot-size: var(--bk-space-4)"></bk-status-dot>
    <bk-status-dot variant="ring" label="Offline" style="--bk-status-dot-size: var(--bk-space-4)"></bk-status-dot>
  </bk-cluster>`,
};

/** Rings draw attention to something waiting; none under reduced motion. */
export const Pulse: Story = {
  render: () => html`<bk-cluster>${tones.map((t) => html`<bk-status-dot tone=${t} pulse label=${t}></bk-status-dot>`)}</bk-cluster>`,
};

/** Decorative next to visible text: leave out `label`. */
export const WithText: Story = {
  name: "With text",
  render: () => html`<bk-stack class="demo-text demo-small">
    <bk-cluster><bk-status-dot tone="success"></bk-status-dot>All systems operational</bk-cluster>
    <bk-cluster><bk-status-dot tone="warning" pulse></bk-status-dot>Waiting for your answer</bk-cluster>
    <bk-cluster><bk-status-dot tone="danger"></bk-status-dot>Build failed</bk-cluster>
    <bk-cluster><bk-status-dot></bk-status-dot>Offline</bk-cluster>
  </bk-stack>`,
};
