import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-avatar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-item.js";
import "../../components/bk-progress.js";
import "../../components/bk-skeleton.js";
import "../../components/bk-spinner.js";
import "../../components/bk-stack.js";

const meta = {
  title: "Patterns/Loading",
  parameters: {
    docs: {
      description: {
        component: `Three indicators, one for each kind of wait:

- **Skeleton**: content loads and its shape is known (a list, a card, a table). The page keeps its layout, nothing jumps.
- **Spinner**: a short wait of unknown length on one control or one small area (a button that saves, a search field).
- **Progress**: a task with a known amount of work (an upload, an import). Show the value; it tells the user how long to wait.

The region that loads has \`aria-busy="true"\` and one status text. Skeletons themselves are decorative.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const loadingRows = (n: number) => Array.from({ length: n }, () => html`<bk-item>
  <bk-skeleton slot="start" variant="circle" size="sm"></bk-skeleton>
  <bk-skeleton lines="2"></bk-skeleton>
</bk-item>`);

/** Content loads and its shape is known: the skeleton stands where the rows will be. */
export const Skeleton: StoryObj = {
  parameters: { width: "md" },
  render: () => html`<bk-card heading="Team" aria-busy="true">
    <span role="status" class="demo-sr-only">Loading the team</span>
    <bk-stack>${loadingRows(3)}</bk-stack>
  </bk-card>`,
};

/** A short wait on one control: the spinner sits in the button, the button keeps its size. */
export const Spinner: StoryObj = {
  render: () => html`<bk-button variant="solid" tone="accent" disabled>
    <bk-spinner slot="start" label="Saving"></bk-spinner>Saving
  </bk-button>`,
};

/** Known work: the bar shows how much is done, the text under it what is left. */
export const Progress: StoryObj = {
  parameters: { width: "md" },
  render: () => html`<bk-progress label="Uploading 12 files" value="42" show-value>5 of 12 files, about 1 minute left</bk-progress>`,
};

/** Do: a list that loads shows the shape of its rows. The user sees what comes, and the page does not jump. */
export const DoLoadingAList: StoryObj = {
  name: "Do: skeleton rows for a list",
  parameters: { width: "md" },
  render: () => html`<bk-card heading="Team" aria-busy="true">
    <span role="status" class="demo-sr-only">Loading the team</span>
    <bk-stack>${loadingRows(3)}</bk-stack>
  </bk-card>`,
};

/** Don't: a large spinner in place of a list. It hides how much comes, and the page jumps when the rows arrive. */
export const DontLoadingAList: StoryObj = {
  name: "Don't: a spinner for a list",
  parameters: { width: "md" },
  render: () => html`<bk-card heading="Team">
    <bk-stack align="center"><bk-spinner size="lg" label="Loading the team"></bk-spinner></bk-stack>
  </bk-card>`,
};
