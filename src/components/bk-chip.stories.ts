import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { label: string; tone: string; variant: string; size: string; icon?: string; dot: boolean; removable: boolean };
const tones = ["neutral", "accent", "success", "warning", "danger", "attention", "info"];

const meta = {
  title: "Display/Chip",
  component: "bk-chip",
  args: { label: "Published", tone: "success", variant: "soft", size: "md", dot: true, removable: false },
  argTypes: {
    tone: { control: "inline-radio", options: tones },
    variant: { control: "inline-radio", options: ["soft", "solid", "outline"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (a) => html`<bk-chip tone=${a.tone} variant=${a.variant} size=${a.size} icon=${ifDefined(a.icon || undefined)} ?dot=${a.dot} ?removable=${a.removable}>${a.label}</bk-chip>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const VariantsAndTones: Story = {
  name: "Variants × tones",
  render: () => html`<bk-stack>
    ${["soft", "solid", "outline"].map((variant) => html`<bk-cluster>${tones.map((t) => html`<bk-chip tone=${t} variant=${variant}>${t}</bk-chip>`)}</bk-cluster>`)}
  </bk-stack>`,
};

export const Sizes: Story = {
  render: () => html`<bk-cluster align="center">
    <bk-chip size="sm" tone="accent" removable>Small</bk-chip>
    <bk-chip tone="accent" removable>Medium</bk-chip>
    <bk-chip size="lg" tone="accent" removable>Large</bk-chip>
  </bk-cluster>`,
};

export const Filters: Story = {
  render: () => html`<bk-cluster @remove=${(e: Event) => (e.target as HTMLElement).remove()}>
    ${["lit", "storybook", "tokens"].map((t) => html`<bk-chip removable>${t}</bk-chip>`)}
  </bk-cluster>`,
};

/** `--bk-chip-border` draws a border on any variant: a soft chip with a fine tone ring. */
export const Border: Story = {
  render: () => html`<bk-cluster>
    <bk-chip tone="accent" style="--bk-chip-border: var(--bk-accent-solid)">v13.4</bk-chip>
    <bk-chip style="--bk-chip-border: var(--bk-line-mid)">Draft</bk-chip>
  </bk-cluster>`,
};

export const WithIcon: Story = { name: "With icon", args: { label: "Private", tone: "neutral", icon: "visibility-off", dot: false } };

/** `truncate` lets a chip get narrower than its text. In a `bk-cluster nowrap` the chip gives way and the rest of the row keeps its width. */
export const Truncate: Story = {
  parameters: { width: "xs" },
  argTypes: { tone: { control: false }, variant: { control: false }, size: { control: false }, dot: { control: false }, removable: { control: false }, label: { control: false }, icon: { control: false } },
  render: () => html`<bk-cluster nowrap>
    <bk-chip truncate icon="smart-toy">A model with a long name that does not fit this row</bk-chip>
    <bk-text variant="small" muted nowrap>128k tokens</bk-text>
  </bk-cluster>`,
};

/** Hover, pressed and keyboard focus on the remove button (the chip border shows focus too). */
export const States: Story = {
  name: "States",
  render: () => html`<bk-cluster align="center">
    <bk-chip removable>Default</bk-chip>
    <bk-chip removable data-state="hover">Hover</bk-chip>
    <bk-chip removable data-state="active">Pressed</bk-chip>
    <bk-chip removable data-state="focus">Focus</bk-chip>
    <bk-chip removable tone="accent" variant="solid" data-state="focus">Focus (solid)</bk-chip>
  </bk-cluster>`,
};
