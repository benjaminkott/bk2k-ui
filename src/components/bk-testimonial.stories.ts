import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-testimonial.js";
import "./bk-avatar.js";
import "./bk-card.js";
import "./bk-grid.js";
import "./bk-stack.js";

type Args = { name: string; byline: string; size: string; quote: string };

/** A neutral logo: a mark and a word, in the text colour. */
const logo = (word: string) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32" viewBox="0 0 120 32"><rect x="2" y="6" width="20" height="20" rx="6" fill="#6b7280"/>` +
  `<text x="30" y="22" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="#6b7280">${word}</text></svg>`);

const meta = {
  title: "Display/Testimonial",
  component: "bk-testimonial",
  parameters: { width: "md" },
  args: {
    name: "Alex Rivera", byline: "Staff engineer, Mossgate", size: "md",
    quote: "The preview for every pull request ended our staging queue. Design and product review the real page.",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    quote: { control: "text", description: "Story only: the text of the default slot" },
    cite: { control: false },
  },
  render: (a) => html`<bk-testimonial name=${a.name} byline=${a.byline} size=${a.size}>
    ${a.quote}
    <bk-avatar slot="avatar" name=${a.name} decorative></bk-avatar>
  </bk-testimonial>`,
} satisfies Meta<Args & { cite?: string }>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `sm` for a dense grid, `md` for a card, `lg` for a pull quote in a page band. */
export const Sizes: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>${(["sm", "md", "lg"] as const).map((size) => html`<bk-testimonial size=${size} name="Mina Okafor" byline="Head of engineering, Tallpine Labs">
    We went from one release a week to several a day. Nobody on the team thinks about deploys any more.
    <bk-avatar slot="avatar" name="Mina Okafor" decorative></bk-avatar>
  </bk-testimonial>`)}</bk-stack>`,
};

/** The `logo` slot puts the logo of the company at the end of the row with the name. */
export const WithLogo: Story = {
  name: "With logo",
  render: () => html`<bk-testimonial name="Jonas Lindqvist" byline="Founder, Orbit Nine">
    A bad release cost us four minutes, not an afternoon. The rollback paid for the plan on its first day.
    <bk-avatar slot="avatar" name="Jonas Lindqvist" decorative></bk-avatar>
    <img slot="logo" src=${logo("Orbit Nine")} alt="Orbit Nine">
  </bk-testimonial>`,
};

/** Without an avatar the name and the byline stand alone. Paragraphs in the slot keep their rhythm. */
export const WithoutAvatar: Story = {
  name: "Without avatar",
  render: () => html`<bk-testimonial name="Priya Raman" byline="Platform lead, Riverbend Co">
    <p>Secrets per environment closed our last audit finding.</p>
    <p>The log shows who read which key, and when.</p>
  </bk-testimonial>`,
};

/** In cards: the card gives the surface, the testimonial the content. */
export const InACard: Story = {
  name: "In a card",
  parameters: { width: "xl" },
  render: () => html`<bk-grid min="260px">
    ${[
      ["Mina Okafor", "Head of engineering, Tallpine Labs", "We went from one release a week to several a day."],
      ["Alex Rivera", "Staff engineer, Mossgate", "The preview for every pull request ended our staging queue."],
      ["Jonas Lindqvist", "Founder, Orbit Nine", "A bad release cost us four minutes, not an afternoon."],
    ].map(([name, byline, quote]) => html`<bk-card><bk-testimonial size="sm" name=${name} byline=${byline}>
      ${quote}<bk-avatar slot="avatar" name=${name} decorative></bk-avatar></bk-testimonial></bk-card>`)}
  </bk-grid>`,
};
