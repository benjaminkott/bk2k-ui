import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { label: string; tone: string; hue?: string; variant: string; size: string; icon?: string; dot: boolean; removable: boolean; href?: string; target?: string; rel?: string; download?: string };
const hues = ["1", "2", "3", "4", "5", "6", "7", "8"];
const tones = ["neutral", "accent", "success", "warning", "danger", "attention", "info"];

const meta = {
  title: "Display/Chip",
  component: "bk-chip",
  args: { label: "Published", tone: "success", variant: "soft", size: "md", dot: true, removable: false },
  argTypes: {
    tone: { control: "inline-radio", options: tones },
    hue: { control: "inline-radio", options: [undefined, ...hues] },
    variant: { control: "inline-radio", options: ["soft", "solid", "outline"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    target: { control: false }, rel: { control: false }, download: { control: false },
  },
  render: (a) => html`<bk-chip tone=${a.tone} hue=${ifDefined(a.hue)} variant=${a.variant} size=${a.size} icon=${ifDefined(a.icon || undefined)} ?dot=${a.dot} ?removable=${a.removable} href=${ifDefined(a.href || undefined)}>${a.label}</bk-chip>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `variant` (soft, solid, outline) and `tone` combine freely. */
export const VariantsAndTones: Story = {
  name: "Variants × tones",
  render: () => html`<bk-stack>
    ${["soft", "solid", "outline"].map((variant) => html`<bk-cluster>${tones.map((t) => html`<bk-chip tone=${t} variant=${variant}>${t}</bk-chip>`)}</bk-cluster>`)}
  </bk-stack>`,
};

/** Category colours: identity (a label, a project), not meaning. `hue` wins over `tone`. */
export const Hues: Story = {
  render: () => html`<bk-stack>
    ${["soft", "solid", "outline"].map((variant) => html`<bk-cluster>${hues.map((h) => html`<bk-chip hue=${h} variant=${variant}>Hue ${h}</bk-chip>`)}</bk-cluster>`)}
  </bk-stack>`,
};

/** The three sizes, each with a remove button. */
export const Sizes: Story = {
  render: () => html`<bk-cluster align="center">
    <bk-chip size="sm" tone="accent" removable>Small</bk-chip>
    <bk-chip tone="accent" removable>Medium</bk-chip>
    <bk-chip size="lg" tone="accent" removable>Large</bk-chip>
  </bk-cluster>`,
};

/** `removable` adds a remove button. The chip fires `remove`, and the app takes the chip away. */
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

/** `icon` puts an icon before the label. */
export const WithIcon: Story = { name: "With icon", args: { label: "Private", tone: "neutral", icon: "visibility-off", dot: false } };

/** `overflow="ellipsis"` lets a chip get narrower than its text. In a `bk-cluster nowrap` the chip gives way and the rest of the row keeps its width. */
export const Truncate: Story = {
  parameters: { width: "xs" },
  argTypes: { tone: { control: false }, variant: { control: false }, size: { control: false }, dot: { control: false }, removable: { control: false }, label: { control: false }, icon: { control: false } },
  render: () => html`<bk-cluster nowrap>
    <bk-chip overflow="ellipsis" icon="smart-toy">A model with a long name that does not fit this row</bk-chip>
    <bk-text variant="small" muted overflow="nowrap">128k tokens</bk-text>
  </bk-cluster>`,
};

/** With `href` a chip is a real link: middle click, "open in a new tab" and the focus ring work; `target="_blank"` adds hidden text for screen readers. */
export const Links: Story = {
  argTypes: { tone: { control: false }, variant: { control: false }, size: { control: false }, dot: { control: false }, removable: { control: false }, label: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-cluster>
    <bk-chip href="https://example.com/spec.pdf" icon="description">Spec.pdf</bk-chip>
    <bk-chip href="https://example.com/tickets/142" tone="accent">Ticket 142</bk-chip>
    <bk-chip href="https://docs.example.com" target="_blank" icon="external">docs.example.com</bk-chip>
    <bk-chip href="https://example.com/spec.pdf" download="spec.pdf" removable>Download</bk-chip>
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
    <bk-chip href="#">Link</bk-chip>
    <bk-chip href="#" data-state="hover" data-state-part="a">Link hover</bk-chip>
    <bk-chip href="#" data-state="active" data-state-part="a">Link pressed</bk-chip>
    <bk-chip href="#" data-state="focus" data-state-part="a">Link focus</bk-chip>
  </bk-cluster>`,
};
