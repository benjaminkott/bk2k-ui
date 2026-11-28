import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-page-cta.js";

type Args = { heading: string; text: string; level?: number };

const meta = {
  title: "Page/CTA",
  component: "bk-page-cta",
  args: { heading: "Find one. Make it fit.", text: "Every model in the catalog is a starting point: open it, change what does not fit, print the result." },
  argTypes: { level: { control: false } },
  render: (a) => html`<bk-page-cta heading=${a.heading}>
    ${a.text}
    <bk-button slot="actions" variant="solid" tone="accent" href="#">Browse models</bk-button>
  </bk-page-cta>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** Two actions: they wrap and stay centred. */
export const TwoActions: Story = {
  name: "Two actions",
  render: () => html`<bk-page-cta heading="Ready to publish?">Share the page with a link. You can change who sees it at any time.
    <bk-button slot="actions" variant="solid" tone="accent">Publish</bk-button>
    <bk-button slot="actions">Preview</bk-button>
  </bk-page-cta>`,
};

/** The surface is tokens: a glow in the background and a tinted border. */
export const Glow: Story = {
  render: (a) => html`<bk-page-cta heading=${a.heading} style="--bk-page-cta-border: oklch(from var(--bk-info-solid) l c h / 0.4); --bk-page-cta-bg: radial-gradient(ellipse 70% 80% at 25% 0%, oklch(from var(--bk-info-solid) l c h / 0.14), transparent 70%), radial-gradient(ellipse 60% 80% at 80% 100%, oklch(from var(--bk-success-solid) l c h / 0.1), transparent 70%), var(--bk-layer-raised-bg)">
    ${a.text}
    <bk-button slot="actions" variant="solid" tone="accent" href="#">Browse models</bk-button>
  </bk-page-cta>`,
};
