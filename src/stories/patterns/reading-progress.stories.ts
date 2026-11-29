import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-progress.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Reading Progress",
  parameters: {
    docs: {
      description: {
        component: `A bar that shows how far the reader is in a long text. The scroll position drives it with CSS only (\`animation-timeline: scroll()\`); there is no script and no scroll listener.

Use it for what it is: a progress display. Do not add an entrance animation to each section of a page (fade and slide up): it is a generic look and it makes people wait. For this reason \`bk-page-section\` has no \`reveal\` option.

With reduced motion the bar is hidden. A browser without scroll-driven animations shows no bar.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const paragraphs = Array.from({ length: 14 }, (_, i) => html`<bk-text>Paragraph ${i + 1}. The export collects every order of the last twelve months, together with its invoices, its refunds and the notes of the support team. You get a message as soon as the file is ready.</bk-text>`);

/** The bar sits above the text and fills as the text scrolls. Scroll the box. The CSS is the whole pattern. */
export const Bar: StoryObj = {
  parameters: { width: "md" },
  render: () => html`<style>
      /* The scroller names its timeline; the common parent makes the name visible to the bar. */
      .reading { timeline-scope: --reading; }
      .reading-text { max-block-size: 15rem; overflow-y: auto; scroll-timeline: --reading block; }
      .reading-bar { display: none; }
      @supports (animation-timeline: scroll()) {
        .reading-bar { display: block; }
        .reading-bar::part(indicator) { transition: none; animation: reading-fill linear both; animation-timeline: --reading; }
      }
      @keyframes reading-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      @media (prefers-reduced-motion: reduce) { .reading-bar { display: none; } }
    </style>
    <bk-stack class="reading">
      <bk-progress class="reading-bar" label="Reading progress" hide-label value="0"></bk-progress>
      <div class="reading-text" tabindex="0" role="region" aria-label="Article"><bk-stack>${paragraphs}</bk-stack></div>
    </bk-stack>`,
};
