import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-empty-state.js";

const meta = {
  title: "Patterns/Empty States",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `Three reasons a list shows nothing. Each one says what happened and offers the next step.

- **Empty**: nothing exists yet. Say what will show here and offer the action that creates the first item.
- **Error**: the content could not load. Say what failed in plain words, without codes, and offer to try again.
- **No results**: a search or a filter excludes everything. Repeat what the user searched for and offer to clear it.

Put \`bk-empty-state\` in the container of the list; it centres itself there.`,
      },
    },
  },
} satisfies Meta;
export default meta;

/** Nothing exists yet: the first-run screen of a list. */
export const Empty: StoryObj = {
  render: () => html`<bk-card padding="none">
    <bk-empty-state icon="folder" heading="No projects yet">Projects you create or join show up here.
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">Create project</bk-button>
    </bk-empty-state>
  </bk-card>`,
};

/** The content could not load: the reason in plain words and a way to try again. */
export const LoadError: StoryObj = {
  name: "Error",
  render: () => html`<bk-card padding="none">
    <bk-empty-state icon="error" heading="Could not load the projects">Check your connection and try again. Your projects are safe.
      <bk-button slot="actions" icon="refresh">Try again</bk-button>
    </bk-empty-state>
  </bk-card>`,
};

/** A search excludes everything: repeat the query and offer to clear it. */
export const NoResults: StoryObj = {
  render: () => html`<bk-card padding="none">
    <bk-empty-state icon="search" heading="No results for “quarterly report”">Check the spelling or search for something else.
      <bk-button slot="actions">Clear search</bk-button>
    </bk-empty-state>
  </bk-card>`,
};
