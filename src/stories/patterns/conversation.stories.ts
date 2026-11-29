import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkRadioGroup } from "../../components/bk-radio-group.js";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-checkbox.js";
import "../../components/bk-chip.js";
import "../../components/bk-code.js";
import "../../components/bk-disclosure.js";
import "../../components/bk-divider.js";
import "../../components/bk-icon.js";
import "../../components/bk-lines.js";
import "../../components/bk-message.js";
import "../../components/bk-message-list.js";
import "../../components/bk-message-source.js";
import "../../components/bk-message-tool.js";
import "../../components/bk-preview.js";
import "../../components/bk-radio.js";
import "../../components/bk-radio-group.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";
import "../../components/bk-tree.js";
import "../../components/bk-tree-item.js";

const meta = {
  title: "Patterns/Conversation",
  parameters: {
    width: "lg",
    docs: { description: { component: "What agent tools return, composed from library parts in a message: context, questions, tests, schemas, previews, checkpoints and queues." } },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/**
 * Retrieved context: a disclosure with the count in its label opens to a list of compact cards. Each card says
 * where the text comes from (page, match) and links to the source.
 */
export const ContextCards: Story = {
  name: "Retrieved context",
  render: () => html`<bk-message author="Assistant">
    <bk-disclosure label="Retrieved context (2)">
      <bk-icon slot="start" name="description"></bk-icon>
      <bk-stack role="list">
        <bk-card role="listitem" heading="Contract.pdf" padding="sm">
          <bk-text variant="small" muted>p. 4 · 92 % match</bk-text>
          <bk-message-source slot="footer" index="1" href="https://example.com/contract" heading="Contract.pdf"></bk-message-source>
        </bk-card>
        <bk-card role="listitem" heading="Pricing 2026.xlsx" padding="sm">
          <bk-text variant="small" muted>Sheet "Teams" · 81 % match</bk-text>
          <bk-message-source slot="footer" index="2" href="https://example.com/pricing" heading="Pricing 2026.xlsx"></bk-message-source>
        </bk-card>
      </bk-stack>
    </bk-disclosure>
    <p>The contract renews each year in March; the team plan costs 12 € per seat.</p>
  </bk-message>`,
};

/**
 * A question of the agent: the choices are cards in a radio group, the question is its label. After the answer the
 * group is read-only and keeps the choice.
 */
export const QuestionFromTheAgent: Story = {
  name: "Question from the agent",
  render: () => {
    const answer = (e: Event) => {
      const message = (e.currentTarget as HTMLElement).closest("bk-message")!;
      const group = message.querySelector<BkRadioGroup>("bk-radio-group")!;
      if (!group.value) return;
      group.readonly = true;
      (e.currentTarget as HTMLElement).remove();
    };
    return html`<bk-message author="Assistant">
      <bk-stack>
        <bk-radio-group label="Which database should the app use?" variant="card">
          <bk-radio value="pg" description="Many users, many writes at once">Postgres</bk-radio>
          <bk-radio value="sqlite" description="One file, no server">SQLite</bk-radio>
        </bk-radio-group>
        <bk-bar><bk-button size="sm" variant="solid" tone="accent" @click=${answer}>Answer</bk-button></bk-bar>
      </bk-stack>
    </bk-message>`;
  },
};

/** Test results: a summary as chips, then a tree of files and tests. The failed test is open and shows the reason. */
export const TestResults: Story = {
  name: "Test results",
  render: () => html`<bk-message author="Assistant">
    <bk-message-tool name="run_tests" state="error" state-text="1 failed">
      <bk-lines slot="output">
        <bk-bar><bk-chip tone="success" icon="check">12 passed</bk-chip><bk-chip tone="danger" icon="error">1 failed</bk-chip><bk-chip>1 skipped</bk-chip></bk-bar>
        <bk-tree aria-label="Test results">
          <bk-tree-item label="cart.test.ts" icon="description" expanded>
            <bk-tree-item label="adds an item" icon="check-circle"></bk-tree-item>
            <bk-tree-item label="sums the total" icon="error" expanded>
              <bk-tree-item label="expected 3 to be 2 (cart.test.ts:14)"></bk-tree-item>
            </bk-tree-item>
          </bk-tree-item>
          <bk-tree-item label="checkout.test.ts" icon="description"><bk-text slot="end" variant="small" faint>11 passed</bk-text></bk-tree-item>
        </bk-tree>
      </bk-lines>
    </bk-message-tool>
  </bk-message>`,
};

/** A schema: the fields as a tree, with the type at the end of each row; the raw form in a code block below. */
export const SchemaDisplay: Story = {
  name: "Schema",
  render: () => html`<bk-message author="Assistant">
    <p>The endpoint returns an order:</p>
    <bk-tree aria-label="Order schema">
      <bk-tree-item label="id" icon="key"><bk-text slot="end" variant="small" mono faint>string</bk-text></bk-tree-item>
      <bk-tree-item label="total" icon="payments"><bk-text slot="end" variant="small" mono faint>number</bk-text></bk-tree-item>
      <bk-tree-item label="items" icon="view-agenda" expanded><bk-text slot="end" variant="small" mono faint>array</bk-text>
        <bk-tree-item label="sku"><bk-text slot="end" variant="small" mono faint>string</bk-text></bk-tree-item>
        <bk-tree-item label="quantity"><bk-text slot="end" variant="small" mono faint>integer</bk-text></bk-tree-item>
      </bk-tree-item>
    </bk-tree>
    <bk-code language="json" heading="order.schema.json" copyable>{ "id": "string", "total": "number", "items": [{ "sku": "string", "quantity": "integer" }] }</bk-code>
  </bk-message>`,
};

/** A preview of a page the agent built: the page in the media of a card, its address as the heading and a button that opens it. */
export const WebPreview: Story = {
  name: "Web preview",
  render: () => html`<bk-message author="Assistant">
    <p>The landing page is ready:</p>
    <bk-card heading="example.com/launch" padding="sm">
      <bk-preview slot="media" label="The landing page" srcdoc="<body style='font: 16px system-ui; padding: 2rem'><h1>Launch</h1><p>A page that an agent made.</p></body>"></bk-preview>
      <bk-button slot="actions" size="sm" variant="ghost" icon="external" label="Open the page" href="https://example.com/launch" target="_blank"></bk-button>
    </bk-card>
  </bk-message>`,
};

/** A checkpoint between turns: a labelled rule in the list. A button restores the state of that point. */
export const Checkpoint: Story = {
  render: () => html`<bk-stack>
    <bk-message from="user" author="You">Rename the project to Northwind.</bk-message>
    <bk-message author="Assistant">Done: 14 files changed.</bk-message>
    <bk-divider>Checkpoint · 14:20</bk-divider>
    <bk-bar><bk-text variant="small" muted>Changes after this point can be undone.</bk-text><bk-button slot="end" size="sm" variant="ghost" icon="restart-alt">Restore</bk-button></bk-bar>
    <bk-message from="user" author="You">Now update the docs.</bk-message>
  </bk-stack>`,
};

/** A queue of tasks: lines with check boxes; the agent checks them off as it goes, the user can too. */
export const Queue: Story = {
  render: () => html`<bk-message author="Assistant">
    <p>My plan:</p>
    <bk-lines role="list" aria-label="Tasks">
      <bk-checkbox role="listitem" checked>Read the API client</bk-checkbox>
      <bk-checkbox role="listitem" checked>Mock the routes</bk-checkbox>
      <bk-checkbox role="listitem">Write the stories</bk-checkbox>
      <bk-checkbox role="listitem">Run the checks</bk-checkbox>
    </bk-lines>
  </bk-message>`,
};
