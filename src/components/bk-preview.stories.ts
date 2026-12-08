import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-card.js";
import "./bk-grid.js";
import "./bk-lines.js";
import "./bk-preview.js";
import "./bk-text.js";

/** A small page of its own, as an app would show it: it changes with the width it is laid out at. */
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Demo page</title><style>
  body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1a1a1a; background: #ffffff; }
  header { display: flex; justify-content: space-between; padding: 20px 40px; border-bottom: 1px solid #dddddd; font-weight: 600; }
  main { padding: 56px 40px; }
  h1 { margin: 0 0 12px; font-size: 44px; line-height: 1.1; }
  p { margin: 0 0 32px; max-width: 46ch; color: #444444; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  .tile { height: 180px; border-radius: 12px; background: #e9e9ee; }
  @media (max-width: 900px) { .grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 500px) { header, main { padding-inline: 20px; } h1 { font-size: 30px; } .grid { grid-template-columns: 1fr; } }
</style></head><body><header><span>Example</span><span>Menu</span></header>
<main><h1>A page at its real width</h1><p>The preview lays this page out at the width of a screen and then makes it small.</p>
<div class="grid"><div class="tile"></div><div class="tile"></div><div class="tile"></div><div class="tile"></div><div class="tile"></div><div class="tile"></div></div></main></body></html>`;

const shot = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400">
  <rect width="640" height="400" fill="#ffffff"/><rect width="640" height="36" fill="#f0f0f3"/>
  <rect x="24" y="72" width="300" height="28" rx="4" fill="#1a1a1a"/><rect x="24" y="116" width="220" height="12" rx="4" fill="#777777"/>
  <rect x="24" y="164" width="180" height="110" rx="8" fill="#e9e9ee"/><rect x="228" y="164" width="180" height="110" rx="8" fill="#e9e9ee"/><rect x="432" y="164" width="180" height="110" rx="8" fill="#e9e9ee"/>
</svg>`);

type Args = { viewport: string; interactive: boolean; label: string; src?: string; sandbox?: string; referrerpolicy?: string };

const meta = {
  title: "Display/Preview",
  component: "bk-preview",
  parameters: { width: "lg" },
  args: { viewport: "desktop", interactive: false, label: "The demo page" },
  argTypes: { src: { control: false }, sandbox: { control: false }, referrerpolicy: { control: false }, viewport: { control: "inline-radio", options: ["phone", "tablet", "desktop"] } },
  render: (a) => html`<bk-preview .srcdoc=${page} viewport=${a.viewport} ?interactive=${a.interactive} label=${a.label}></bk-preview>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** The same page at the width of a desktop, a tablet and a phone: each box shows it as that screen does. */
export const Viewports: Story = {
  parameters: { width: "2xl" },
  argTypes: { viewport: { control: false }, interactive: { control: false }, label: { control: false } },
  render: () => html`<bk-grid cols="3" min="xs">${["desktop", "tablet", "phone"].map((screen) => html`<bk-lines>
    <bk-preview .srcdoc=${page} viewport=${screen} label="The demo page on a ${screen}"></bk-preview>
    <bk-text variant="caption">${screen[0].toUpperCase() + screen.slice(1)}</bk-text>
  </bk-lines>`)}</bk-grid>`,
};

/** `interactive`: a stage. The page can be used and scrolled. It is as wide as `viewport` and gets smaller only in a narrower box. */
export const Interactive: Story = {
  parameters: { width: "2xl" },
  argTypes: { viewport: { control: false }, interactive: { control: false }, label: { control: false } },
  render: () => html`<bk-preview .srcdoc=${page} viewport="phone" interactive label="The demo page on a phone"></bk-preview>`,
};

/** `poster`: a picture shows until the page is there. Without `src` and `srcdoc` only the picture shows, which costs less in a long list. */
export const Poster: Story = {
  parameters: { width: "md" },
  argTypes: { viewport: { control: false }, interactive: { control: false }, label: { control: false } },
  render: () => html`<bk-preview poster=${shot} label="A screenshot of the demo page"></bk-preview>`,
};

/** `facade` shows the poster and a real play button. The page (here a small page, usually a video player) loads only when the user activates the button, and then has the focus. */
export const Facade: Story = {
  parameters: { width: "md" },
  argTypes: { viewport: { control: false }, interactive: { control: false }, label: { control: false } },
  render: () => html`<bk-preview facade poster=${shot} .srcdoc=${page} viewport="tablet" label="Intro video"></bk-preview>`,
};

/** The play button of a `facade` at rest, under the pointer and with keyboard focus. */
export const States: Story = {
  parameters: { width: "lg" },
  argTypes: { viewport: { control: false }, interactive: { control: false }, label: { control: false } },
  render: () => html`<bk-grid cols="3" min="xs">
    <bk-preview facade poster=${shot} viewport="tablet" label="Rest"></bk-preview>
    <bk-preview data-state="hover" data-state-part="button.facade" facade poster=${shot} viewport="tablet" label="Hover"></bk-preview>
    <bk-preview data-state="focus" data-state-part="button.facade" facade poster=${shot} viewport="tablet" label="Focus"></bk-preview>
  </bk-grid>`,
};

/** In a card: the preview is the media, the card gives the surface and the link. */
export const InACard: Story = {
  name: "In a card",
  parameters: { width: "2xl" },
  argTypes: { viewport: { control: false }, interactive: { control: false }, label: { control: false } },
  render: () => html`<bk-grid min="sm">${["Home page", "Pricing", "Changelog"].map((name) => html`<bk-card href="#" heading=${name} level="3">
    <bk-preview slot="media" .srcdoc=${page} label=""></bk-preview>
    <bk-text variant="small" muted>Revision 4 · 12 files</bk-text>
  </bk-card>`)}</bk-grid>`,
};
